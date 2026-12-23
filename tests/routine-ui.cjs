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
    const chats=[];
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
        if(fields.includes("direction")&&fields.includes("passage")){
          const text=JSON.stringify({title:"Mes projets",passage:"Je vais au marché. Ensuite je prépare le repas.",direction:"Enthousiaste",translationAr:"سأذهب إلى السوق ثم أعد الطعام."});
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
        }
        if(fields.join()==="reply"){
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
        if (request.generationConfig.responseSchema.required.includes("priorSubj")) {
          formRequests++;
          const ids = request.generationConfig.responseSchema.required;
          assert.equal(ids.length,20);
          const text = JSON.stringify(Object.fromEntries(ids.map(id=>[id,{
            fr:id==="priorSubj" ? "Je suis content que tu sois venu." : "Ce n’est pas grave.",
            ar:"مثال للتدريب على الكلام."
          }])));
          return Response.json({candidates:[{content:{parts:[{text}]}}]});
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
          "export {default as Home} from './app/page.jsx';export {CorrectedText} from './components/Speaking.jsx';export {createRoot} from 'react-dom/client';export {createElement} from 'react';",
        resolveDir: process.cwd(),
      },
      bundle: true,
      jsx: "automatic",
      platform: "node",
      outfile: file,
    });
    const { Home, CorrectedText, createRoot, createElement } = require(file);
    const root = createRoot(document.getElementById("root"));
    root.render(createElement(Home));
    async function find(label) {
      for (let i = 0; i < 80; i++) {
        const result = [...document.querySelectorAll("button")].find(
          (b) => b.textContent === label,
        );
        if (result) return result;
        await new Promise((r) => setTimeout(r, 20));
      }
      throw Error("Missing control: " + label);
    }
    await (await find("Commencer ma séance")).click();
    await (await find("Démarrer")).click();
    await (await find("Pause")).click();
    await find("Reprendre");
    await (await find("Mes chunks")).click();
    await find("Ajouter un chunk");
    await (await find("Réviser")).click();
    await find("Ajouter un chunk");
    assert.match(document.body.textContent, /Votre première expression/);
    await (await find("Explorer")).click();
    await (await find("Modèles à compléter")).click();
    const search = document.querySelector('input[type="search"]');
    const setInput = (input, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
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
    await (await find("Écouter la prononciation")).click();
    await new Promise(r => setTimeout(r, 60));
    assert.deepEqual(audioRequests, ["Je viens de rentrer."]);
    await (await find("Sens en français")).click();
    await new Promise(r => setTimeout(r, 60));
    assert.match(document.querySelector("dialog .reading-answer").textContent,/il y a un instant/);
    assert.match(document.querySelector('dialog [aria-label="Audio · Je viens de rentrer."]').textContent,/Répéter ×3/);
    await (await find("Expliquer sans reformuler")).click();
    await new Promise(r => setTimeout(r, 60));
    assert.ok([...document.querySelectorAll("dialog textarea")].some(t => t.value === "عدت إلى المنزل للتوّ."));
    await (await find("Expliquer la structure")).click();
    await new Promise(r => setTimeout(r, 60));
    const solution = document.querySelector('dialog section[aria-label="Structure de la phrase"] details');
    assert.equal(solution.open, false);
    solution.querySelector("summary").click();
    assert.equal(solution.querySelector("textarea").value, "Je viens de boire un café.");
    const slot = document.querySelector('dialog section[aria-label="Structure de la phrase"] input');
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(slot, "partir");
    slot.dispatchEvent(new window.Event("input", { bubbles: true }));
    await new Promise(r => setTimeout(r, 35));
    assert.match(document.querySelector("dialog p[aria-live]").textContent, /Je viens de partir\./);
    await (await find("Traduire selon le contexte")).click();
    await new Promise(r => setTimeout(r, 60));
    await (await find("Générer la phonétique")).click();
    await new Promise(r => setTimeout(r, 60));
    assert.match(document.querySelector("dialog").textContent, /Prononciation écrite/);
    await (await find("Enregistrer la carte")).click();
    await new Promise(r => setTimeout(r, 60));
    assert.match(document.body.textContent, /ʒə vjɛ̃/);
    assert.match(document.body.textContent, /il y a un instant/);
    assert.match(document.body.textContent, /Je viens de \[infinitif\]/);
    assert.match(document.body.textContent, /Je viens de manger/);
    assert.match(document.body.textContent, /الترجمة حسب السياق/);
    assert.match(document.body.textContent, /لقد عدت للتوّ/);
    assert.match(document.body.textContent, /تؤكد أن عودتك/);
    assert.match(document.body.textContent, /Tu es chez toi/);
    assert.match(document.querySelector(".my-reply").textContent, /Je viens de rentrer/);
    assert.match(document.body.textContent, /passé récent/);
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
    await clickReview("Français → sens");
    assert.match(face().textContent,/Je viens de rentrer/);
    await clickReview("Sens → français");
    assert.doesNotMatch(face().innerHTML,/Je viens de rentrer/);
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
    assert.match(document.body.textContent,/dans 1 min/);
    await clickReview("Annuler la dernière note");
    assert.doesNotMatch(face().innerHTML,/Je viens de rentrer/);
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
        ["Écoute & shadowing", "Mes chunks", "Règles", "Écriture", "Lecture", "Parler", "Sens"]);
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
    assert.ok(standard.includes("لتقبّل الاعتذار."));
    const formsPanel = () => document.querySelector("dialog .spoken-forms");
    formsPanel().querySelector("summary").click();
    await clickReview("Générer les 20 exemples");
    const selectForms = async () => {
      const select = formsPanel().querySelector("select");
      select.value="3";
      select.dispatchEvent(new window.Event("change",{bubbles:true}));
      await new Promise(r=>setTimeout(r,40));
    };
    assert.equal(formsPanel().querySelectorAll("article").length,5);
    await selectForms();
    assert.match(formsPanel().textContent,/Je suis content que tu sois venu/);
    const chosen = formsPanel().querySelectorAll("article")[2];
    chosen.querySelector("button[aria-label]").click();
    await new Promise(r=>setTimeout(r,40));
    assert.equal(audioRequests.at(-1),"Je suis content que tu sois venu.");
    chosen.querySelector("button.small").click();
    await new Promise(r=>setTimeout(r,40));
    assert.match(chosen.textContent,/Déjà dans Mes chunks/);
    await clickReview("Enregistrer la carte");
    await clickReview("Modifier ma carte");
    formsPanel().querySelector("summary").click();
    await selectForms();
    assert.match(formsPanel().textContent,/Je suis content que tu sois venu/);
    assert.equal(formRequests,1);
    const original = document.querySelector('dialog textarea[lang="fr"]');
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(original,"On verra.");
    original.dispatchEvent(new window.Event("input",{bubbles:true}));
    await new Promise(r=>setTimeout(r,40));
    assert.doesNotMatch(formsPanel().textContent,/Je suis content que tu sois venu/);
    document.querySelector('dialog [aria-label="Fermer"]').click();
    await new Promise(r=>setTimeout(r,40));
    await clickReview("Modifier ma carte");
    await clickReview("Enregistrer la carte");
    await clickReview("Ajouter à Mes chunks");
    const values = [...document.querySelectorAll("dialog textarea")].map(el => el.value);
    assert.ok(values.includes("T’inquiète, c’est rien."));
    assert.ok(values.includes("لا بأس."));
    assert.ok(values.includes("لطمأنة صديق."));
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
    await clickReview("Parler");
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
    await clickReview("Lecture");
    await find("Ouvrir un PDF");
    assert.equal(document.querySelector(".reading-timer [role=timer]").textContent,"10:00");
    await clickReview("Démarrer");
    await find("Pause");
    document.querySelector(".reading-timer button[aria-label]").click();
    assert.equal(document.querySelector(".reader input[type=file]").accept, "application/pdf,.pdf");
    await (await find("Règles")).click();
    await new Promise(r=>setTimeout(r,50));
    assert.equal(document.querySelectorAll(".grammar details").length,6);
    await clickReview("Le futur proche");
    await clickReview("Français");
    await clickReview("Expliquer la règle");
    assert.equal(chats[0].lesson.title,"Le futur proche");
    assert.match(chats[0].prompt,/français simple/);
    await clickReview("العربية الفصحى");
    await clickReview("Un exemple");
    assert.equal(chats[1].history[0].reply,"Exemple 1");
    assert.match(chats[1].prompt,/arabe standard moderne/);
    assert.equal(document.querySelectorAll(".grammar [dir=rtl][lang=ar]").length,1);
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
    await clickReview("Écoute & shadowing");
    await find("Écouter 3 fois");
    assert.equal((await find("Continuer")).disabled,true);
    const beforeListen=audioRequests.length;
    await clickReview("Écouter 3 fois");
    assert.match(document.querySelector(".guided-oral").textContent,/3 \/ 3 écoutes/);
    assert.equal(audioRequests.length,beforeListen+1);
    assert.equal(document.querySelector(".shadow-script"),null);
    await clickReview("Continuer");
    assert.ok(document.querySelector(".shadow-script"));
    await clickReview("Mode libre");
    const beforeScene=audioRequests.length;
    await clickReview("Écouter avec Gemini");
    await find("Réécouter");
    assert.match(document.querySelector(".oral-session").textContent,/Dialogue à deux voix/);
    await clickReview("Réécouter");
    assert.equal(audioRequests.length,beforeScene);
    assert.equal(document.querySelector(".oral-line"),null);
    await clickReview("Afficher le texte");
    assert.ok(document.querySelector(".oral-line").textContent.length>20);
    await clickReview("Continuer · Détail");
    await clickReview("1 · Repérer sans lire");
    await clickReview("2 · Vérifier avec le texte");
    assert.ok(document.querySelector(".oral-line"));
    await clickReview("3 · Confirmer sans lire");
    await find("Refaire les trois passages");
    assert.equal(document.querySelector(".oral-line"),null);
    await clickReview("Continuer · Dictée");
    await clickReview("Après →");
    await clickReview("Afficher le texte");
    const clip=document.querySelector(".oral-line").textContent;
    setInput(document.querySelector(".oral-session input"),clip);
    await new Promise(r=>setTimeout(r,35));
    await clickReview("Vérifier ma dictée");
    assert.match(document.querySelector(".oral-session").textContent,/Exact !/);
    await clickReview("Continuer · Récit");
    await clickReview("Essai 2");
    await clickReview("Essai 3");
    await clickReview("Imiter cette scène");
    await find("Boucle ×3");
    assert.equal(document.querySelector(".oral-line").textContent,clip);
    assert.equal(document.querySelector('.oral-session option[value="device"]'),null);
    const heard = audioRates;
    const beforeLoop = heard.length;
    await clickReview("Boucle ×3");
    assert.ok(heard.length>beforeLoop);
    assert.match(document.querySelector(".oral-session").textContent,/À toi · répète/);
    await clickReview("Arrêter");
    await clickReview("Continuer · En décalé");
    assert.equal(document.querySelector(".oral-line"),null);
    await clickReview("Afficher le texte");
    assert.ok(document.querySelector(".oral-line").textContent.startsWith(clip));
    const first=heard.length;
    await clickReview("Boucle ×3");
    await new Promise(r=>setTimeout(r,1300));
    assert.ok(heard.length>=first+3);
    await clickReview("Continuer · Comparaison");
    await find("M’enregistrer");
    await clickReview("Continuer · Réponse");
    await find("Passer à Mes chunks");
    await clickReview("Parcours guidé");
    assert.ok(document.querySelector(".shadow-script"));
    const beforeStory=audioRequests.length;
    const beforeRates=audioRates.length;
    await clickReview("Créer un extrait Gemini");
    await find("Réécouter");
    assert.equal(audioRequests.length,beforeStory+1);
    assert.deepEqual(audioRates.slice(beforeRates),[1,1,1]);
    assert.doesNotMatch(document.querySelector(".guided-oral").textContent,/marché/);
    await clickReview("Continuer");
    assert.match(document.querySelector(".shadow-script").textContent,/marché/);
    assert.match(document.querySelector(".guided-oral").textContent,/السوق/);
    await clickReview("Continuer");
    assert.equal(document.querySelector(".oral-line").textContent,"Je vais au marché.");
    await clickReview("Ajouter à Mes chunks");
    assert.equal(document.querySelector("#chunk-front").value,"Je vais au marché.");
    await clickReview("Enregistrer la carte");
    await find("Voir ma carte");
    await clickReview("Écouter la phrase");
    await clickReview("Phrase suivante");
    await clickReview("Règles");
    await clickReview("Écoute & shadowing");
    assert.match(document.querySelector(".oral-line").textContent,/Ensuite/);
    await clickReview("Écouter la phrase");
    await clickReview("Continuer");
    await clickReview("Écouter à 0,75×");
    assert.equal(audioRates.at(-1),.75);
    await clickReview("Continuer");
    await clickReview("Écouter");
    assert.equal(audioRates.at(-1),.75);
    await clickReview("Continuer");
    assert.equal(document.querySelector(".shadow-script"),null);
    await clickReview("Écouter");
    assert.equal(audioRates.at(-1),1);
    assert.equal(audioRequests.length,beforeStory+3);
    await clickReview("Continuer");
    await find("M’enregistrer");
    await clickReview("M’enregistrer");
    assert.ok((await find("Raconter sans modèle")).disabled);
    await clickReview("Écouter le modèle");
    await clickReview("Arrêter · 0:00");
    await find("Modèle puis essai 1");
    assert.ok(document.querySelector(".guided-oral audio"));
    const retell=await find("Raconter sans modèle");
    for(let i=0;i<60&&retell.disabled;i++)await new Promise(r=>setTimeout(r,20));
    assert.equal(retell.disabled,false);
    await clickReview("Raconter sans modèle");
    delete document.hidden;
    delete navigator.mediaDevices;
    delete window.MediaRecorder;
    delete globalThis.MediaRecorder;
    delete globalThis.FileReader;
    delete window.OfflineAudioContext;
    assert.doesNotMatch(document.querySelector(".guided-oral").textContent,/marché/);
    await find("Passer à Mes chunks");
    await clickReview("Recommencer le parcours");
    await find("Écouter 3 fois");
    await clickReview("Écriture");
    const draft=document.querySelector('textarea[aria-label="Mon texte"]');
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(draft,"On déjeune ensemble ?");
    draft.dispatchEvent(new window.Event("input",{bubbles:true}));
    await clickReview("Ajouter à Mes chunks");
    assert.equal(document.querySelector("#chunk-front").value,"On déjeune ensemble ?");
    await clickReview("Enregistrer la carte");
    await clickReview("Mes chunks");
    await clickReview("Mes cartes");
    for(const [match,source] of [["dejeune","Écriture"],["marche","Écoute"],["vais sortir","Règles"]]){
      setInput(document.querySelector('[aria-label="Rechercher dans mes cartes"]'),match);
      await new Promise(r=>setTimeout(r,50));
      assert.equal(document.querySelectorAll(".chunk-row").length,1);
      assert.ok(document.querySelector(".chunk-row").textContent.includes(source));
    }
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
