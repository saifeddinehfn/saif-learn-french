import test from "node:test";
import assert from "node:assert/strict";
import {point,draw,segment,samples,eraseAlong} from "../lib/ink.mjs";

function recorder(){
  const ops=[];
  return {ops,beginPath(){},moveTo(...p){ops.push(["start",...p]);},
    quadraticCurveTo(...p){ops.push(["curve",...p]);},lineTo(...p){ops.push(["line",...p]);},
    stroke(){ops.push(["width",this.lineWidth]);}};
}
test("continuous midpoint curves, exact endpoint, old drafts and PNG replay",()=>{
  const ctx=recorder(),line=[[0,0],[10,20],[30,12,4]];
  draw(ctx,line);
  assert.deepEqual(ctx.ops[1],["curve",0,0,5,10]);
  assert.deepEqual(ctx.ops[3],["start",5,10]);
  assert.deepEqual(ctx.ops[7],["curve",30,12,30,12]);
  const live=recorder();
  segment(live,line.slice(0,2),0);
  segment(live,line,1);
  segment(live,line,2,true);
  assert.deepEqual(live.ops,ctx.ops);
  const dot=recorder();
  draw(dot,[[8,10]]);
  assert.equal(dot.ops[1][0],"line");
});
test("subpixel precision and gradual pen pressure changes, mouse fallback",()=>{
  const box={left:10,top:20,width:480,height:180};
  const e={clientX:51.125,clientY:25.75,pointerType:"pen",pressure:0.1};
  const p=point(e,box,960,360);
  assert.deepEqual(p,[82.25,11.5,2.12]);
  assert.equal(point(e,box,960,360,p),null);
  const next=point({...e,clientX:55,pressure:1},box,960,360,p);
  assert.ok(next[2]>p[2] && next[2]<5);
  assert.equal(point({...e,pointerType:"mouse"},box,960,360)[2],3.4);
});
test("coalesced samples keep the final position and work without the API",()=>{
  const a={clientX:1,clientY:1},b={clientX:2,clientY:2};
  assert.deepEqual(samples(a),[a]);
  const e={...b,getCoalescedEvents:()=>[a]};
  assert.deepEqual(samples(e),[a,e]);
  assert.deepEqual(samples({...b,getCoalescedEvents:()=>[a,b]}),[a,b]);
});
test("drag eraser catches sparse intersecting strokes without touching distant marks",()=>{
  const ink=[[[0,50],[100,50]],[[120,30]]];
  assert.deepEqual(eraseAlong(ink,[50,0],[50,100]),[ink[1]]);
  assert.equal(eraseAlong(ink,[0,0],[2,0]),ink);
  assert.equal(ink.length,2);
});
