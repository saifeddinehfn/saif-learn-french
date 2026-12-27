import {test} from "node:test";
import assert from "node:assert/strict";
import {classify,askTeacher,conjugate,tenses} from "../lib/gemini.mjs";

function mock(t,reply){
  t.mock.method(globalThis,"fetch",async (url,{body})=>{
    const text=JSON.stringify(reply(JSON.parse(body)));
    return Response.json({candidates:[{content:{parts:[{text}]}}]});
  });
}
test("Classification preserves order and rejects invalid levels",async t=>{
  mock(t,body=>{
    const input=JSON.parse(body.contents[0].parts[0].text);
    assert.deepEqual(Object.keys(input),["p0","p1"]);
    return {p1:"C2",p0:input.p0==="Bonjour"?"A1":"Z9"};
  });
  assert.deepEqual(await classify("test",["Bonjour","Une litote"]),["A1","C2"]);
  await assert.rejects(classify("test",["bad","ok"]),/incomplet/);
});
test("Bilingual mode requires both languages",async t=>{
  mock(t,()=>({reply:"Une action",replyAr:"missing"}));
  await assert.rejects(askTeacher("test",{},"Pourquoi ?",[],"both"),/arabe/);
});
test("Every tense has forms, bilingual usage and a translated example",async t=>{
  const names=Object.values(tenses).flat();
  assert.equal(names.length,16);
  mock(t,body=>{
    const {verb,temps}=JSON.parse(body.contents[0].parts[0].text);
    assert.deepEqual(Object.values(temps),names);
    return {infinitive:verb,...Object.fromEntries(Object.keys(temps).map(id=>[id,{
      forms:"je me lève",useFr:"Maintenant",useAr:"الآن",example:"Je me lève.",translation:verb==="bad"?"":"أنهض."
    }]))};
  });
  assert.equal((await conjugate("test","se lever")).rows.length,names.length);
  await assert.rejects(conjugate("test","bad"),/incomplet/);
});
