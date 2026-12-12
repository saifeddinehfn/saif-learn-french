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
