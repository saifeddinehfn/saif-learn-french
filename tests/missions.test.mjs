import test from "node:test";
import assert from "node:assert/strict";
import {missions,localCues,mix,echoDeck,parseVerdict,readScores,nextMission,core} from "../lib/missions.mjs";
test("Each local scene accepts its examples, rejects empty input",()=>{
  assert.equal(new Set(missions.map(m=>m.id)).size,8);
  for(const m of missions){
    assert.equal(m.turns.length,3);
    for(const t of m.turns){
      assert.equal(localCues(t,t.example),2,t.example);
      assert.equal(localCues(t,""),0);
    }
  }
});
test("Scores ignore corrupt entries, route to new or weak scenes",()=>{
  assert.deepEqual(readScores('{"table":2,"train":9,"x":1}'),{table:2});
  assert.deepEqual(readScores("bad"),{});
  assert.equal(nextMission({table:3}).id,"train");
  assert.equal(nextMission({},"table").id,"train");
  assert.equal(parseVerdict({verdict:"yes",heardFr:"Bonjour"}),true);
  assert.equal(parseVerdict({verdict:"retry",heardFr:"Bonjour"}),false);
  for(const heardFr of ["","[silence]","[inaudible]"])assert.throws(()=>parseVerdict({verdict:"yes",heardFr}));
});
test("Echo recycles errors, adds a reviewed chunk and keeps repeated words",()=>{
  const card={reviews:1,front:"Je vais y penser.",back:"غادي نفكر"};
  const deck=echoDeck([{...card,suspended:true,front:"Je ne sais pas."},card],1,[core[0]]);
  assert.deepEqual(deck,[core[0],core[2],[card.front,card.back]]);
  assert.deepEqual(mix([]),[]);
  assert.deepEqual(mix(["je","je","vais"],()=>.99),["je","vais","je"]);
});
