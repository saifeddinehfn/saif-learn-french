import test from "node:test";
import assert from "node:assert/strict";
import { assemble, oralCatalog } from "../lib/oral.mjs";
import { searchKey } from "../lib/chunk-text.mjs";

test("4,000 distinct examples, indexed by goal and situation, A1–C1", () => {
  const keys = new Set(), uses = new Set(), patterns = new Set();
  for (const level of ["A1", "A2", "B1", "B2", "C1"]) {
    const [examples, models] = oralCatalog(level);
    assert.equal(examples.length, 800);
    for (const row of examples) {
      assert.equal(row.level, level);
      assert.equal(row.front, assemble(row, row.value));
      assert.match(row.front, /^[A-ZÀ-Ü].*[.?!]$/u);
      assert.doesNotMatch(row.front, /undefined|_| {2}|\bsi il| (de|à) les? |\b(?:que|de) [aéeiou]/iu);
      assert.ok(row.cue && row.time && row.topic && row.slot);
      keys.add(row.key);
      uses.add(searchKey(row.cue + " " + row.value));
    }
    for (const model of models) {
      assert.equal(model.level, level);
      patterns.add(model.label);
      assert.equal(examples.filter(x => x.label === model.label).length, model.values.length);
      for (const word of model.values) assert.ok(keys.has(searchKey(assemble(model, word))));
    }
  }
  assert.equal(keys.size, 4000);
  assert.equal(uses.size, 4000);
  assert.equal(patterns.size, 424);
  assert.ok(oralCatalog("C2").flat().every(x => x.level === "C2"));
});

test("elision and contractions in oral practice", () => {
  for (const [prefix, value, result] of [
    ["Je viens de ", "arriver", "Je viens d’arriver"],
    ["Si ", "il pleut", "S’il pleut"],
    ["Je pense que ", "on peut", "Je pense qu’on peut"],
    ["Je vais à ", "le marché", "Je vais au marché"],
    ["Je parle de ", "les enfants", "Je parle des enfants"],
  ]) assert.equal(assemble({prefix, suffix:""}, value), result);
});

test("every example has a full Arabic meaning, a dialogue and a reusable alternative", async () => {
  const { chunkNotes, readChunkNotes } = await import("../lib/chunk-guidance.mjs");
  for (const level of ["A1", "A2", "B1", "B2", "C1"]) {
    const [rows] = oralCatalog(level);
    const meanings = new Map(rows.map(row => [row.front, row.meaning]));
    for (const row of rows) {
      const notes = chunkNotes(row);
      assert.ok(notes.length < 8000);
      assert.doesNotMatch(notes, /undefined|[_%]|خلي القالب/);
      const saved = readChunkNotes(notes);
      for (const key of ["meaning", "usage", "how", "time", "variantMeaning"])
        assert.match(saved[key], /\p{Script=Arabic}/u);
      for (const key of ["before", "after", "variant"]) assert.match(saved[key], /[a-z]/i);
      assert.notEqual(saved.variant, row.front);
      assert.equal(saved.variantMeaning, meanings.get(saved.variant));
    }
  }
});
