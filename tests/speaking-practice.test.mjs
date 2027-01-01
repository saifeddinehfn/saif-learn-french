import test from "node:test";
import assert from "node:assert/strict";
import {reflexDeck,loadCorrections,debates} from "../lib/speaking-practice.mjs";
const card=id=>({id,front:"Phrase "+id,back:"جملة "+id,reviews:1});
test("Reflex uses only studied short translated cards and never modifies the schedule",()=>{
  const cards=[card(1),{...card(2),reviews:0},{...card(3),suspended:true},{...card(4),back:"English"},{...card(5),front:"a".repeat(141)},{...card(6),back:"جملة Phrase 6"}];
  const original=structuredClone(cards);
  assert.deepEqual(reflexDeck(cards,[2,3]).map(c=>c.id),[1]);
  assert.deepEqual(cards,original);
});
test("Latest series then difficult cards come first, without duplicates or more than ten",()=>{
  const cards=Array.from({length:25},(_,i)=>card(i));
  cards[20].retryChunk=true;
  cards.push({...card(21),id:50});
  const deck=reflexDeck(cards,[21],()=>0.99);
  assert.deepEqual(deck.slice(0,2).map(c=>c.id),[21,20]);
  assert.equal(new Set(deck.map(c=>c.answer)).size,10);
  assert.equal(deck.length,10);
});
test("Notebook tolerates damaged local data and limits saved entries",()=>{
  assert.deepEqual(loadCorrections("invalid"),[]);
  assert.deepEqual(loadCorrections('[null,{"before":0}]'),[]);
  const item={before:"Je va",after:"Je vais",why:"Conjugaison"};
  assert.equal(loadCorrections(JSON.stringify(Array(33).fill(item))).length,30);
  assert.equal(new Set(debates.map(x=>x[0])).size,12);
});
