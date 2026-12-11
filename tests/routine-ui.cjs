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
    assert.match(document.body.textContent, /Votre première expression/);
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
