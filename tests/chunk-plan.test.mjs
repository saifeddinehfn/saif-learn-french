import {test} from "node:test";
import assert from "node:assert/strict";
import {chunkPlan, gradeChunk, rateChunk} from "../lib/chunk-plan.mjs";
import {createCard, DAY_MS as day} from "../lib/learning.mjs";
import {advanceWriting,writingPlan} from "../lib/writing.mjs";
function writeAll(s){
  for(;;){
    const w=writingPlan(s.cards,s.chunkBatch);
    const task=w.reviews[0]||w.today.find(x=>x.done<x.goal);
    if(!task)return;
    s.chunkBatch=advanceWriting(s.chunkBatch,{...task,id:task.card.id,until:s.chunkBatch.until});
  }
}
const t = Date.UTC(2026,0,1);
const fresh = i => createCard({id:String(i),front:"Phrase "+i,back:"Sens "+i},t);
const deck = n => ({cards:Array.from({length:n},(_,i)=>fresh(i))});
const plan = (state,now) => chunkPlan(state.cards,state.chunkBatch,now);
const answer = (state,now,rating="easy") => rateChunk(state,plan(state,now).available[0],rating,now);

test("ten across levels, reload, deletion, midnight and the exact 24-hour boundary",()=>{
  let s=deck(25);
  for(let i=0;i<10;i++) s=answer(s,t+i);
  s=JSON.parse(JSON.stringify(s));
  assert.equal(plan(s,t+day+8).available.length,9);
  assert.equal(rateChunk(s,s.cards[10],"easy",t+day+8),s);
  s.cards.splice(9,1);
  for(let i=0;i<9;i++) s=answer(s,t+day+8);
  assert.equal(plan(s,t+day+8).available.length,0);
  assert.equal(plan(s,t+day+9).available.length,0);
  writeAll(s);
  assert.equal(plan(s,t+day+9).available.length,10);
});

test("long-term, two days, yesterday, then new cards even after a missed week",()=>{
  let s=deck(15);
  [1,2,5].forEach((step,i)=>Object.assign(s.cards[i],{reviews:5,interval:1,memoryStep:step}));
  for(const id of ["2","1","0","3"]){
    if(id==="3"){
      assert.equal(plan(s,t+7*day).toWrite,3);
      writeAll(s);
    }
    assert.equal(plan(s,t+7*day).available[0].id,id);
    s=answer(s,t+7*day);
  }
  assert.equal(plan(s,t+7*day).available.length,9);
});

test("failed long-term recalls lock fresh cards and schedule tomorrow on success",()=>{
  for(const grade of ["hard","again"]){
    let s=deck(3);
    Object.assign(s.cards[0],{reviews:9,memoryStep:6,interval:16});
    s=answer(s,t,grade);
    const retry=plan(s,t).next;
    assert.equal(plan(s,t).available.length,0);
    assert.equal(rateChunk(s,s.cards[1],"easy",t),s);
    assert.equal(plan(s,t).firstDue,retry.dueAt);
    s=answer(s,retry.dueAt,"good");
    assert.equal(s.cards[0].dueAt,retry.dueAt+day);
    assert.equal(plan(s,retry.dueAt).toWrite,1);
    writeAll(s);
    assert.equal(plan(s,retry.dueAt).available[0].id,"1");
  }
});

test("first learning pass cannot release an eleventh card, even after a break",()=>{
  let s=deck(12);
  for(let i=0;i<10;i++) s=answer(s,t,"good");
  assert.equal(plan(s,t).available.length,0);
  for(let i=0;i<10;i++) s=answer(s,t+day*2,"good");
  assert.equal(plan(s,t+day*2).available.length,0);
  assert.equal(plan(s,t+day*3).counts[2],10);
});

test("normal recalls follow the year plan, annual repetition and easy acceleration",()=>{
  let c=gradeChunk(fresh(0),"easy",t);
  for(const days of [1,2,4,7,14,30,60,90,180,365,730]){
    assert.equal(c.dueAt,t+days*day);
    if(days===4) assert.equal(gradeChunk(c,"easy",c.dueAt).dueAt,t+14*day);
    c=gradeChunk(createCard(c), "good", c.dueAt);
  }
});

test("legacy cards, stale clicks, suspended cards and partial decks",()=>{
  let s=deck(3);
  Object.assign(s.cards[0],{reviews:8,interval:30,dueAt:t+1});
  s.cards[1].suspended=true;
  const old=s.cards[2];
  assert.equal(plan(s,t).available.length,1);
  assert.equal(rateChunk(s,old,"easy",t+1),s);
  s=answer(s,t+1);
  writeAll(s);
  s=answer(s,t+1);
  assert.equal(rateChunk(s,old,"easy",t+1),s);
  assert.equal(s.chunkBatch.ids.length,1);
});
