import test from "node:test";
import assert from "node:assert/strict";
import { conversation, voiceClips, clipTurns } from "../lib/scene-voices.mjs";
import { narrate } from "../lib/gemini.mjs";
import { scenes, lesson } from "../lib/oral-training.mjs";
test("native Gemini dialogue labels preserve speakers without reading their names", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, req) => {
    requests.push(JSON.parse(req.body));
    return Response.json({
      steps: [
        {
          type: "model_output",
          content: [
            { type: "audio", data: "UklGRg==", mime_type: "audio/wav" },
          ],
        },
      ],
    });
  });
  const turns = conversation(
    "Lina : Salut !\nMarc : Tu viens à la gare avec nous ce matin ?\nMarc : On part.\nLina : Oui.",
  );
  assert.deepEqual(
    turns.map((t) => t.role),
    [0, 1, 1, 0],
  );
  await narrate("demo", "", { turns });
  const req = requests[0];
  assert.deepEqual(
    req.generation_config.speech_config.speakers.map((s) => s.voice),
    ["Kore", "Puck"],
  );
  assert.deepEqual(
    req.input[0].content.map((c) => c.annotations[0].speaker),
    ["Camille", "Lucas", "Lucas", "Camille"],
  );
  assert.equal(req.input[0].content[0].text, "Salut !");
  const clips = voiceClips(turns, "A1");
  const isolated = clipTurns(clips, 2, 1);
  assert.equal(isolated[0].role, 1);
  await narrate("demo", "", { turns: isolated });
  assert.deepEqual(requests[1].generation_config.speech_config, [
    { voice: "Puck" },
  ]);
  assert.deepEqual(clipTurns(clips, 0, clips.length), turns);
});
test("narration stays solo and each scripted exchange uses both voices", () => {
  assert.equal(conversation("Hier.\nDemain.").length, 1);
  assert.equal(conversation("— Oui\n— Non", "solo").length, 1);
  assert.deepEqual(
    conversation("— Bonsoir\n— Salut").map((t) => t.text),
    ["Bonsoir", "Salut"],
  );
  for (const row of Object.values(scenes).flat()) {
    const turns = conversation(lesson(row).text, "dialogue");
    assert.deepEqual(
      turns.map((t) => t.role),
      [0, 1, 0, 1],
    );
  }
});
