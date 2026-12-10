import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LearningAccount} from '../worker/index.mjs';
import {share} from '../worker/share.mjs';

test('shared views, editor and append-only MCP stay separate on the same live data',async()=>{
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
 const legacy='a'.repeat(64), owner=binding.idFromName(legacy);
 const state={start:'2026-12-10',days:{},cards:[],secretTest:'private'};
 await binding.get(owner).fetch('https://internal/progress',{method:'PUT',body:JSON.stringify({version:0,state})});
 const directory=binding.get(binding.idFromName('shared-directory-v1'));
 const config=await (await directory.fetch('https://internal/directory',{method:'POST',body:JSON.stringify({owner})})).json();
 const call=(path,method='GET',key,body)=>share(new Request('https://example.test/api/share/'+path,{method,headers:key?{Authorization:'Bearer '+key}:{},body:body&&JSON.stringify(body)}),{ACCOUNTS:binding});
 assert.equal((await (await call('progress')).json()).state.secretTest,undefined);
 assert.equal((await call('progress','PUT',null,{version:1,state})).status,403);
 assert.equal((await call('links','POST',config.writer)).status,403);
 assert.equal((await call('progress','GET',config.writer)).status,403);
 assert.equal((await call('links','POST',legacy)).status,200);
 assert.equal((await call('mcp/'+legacy,'POST')).status,404);
 const rpc={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'save_french_correction',arguments:{
   original:'je suis vingt ans',corrected:"J’ai vingt ans.",meaning:'عندي عشرين عام',explanation:'كنستعملو avoir.'}}};
 const append=async()=>JSON.parse((await (await call('mcp/'+config.writer,'POST',null,rpc)).json()).result.content[0].text);
 assert.equal((await append()).status,'added');
 rpc.params.arguments.corrected="j'ai vingt ans";
 assert.equal((await append()).status,'already_saved');
 const view=await (await call('progress')).json();
 assert.equal(view.state.cards.length,1);assert.equal(view.version,2);
 assert.equal((await call('progress','PUT',config.editor,{version:1,state})).status,409);
 assert.equal((await call('progress','PUT',config.editor,{version:2,state:{...state,...view.state,level:'B1'}})).status,200);
 assert.equal((await (await call('progress')).json()).state.level,'B1');
});
