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
    const audioRates = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    window.speechSynthesis = {
      getVoices: () => [{lang:"fr-FR", voiceURI:"test"}],
      addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(utterance) {
        assert.equal(utterance.text, "Je viens de rentrer.");
        audioRates.push(utterance.rate);
        queueMicrotask(() => utterance.onend());
      }
    };
    let stored = {version:1,state:{start:"2026-12-10",days:{},cards:[],clock:{id:"reading"},help:true}};
    globalThis.fetch = async (path, options={}) => {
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
          "export {default as Home} from './app/page.jsx';export {createRoot} from 'react-dom/client';export {createElement} from 'react';",
        resolveDir: process.cwd(),
      },
      bundle: true,
      jsx: "automatic",
      platform: "node",
      outfile: file,
    });
    const { Home, createRoot, createElement } = require(file);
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
    assert.doesNotMatch(match.textContent, /عدتُ للتوّ/);
    for (const heading of ["متى تستعملها؟", "كيف تستعملها؟", "الزمن", "passé récent"])
      assert.ok(guidance.textContent.includes(heading), heading);
    await (await find("Lent")).click();
    await new Promise(r => setTimeout(r, 30));
    await (await find("Répéter ×3")).click();
    await new Promise(r => setTimeout(r, 30));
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
    const tools = new Map();
    document.modelContext = {registerTool(tool, {signal}) {
      tools.set(tool.name, tool);
      signal.addEventListener("abort", () => tools.delete(tool.name));
    }};
    await find("ChatGPT");
    document.querySelector('[aria-label="Modifier le chunk"]').click();
    await (await find("Corriger et expliquer avec ChatGPT")).click();
    await find("Copier la consigne");
    const pause = () => new Promise(r => setTimeout(r, 40));
    await pause();
    const prompt = tools.get("read_french_exercise").execute().content[0].text;
    assert.match(prompt,/Je viens de rentrer/);
    assert.doesNotMatch(prompt,/mock-key|passé récent/);
    const inputDraft = tools.get("draft_french_answer");
    inputDraft.execute({corrected:"Je rentre tout juste.", usage:"السياق", how:"التركيب", time:"الحاضر", pronunciation:"/ʒə/"});
    await pause();
    assert.equal(document.querySelector('dialog textarea[lang="fr"]').value, "Je viens de rentrer.");
    await (await find("Appliquer à la carte")).click();
    await pause();
    assert.equal(document.querySelector('dialog textarea[lang="fr"]').value, "Je rentre tout juste.");
    assert.equal(tools.size,0);
    assert.throws(() => inputDraft.execute({}), /fermé/);
    document.querySelector('dialog [aria-label="Fermer"]').click();
    await pause();
    assert.match(document.body.textContent, /Je viens de rentrer/);
    delete document.modelContext;
    document.querySelector('[aria-label="Modifier le chunk"]').click();
    await (await find("Phonétique seule")).click();
    await find("Copier la consigne");
    const field = document.querySelector('textarea[placeholder^="Colle ici"]');
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(field, "/ʒə vjɛ̃/");
    field.dispatchEvent(new window.Event("input", { bubbles:true }));
    await pause();
    await (await find("Appliquer à la carte")).click();
    await pause();
    await (await find("Enregistrer la carte")).click();
    await pause();
    assert.match(document.body.textContent, /ʒə vjɛ̃/);
    assert.match(document.body.textContent, /passé récent/);

    await (await find("B1 (0)")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.doesNotMatch(document.body.textContent, /Je viens de rentrer/);
    await (await find("Réviser")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.match(document.body.textContent, /Votre première expression/);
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
        ["Écoute", "Shadowing", "Mes chunks", "Règles"]);
    }
    await (await find("Règles")).click();
    await find("je bois");
    const body = () => document.querySelector(".grammar").textContent;
    assert.equal(document.querySelector(".grammar h2").textContent, "Sujet + verbe + complément");
    assert.equal(document.querySelectorAll(".grammar option").length, 120);
    await (await find("moi boire")).click();
    await new Promise(r => setTimeout(r, 30));
    assert.match(body(), /Essaie encore/);
    await (await find("je bois")).click();
    await new Promise(r => setTimeout(r, 30));
    assert.match(body(), /réponse correcte/);
    assert.match(body(), /1 \/ 120 exercices réussis/);
    await (await find("Suivante")).click();
    await find("Règle du jour");
    assert.equal(document.querySelector(".grammar h2").textContent, "Les pronoms sujets");
    assert.doesNotMatch(body(), /réponse correcte/);
    await (await find("Règle du jour")).click();
    await find("je bois");
    await new Promise(r => setTimeout(r, 650));
    const day = Object.values(stored.state.days).find(d => d.grammarLesson);
    assert.equal(day.grammarLesson, "A1-1");
    assert.deepEqual(day.rules, ["A1-1"]);
    await (await find("Commencer C1")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.equal(document.querySelector(".grammar h2").textContent, "Les hypothèses mixtes");
    await (await find("Continuer A1")).click();
    await new Promise(r => setTimeout(r, 35));
    assert.equal(document.querySelector(".grammar h2").textContent, "Les pronoms sujets");
    await (await find("Écoute")).click();
    await find("Préparer le texte avec ChatGPT");
    const topicInput = document.querySelector("textarea[placeholder*='changement']");
    const typeText = (field, value) => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value").set.call(field, value);
      field.dispatchEvent(new window.Event("input", { bubbles:true }));
    };
    typeText(topicInput, "Une journée à Rabat");
    await pause();
    await (await find("Préparer le texte avec ChatGPT")).click();
    await find("Copier la consigne");
    typeText(document.querySelector('textarea[placeholder^="Colle ici"]'), "Un matin à Rabat, je suis sorti.");
    await pause();
    await (await find("Utiliser et synchroniser le texte")).click();
    await pause();
    assert.match(document.body.textContent,/Un matin à Rabat/);
    await (await find("Shadowing")).click();
    await pause();
    assert.match(document.body.textContent,/Un matin à Rabat/);
    assert.ok(await find("Voix de l’appareil"));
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
