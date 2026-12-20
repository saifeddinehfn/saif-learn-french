import test from "node:test";
import assert from "node:assert/strict";
import { generate, narrate } from "../lib/gemini.mjs";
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

test("Parler retains all sentences, explains errors and validates Arabic feedback",async t=>{
  const entry={original:"Je vais à le parc.",natural:"Je vais au parc.",naturalAr:"أذهب إلى الحديقة.",status:"error",
    why:"Contraction obligatoire.",whyAr:"يجب دمج الحرفين.",how:"À + le donne au.",howAr:"استعمل الصيغة المدمجة."};
  const result={rewrite:"Je vais au parc.",rewriteAr:"أذهب إلى الحديقة.",
    edits:[{kind:"merge",before:"Je vais à le parc. Je vais à le parc.",after:"Je vais au parc.",afterAr:"أذهب إلى الحديقة.",why:"Une fois suffit.",whyAr:"يكفي ذكر الفكرة مرة واحدة."}],
    sentences:Array.from({length:7},()=>({...entry})),strength:"Clair.",focus:"Liaisons",drill:"Répète puis varie.",
    strengthAr:"واضح",focusAr:"الوصل",drillAr:"كرّر ثم غيّر"};
  t.mock.method(globalThis,"fetch",async (_,request)=>{
    const schema=JSON.parse(request.body).generationConfig.responseSchema;
    assert.deepEqual(schema.required.sort(),Object.keys(result).sort());
    assert.equal(schema.properties.sentences.type,"ARRAY");
    assert.equal(schema.properties.sentences.maxItems,undefined);
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
  });
  assert.deepEqual(await generate("demo","speaking",{}),result);
  result.sentences[5].howAr="";
  await assert.rejects(generate("demo","speaking",{}),/incomplet/);
  Object.assign(result.sentences[5],{status:"correct",why:"",whyAr:"",how:""});
  assert.deepEqual(await generate("demo","speaking",{}),result);
  result.sentences=[];
  await assert.rejects(generate("demo","speaking",{}),/Aucune phrase/);
});

test("Parler separates the edited story from the transcript and requires an explanation for cuts",async t=>{
  const result={
    strength:"Clair.",strengthAr:"واضح",focus:"Les pauses",focusAr:"الوقفات",drill:"Répète.",drillAr:"كرّر.",
    rewrite:"Je suis arrivé mardi.",rewriteAr:"وصلت يوم الثلاثاء.",
    sentences:["Euh…","Je suis arrivé lundi, enfin mardi.","Le truc de…"].map((original,i)=>({
      original,natural:original,naturalAr:"وصلت.",status:i===2?"uncertain":"correct",why:"",whyAr:"",how:"",howAr:""
    })),
    edits:[
      {kind:"remove",before:"Euh…",after:"",afterAr:"",why:"Une pause suffit.",whyAr:"تكفي وقفة قصيرة."},
      {kind:"rephrase",before:"Je suis arrivé lundi, enfin mardi.",after:"Je suis arrivé mardi.",afterAr:"وصلت يوم الثلاثاء.",why:"Tu as rectifié le jour.",whyAr:"صحّحت اليوم."},
      {kind:"clarify",before:"Le truc de…",after:"",afterAr:"",why:"De quoi parlais-tu ?",whyAr:"عمّ كنت تتحدّث؟"}
    ]
  };
  t.mock.method(globalThis,"fetch",async (_,request)=>{
    const schema=JSON.parse(request.body).generationConfig.responseSchema;
    assert.deepEqual(schema.properties.edits.items.properties.kind.enum,["remove","merge","rephrase","clarify"]);
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
  });
  assert.deepEqual(await generate("demo","speaking",{}),result);
  result.rewrite=result.sentences.map(x=>x.original).join(" ");
  await assert.rejects(generate("demo","speaking",{}),/transcription/);
  result.rewrite="Je suis arrivé mardi.";
  result.edits[0].whyAr="";
  await assert.rejects(generate("demo","speaking",{}),/incomplet/);
  result.edits=[];
  result.sentences=[{...result.sentences[1],original:result.rewrite,natural:result.rewrite}];
  assert.deepEqual(await generate("demo","speaking",{}),result);
});
