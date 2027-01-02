import test from "node:test";
import assert from "node:assert/strict";
import {phase,due,transition,turnsOf,script,measuredSeconds,checkScene} from "../lib/pratique.mjs";
import {generatePractice} from "../lib/gemini.mjs";
const lines=["Tu as une minute ?","Oui, bien sûr.","Tu peux m’aider ?","Avec plaisir !"].map(fr=>({fr,ar:"معنى",usage:"استعمال"}));
const questions=[0,1,2].map(correct=>({ask:"شنو وقع؟",options:["دار","مدرسة","سوق"],correct}));
const item={lines,questions,id:"a",level:"A2",topic:"Au café",register:"Courant"};
const start={type:"start",item};
const now=Date.UTC(2027,0,2,14),day=86400000;
test("one locked scene, 5+5 listens, mandatory quiz, 5+5 shadowing, copy and accent-sensitive dictation",()=>{
  let b=transition(undefined,start);
  const send=e=>b=transition(b,{id:"a",now,...e});
  for(let i=0;i<20;i++){
    b=JSON.parse(JSON.stringify(b));
    assert.equal(transition(b,start),b);
    assert.equal(transition(b,{type:"copy",id:"a"}),b);
    assert.equal(transition(b,{type:"ended",id:"wrong",at:i}),b);
    if(i===10){
      assert.equal(phase(b.current),2);
      send({type:"ended",at:i});
      assert.equal(b.current.plays,10);
      for(let j=0;j<3;j++){
        send({type:"answer",choice:(j+1)%3,at:j});
        assert.equal(b.current.answers,j);
        send({type:"answer",choice:j,at:j});
      }
    }
    assert.equal(phase(b.current),[0,1,3,4][Math.floor(i/5)]);
    send({type:"ended",at:i});send({type:"ended",at:i});
    assert.equal(b.current.plays,i+1);
  }
  assert.equal(phase(b.current),5);
  const original=script(item);
  send({type:"dictation",original});
  assert.equal(phase(b.current),5);
  send({type:"copy"});
  for(const wrong of ["[?]",original.replace("sûr","sur"),"Tu as une minute ?"]){
    send({type:"dictation",original:wrong});
    assert.equal(phase(b.current),6);
    assert.equal(transition(b,start),b);
  }
  send({type:"dictation",original:original.replace("’","'")});
  assert.equal(b.current,null);
  assert.equal(b.archive.length,1);
  assert.equal(due(b.archive[0],now),false);
  for(const n of [1,7,30]){
    assert.equal(due(b.archive[0],now+day*(n-1)),false);
    assert.equal(due(b.archive[0],now+n*day),true);
    send({type:"review",now:now+n*day});
    assert.equal(due(b.archive[0],now+n*day),false);
  }
  assert.equal(due(b.archive[0],now+day*100),false);
  assert.equal(transition(b,start).current.plays,0);
});
test("French scene and Darija questions validated, two distinct roles",async t=>{
  t.mock.method(globalThis,"fetch",async (_,opts)=>{
    const payload=JSON.parse(opts.body);
    assert.equal(JSON.parse(payload.contents[0].parts[0].text).register,"Courant");
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({lines,questions})}]}}]});
  });
  assert.deepEqual(await generatePractice("mock",item),{lines,questions});
  assert.deepEqual(turnsOf(item).map(x=>x.role),[0,1,0,1]);
  for(const change of [{questions:[]},{lines:[]},{lines:[...lines,{fr:"tu ".repeat(80),ar:"نعم",usage:"الشرح"}]},
    {questions:[...questions.slice(0,2),{...questions[0],correct:3}]}])assert.throws(()=>checkScene({...item,...change}));
});
test("measure actual audio, reject invalid or longer than one minute",async()=>{
  let duration=60;
  globalThis.window={OfflineAudioContext:class { async decodeAudioData(){return {duration};} }};
  try{
    assert.equal(await measuredSeconds(new Blob()),60);
    for(duration of [0,NaN,60.001,75])await assert.rejects(measuredSeconds(new Blob()));
  }finally{delete globalThis.window;}
});
