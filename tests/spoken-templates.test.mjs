import test from "node:test";
import assert from "node:assert/strict";
import { templates, complete } from "../lib/spoken-templates.mjs";
import { models, searchKey } from "../lib/chunk-models.mjs";
import { createCard } from "../lib/learning.mjs";

test("1000 reusable constructions distinct from the original collection", () => {
  assert.equal(templates.length,1000);
  const old = new Set(models.map(m=>searchKey(m.front)));
  const frame = s => searchKey(s.replace(/\[.*?\]/g," "));
  const frames = new Set(models.slice(200).map(m=>frame(m.notes.split("بناء الجملة")[1].split("→")[0])));
  for(const m of templates) {
    assert.ok(!old.has(searchKey(m.front)),m.front);
    old.add(searchKey(m.front));
    assert.ok(!frames.has(frame(m.pattern)),m.pattern);
    frames.add(frame(m.pattern));
    assert.match(m.usage,/[ء-ي]/);
    assert.match(m.hint,/[ء-ي]/);
    assert.ok(m.notes.includes(m.usage) && m.notes.includes(m.hint));
    assert.ok(!m.notes.includes("undefined"));
    assert.match(m.back,/[ء-ي]/);
    assert.equal(complete(m.prefix,m.value,m.suffix,m.kind),m.front);
    assert.equal(createCard(m).notes,m.notes);
    assert.doesNotMatch(m.front,/[#~+=^*]/);
  }
});
test("fill in the slot and preserve fixed endings",()=>{
  assert.equal(templates[0].pattern,"Je viens de [infinitif].");
  assert.equal(complete("Je viens de ","arriver","."),"Je viens d’arriver.");
  assert.equal(complete("Je reviens de ","le marché",".","+"),"Je reviens du marché.");
  assert.equal(complete("Il va à ","les courses",".","+"),"Il va aux courses.");
});
