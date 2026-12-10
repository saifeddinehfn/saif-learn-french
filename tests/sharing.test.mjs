import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LearningAccount} from '../worker/index.mjs';
import {share} from '../worker/share.mjs';

test('shared devices and append-only MCP use the same live data',async()=>{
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
 const append=async()=>JSON.parse((await (await call('/','POST',rpc)).json()).result.content[0].text);
 assert.equal((await append()).status,'added');
 rpc.params.arguments.corrected="j'ai vingt ans";
 assert.equal((await append()).status,'already_saved');
 const view=await (await call('/api/share/progress')).json();
 assert.equal(view.state.cards.length,1);assert.equal(view.version,2);
 assert.equal((await call('/api/share/progress','PUT',{version:1,state})).status,409);
 assert.equal((await call('/api/share/progress','PUT',{version:2,state:{...state,...view.state,level:'B1'}})).status,200);
 assert.equal((await (await call('/api/share/progress')).json()).state.level,'B1');
});
