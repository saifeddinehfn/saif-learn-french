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
test("iPad stylus touch bridges interrupted pointer stream without splitting a letter",()=>{
  const {fire,paper,events}=setup();
  const stylus=(type,x,timeStamp,id=77)=>fire(type,"",0,paper,{timeStamp,changedTouches:[{touchType:"stylus",identifier:id,target:paper,clientX:x,clientY:50,force:.4}]});
  fire("pointerdown","pen",4,paper);
  stylus("touchstart",12,0);
  fire("pointermove","pen",4,paper,{timeStamp:10});
  stylus("touchmove",13,11);
  fire("pointercancel","pen",4,paper);
  stylus("touchmove",17,20);
  stylus("touchmove",19,24);
  stylus("touchend",20,27);
  assert.deepEqual(events,["start","move","move","move","finish"]);
});
test("touch-only stylus and stalled pointer work without interpreting hovering or palm motion as strokes",()=>{
  const {fire,paper,events}=setup();
  const touch=(type,timeStamp)=>fire(type,"",0,paper,{timeStamp,changedTouches:[{touchType:"stylus",identifier:7,target:paper}]});
  fire("pointermove","pen",4,paper,{buttons:0,pressure:0});
  touch("touchstart",1);touch("touchmove",4);touch("touchend",6);
  fire("pointerdown","pen",4,paper);
  touch("touchstart",9);touch("touchmove",60);touch("touchend",70);
  fire("pointerup","pen",4,paper);
  assert.deepEqual(events,["start","move","finish","start","move","finish"]);
});
