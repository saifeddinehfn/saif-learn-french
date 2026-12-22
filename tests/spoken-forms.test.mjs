import test from "node:test";
import assert from "node:assert/strict";
import { forms, validForms } from "../lib/spoken-forms.mjs";
import { createCard, scheduleReview } from "../lib/learning.mjs";
import { spokenForms } from "../lib/gemini.mjs";

const rows = Object.fromEntries(forms.map(([id]) => [id, { fr:"On rentre.", ar:"نعود." }]));

test("all 20 examples survive a review, partial and malformed sets are rejected", () => {
  assert.equal(Object.keys(rows).length, 20);
  const card = createCard({front:"On rentre.",back:"On rentre.",spokenForms:rows});
  assert.deepEqual(scheduleReview(card,"good").spokenForms, rows);
  assert.equal(validForms({...rows, near:undefined}), null);
  assert.equal(validForms({...rows, priorSubj:{fr:"نعود", ar:"نعود"}}), null);
});

test("one structured Gemini request covers every construction and separates user context", async t => {
  const mock = t.mock.method(globalThis,"fetch",async (_, req) => {
    const body = JSON.parse(req.body);
    assert.deepEqual(JSON.parse(body.contents[0].parts[0].text),{phrase:"On rentre.",contexte:"En famille"});
    const schema = body.generationConfig.responseSchema;
    assert.deepEqual(schema.required,Object.keys(rows));
    assert.deepEqual(schema.properties.future.required,["fr","ar"]);
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(rows)}]}}]});
  });
  assert.deepEqual(await spokenForms("mock","On rentre.","En famille"),rows);
  assert.equal(mock.mock.callCount(),1);
});
