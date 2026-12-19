import test from "node:test";
import assert from "node:assert/strict";
import {selectWords,rect,wordsOnPage} from "../lib/reader.mjs";
import {readPassage} from "../lib/gemini.mjs";

test("a pen drag selects words across lines in either direction",()=>{
  const ctx={save(){},restore(){},measureText:s=>({width:s.length})};
  const words=wordsOnPage([
    {str:"Vous avez",width:90,transform:[10,0,0,10,10,20]},
    {str:"une minute ?",width:120,transform:[10,0,0,10,10,40]}
  ],{width:200,height:200,scale:1},(_,m)=>m,ctx);
  const start={x:.34,y:.08},end={x:.31,y:.18};
  for(const [a,b] of [[start,end],[end,start]]){
    assert.deepEqual(selectWords(words,a,b).map(w=>w.text),["avez","une","minute"]);
    assert.deepEqual(rect(a,b),rect(start,end));
  }
  assert.equal(selectWords(words,start,start)[0].text,"avez");
  assert.deepEqual(selectWords(words,start,{x:1,y:1}),[]);
});
test("reading sends only the chosen passage or cropped scan and separates language modes",async t=>{
  const requests=[];
  t.mock.method(globalThis,"fetch",async(_,req)=>{
    const body=JSON.parse(req.body);
    requests.push(body);
    const keys=body.generationConfig.responseSchema.required;
    const text=JSON.stringify(Object.fromEntries(keys.map(key=>[key,"texte"])));
    return Response.json({candidates:[{content:{parts:[{text}]}}]});
  });
  const image="data:image/png;base64,QUJD";
  await readPassage("demo",{text:"Ça marche ?",level:"A2",french:true,image});
  await readPassage("demo",{text:"",level:"B1",french:false,image});
  const [sense,usage]=requests;
  assert.equal(sense.contents[0].parts.length,1);
  assert.match(sense.systemInstruction.parts[0].text,/Aucune traduction/);
  assert.deepEqual(sense.generationConfig.responseSchema.required,["quote","senseFr","exampleFr"]);
  assert.equal(usage.contents[0].parts[1].inlineData.data,"QUJD");
  assert.match(usage.systemInstruction.parts[0].text,/arabe standard moderne/);
  assert.ok(usage.generationConfig.responseSchema.required.includes("usageAr"));
});
