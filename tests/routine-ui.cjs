const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const { buildSync } = require("esbuild");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
async function run() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "routine-test-"));
  const file = path.join(tmp, "page.cjs");
  const dom = new JSDOM('<div id="root"></div>', {
    url: "https://example.test/",
  });
  try {
    for (const key of ["document", "window", "localStorage", "navigator"])
      Object.defineProperty(globalThis, key, {
        configurable: true,
        value: key === "window" ? dom.window : dom.window[key],
      });
    window.scrollTo = () => {};
    window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    window.HTMLDialogElement.prototype.close = function () { this.open = false; };
    globalThis.requestAnimationFrame = fn => setTimeout(fn, 0);
    globalThis.cancelAnimationFrame = clearTimeout;
    localStorage.setItem("saif-gemini-key", "mock-key");
    const audioRequests = [], audioRates = [];
    const chats=[], helpChats=[];
    let formRequests = 0, spokenTakes = 0;
    let blocked = true, quota = false;
    window.Audio = class {
      pause() {}
      load() {}
      removeAttribute() {}
      async play() {
        if (blocked) throw new DOMException("Gesture required","NotAllowedError");
        this.onplaying();
        audioRates.push(this.playbackRate);
        queueMicrotask(() => this.onended?.());
      }
    };
    let stored = {version:1,state:{start:"2026-12-10",days:{},cards:[],clock:{id:"reading"},help:true}};
    globalThis.fetch = async (path, options={}) => {
      if (path.endsWith(":generateContent")) {
        const request = JSON.parse(options.body);
        const fields=request.generationConfig.responseSchema.required;
        if(fields.includes("partnerFr")){
          const [source,audio]=request.contents[0].parts;
          if(audio)assert.equal(audio.inlineData.mimeType,"audio/wav");
          const ctx=JSON.parse(source.text);
          const text=JSON.stringify({heardFr:ctx.text||"Une table pour quatre",verdict:ctx.text==="Non"?"retry":"yes",cueAr:"مزيان",naturalFr:"Une table pour quatre.",partnerFr:ctx.next||"Entendu !"});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.includes("heardFr")){
          assert.equal(request.contents[0].parts[1].inlineData.mimeType,"audio/wav");
          assert.ok(JSON.parse(request.contents[0].parts[0].text).consigne);
          const text=JSON.stringify({heardFr:"Moi Saif",cueAr:"زيد الفعل",naturalFr:"Moi, c’est Saif."});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.includes("original")){
          assert.equal(request.contents[0].parts[1].inlineData.mimeType,"image/png");
          assert.doesNotMatch(JSON.stringify(request.contents),/Je viens de rentrer/);
          const text=JSON.stringify({original:"Je viens de rentrer.",corrected:"Je viens de rentrer.",explanation:"صحيح"});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.includes("p0")||fields.includes("infinitive")||fields.includes("replyAr")){
          const row={forms:"je viens",useFr:"Maintenant",useAr:"الآن",example:"Je viens.",translation:"أنا آتٍ."};
          const result=fields.includes("replyAr")?{reply:"Now",replyAr:"الشرح"}:
            Object.fromEntries(fields.map(f=>[f,f==="infinitive"?"venir":f.startsWith("p")?"C1":row]));
          return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
        }
        if(fields.includes("direction")&&fields.includes("passage")){
          const text=JSON.stringify({title:"Mes projets",passage:"Je vais au marché. Ensuite je prépare le repas.",direction:"Enthousiaste",translationAr:"سأذهب إلى السوق ثم أعد الطعام."});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.join()==="reply"){
          const payload=JSON.parse(request.contents[0].parts[0].text);
          if(payload.lesson.fragment){
            helpChats.push({...payload,prompt:request.systemInstruction.parts[0].text});
            return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({reply:"شرح مبسط "+helpChats.length})}]}}]});
          }
          chats.push({...JSON.parse(request.contents[0].parts[0].text),prompt:request.systemInstruction.parts[0].text});
          const text=JSON.stringify({reply:chats.length===2?"**الشرح**\n\nExemple : Je vais sortir.\nسأخرج.":"Exemple "+chats.length});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.join()==="transcript" || fields.includes("rewriteAr") || fields.includes("unchanged")){
          const parts=request.contents[0].parts;
          if(fields.join()==="transcript"){
            assert.equal(parts[1].inlineData.mimeType,"audio/wav");
            spokenTakes++;
          }
          const sentence="Je parle du voyage numéro "+spokenTakes+".";
          const ar="رحلة";
          const data=fields.includes("unchanged")?
            {edits:[],unchanged:[1],focus:"Parle",strength:"Clair",drill:"Répète",strengthAr:ar,focusAr:ar,drillAr:ar}:
            fields.includes("rewriteAr")?{rewrite:JSON.parse(parts[0].text).transcript,rewriteAr:ar}:{transcript:sentence};
          return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(data)}]}}]});
        }
        if (fields.includes("parts") || fields.includes("examples") || fields.includes("translation")) {
          const fr="Je viens de rentrer.", ar="لقد عدت للتوّ.";
          const whole=["Présent","Passé composé","Imparfait","Futur simple","Futur proche","Conditionnel"].map(tense=>({tense,fr,ar}));
          const data=fields.includes("parts") ? {
            scene:{fr,ar},spoken:{fr,ar},
            parts:[{fragment:"Je viens de",practice:{fr,ar},mistake:{fr,ar},ar:"الفعل في الحاضر",fr:"Le verbe au présent",rows:whole}],
            whole,noteAr:"ملاحظة",noteFr:"Le passé récent",
          } : fields.includes("examples") ? {
            examples:["ça arrive","on recommence","je peux attendre","j’en ai un autre","on verra demain"]
              .map(end=>({fr:"Ce n’est pas grave, "+end+".",ar:"لا بأس."}))
          } : {translation:ar,tone:"عادي",usage:"بعد العودة"};
          if (data.examples) formRequests++;
          return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(data)}]}}]});
        }
        if (request.generationConfig.responseSchema.required.includes("spokenFr")) {
          assert.ok(request.generationConfig.responseSchema.required.includes("toneAr"));
          const [source, audio] = request.contents[0].parts;
          const contexte = "صاحبي اعتذر ليا";
          assert.deepEqual(JSON.parse(source.text), audio ? {contexte} : {phrase:"ma 3lich", contexte});
          if (audio) {
            assert.equal(audio.inlineData.mimeType, "audio/wav");
            assert.ok(audio.inlineData.data.startsWith("UklGR"));
            assert.ok(request.generationConfig.responseSchema.required.includes("transcript"));
          }
          const text = JSON.stringify({
            spokenFr:"Ce n’est pas grave.", familiarFr:"T’inquiète, c’est rien.",
            meaningAr:"لا بأس.", toneAr:"طمأنة هادئة", usageAr:"لتقبّل الاعتذار.", familiarUsageAr:"لطمأنة صديق.",
            transcript:audio ? "ما عليهش" : undefined,
          });
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if (request.generationConfig.responseSchema.required.length === 1 &&
            request.generationConfig.responseSchema.required[0] === "translationAr") {
          return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ translationAr: "لقد عدت للتوّ." }) }] } }] });
        }
        if (request.generationConfig.responseSchema.required.includes("senseFr")) {
          const text = JSON.stringify({quote:"Je viens de rentrer.",senseFr:"Je suis rentré il y a un instant.",exampleFr:"Je viens de partir."});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if (request.generationConfig.responseSchema.required.includes("patternFr")) {
          if (request.generationConfig.responseSchema.required.includes("meaningAr")) assert.match(request.systemInstruction.parts[0].text, /Ne la reformule pas/);
          const result = {
            translationAr: "عدت إلى المنزل للتوّ.", meaningAr: "تؤكد أن عودتك حدثت قبل لحظات.", usageAr: "للحديث عن عودة حديثة.", howAr: "استعمل المصدر.",
            timeAr: "الماضي القريب · passé récent", beforeFr: "Tu es chez toi ?", afterFr: "Repose-toi !",
            patternFr: "Je viens de [infinitif].", partsAr: "Je هو الفاعل.",
            reuseAr: "ضع الفعل في صيغة المصدر.", exampleOneFr: "Je viens de manger.", exampleTwoFr: "Je viens de finir.",
            challengeAr: "قل إنك شربت فنجان قهوة للتوّ.", solutionFr: "Je viens de boire un café.",
            variantFr: "Je viens de sortir.", variantAr: "خرجت للتوّ.",
          };
          return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }] });
        }
        assert.deepEqual(request.generationConfig.responseSchema.required, ["pronunciation"]);
        return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({pronunciation:"/ʒə vjɛ̃ də ʁɑ̃.tʁe/"})}]}}]});
      }
      if (path === "https://generativelanguage.googleapis.com/v1beta/interactions") {
        if (quota) return new Response(null, {status:429});
        audioRequests.push(JSON.parse(options.body).input[0].content[0].text);
        return Response.json({ steps: [{ type: "model_output", content: [
          { type: "audio", mime_type: "audio/wav", data: "UklGRg==" },
        ] }] });
      }
      if(path!=="/api/share/progress")throw Error("Unexpected URL");
      if(options.method==="PUT") {
        const {state}=JSON.parse(options.body);stored={state,version:stored.version+1};
      }
      return Response.json(stored);
    };
    // Render with the same React instance as the page.
    buildSync({
      stdin: {
        contents:
          "export {default as useSpeech} from './components/useSpeech.js';export {default as Pratique} from './components/Pratique.jsx';export {default as Notebook} from './components/Notebook.jsx';export {default as Home} from './app/page.jsx';export {CorrectedText} from './components/Speaking.jsx';export {createRoot} from 'react-dom/client';export {createElement} from 'react';",
        resolveDir: process.cwd(),
      },
      bundle: true,
      jsx: "automatic",
      platform: "node",
      outfile: file,
    });
    const { Home, useSpeech, Pratique, Notebook, CorrectedText, createRoot, createElement } = require(file);
    const root = createRoot(document.getElementById("root"));
    root.render(createElement(Home));
    async function find(label) {
      for (let i = 0; i < 80; i++) {
        const result = [...document.querySelectorAll("button")].find(
          (b) => b.textContent === label || b.closest(".workshop-list") && b.getAttribute("aria-label")===label,
        );
        if (result) return result;
        await new Promise((r) => setTimeout(r, 20));
      }
      throw Error("Missing control: " + label);
    }
    const daily=()=>document.querySelector('[aria-label="Parcours quotidien"]');
    const chooseTask=value=>{
      const select=daily().querySelector("select");
      select.value=value;
      select.dispatchEvent(new window.Event("change",{bubbles:true}));
    };
    const tap=async label=>{
      (await find(label)).click();
      await new Promise(r=>setTimeout(r,40));
    };
    assert.equal((await find("Créer mon dialogue")).disabled,true);
    await tap("Un train raté");
    assert.equal((await find("Créer mon dialogue")).disabled,false);
    assert.equal(document.querySelector("form input").value,"Un train raté");
    await tap("Plus");
    await tap("Dialogues guidés");
    await find("Écouter la réplique");
    assert.doesNotMatch(document.body.textContent,/400|minutes de français|On se retrouve devant/);
    await tap("Lire la réplique");
    await tap("تلاقاو داخل المحطة");
    assert.equal((await find("تلاقاو داخل المحطة")).disabled,true);
    await tap("تلاقاو قدّام المحطة");
    assert.doesNotMatch(document.querySelector('[aria-label="Conversation guidée"]').textContent,/Tu peux répéter/);
    await tap("Un indice");
    await tap("Comparer avec un exemple");
    assert.match(document.querySelector('[aria-label="Conversation guidée"]').textContent,/Tu peux répéter/);
    await tap("Passer à la suite");
    await tap("Lire la réplique");
    await tap("Comparer avec un exemple");
    await tap("Changer de situation");
    await tap("J’ai répondu");
    await tap("À retravailler");
    await tap("Scène suivante");
    assert.match(document.body.textContent,/Une première rencontre/);
    await tap("Plus");
    await new Promise(r=>setTimeout(r,50));
    daily().querySelector("button").click();
    await find("Étape faite");
    chooseTask("essay");
    (await find("Ouvrir · Rédaction")).click();
    await new Promise(r=>setTimeout(r,50));
    const essay=daily().querySelector("textarea");
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(essay,"Mon brouillon personnel.");
    essay.dispatchEvent(new window.Event("input",{bubbles:true}));
    assert.ok(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith("saif-redaction-"))));
    (await find("Étape faite")).click();
    await find("Ouvrir · Mes chunks");
    assert.equal(daily().querySelector("progress").value,1);
    chooseTask("essay");
    (await find("Annuler la validation")).click();
    await find("Ouvrir · Mes chunks");
    assert.equal(daily().querySelector("progress").value,0);
    await (await find("Mes chunks")).click();
    await find("Ajouter un chunk");
    await (await find("Réviser")).click();
    await find("Ajouter un chunk");
    assert.match(document.body.textContent, /Votre première expression/);
    await (await find("Explorer")).click();
    await (await find("Modèles à compléter")).click();
    const search = document.querySelector('input[type="search"]');
    const setInput = (input, value) => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, value);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    setInput(search, "Je viens de rentrer");
    await new Promise(r => setTimeout(r, 30));
    const match = [...document.querySelectorAll(".chunk-entry")].find(entry =>
      entry.querySelector("summary").textContent.includes("Je viens de"));
    assert.ok(match);
    match.open = true;
    const guidance = match.querySelector(".chunk-guidance");
    assert.equal(guidance.open, false);
    assert.match(guidance.textContent, /Voir le sens/);
    guidance.open = true;
    assert.match(guidance.textContent, /عدت للتوّ/);
    await (await find("À toi de répondre")).click();
    await find("Voir la réponse");
    assert.match(document.querySelector("dialog").textContent, /quoi de neuf/);
    assert.doesNotMatch(document.querySelector("dialog").textContent, /Je viens de rentrer/);
    await (await find("Voir la réponse")).click();
    await find("Réessayer");
    assert.match(document.querySelector("dialog").textContent, /Je viens de rentrer/);
    document.querySelector('dialog [aria-label="Fermer"]').click();
    await new Promise(r => setTimeout(r, 30));
    for (const heading of ["متى تستعملها؟", "كيف تستعملها؟", "الزمن", "passé récent"])
      assert.ok(guidance.textContent.includes(heading), heading);
    await (await find("Lent")).click();
    await find("Lire l’audio Gemini");
    assert.deepEqual(audioRates, []);
    blocked = false;
    (await find("Lire l’audio Gemini")).click();
    await new Promise(r => setTimeout(r, 30));
    await (await find("Répéter ×3")).click();
    await new Promise(r => setTimeout(r, 30));
    assert.deepEqual(audioRequests, ["Je viens de rentrer."]);
    assert.deepEqual(audioRates, [0.72, 1, 1, 1]);
    const input = match.querySelector("input");
    setInput(input, "arriver");
    await new Promise(r => setTimeout(r, 30));
    assert.match(match.textContent, /Je viens d’arriver\./);
    [...match.querySelectorAll("button")].find(button => button.textContent === "Ajouter aux révisions").click();
    await find("Dans mes révisions");
    await (await find("Mes cartes")).click();
    await find("Supprimer");
    assert.match(document.body.textContent, /Je viens de rentrer\./);
    const changeLevel = async level => {
      const selector = [...document.querySelectorAll("label")].find(l => l.textContent.includes("Niveau de travail")).querySelector("select");
      selector.value = level;
      selector.dispatchEvent(new window.Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 35));
    };
    await changeLevel("B1");
    assert.match(document.body.textContent, /Je viens de rentrer/);
    await (await find("B1 (0)")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.doesNotMatch(document.body.textContent, /Je viens de rentrer/);
    await (await find("Tous les niveaux (1)")).click();
    await find("Supprimer");
    document.querySelector('[aria-label="Modifier le chunk"]').click();
    const editClick = async label => {
      (await find(label)).click();
      await new Promise(r => setTimeout(r, 55));
    };
    await editClick("Expliquer le sens");
    assert.equal(document.querySelector("dialog textarea[lang=ar]").value, "لقد عدت للتوّ.");
    assert.match(document.querySelector('dialog [aria-label="Audio · Je viens de rentrer."]').textContent,/Répéter ×3/);
    await editClick("Construction");
    await editClick("Analyser la phrase");
    const panel=()=>document.querySelector("dialog .lesson-body");
    assert.match(panel().textContent,/الفعل في الحاضر/);
    assert.match(panel().textContent,/كيف أبني/);
    const helpAt = async i => {
      panel().querySelectorAll(".lesson-help")[i].querySelector("button").click();
      await new Promise(r=>setTimeout(r,50));
    };
    assert.equal(panel().querySelectorAll(".lesson-help").length,4);
    await helpAt(1);
    assert.equal(helpChats[0].lesson.fragment,"Je viens de");
    assert.match(helpChats[0].prompt,/arabe standard moderne/);
    const follow = panel().querySelector(".lesson-question textarea");
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(follow,"لماذا de؟");
    follow.dispatchEvent(new window.Event("input",{bubbles:true}));
    await editClick("إرسال");
    assert.equal(helpChats[1].history[0].reply,"شرح مبسط 1");
    assert.equal(helpChats[1].question,"لماذا de؟");
    assert.equal(panel().querySelectorAll("table tbody tr").length,12);
    await editClick("Français");
    assert.match(panel().textContent,/Le passé récent/);
    await helpAt(0);
    assert.deepEqual(helpChats[2].history,[]);
    assert.match(helpChats[2].prompt,/français simple/);
    assert.equal(helpChats[2].lesson.fragment,"Je viens de rentrer.");
    await editClick("العربية");
    assert.match(panel().textContent,/ملاحظة/);
    await editClick("Enregistrer la carte");
    assert.match(document.body.textContent, /لقد عدت للتوّ/);
    document.querySelector('[aria-label="Modifier le chunk"]').click();
    await editClick("Construction");
    assert.equal(panel().querySelectorAll("table").length,2);
    await editClick("Enregistrer la carte");
    await (await find("B1 (0)")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.doesNotMatch(document.body.textContent, /Je viens de rentrer/);
    await (await find("Réviser")).click();
    await new Promise(r => setTimeout(r, 35));
    // Reviews start with saved cards across levels, even when B1 has none.
    const clickReview = async label => {
      (await find(label)).click();
      await new Promise(r=>setTimeout(r,35));
    };
    const face=()=>document.querySelector(".review-face");
    assert.doesNotMatch(face().innerHTML,/Je viens de rentrer/);
    assert.match(document.querySelector(".chunk-plan").textContent,/0 \/ 10 nouvelles/);
    await clickReview("Français → sens");
    assert.match(face().textContent,/Je viens de rentrer/);
    await clickReview("Sens → français");
    assert.doesNotMatch(face().innerHTML,/Je viens de rentrer/);
    assert.match(document.querySelector(".chunk-plan").textContent,/0 \/ 10 nouvelles/);
    assert.match(face().textContent,/عدت/);
    assert.equal(face().querySelector(".chunk-audio,.recall-grades"),null);
    document.body.dispatchEvent(new window.KeyboardEvent("keydown",{key:"2",bubbles:true}));
    await clickReview("Afficher la réponse");
    assert.match(face().textContent,/Je viens de rentrer/);
    assert.ok(face().querySelector(".chunk-audio"));
    assert.ok(face().querySelector(".recall-reuse"));
    assert.deepEqual([...document.querySelectorAll("[data-grade] strong")].map(x=>x.textContent),["À revoir","Difficile","Bien","Facile"]);
    assert.deepEqual([...document.querySelectorAll("[data-grade] small")].map(x=>x.textContent),["1 min","6 min","10 min","1 j"]);
    document.querySelector("[data-grade=again]").click();
    await find("Annuler la dernière note");
    assert.equal(face(),null);
    assert.match(document.querySelector(".chunk-plan").textContent,/1 \/ 10 nouvelles/);
    assert.match(document.body.textContent,/dans 1 min/);
    await clickReview("Annuler la dernière note");
    assert.doesNotMatch(face().innerHTML,/Je viens de rentrer/);
    assert.match(document.querySelector(".chunk-plan").textContent,/0 \/ 10 nouvelles/);
    await clickReview("Afficher la réponse");
    document.body.dispatchEvent(new window.KeyboardEvent("keydown",{key:"2",bubbles:true}));
    await new Promise(r=>setTimeout(r,35));
    assert.match(document.body.textContent,/dans 6 min/);
    await clickReview("Annuler la dernière note");
    await clickReview("Afficher la réponse");
    document.querySelector("[data-grade=good]").click();
    await clickReview("Réviser maintenant");
    await clickReview("Afficher la réponse");
    assert.equal(document.querySelector("[data-grade=good] small").textContent,"1 j");
    document.body.dispatchEvent(new window.KeyboardEvent("keydown",{key:"4",bubbles:true}));
    await find("Annuler la dernière note");
    await new Promise(r=>setTimeout(r,50));
    assert.match(document.body.textContent,/Session terminée/);
    await clickReview("Révision libre · Sans changer les échéances");
    await clickReview("Afficher la réponse");
    assert.equal(document.querySelector("[data-grade]"),null);
    await clickReview("Retour au programme");
    assert.match(document.body.textContent,/Session terminée/);
    await clickReview("Mes cartes");
    const imported=document.querySelector("details.panel textarea");
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(imported,
      JSON.stringify([{front:"Voici ma nouvelle carte.",back:"هذه بطاقتي الجديدة."}]));
    imported.dispatchEvent(new window.Event("input",{bubbles:true}));
    await new Promise(r=>setTimeout(r,40));
    await clickReview("Vérifier les cartes");
    await clickReview("Ajouter les cartes");
    await clickReview("Réviser");
    assert.match(face().textContent,/هذه بطاقتي الجديدة/);
    assert.doesNotMatch(face().innerHTML,/Voici ma nouvelle carte/);
    assert.equal(face().querySelector(".recall-path"),null);
    await clickReview("Afficher la réponse");
    assert.match(face().textContent,/Voici ma nouvelle carte/);
    await (await find("Explorer")).click();
    await find("Expressions");
    for (const level of ["B1", "A1", "C1"]) {
      await changeLevel(level);
      const shown = [...document.querySelectorAll(".chunk-results summary small")];
      assert.equal(shown.length, 10);
      assert.ok(shown.every(item => item.textContent.startsWith(level + " ·")));
      assert.match(document.querySelector(".chunk-library").textContent, /800 expressions/);
    }
    const oral = document.querySelector(".chunk-library > details");
    oral.open = true;
    await new Promise(r => setTimeout(r, 35));
    assert.equal(document.querySelector(".chunk-results"), null);
    assert.equal(oral.querySelector(".chunk-example"), null);
    await (await find("Voir une réponse")).click();
    await find("Autre situation");
    await new Promise(r => setTimeout(r, 35));
    assert.ok(oral.querySelector(".chunk-example"));
    await (await find("Autre situation")).click();
    await find("Voir une réponse");
    assert.equal(oral.querySelector(".chunk-example"), null);
    for (const nav of document.querySelectorAll("nav")) {
      assert.deepEqual([...nav.querySelectorAll("button")].map(b => b.textContent),
        ["Pratique", "Parler", "Mes chunks", "Écriture", "Sens", "Plus"]);
    }
    await clickReview("Sens");
    const enterSense = async (selector, value) => {
      const field = document.querySelector(".sens " + selector);
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
      field.dispatchEvent(new window.Event("input", {bubbles:true}));
      await new Promise(r => setTimeout(r, 35));
    };
    assert.ok((await find("Dire en français naturel")).disabled);
    await enterSense("textarea", "ma 3lich");
    await enterSense("input", "صاحبي اعتذر ليا");
    await clickReview("Dire en français naturel");
    assert.match(document.querySelector(".sens").textContent, /طمأنة هادئة/);
    assert.deepEqual([...document.querySelectorAll(".sens h2")].map(h=>h.textContent),
      ["Ce n’est pas grave.", "T’inquiète, c’est rien."]);
    quota = true;
    const plays = audioRates.length;
    await clickReview("Écouter");
    assert.match(document.querySelector(".sens").textContent,/Quota Gemini/);
    assert.equal(audioRates.length,plays);
    quota = false;
    await clickReview("Écouter");
    assert.equal(audioRates.length,plays+1);
    await clickReview("Ajouter à Mes chunks");
    const standard = [...document.querySelectorAll("dialog textarea")].map(el=>el.value);
    assert.ok(standard.includes("Ce n’est pas grave."));
    assert.match(panel().textContent,/لتقبّل الاعتذار/);
    await clickReview("5 exemples");
    await clickReview("Créer 5 exemples");
    assert.equal(panel().querySelectorAll("article").length,5);
    const chosen=panel().querySelectorAll("article")[2];
    chosen.querySelector("button[aria-label]").click();
    await new Promise(r=>setTimeout(r,40));
    assert.equal(audioRequests.at(-1),"Ce n’est pas grave, je peux attendre.");
    chosen.querySelector("button.button").click();
    await new Promise(r=>setTimeout(r,40));
    assert.match(chosen.textContent,/Déjà dans Mes chunks/);
    assert.equal(chosen.querySelector("button.button").disabled,true);
    await clickReview("Enregistrer la carte");
    await clickReview("Modifier ma carte");
    await clickReview("5 exemples");
    assert.match(panel().textContent,/je peux attendre/);
    assert.equal(formRequests,1);
    const original = document.querySelector('dialog textarea[lang="fr"]');
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(original,"On verra.");
    original.dispatchEvent(new window.Event("input",{bubbles:true}));
    await new Promise(r=>setTimeout(r,40));
    assert.doesNotMatch(panel().textContent,/je peux attendre/);
    document.querySelector('dialog [aria-label="Fermer"]').click();
    await new Promise(r=>setTimeout(r,40));
    await clickReview("Modifier ma carte");
    await clickReview("Enregistrer la carte");
    await clickReview("Ajouter à Mes chunks");
    const values = [...document.querySelectorAll("dialog textarea")].map(el => el.value);
    assert.ok(values.includes("T’inquiète, c’est rien."));
    assert.ok(values.includes("لا بأس."));
    assert.match(panel().textContent,/لطمأنة صديق/);
    await clickReview("Enregistrer la carte");
    await find("Modifier ma carte");
    await enterSense("textarea", "واش بصح؟");
    assert.equal(document.querySelector(".sens h2"), null);
    Object.defineProperty(document,"hidden",{configurable:true,value:false});
    navigator.mediaDevices = {getUserMedia:async()=>({getTracks:()=>[]})};
    globalThis.MediaRecorder = window.MediaRecorder = class {
      static isTypeSupported() { return true; }
      mimeType = "audio/mp4";
      start() { this.state = "recording"; }
      stop() {
        this.state = "inactive";
        this.ondataavailable({data:new Blob(["test"])});
        this.onstop();
      }
    };
    window.OfflineAudioContext = class {
      async decodeAudioData() { return {duration:1}; }
      createBufferSource() { return {connect(){},start(){}}; }
      async startRendering() { return {getChannelData:()=>new Float32Array(16)}; }
    };
    globalThis.FileReader = class {
      async readAsDataURL(blob) {
        this.result = "data:audio/wav;base64," + Buffer.from(await blob.arrayBuffer()).toString("base64");
        this.onload();
      }
    };
    await clickReview("M’enregistrer");
    assert.ok((await find("Dire en français naturel")).disabled);
    await clickReview("Arrêter · 1:00");
    assert.ok(document.querySelector(".sens audio"));
    await clickReview("Dire en français naturel");
    await find("Corriger la transcription en texte");
    assert.match(document.querySelector(".sens").textContent, /طمأنة هادئة/);
    await clickReview("Corriger la transcription en texte");
    assert.equal(document.querySelector(".sens textarea").value,"ما عليهش");
    assert.equal(document.querySelector(".sens audio"),null);
    await clickReview("Plus");
    await clickReview("Dialogues guidés");
    await clickReview("Lire la réplique");
    await clickReview("كتسولك على سميتك");
    await clickReview("M’enregistrer");
    await clickReview("Arrêter · 0:00");
    await clickReview("Un conseil avec Gemini");
    assert.match(document.body.textContent,/زيد الفعل/);
    await clickReview("Parler");
    await clickReview("M’enregistrer");
    await clickReview("Arrêter · 0:00");
    await clickReview("Vérifier ma réponse");
    await clickReview("Continuer le dialogue");
    assert.match(document.body.textContent,/complets/);
    await clickReview("Répondre au clavier");
    const missionInput=()=>document.querySelector('[aria-label="Mission orale"] textarea');
    setInput(missionInput(),"Non");
    await new Promise(resolve=>setTimeout(resolve,20));
    await clickReview("Vérifier ma réponse");
    await clickReview("Refaire ma réponse");
    setInput(missionInput(),"Trop tard, vingt heures trente ?");
    await new Promise(resolve=>setTimeout(resolve,20));
    await clickReview("Vérifier ma réponse");
    await clickReview("Continuer le dialogue");
    await clickReview("Je bloque · voir un exemple");
    await clickReview("Voir le résultat");
    assert.match(document.body.textContent,/1 \/ 3/);
    await clickReview("Studio libre · débat et réflexe");
    const reflex=[...document.querySelectorAll("summary")].find(s=>s.textContent.startsWith("Réflexe"));
    reflex.click();
    await clickReview("Commencer le réflexe");
    assert.doesNotMatch(reflex.parentNode.textContent,/Je viens de rentrer/);
    await clickReview("Vérifier ma réponse");
    assert.match(reflex.parentNode.textContent,/Je viens de rentrer/);
    await clickReview("J’ai hésité");
    await clickReview("Reprendre les hésitations · 1");
    await clickReview("Vérifier ma réponse");
    await clickReview("Sans aide");
    assert.match(reflex.parentNode.textContent,/1 \/ 1 sans aide/);
    reflex.click();
    await clickReview("Débat C1");
    const question=document.querySelector(".speaking > section > h2").textContent;
    await clickReview("Autre sujet");
    assert.notEqual(document.querySelector(".speaking > section > h2").textContent,question);
    await clickReview("Sujet libre");
    assert.deepEqual([...document.querySelectorAll(".speaking-durations button")].map(b=>b.textContent),["30 s","1 min","1 min 30 s"]);
    for(const time of ["30 s","1 min","1 min 30 s"]){
      await clickReview(time);
      assert.match(document.querySelector(".speaking .recorder").textContent,new RegExp(time+" maximum"));
      assert.equal((await find(time)).getAttribute("aria-pressed"),"true");
    }
    const topic=document.querySelector(".speaking > section > h2").textContent;
    await clickReview("Autre sujet");
    assert.notEqual(document.querySelector(".speaking > section > h2").textContent,topic);
    assert.ok((await find("Corriger avec Gemini")).disabled);
    await clickReview("3 tours");
    const fixedTopic=document.querySelector(".speaking > section > h2").textContent;
    const now=Date.now;
    try {
      for(const [i,seconds] of [90,60,30].entries()){
        assert.equal(document.querySelector(".speaking > section > h2").textContent,fixedTopic);
        assert.equal(document.querySelector(".speaking textarea").value,"");
        await clickReview("M’enregistrer");
        await find("Arrêter · "+["1:30","1:00","0:30"][i]);
        assert.ok((await find("Autre sujet")).disabled);
        Date.now=()=>now()+seconds*1000;
        await find("Revoir les explications");
        Date.now=now;
        assert.equal(spokenTakes,i+1);
        assert.equal(document.querySelectorAll(".speaking .oral-feedback").length,spokenTakes);
        assert.equal(document.querySelector(".speaking textarea").value,"Je parle du voyage numéro "+spokenTakes+".");
        if(i<2)await clickReview("Passer à "+["1 min","30 s"][i]);
      }
    } finally { Date.now=now; }
    assert.match(document.querySelector(".speaking").textContent,/Séance terminée/);
    assert.equal(document.querySelectorAll(".speaking audio").length,3);
    await clickReview("Plus");
    await clickReview("Lecture");
    await find("Ouvrir un PDF");
    assert.equal(document.querySelector(".reading-timer"),null);
    await clickReview("Cacher et raconter");
    await clickReview("Vérifier le dialogue");
    await clickReview("Autre dialogue");
    assert.equal(document.querySelector(".reader input[type=file]").accept, "application/pdf,.pdf");
    await clickReview("Plus");
    await (await find("Règles")).click();
    await clickReview("J’ai essayé · voir un exemple");
    assert.match(document.body.textContent,/deux croissants/);
    await new Promise(r=>setTimeout(r,50));
    assert.equal(document.querySelectorAll(".grammar details").length,6);
    setInput(document.querySelector('[aria-label="Verbe français"]'),"venir");
    await clickReview("Conjuguer");
    await clickReview("C1");
    assert.match(document.querySelector(".study-tool").textContent,/Infinitif passé/);
    assert.match(document.querySelector(".study-tool").textContent,/أنا آتٍ/);
    await clickReview("Être et avoir au présent");
    await clickReview("Expliquer la règle");
    assert.match(document.querySelector(".rule-log").textContent,/Now.*الشرح/);
    document.querySelector(".rule-chat [aria-label='Retour aux règles']").click();
    await clickReview("Le futur proche");
    await clickReview("Français");
    await clickReview("Expliquer la règle");
    assert.equal(chats[0].lesson.title,"Le futur proche");
    assert.match(chats[0].prompt,/français simple/);
    await clickReview("العربية الفصحى");
    await clickReview("Un exemple");
    assert.equal(chats[1].history[0].reply,"Exemple 1");
    assert.match(chats[1].prompt,/arabe standard moderne/);
    assert.equal(document.querySelectorAll(".rule-chat [dir=rtl][lang=ar]").length,1);
    assert.equal(document.querySelectorAll(".rule-log article").length,2);
    assert.equal(document.querySelector(".rule-log article:last-child .rule-question").textContent,"Donne un autre exemple");
    assert.equal(document.querySelector(".rule-example").textContent,"Je vais sortir.");
    assert.equal(document.querySelectorAll(".rule-reply[lang=ar] p").length,3);
    assert.doesNotMatch(document.querySelector(".rule-log").textContent,/\*\*/);
    document.querySelector(".rule-example button").click();
    await find("Enregistrer la carte");
    assert.equal(document.querySelector("#chunk-front").value,"Je vais sortir.");
    await clickReview("Enregistrer la carte");
    assert.equal(document.querySelector(".rule-example button").getAttribute("aria-label"),"Voir ma carte");
    assert.equal(document.querySelectorAll(".rule-log article").length,2);
    await clickReview("Nouvelle discussion");
    const box=document.querySelector(".grammar textarea");
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box),"value").set.call(box,"Quand employer dont ?");
    box.dispatchEvent(new window.Event("input",{bubbles:true}));
    await clickReview("Envoyer");
    assert.equal(chats[2].lesson.title,"Quand employer dont ?");
    assert.deepEqual(chats[2].history,[]);
    assert.match(document.querySelector(".grammar").textContent,/Le futur proche/);
    document.querySelector(".rule-chat [aria-label='Retour aux règles']").click();
    await clickReview("Reprendre la discussion");
    assert.equal(document.querySelector(".rule-question").textContent,"Quand employer dont ?");
    document.querySelector(".rule-chat [aria-label='Retour aux règles']").click();
    await find("Reprendre la discussion");
    await clickReview("Plus");
    await clickReview("Écoute & shadowing");
    assert.equal(document.querySelector(".guided-oral"),null);
    const beforeListen=audioRequests.length;
    await clickReview("Écouter");
    await clickReview("Écouter lentement");
    assert.equal(audioRates.at(-1),.75);
    assert.equal(audioRequests.length,beforeListen+1);
    assert.equal(document.querySelector(".oral-line"),null);
    await clickReview("Afficher le texte");
    await clickReview("Masquer le texte");
    assert.equal(document.querySelector(".oral-line"),null);
    await clickReview("Afficher le texte");
    const loops=audioRates.length;
    await clickReview("Répéter ×3");
    await new Promise(r=>setTimeout(r,1300));
    assert.equal(audioRates.length,loops+3);
    await clickReview("Créer un extrait Gemini");
    assert.match(document.querySelector(".oral-session").textContent,/السوق/);
    await clickReview("Phrase par phrase");
    if(!document.querySelector(".oral-line"))await clickReview("Afficher le texte");
    const clip=document.querySelector(".oral-line").textContent;
    assert.equal(clip,"Je vais au marché.");
    await clickReview("Suivante");
    assert.match(document.querySelector(".oral-line").textContent,/Ensuite/);
    await clickReview("Précédente");
    await clickReview("Ajouter à Mes chunks");
    assert.equal(document.querySelector("#chunk-front").value,clip);
    await clickReview("Estimer le niveau avec Gemini · "+document.querySelector(".chunk-editor select").value);
    await find("Estimer le niveau avec Gemini · C1");
    await clickReview("Enregistrer la carte");
    await find("Voir ma carte");
    await clickReview("Répéter ×3");
    assert.match(document.querySelector(".oral-session").textContent,/À toi/);
    await clickReview("Arrêter");
    document.querySelector(".oral-session details:last-of-type").open=true;
    setInput(document.querySelector(".oral-session input"),clip);
    await new Promise(r=>setTimeout(r,35));
    await clickReview("Vérifier ma dictée");
    assert.match(document.querySelector(".oral-session").textContent,/Exact !/);
    await clickReview("Essai 2");
    await clickReview("Essai 3");
    await clickReview("M’enregistrer");
    await clickReview("Arrêter · 0:00");
    await find("Comparer avec ma voix");
    assert.ok(document.querySelector(".oral-session audio"));
    await find("Passer à Mes chunks");
    delete document.hidden;
    delete navigator.mediaDevices;
    delete window.MediaRecorder;
    delete globalThis.MediaRecorder;
    delete globalThis.FileReader;
    delete window.OfflineAudioContext;
    const proto=window.HTMLCanvasElement.prototype;
    let arcs=0;
    proto.getContext=()=>({setTransform(){},quadraticCurveTo(){arcs++},clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}});
    proto.toDataURL=()=>"data:image/png;base64,AAAA";
    proto.setPointerCapture=()=>{};
    await clickReview("Écriture");
    const book=()=>document.querySelector(".notebook");
    assert.doesNotMatch(book().textContent,/Je viens de rentrer/);
    assert.ok((await find("Vérifier avec Gemini")).disabled);
    const pad=book().querySelector("canvas");
    pad.getBoundingClientRect=()=>({width:960,height:720,left:0,top:0});
    pad.setPointerCapture=()=>{throw new Error("capture unavailable");};
    function contact(target,type,pointerType,pointerId,x=20){
      const event=new window.MouseEvent(type,{bubbles:true,cancelable:true,detail:1,clientX:x,clientY:100});
      Object.defineProperties(event,{pointerId:{value:pointerId},pointerType:{value:pointerType}});
      return target.dispatchEvent(event);
    }
    const gum=await find("Gomme");
    contact(pad,"pointerdown","touch",3);
    contact(pad,"pointerdown","pen",1);
    contact(pad,"lostpointercapture","pen",1);
    contact(document.body,"pointermove","pen",1,80);
    contact(gum,"pointerdown","touch",4);
    contact(gum,"pointerup","touch",4);
    assert.equal(contact(gum,"click","touch",4),false);
    contact(document.body,"pointerup","pen",1,90);
    contact(gum,"pointerup","touch",3);
    assert.equal(contact(gum,"click","touch",3),false);
    assert.equal(gum.getAttribute("aria-pressed"),"false");
    await new Promise(r=>setTimeout(r,60));
    assert.ok(arcs>=2);
    // Several fast contacts in one event loop turn must retain separate undo steps.
    contact(pad,"pointerdown","pen",5);
    contact(pad,"pointercancel","pen",5);
    contact(pad,"pointerdown","pen",6);
    contact(pad,"pointerup","pen",6,60);
    await new Promise(r=>setTimeout(r,45));
    await clickReview("Annuler");
    await clickReview("Annuler");
    assert.equal((await find("Vérifier avec Gemini")).disabled,false);
    await clickReview("Annuler");
    assert.ok((await find("Vérifier avec Gemini")).disabled);
    await clickReview("Rétablir");
    await clickReview("Vérifier avec Gemini");
    await find("Continuer");
    assert.match(book().textContent,/Écriture validée/);
    await clickReview("Continuer");
    assert.match(book().textContent,/1 \/ 5/);
    assert.doesNotMatch(book().textContent,/Je viens de rentrer/);
    await clickReview("Mes chunks");
    await clickReview("Mes cartes");
    document.querySelector(".study-tool").open=true;
    await clickReview("Estimer les niveaux");
    await clickReview("Appliquer les niveaux");
    assert.ok([...document.querySelectorAll(".chunk-row")].every(el=>el.textContent.includes("C1")));
    for(const [match,source] of [["marche","Écoute"],["vais sortir","Règles"]]){
      setInput(document.querySelector('[aria-label="Rechercher dans mes cartes"]'),match);
      await new Promise(r=>setTimeout(r,50));
      assert.equal(document.querySelectorAll(".chunk-row").length,1);
      assert.ok(document.querySelector(".chunk-row").textContent.includes(source));
    }
    assert.doesNotMatch(JSON.stringify(stored),/Mon brouillon personnel/);
    const text="Je vais au parc. Ça me fait du bien !";
    let opened;
    const renderCorrection=cards=>root.render(createElement(CorrectedText,{text,cards,openChunk:value=>{opened=value;}}));
    renderCorrection([]);
    await new Promise(r=>setTimeout(r,40));
    const phrases=document.querySelectorAll(".spoken-rewrite span");
    assert.equal(phrases.length,2);
    phrases[1].click();
    await clickReview("Ajouter à Mes chunks");
    assert.deepEqual(opened,{front:"Ça me fait du bien !",deck:"Parler"});
    const saved={...opened,id:"previous",reviews:7};
    renderCorrection([saved]);
    await clickReview("Voir ma carte");
    assert.equal(opened,saved);
    const range=document.createRange();
    range.setStart(phrases[1].firstChild,3);
    range.setEnd(phrases[1].firstChild,18);
    window.getSelection().addRange(range);
    document.dispatchEvent(new window.Event("selectionchange"));
    await clickReview("Ajouter à Mes chunks");
    assert.equal(opened.front,"me fait du bien");
    await clickReview("Désélectionner");
    assert.equal(document.querySelector(".speaking-selection"),null);
    // Standalone dialogue exercise with an isolated journal and fake voice.
    let journal={cards:[{id:"a",front:"Tu viens ?",back:"واش جاي؟",interval:1,reviews:1}],
      chunkBatch:{ids:["a"],until:444,copies:[3]}};
    let calls=0;
    const spoken=[];
    const voice={stop(){},speak(text,options){spoken.push([text,options.localOnly]);}};
    globalThis.fetch=async (path,opts)=>{
      calls++;
      const req=JSON.parse(opts.body);
      assert.deepEqual(req.generationConfig.responseSchema.required,["scenes"]);
      const scenes=[{title:"Le départ",lines:[
        {fr:"Tu viens ?",ar:"واش جاي؟",usage:"دعوة"},
        {fr:"Je te rejoins.",ar:"غادي نلحقك",usage:"كتأكد الموعد"}]}];
      return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({scenes})}]}}]});
    };
    function renderBook(){
      root.render(createElement(Notebook,{state:journal,set:fn=>{journal=fn(journal);renderBook();},
        speech:voice,apiKey:"mock",openChunk:c=>{opened=c;}}));
    }
    renderBook();
    await find("Vérifier avec Gemini");
    book().querySelectorAll(".ink-tabs button")[2].click();
    await clickReview("Créer le dialogue du jour");
    await find("Jouer le dialogue");
    const turns=book().querySelectorAll("details");
    turns[0].open=true;
    await clickReview("Voir ma carte");
    assert.equal(opened.id,"a");
    turns[1].open=true;
    await clickReview("Ajouter à Mes chunks");
    assert.equal(opened.front,"Je te rejoins.");
    assert.equal(opened.back,"غادي نلحقك");
    assert.match(opened.notes,/كتأكد الموعد/);
    await clickReview("Jouer le dialogue");
    await clickReview("Je joue Camille");
    assert.doesNotMatch(book().textContent,/Tu viens/);
    await clickReview("Voir ma réplique");
    assert.match(book().textContent,/Tu viens/);
    await clickReview("J’ai répondu");
    assert.deepEqual(spoken.at(-1),["Je te rejoins.",true]);
    await clickReview("Inverser les rôles");
    assert.deepEqual(spoken.at(-1),["Tu viens ?",true]);
    await clickReview("À moi de parler");
    assert.doesNotMatch(book().textContent,/Je te rejoins/);
    await clickReview("J’ai répondu");
    await find("Rejouer la scène");
    await clickReview("Retour au dialogue");
    for(let i=0;i<2;i++){
      assert.equal((await find("Terminé")).disabled,true);
      const sheet=book().querySelector("canvas");
      sheet.getBoundingClientRect=()=>({width:960,height:1440,left:0,top:0});
      contact(sheet,"pointerdown","pen",4);
      contact(sheet,"pointerup","pen",4,80);
      await new Promise(r=>setTimeout(r,50));
      await clickReview("Terminé");
      assert.equal(journal.chunkBatch.paragraph.done,i+1);
      assert.deepEqual(journal.chunkBatch.copies,[3]);
    }
    assert.equal(calls,1);
    assert.equal(book().querySelector("canvas"),null);
    await clickReview("Jouer le dialogue");
    await find("Je joue Lucas");
    // Pratique with synthetic audio endings, isolated from the shared account.
    const inputLines=["La gare est loin ?","Pas du tout.","On marche ?","Bonne idée !"];
    const inputScene={lines:inputLines.map(fr=>({fr,ar:"المعنى",usage:"الشرح"})),
      questions:[0,1,2].map(correct=>({ask:"فين؟",options:["الدار","الزنقة","الجبل"],correct}))};
    let submissions=0,tabInput=false,finishPlay;
    globalThis.fetch=async(path,opts)=>{
      const req=JSON.parse(opts.body);
      let data=inputScene;
      if(req.generationConfig.responseSchema.required.includes("original")){
        assert.doesNotMatch(JSON.stringify(req.contents),/La gare/);
        assert.equal(req.contents[0].parts[1].inlineData.mimeType,"image/png");
        data={original:submissions++?inputLines.join(" "):"Faux",corrected:"Test",explanation:"صحيح"};
      }
      return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(data)}]}}]});
    };
    window.OfflineAudioContext=class {async decodeAudioData(){return {duration:43.7};}};
    const practiceVoice={preparePractice:async turns=>{
      assert.deepEqual(turns.map(t=>t.role),[0,1,0,1]);
      return {blob:new Blob(["audio"])};
    },stop(){finishPlay=null;},speak(text,opts){finishPlay=opts.onEnd;}};
    const renderInput=()=>root.render(createElement(tabInput?Notebook:Pratique,{
      state:journal,set:fn=>{journal=fn(journal);renderInput();},apiKey:"mock",speech:practiceVoice,
      openChunk:c=>{opened=c;},initialInput:true,now:Date.now(),
      go:(view,mode)=>{tabInput=view==="writing"&&mode==="input";renderInput();},
      pratique:()=>{tabInput=false;renderInput();}
    }));
    renderInput();
    await clickReview("Un train raté");
    await clickReview("Créer mon dialogue");
    await find("Écouter le dialogue");
    assert.equal(journal.pratique.current.seconds,44);
    const endPlay=async()=>{finishPlay();await new Promise(r=>setTimeout(r,32));};
    await clickReview("Écouter le dialogue");
    practiceVoice.stop();
    assert.equal(journal.pratique.current.plays,0);
    for(let i=0;i<20;i++){
      if(i===10){
        await clickReview("الزنقة");
        assert.equal(journal.pratique.current.answers,0);
        for(const reply of ["الدار","الزنقة","الجبل"])await clickReview(reply);
      }
      assert.equal(document.body.textContent.includes(inputLines[0]),i%10<5);
      if(i===5){
        await clickReview("1 · Camille");
        assert.equal(finishPlay,undefined);
      }
      await clickReview(i<10?"Écouter le dialogue":"Lancer le shadowing");
      assert.equal(journal.pratique.current.plays,i);
      await endPlay();
    }
    await clickReview("Passer à la copie");
    assert.match(book().textContent,/La gare/);
    async function inkInput(){
      const sheet=book().querySelector("canvas");
      sheet.getBoundingClientRect=()=>({width:960,height:1440,left:0,top:0});
      contact(sheet,"pointerdown","pen",9);
      contact(sheet,"pointerup","pen",9,80);
      await new Promise(r=>setTimeout(r,50));
    }
    await inkInput();
    await clickReview("Terminé");
    assert.equal(submissions,0);
    for(let attempt=0;attempt<2;attempt++){
      assert.doesNotMatch(book().textContent,/La gare/);
      await inkInput();
      assert.ok((await find("Vérifier ma dictée")).disabled);
      await clickReview("Écouter le dialogue");
      await endPlay();
      await clickReview("Vérifier ma dictée");
      if(!attempt){
        assert.equal(journal.pratique.current.copied,true);
        assert.doesNotMatch(book().textContent,/La gare/);
        await clickReview("Refaire la dictée");
      }
    }
    assert.equal(journal.pratique.archive.length,1);
    assert.equal(submissions,2);
    assert.deepEqual(journal.chunkBatch.copies,[3]);
    await clickReview("Retour à Pratique");
    await find("Créer mon dialogue");
    await clickReview("Bibliothèque · 1");
    assert.match(document.body.textContent,/J\+1/);
    // Exercise the real audio hook against a simulated two-speaker response.
    let hook,network=0,fullEnds=0;
    function Player(){hook=useSpeech("mock");return null;}
    root.render(createElement(Player));
    await new Promise(r=>setTimeout(r,60));
    globalThis.fetch=async(path,options)=>{
      network++;
      const body=JSON.parse(options.body);
      assert.deepEqual(body.input[0].content.map(c=>c.annotations[0].speaker),["Camille","Lucas","Camille","Lucas"]);
      return Response.json({steps:[{type:"model_output",content:[{type:"audio",mime_type:"audio/wav",data:"UklGRg=="}]}]});
    };
    const roles=inputLines.map((text,i)=>({text,role:i%2}));
    blocked=false;
    await hook.preparePractice(roles);
    for(let i=0;i<3;i++){
      await hook.speak(inputLines.join(" "),{turns:roles,pratique:true,onEnd:()=>fullEnds++});
      await new Promise(r=>setTimeout(r,25));
    }
    assert.equal(network,1);
    assert.equal(fullEnds,3);
    root.unmount();
  } finally {
    dom.window.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
