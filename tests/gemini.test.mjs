import test from "node:test";
import assert from "node:assert/strict";
import { generate, narrate } from "../lib/gemini.mjs";
import { encodeWav } from "../lib/voice.mjs";
test("chunk generation validates structured fields and sends the key only as a header", async (t) => {
  const answer = {
    translation: "ترجمة",
    usageFr: "Au bureau.",
    usageAr: "في المكتب.",
    example: "Bonjour.",
  };
  t.mock.method(globalThis, "fetch", async (url, req) => {
    assert.equal(new URL(url).hostname, "generativelanguage.googleapis.com");
    assert.equal(req.headers["x-goog-api-key"], "demo-private");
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
  mock.mock.mockImplementation(async () =>
    Response.json({
      steps: [
        {
          type: "model_output",
          content: [
            { type: "audio", mime_type: "audio/wav", data: "UklGRg==" },
          ],
        },
      ],
    }),
  );
  assert.equal(await (await narrate("demo", "Bonjour")).text(), "RIFF");
});
test("voice recordings are encoded as mono 16-bit WAV", async () => {
  const b = await encodeWav(new Float32Array([0, -1, 1]), 16000).arrayBuffer();
  const v = new DataView(b);
  assert.equal(v.getUint32(24, true), 16000);
  assert.equal(v.getUint32(40, true), 6);
  assert.equal(v.getInt16(46, true), -32768);
});
