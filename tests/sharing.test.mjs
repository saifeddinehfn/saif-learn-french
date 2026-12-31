import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker, {LearningAccount} from '../worker/index.mjs';
import {share} from '../worker/share.mjs';

test('shared devices sync cards and reject writes through retired assistant routes',async()=>{
 const stores=new Map();
 const binding={idFromName:k=>'do:'+k,idFromString:k=>k,get(id){
   if(!stores.has(id)){
     const db=new DatabaseSync(':memory:');
     const sql={exec(query,...args){const st=db.prepare(query);
       if(query.startsWith('SELECT'))return {toArray:()=>st.all(...args)};
       return {rowsWritten:st.run(...args).changes};}};
     const obj=new LearningAccount({storage:{sql}});
     stores.set(id,{fetch:(url,options)=>obj.fetch(new Request(url,options))});
   }return stores.get(id);
 }};
 const owner=binding.idFromName('public-french-journal-v1');
 const state={start:'2026-12-10',days:{},cards:[]};
 await binding.get(owner).fetch('https://internal/progress',{method:'PUT',body:JSON.stringify({version:0,state})});
 const call=(path,method='GET',body)=>share(new Request('https://example.test'+path,{method,headers:{'Content-Type':'application/json'},body:body&&JSON.stringify(body)}),{ACCOUNTS:binding});
 assert.equal((await call('/api/share/setup','POST',{})).status,403);
 assert.equal((await call('/api/share/progress','PUT',{version:0,state})).status,400);
 const rpc={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'save_french_correction',arguments:{
   original:'je suis vingt ans',corrected:"J’ai vingt ans.",meaning:'عندي عشرين عام',explanation:'كنستعملو avoir.'}}};
 for (const [path, status] of [['/',405], ['/api/generate',404]]) {
   const response=await worker.fetch(new Request('https://example.test'+path,{method:'POST',
     headers:{'Content-Type':'application/json'},body:JSON.stringify(rpc)}),{ACCOUNTS:binding});
   assert.equal(response.status,status);
 }
 assert.equal((await call('/','POST',rpc)).status,404);
 assert.deepEqual((await (await call('/api/share/progress')).json()),{version:1,state});
 const chunkBatch={ids:['card-1'],until:123456789};
 const card={id:'card-1',memoryStep:2,retryChunk:true,front:'J’ai vingt ans.',back:'عندي عشرين عام'};
 assert.equal((await call('/api/share/progress','PUT',{version:1,state:{...state,chunkBatch,cards:[card]}})).status,200);
 const view=await (await call('/api/share/progress')).json();
 assert.deepEqual(view.state.chunkBatch,chunkBatch);
 assert.deepEqual(view.state.cards,[card]);assert.equal(view.version,2);
 assert.equal((await call('/api/share/progress','PUT',{version:1,state})).status,409);
 assert.equal((await call('/api/share/progress','PUT',{version:2,state:{...state,...view.state,level:'B1'}})).status,200);
 assert.equal((await (await call('/api/share/progress')).json()).state.level,'B1');
});
