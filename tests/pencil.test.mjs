import test from "node:test";
import assert from "node:assert/strict";
import {watchPencil} from "../lib/pencil.mjs";
import {samples} from "../lib/ink.mjs";

function setup(){
  const listeners=new Map(),paper={},button={},events=[];
  const win={addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
  const clean=watchPencil(win,paper,Object.fromEntries(["start","move","finish","cancel"].map(k=>[k,()=>events.push(k)])));
  function fire(type,pointerType="touch",pointerId=2,target=button,extra={}){
    let stopped=false;
    listeners.get(type)?.({type,pointerId,pointerType,target,detail:1,stopImmediatePropagation(){stopped=true;},...extra});
    return stopped;
  }
  return {fire,paper,button,clean,listeners,events};
}
test("Pencil blocks palm taps during writing and just after, preserves deliberate inputs",()=>{
  const {fire,paper,button,clean,listeners}=setup();
  fire("pointerdown","pen",1,paper);
  assert.ok(fire("pointerdown"));
  assert.ok(fire("pointerup"));
  assert.ok(fire("click"));
  fire("pointerup","pen",1,paper);
  assert.ok(fire("pointerdown"));
  assert.equal(fire("click","",0,button,{detail:0}),false);
  fire("pointerdown","pen",1);
  assert.equal(fire("click","pen",1),false);
  clean();assert.equal(listeners.size,0);
});
test("blur recovers controls, large contacts ignored and normal taps allowed",()=>{
  const {fire,paper,button,events}=setup();
  fire("pointerdown","pen",1,paper);
  fire("blur");
  assert.deepEqual(events,["start","cancel"]);
  assert.ok(fire("pointerdown","touch",2,button,{width:60}));
  assert.ok(fire("pointerup"));
  assert.ok(fire("click"));
  assert.equal(fire("pointerdown"),false);
  assert.equal(fire("click"),false);
});
test("a rejected coalesced sample still renders the current point",()=>{
  const event={getCoalescedEvents(){throw Error("unavailable");}};
  assert.deepEqual(samples(event),[event]);
});
