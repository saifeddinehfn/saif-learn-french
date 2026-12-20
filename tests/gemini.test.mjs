import test from "node:test";
import assert from "node:assert/strict";
import {generate, narrate, rewriteSpeech, explainSpeech} from "../lib/gemini.mjs";
import { encodeWav } from "../lib/voice.mjs";
test("chunk generation validates structured fields and sends the key only as a header", async (t) => {
  const answer = {
    corrected: "Bonjour, vous avez une minute ?",
    translationAr: "مرحبًا، هل لديك دقيقة؟",
    meaningAr: "تطلب من مخاطبك أن يخصّص لك قليلًا من وقته.",
    usageAr: "لطلب وقت من زميل في العمل بأدب.",
    howAr: "قل Bonjour ثم اسأل باستعمال vous.",
    timeAr: "الحاضر (présent) للسؤال عن الوقت المتاح الآن.",
    beforeFr: "Oui, je vous écoute.",
    afterFr: "Bien sûr, entrez.",
    variantFr: "Vous avez un moment cet après-midi ?",
    variantAr: "هل لديك بعض الوقت بعد ظهر اليوم؟",
    patternFr: "Bonjour, vous avez [durée] ?",
    partsAr: "Bonjour للتحية وvous هو الفاعل وavez هو الفعل.",
    reuseAr: "غيّر المدة وأبقِ صيغة السؤال كما هي.",
    exampleOneFr: "Bonjour, vous avez cinq minutes ?",
    exampleTwoFr: "Bonjour, vous avez une heure ?",
    challengeAr: "اسأل بأدب إن كان لديهم عشر دقائق.",
    solutionFr: "Bonjour, vous avez dix minutes ?",
  };
  t.mock.method(globalThis, "fetch", async (url, req) => {
    assert.equal(new URL(url).hostname, "generativelanguage.googleapis.com");
    assert.equal(req.headers["x-goog-api-key"], "demo-private");
    const body = JSON.parse(req.body);
    assert.match(body.systemInstruction.parts[0].text, /arabe standard moderne/);
    assert.doesNotMatch(body.systemInstruction.parts[0].text, /darija|dialecte marocain/i);
    assert.deepEqual(body.generationConfig.responseSchema.required, Object.keys(answer));
    assert.ok(
      !url.includes("demo-private") && !req.body.includes("demo-private"),
    );
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(answer) }] } }],
    });
  });
  assert.deepEqual(
    await generate("demo-private", "chunk", { français: "Bonjour" }),
    answer,
  );
  await assert.rejects(generate("", "chunk", {}), /clé/);
});
test("recognizes quota errors and a WAV narration", async (t) => {
  const mock = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 429 }),
  );
  await assert.rejects(narrate("demo", "Bonjour"), /Quota/);
  mock.mock.mockImplementation(async (_, req) => {
    const body = JSON.parse(req.body);
    assert.match(body.input[0].content[0].annotations[0].style, /vraie conversation/);
    assert.equal(body.response_format.mime_type, "audio/wav");
    return Response.json({
      steps: [
        {
          type: "model_output",
          content: [
            { type: "audio", mime_type: "audio/wav", data: "UklGRg==" },
          ],
        },
      ],
    });
  });
  const clip = await narrate("demo", "Bonjour", { conversational: true });
  assert.equal(await clip.text(), "RIFF");
});
test("voice recordings are encoded as mono 16-bit WAV", async () => {
  const b = await encodeWav(new Float32Array([0, -1, 1]), 16000).arrayBuffer();
  const v = new DataView(b);
  assert.equal(v.getUint32(24, true), 16000);
  assert.equal(v.getUint32(40, true), 6);
  assert.equal(v.getInt16(46, true), -32768);
});

test("translation alone uses the situation and rejects a non-Arabic response", async t => {
  const context = { français: "Ça marche !", contexte: "On se retrouve à 18 h ?" };
  let translationAr = "اتفقنا!";
  t.mock.method(globalThis, "fetch", async (_, req) => {
    const body = JSON.parse(req.body);
    assert.deepEqual(JSON.parse(body.contents[0].parts[0].text), context);
    assert.deepEqual(body.generationConfig.responseSchema.required, ["translationAr"]);
    assert.match(body.systemInstruction.parts[0].text, /sans dialecte ni traduction mot à mot/);
    const text = JSON.stringify({ translationAr });
    return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  });
  assert.deepEqual(await generate("demo", "translate", context), { translationAr });
  translationAr = "Agreed!";
  await assert.rejects(generate("demo", "translate", context), /Traduction arabe/);
});

test("notebook image and lesson follow-ups use distinct requests", async t => {
  const { correctPage, askTeacher } = await import("../lib/gemini.mjs");
  const calls=[];
  t.mock.method(globalThis,"fetch",async (_,request)=>{
    const data=JSON.parse(request.body);
    calls.push(data.contents[0].parts);
    const result=calls.length===1?{original:"je sui",corrected:"Je suis.",explanation:"تصريف الفعل"}:{reply:"الشرح"};
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
  });
  await correctPage("test",{kind:"Texte",png:"abc",text:""});
  assert.deepEqual(calls[0][1].inlineData,{mimeType:"image/png",data:"abc"});
  await askTeacher("test",{title:"Les verbes"},"Pourquoi ?",Array(12).fill("exemple"),true);
  assert.equal(JSON.parse(calls[1][0].text).history.length,6);
  assert.equal(calls[1].length,1);
});

