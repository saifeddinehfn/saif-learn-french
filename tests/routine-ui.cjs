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
    url: "https://example.test/#edit=" + "a".repeat(64),
  });
  try {
    for (const key of ["document", "window", "localStorage", "navigator"])
      Object.defineProperty(globalThis, key, {
        configurable: true,
        value: key === "window" ? dom.window : dom.window[key],
      });
    window.scrollTo = () => {};
    let stored = {version:1,state:{start:"2026-12-10",days:{},cards:[],clock:null,help:true}};
    globalThis.fetch = async (path, options={}) => {
      if(path==="/api/share/links")return Response.json({editor:"a".repeat(64),writer:"b".repeat(64)});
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
    root.unmount();
  } finally {
    dom.window.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
