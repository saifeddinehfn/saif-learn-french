import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {LearningAccount} from "../worker/index.mjs";
import {share} from "../worker/share.mjs";
import {matchesWriting,containsAll,advanceWriting,writingPlan} from "../lib/writing.mjs";
import {writingDialogue} from "../lib/gemini.mjs";
import {dayKey, DAY_MS,createCard} from "../lib/learning.mjs";
import {rateChunk,chunkPlan} from "../lib/chunk-plan.mjs";

test("restart only once, retain the 131 originals, other activities and backup across refresh",async()=>{
  const db=new DatabaseSync(":memory:");
  const storage={sql:{exec(q,...args){
    const st=db.prepare(q);
    return q.startsWith("SELECT")?{toArray:()=>st.all(...args)}:{rowsWritten:st.run(...args).changes};
  }},transactionSync(fn){db.exec("BEGIN");try{fn();db.exec("COMMIT");}catch(e){db.exec("ROLLBACK");throw e;}}};
  const obj=new LearningAccount({storage});
  const fetch=(url,opts)=>obj.fetch(new Request(url,opts));
  const env={ACCOUNTS:{idFromName:x=>x,get:()=>({fetch})}};
  const state={start:"2026-12-09",days:{yesterday:{memo:"ok"}},books:[{name:"book"}],chunkBatch:{ids:["3"]},
    cards:Array.from({length:131},(_,i)=>({id:String(i),front:"Phrase "+i,back:"معنى",notes:"notes",
      reviews:5,memoryStep:4,lapses:2,retryChunk:true,learningStep:1,dueAt:9999999999999}))};
  await fetch("https://internal/progress",{method:"PUT",body:JSON.stringify({state,version:0})});
  const call=async (body,vars=env)=>share(new Request("https://saif-flash-cards.saifedhfn1999.workers.dev/api/share/progress",
    body?{method:"PUT",body:JSON.stringify(body)}:{}),vars);
  assert.equal((await (await call(null,{...env,ISOLATED_PREVIEW:"1"})).json()).version,1);
  const reset=await (await call()).json();
  assert.equal(reset.version,2);
  assert.equal(reset.state.start,dayKey(reset.state.reviewEpoch));
  assert.deepEqual(reset.state.books,state.books);
  assert.deepEqual(reset.state.days,state.days);
  assert.equal(reset.state.chunkBatch,undefined);
  assert.equal(reset.state.cards.length,131);
  for(const [i,c] of reset.state.cards.entries()){
    assert.equal(c.front,state.cards[i].front);
    assert.equal(c.back,state.cards[i].back);
    assert.equal(c.notes,state.cards[i].notes);
    assert.equal(c.reviews,0);
    assert.equal(c.memoryStep,undefined);
    assert.equal(c.retryChunk,undefined);
  }
  assert.deepEqual(JSON.parse(db.prepare("SELECT data FROM progress WHERE id=2").get().data),state);
  assert.equal((await call({state,version:2})).status,409);
  reset.state=rateChunk(reset.state,reset.state.cards[0],"easy",Date.now());
  reset.state.pratique={current:{id:"test",plays:13,answers:3,copied:false},archive:[{id:"finished",reviewed:2}]};
  assert.equal((await call(reset)).status,200);
  const live=await (await call()).json();
  assert.equal(live.version,3);
  assert.deepEqual(live.state.pratique,reset.state.pratique);
  assert.equal(live.state.cards[0].reviews,1);
  assert.deepEqual(live.state.chunkBatch.ids,["0"]);
});

test("50 new copies plus 10 old copies before the next series, paragraph is optional",()=>{
  const now=Date.now(),later=now+DAY_MS;
  let s={cards:Array.from({length:20},(_,i)=>createCard({id:String(i),front:"Phrase "+i,back:"Sens"},now))};
  for(let i=0;i<10;i++)s=rateChunk(s,s.cards[i],"easy",now);
  assert.equal(writingPlan(s.cards,s.chunkBatch).remaining,50);
  for(let i=0;i<10;i++)s=rateChunk(s,s.cards[i],"good",later);
  assert.equal(chunkPlan(s.cards,s.chunkBatch,later).toWrite,60);
  for(let i=0;i<60;i++){
    assert.equal(rateChunk(s,s.cards[10],"easy",later),s);
    const w=writingPlan(s.cards,s.chunkBatch);
    const item=w.reviews[0]||w.today.find(x=>x.done<x.goal);
    const task={...item,id:item.card.id,until:s.chunkBatch.until};
    s.chunkBatch=advanceWriting(s.chunkBatch,task);
    assert.equal(advanceWriting(s.chunkBatch,task),s.chunkBatch);
    s=JSON.parse(JSON.stringify(s));
  }
  s=rateChunk(s,s.cards[10],"easy",later);
  assert.deepEqual(s.chunkBatch.ids,["10"]);
});