import {rewriteProblem, splitTranscript, validateReview} from "../lib/oral-review.mjs";

const tips={strength:"Clair.",strengthAr:"واضح",focus:"Les pauses",focusAr:"الوقفات",drill:"Répète.",drillAr:"كرّر."};
const cut={kind:"remove",ids:[1],before:"Euh…",after:"",afterAr:"",why:"Une pause suffit.",whyAr:"تكفي وقفة قصيرة.",how:"Respire.",howAr:"تنفّس."};
const response=value=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(value)}]}}]});

test("Parler rejects repeated phrases, not normal recurring words",()=>{
  const issue=rewrite=>rewriteProblem({rewrite,rewriteAr:"تمام"});
  assert.ok(issue("Alors voilà, alors voilà, alors voilà."));
  assert.ok(issue("On rentre demain. On va bien. On rentre demain !"));
  assert.ok(issue("On part [?]."));
  assert.equal(issue("J’aime le matin. J’aime aussi le soir."),"");
  assert.deepEqual(splitTranscript("Bonjour. Ça va ?"),["Bonjour.","Ça va ?"]);
});

test("Parler retries repetitive writing once using text only",async t=>{
  const calls=[];
  t.mock.method(globalThis,"fetch",async (_,request)=>{
    const body=JSON.parse(request.body);
    const parts=body.contents[0].parts;
    assert.equal(parts.length,1);
    calls.push({...JSON.parse(parts[0].text),instruction:body.systemInstruction.parts[0].text});
    return response({rewrite:calls.length===1?"Ça va, ça va, ça va.":"Ça va.",rewriteAr:"بخير."});
  });
  assert.equal((await rewriteSpeech("test","Ça va, ça va, ça va.")).rewrite,"Ça va.");
  assert.equal(calls.length,2);
  assert.equal(calls[0].transcript,calls[1].transcript);
  assert.match(calls[1].instruction,/répétés/);
});

test("Parler stops after a second bad version and does not retry quota errors",async t=>{
  let requests=0;
  t.mock.method(globalThis,"fetch",async ()=>{
    requests++;
    return requests>2?new Response("",{status:429}):response({rewrite:"On part, on part.",rewriteAr:"سنذهب."});
  });
  await assert.rejects(rewriteSpeech("test","On part, on part."),/imprécise/);
  assert.equal(requests,2);
  await assert.rejects(rewriteSpeech("test","On part."),/Quota/);
  assert.equal(requests,3);
});

test("Parler groups repeated errors, checks every source number and keeps bilingual guidance",async t=>{
  const text=Array(7).fill("Je vais à le parc.").join(" ");
  const entry={...cut,kind:"error",before:"à le parc",after:"au parc",afterAr:"إلى الحديقة",ids:[1,2,3,4,5,6,7]};
  const result={...tips,edits:[entry],unchanged:[]};
  t.mock.method(globalThis,"fetch",async (_,request)=>{
    const body=JSON.parse(request.body);
    const input=JSON.parse(body.contents[0].parts[0].text);
    assert.equal(input.source.length,7);
    assert.equal(input.rewrite,"Je vais au parc.");
    assert.equal(body.generationConfig.responseSchema.properties.edits.maxItems,undefined);
    return response(result);
  });
  assert.deepEqual(await explainSpeech("test",text,"Je vais au parc.",{}),result);
  const verify=()=>validateReview(result,splitTranscript(text));
  entry.ids.pop();
  assert.throws(verify,/incomplètes/);
  entry.ids.push(8);
  assert.throws(verify,/incomplètes/);
  entry.ids[6]=7;
  entry.howAr="";
  assert.throws(verify,/incomplètes/);
});

test("Parler supports clear, removed and ambiguous parts without inventing alternatives",()=>{
  const review={...tips,unchanged:[2],edits:[cut,{...cut,kind:"clarify",ids:[3],before:"[?]",how:"Quel endroit ?",howAr:"ما المكان؟"}]};
  const lines=["Euh…","Je suis parti.","[?]"];
  assert.deepEqual(validateReview(review,lines),review);
  review.edits[1].after="À Paris";
  assert.throws(()=>validateReview(review,lines),/incomplètes/);
  assert.throws(()=>validateReview(undefined,lines),/incomplètes/);
});

test("Parler does not silently classify a lost detail as unchanged",()=>{
  const result={...tips,edits:[],unchanged:[1,2]};
  const lines=["Je cours.","Je nage."];
  assert.throws(()=>validateReview(result,lines,"Je cours."),/incomplètes/);
  assert.equal(validateReview(result,lines,"Je cours. Je nage."),result);
});
