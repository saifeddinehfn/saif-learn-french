import test from "node:test";
import assert from "node:assert/strict";
import { createRecordings, recordingKey } from "../lib/recordings.mjs";
import { chunkNotes, readChunkNotes, voiceDirection } from "../lib/chunk-guidance.mjs";
import { narrate } from "../lib/gemini.mjs";

test("Sens and saved chunks reuse the same tone without reading stage directions", async t => {
  const notes = { tone:"Français familier · انزعاج خفيف", usage:"بين الأصدقاء" };
  const direction = voiceDirection(notes);
  assert.equal(voiceDirection(readChunkNotes(chunkNotes(notes))), direction);
  const text = "Ça m’agace un peu.";
  t.mock.method(globalThis, "fetch", async (_, req) => {
    const parts = JSON.parse(req.body).input[0].content;
    assert.equal(parts.length, 1);
    assert.equal(parts[0].text, text);
    assert.match(parts[0].annotations[0].style, /انزعاج خفيف/);
    return Response.json({steps:[{type:"model_output",content:[{type:"audio",data:"UklGRg=="}]}]});
  });
  await narrate("mock", text, {direction, conversational:true});
});

test("one generation survives repeated taps, stopping playback and reopening", async () => {
  const db = new Map();
  const store = async (k, blob) => blob === undefined ? db.get(k) : db.set(k, blob);
  const cache = createRecordings(store);
  let calls = 0, finish, playing = true;
  const generate = () => { calls++; return new Promise(resolve => { finish = resolve; }); };
  const key = recordingKey("Salut !", undefined, "Joie");
  const a = cache.get(key, generate, () => playing);
  await new Promise(resolve => setImmediate(resolve));
  playing = false;
  const b = cache.get(key, generate);
  finish(new Blob(["wav"]));
  assert.equal((await a).saved, true);
  assert.equal((await b).blob.size, 3);
  assert.equal(calls, 1);
  const reopened = createRecordings(store);
  assert.equal((await reopened.get(key, assert.fail)).saved, true);
  assert.notEqual(key, recordingKey("Salut !", undefined, "Surprise"));
  assert.notEqual(recordingKey("", [{role:0,text:"Salut !"}]), recordingKey("", [{role:1,text:"Salut !"}]));
});

test("storage failure keeps playback available and failed generation can be retried", async () => {
  const cache = createRecordings(async () => { throw Error("quota"); });
  await assert.rejects(cache.get("abc", async () => { throw Error("offline"); }), /offline/);
  const data = await cache.get("abc", async () => new Blob(["wav"]));
  assert.equal(data.saved, false);
  assert.equal(await cache.get("abc", assert.fail), data);
});
