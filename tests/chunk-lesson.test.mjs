import test from "node:test";
import assert from "node:assert/strict";
import { validSection } from "../lib/chunk-lesson.mjs";
import { createCard, scheduleReview } from "../lib/learning.mjs";

const source="Tu abuses.";
const examples=["Tu abuses, là !","Tu abuses un peu.","Franchement, tu abuses.","Quand tu dis ça, tu abuses.","Tu abuses avec ces prix."].map(fr=>({fr,ar:"أنت تبالغ."}));
const whole=["Présent","Passé composé","Imparfait","Futur proche","Futur simple","Conditionnel"].map(tense=>({tense,fr:source,ar:"أنت تبالغ."}));
const construction={
  parts:[{fragment:source,fr:"Le sujet est « tu ».",ar:"الضمير هو الفاعل.",rows:whole}],
  whole,noteAr:"الفعل في الحاضر.",noteFr:"Le verbe est au présent.",
};
test("saved lesson survives export, reload, review and level changes",()=>{
  const card=createCard({front:source,back:source,notes:"mes notes",chunkLesson:{source,construction,examples}});
  const next=scheduleReview(JSON.parse(JSON.stringify(card)),"good");
  assert.deepEqual(createCard({...next,level:"B2"}).chunkLesson,{source,construction,examples});
  assert.equal(next.notes,"mes notes");
  assert.equal(next.reviews,1);
  assert.equal(createCard({...next,front:"Bonjour"}).chunkLesson,undefined);
  assert.equal(createCard({...next,chunkLesson:null}).notes,"mes notes");
});
test("incomplete tables cannot break examples or the old card",()=>{
  for(const broken of [null,{...construction,parts:[null]},{...construction,noteAr:"missing"},{...construction,whole:whole.slice(1)}]){
    const card=createCard({front:source,back:source,chunkLesson:{source,construction:broken,examples}});
    assert.equal(card.chunkLesson.construction,undefined);
    assert.deepEqual(card.chunkLesson.examples,examples);
  }
});
test("five distinct bilingual examples excluding original, meaning in Arabic",()=>{
  for(const bad of [examples.slice(1),Array(5).fill(examples[0]),[...examples.slice(1),{fr:"Tu abuses !",ar:"تبالغ"}],[...examples.slice(1),{fr:"Salut",ar:"hello"}]])
    assert.equal(validSection("examples",{examples:bad},source),false);
  assert.equal(validSection("meaning",{translation:"أنت تبالغ",tone:"عتاب",usage:"بين الأصدقاء"}),true);
  assert.equal(validSection("meaning",{translation:"أنت تبالغ"}),false);
});

test("older lessons remain readable while new ones need all beginner explanations",async()=>{
  const {guidedLesson,lessonSchemas}=await import("../lib/chunk-lesson.mjs");
  const pair={fr:"Tu parles à un ami.",ar:"تتحدث مع صديق."};
  const guided={...construction,scene:pair,spoken:pair,parts:construction.parts.map(p=>({...p,practice:pair,mistake:pair}))};
  assert.equal(guidedLesson(construction),false);
  assert.equal(guidedLesson(guided),true);
  assert.equal(guidedLesson({...guided,parts:[...guided.parts,...construction.parts]}),false);
  assert.ok(lessonSchemas.construction.parts.items.required.includes("practice"));
  const card=createCard({front:source,back:source,chunkLesson:{source,construction:guided}});
  assert.deepEqual(scheduleReview(card,"good").chunkLesson.construction,guided);
});
