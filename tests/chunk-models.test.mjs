import test from "node:test";
import assert from "node:assert/strict";
import { models, searchKey } from "../lib/chunk-models.mjs";
import { createCard, computeDue, scheduleReview } from "../lib/learning.mjs";

test("4,000 unique spoken French models with Arabic translations and usage notes", () => {
  assert.equal(models.length, 4000);
  for (const field of ["front","back"]) {
    assert.equal(new Set(models.map(m => searchKey(m[field]))).size, 4000);
  }
  for (const m of models) {
    assert.match(m.front, /[.?!]$/);
    assert.match(m.back, /[\u0621-\u064a]/);
    assert.match(m.notes, /Contexte d’utilisation[\s\S]+بناء الجملة/);
    assert.doesNotMatch(m.front+m.back+m.notes, /[~@#%]|undefined/);
    assert.doesNotMatch(m.front, / (de le|de les|à le|à les) |d’essayer d’essayer| de [aeiouéè]/);
    const card = createCard(m, 100);
    assert.equal(card.front, m.front);
    assert.equal(card.back, m.back);
    assert.equal(card.notes, m.notes);
  }
});
test("French and Arabic lookup, adding and scheduling a model", () => {
  assert.equal(searchKey("Ça va ?"),"ca va");
  assert.equal(searchKey("أُحِبّ"),searchKey("احب"));
  const card = createCard(models[0], 100);
  assert.equal(computeDue([card],100).length,1);
  assert.equal(computeDue([scheduleReview(card,"good",100)],100).length,0);
});

test("progressive catalog exceeds both targets without repeated French examples or models", async () => {
  const { chunkCatalog: [expressions, constructions] } = await import("../lib/chunk-catalog.mjs");
  assert.ok(expressions.length > 4000);
  assert.ok(constructions.length > 1000);
  const entries = [...expressions, ...constructions];
  assert.equal(new Set(entries.map(entry => entry.key)).size, entries.length);
  assert.equal(new Set(constructions.map(entry => entry.family)).size, constructions.length);
  for (const group of [expressions, constructions]) {
    assert.equal(group[0].level, "A1");
    assert.ok(group.at(-1).difficulty > group[0].difficulty);
    group.forEach((entry, i) => {
      if (i) assert.ok(entry.difficulty >= group[i - 1].difficulty);
      for (const field of ["usage", "how", "time"]) {
        assert.match(entry[field], /[ء-ي]/u);
        assert.doesNotMatch(entry[field], /undefined/);
      }
      assert.equal(entry.back, undefined);
    });
  }
  assert.match(constructions.find(entry => entry.front === "Je viens de rentrer.").time, /passé récent/);
  assert.match(expressions.find(entry => entry.front === "J’ai un problème avec la livraison.").time, /présent/);
});

test("new guidance keeps the three headings and can preserve older notes", async () => {
  const { chunkNotes, readChunkNotes } = await import("../lib/chunk-guidance.mjs");
  const structured = { usage: "موقف السؤال.\n\nسؤال متابعة.", how: "ابدأ بضمير.", time: "الحاضر." };
  const older = "Commentaire précédent.";
  assert.deepEqual(readChunkNotes(chunkNotes(structured, older)), { ...structured, previous: older });
  assert.deepEqual(readChunkNotes(older), { previous: older });
  assert.deepEqual(readChunkNotes(chunkNotes(structured) + "\n\nExemple\nJe peux entrer ?"), structured);
});
