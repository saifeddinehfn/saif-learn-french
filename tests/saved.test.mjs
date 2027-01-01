import test from "node:test";
import assert from "node:assert/strict";
import {sessionOrder,chunkPlan,rateChunk} from "../lib/chunk-plan.mjs";
import {sentences,splitPlan,separateCards} from "../lib/sentences.mjs";
import {writingPlan} from "../lib/writing.mjs";
import {createCard} from "../lib/learning.mjs";

const t=Date.now();
const fresh=(front,i)=>createCard({front,back:"Sens",id:String(i)},t);

test("split preserves first review and level, isolates meaning, removes repeated sentences",()=>{
  assert.deepEqual(sentences("M. Blanc arrive. Il est 8 h 30 !"),["M. Blanc arrive.","Il est 8 h 30 !"]);
  assert.equal(sentences("J’ai 3.50 euros, et toi ?").length,1);
  const cards=["On part ? Ça te va ?","Ça te va ?","Bonjour. Bonsoir !"].map(fresh);
  Object.assign(cards[0],{reviews:2,memoryStep:1,level:"C1",notes:"old"});
  const plan=splitPlan(cards);
  assert.equal(plan.sources.length,2);
  assert.throws(()=>separateCards(cards,plan,[]));
  const result=separateCards(cards,plan,["هل نذهب؟","مرحبا","مساء الخير"],t);
  assert.deepEqual(result.map(c=>c.front),["On part ?","Ça te va ?","Bonjour.","Bonsoir !"]);
  assert.equal(result[0].id,cards[0].id);
  assert.equal(result[0].memoryStep,1);
  assert.equal(result[0].level,"C1");
  assert.equal(result[3].reviews,0);
  assert.equal(result[3].back,"مساء الخير");
  assert.equal(splitPlan(result).sources.length,0);
  assert.equal(cards[0].notes,"old");
});

test("random sessions are stable while rating and never bypass reviews or daily limit",()=>{
  const cards=Array.from({length:30},(_,i)=>fresh("Phrase "+i,i));
  const ranks=sessionOrder(cards,()=>0);
  const first=chunkPlan(cards,null,t,ranks).available;
  assert.equal(first.length,10);
  assert.notEqual(first[0].id,"0");
  assert.deepEqual(chunkPlan(cards,null,t+6000,ranks).available,first);
  let s={cards};
  for(const card of first)s=rateChunk(s,card,"easy",t,ranks);
  assert.equal(s.chunkBatch.ids.length,10);
  assert.equal(chunkPlan(s.cards,s.chunkBatch,t,ranks).available.length,0);
  const old={...cards[28],reviews:1,interval:1};
  const mixed=[...cards.slice(0,28),old];
  assert.deepEqual(chunkPlan(mixed,null,t,ranks).available,[old]);
});

test("previous ten-copy progress is credited and never produces a negative lock",()=>{
  const batch={ids:["a","b"],copies:[10,3],paragraph:{done:5,text:"Ancien texte."}};
  const w=writingPlan([{id:"a"},{id:"b"}],batch);
  assert.equal(w.remaining,2);
  assert.equal(w.paragraph.done,2);
  assert.deepEqual(batch.copies,[10,3]);
});

test("local audio serializes requests and renews its worker during long batches",async t=>{
  const {localVoice}=await import("../lib/local-voice.mjs");
  const original=globalThis.Worker;
  let count=0;
  t.mock.timers.enable({apis:["setTimeout"]});
  try{
    globalThis.Worker=class{
      constructor(){count++;}
      postMessage({id}){queueMicrotask(()=>this.onmessage({data:{id,wav:new ArrayBuffer(120)}}));}
      terminate(){}
    };
    const voices=await Promise.all(Array.from({length:132},(_,i)=>localVoice("Exemple "+i)));
    assert.equal(count,11);
    assert.ok(voices.every(blob=>blob.size===120 && blob.type==="audio/wav"));
    t.mock.timers.tick(31000);
  }finally{globalThis.Worker=original;}
});
