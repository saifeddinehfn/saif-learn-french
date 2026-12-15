import test from "node:test";
import assert from "node:assert/strict";
import { exercise, parseDraft } from "../lib/chatgpt.mjs";

test("ChatGPT drafts select only the requested fields and validate before use", () => {
  const card = exercise("card", "Je veux parler.", "B1");
  assert.match(card.prompt, /B1/);
  assert.match(card.prompt, /Je veux parler/);
  const expected = {corrected:"Je veux parler.", usage:"طلب", how:"فعل", time:"présent", pronunciation:"/ʒə/"};
  const response = JSON.stringify({...expected, id:"changed", level:"A1", cards:[]});
  assert.deepEqual(parseDraft(card, "```json\n"+response+"\n```"), expected);
  for (const bad of ["", "texte", "null", "{}", '{"corrected":"seul"}']) assert.throws(() => parseDraft(card, bad));
});
test("Single-field answers also accept plain text", () => {
  for (const task of ["passage", "pronunciation"]) {
    const spec = exercise(task, "voyage", "A2");
    assert.deepEqual(parseDraft(spec, "  test  "), {[task]:"test"});
    assert.throws(() => parseDraft(spec, "a".repeat(10001)));
  }
});
