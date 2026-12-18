import test from 'node:test';
import assert from 'node:assert/strict';
import {scenes,lesson,splitSpeech,compareWords} from '../lib/oral-training.mjs';
test("each oral level includes complete listening, detail and production tasks",()=>{
 assert.deepEqual(Object.keys(scenes),["A1","A2","B1","B2","C1","C2"]);
 for(const [level,rows] of Object.entries(scenes)){
  assert.ok(rows.length>=3);
  for(const row of rows){
   const {text,checks,task}=lesson(row);
   assert.ok(task&&text.split("\n").length>=4);
   for(const check of checks){
    assert.equal(new Set(check).size,4);
    assert.ok(check.every(Boolean));
   }
   assert.equal(splitSpeech(text,level).join(" "),text.replace(/\s+/g," "));
  }
 }
});
test("dictation tolerates punctuation and typography, but keeps accents",()=>{
 assert.ok(compareWords("Où est l’arrêt ?","où est l'arrêt"));
 assert.ok(!compareWords("ou","où"));
 assert.ok(!compareWords("",""));
});
test("custom text without punctuation stays in short clips",()=>{
 const words=Array(61).fill("salut").join(" ");
 const clips=splitSpeech(words,"A1");
 assert.ok(clips.every(c=>c.split(" ").length<=6));
 assert.equal(clips.join(" "),words);
});
