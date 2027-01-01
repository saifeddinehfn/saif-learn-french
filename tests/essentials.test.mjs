import test from "node:test";
import assert from "node:assert/strict";
import {scenes,choices,grade,suggest,restorePractice} from "../lib/essentials.mjs";
import {challengeDay} from "../lib/routine.mjs";
test("Each exchange has distinct meaning choices, two responses and a transfer prompt",()=>{
  assert.equal(new Set(scenes.map(s=>s.id)).size,16);
  for(const scene of scenes){
    for(const value of Object.values(scene))assert.ok(value.length);
    const opts=choices(scene,0);
    assert.equal(new Set(opts).size,3);
    assert.deepEqual(new Set(opts),new Set(scene.options));
    assert.ok(opts.every(v=>/\p{Script=Arabic}/u.test(v)));
  }
});
test("Hesitations come back the following day, then unseen and least recent scenes",()=>{
  const first=suggest({},10);
  const log=grade({},first.id,10,true);
  assert.notEqual(suggest(log,10).id,first.id);
  assert.equal(suggest(log,11).id,first.id);
  const mastered=grade(log,first.id,11,false);
  assert.equal(mastered[first.id].count,2);
  assert.notEqual(suggest(mastered,12).id,first.id);
  const completed=scenes.reduce((out,s,i)=>grade(out,s.id,i,false),{});
  assert.equal(suggest(completed,100).id,first.id);
  assert.notEqual(suggest(completed,100,first.id).id,first.id);
  assert.deepEqual(restorePractice("{"),{});
  assert.deepEqual(restorePractice(JSON.stringify({...log,other:"ignore"})),log);
});
test("Weekly activities continue beyond day 400",()=>{
  assert.ok(challengeDay("2025-01-01","2027-01-01")>400);
});