test("accent-sensitive recall, short dialogue with all chunks, two copies at most",async t=>{
  assert.ok(matchesWriting("J’ai déjà fini !","j'ai déjà fini."));
  assert.ok(!matchesWriting("J'ai deja fini","J’ai déjà fini"));
  assert.ok(!matchesWriting("Oui [?]","Oui"));
  assert.ok(!containsAll("Bienvenue",["Bien"]));
  const phrases=["Ça va ?","Très bien !"];
  const line=fr=>({fr,ar:"المعنى",usage:"شرح الاستعمال"});
  let scenes=[{title:"Retrouvailles",lines:[line("Ça va ?"),line("Et toi ?")]}];
  let requests=0;
  t.mock.method(globalThis,"fetch",async()=>{
    requests++;
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({scenes})}]}}]});
  });
  await assert.rejects(writingDialogue("mock",phrases),/manque/);
  assert.equal(requests,2);
  scenes[0].lines[1]=line("Très bien ! "+"encore ".repeat(24));
  await assert.rejects(writingDialogue("mock",phrases),/trop long/);
  scenes[0].lines[1]=line("Très bien !");
  const dialogue=await writingDialogue("mock",phrases);
  assert.deepEqual(dialogue,{text:phrases.join("\n"),scenes});
  let batch={until:42,paragraph:{...dialogue,done:0}};
  for(let i=0;i<6;i++)batch=advanceWriting(batch,{goal:2,text:dialogue.text,done:i,until:42});
  assert.equal(batch.paragraph.done,2);
  scenes.push({title:"Au café",lines:[line("Un thé ?"),line("Merci !")]});
  assert.equal((await writingDialogue("mock",[...phrases,"Un thé ?"])).scenes.length,2);
  scenes[1].lines[1].usage="";
  await assert.rejects(writingDialogue("mock",[...phrases,"Un thé ?"]),/langues/);
});

test("a dialogue never locks or unlocks the next series",()=>{
  const now=Date.now();
  const cards=[{id:"old",reviews:3,interval:7,dueAt:now+DAY_MS},{id:"new",reviews:0,dueAt:now-10}];
  for(const done of [0,1,2])for(const count of [4,5])for(const recopies of [[],["old"]]){
    const batch={until:now-1,ids:["old"],copies:[count],recopies,paragraph:{done,text:"Salut !"}};
    assert.equal(chunkPlan(cards,batch,now).available.some(c=>c.id==="new"),count===5&&!recopies.length);
  }
});

test("ten daily chunks survive reordering across two scenes and an incomplete first response",async t=>{
  const phrases=["Tu viens ce soir ?","Avec plaisir !","On se retrouve où ?","Devant le cinéma.","À tout à l’heure !",
    "Bonjour, je peux vous aider ?","Je cherche une veste.","Quelle taille ?","Du M, je crois.","Essayez celle-ci."];
  const line=fr=>({fr,ar:"ترجمة",usage:"شرح"});
  const scenes=[{title:"La boutique",lines:phrases.slice(5).map(line)},{title:"La sortie",lines:phrases.slice(0,5).map(line)}];
  let calls=0;
  t.mock.method(globalThis,"fetch",async (url,opts)=>{
    const payload=JSON.parse(JSON.parse(opts.body).contents[0].parts[0].text);
    assert.deepEqual(payload.phrases,phrases);
    if(calls)assert.match(payload.correction,/manque/);
    const text=JSON.stringify({scenes:calls++?scenes:scenes.slice(0,1)});
    return Response.json({candidates:[{content:{parts:[{text}]}}]});
  });
  assert.deepEqual((await writingDialogue("mock",phrases)).scenes,scenes);
  assert.equal(calls,2);
});
