import { createCard } from '../lib/learning.mjs';
import {setupDigest} from './share-config.mjs';

const ok = (value,status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
const hex = bytes => Array.from(new Uint8Array(bytes), n=>n.toString(16).padStart(2,'0')).join('');
const digest = async value => hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
const norm = s => s.normalize('NFKC').toLocaleLowerCase('fr').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();
const validKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
const schema = {type:'object',additionalProperties:false,properties:Object.fromEntries(['original','corrected','meaning','explanation'].map(k=>[k,{type:'string',minLength:1,maxLength:1000}])),required:['original','corrected','meaning','explanation']};

export function appendCorrection(sql, args) {
  if (!args || !schema.required.every(k=>typeof args[k]==='string' && args[k].trim() && args[k].length<=1000) || norm(args.original)===norm(args.corrected)) return ok({error:'Invalid correction'},400);
  const [row]=sql.exec('SELECT version, data FROM progress WHERE id = 1').toArray();
  if (!row) return ok({},404);
  const state=JSON.parse(row.data);
  if(state.cards.some(c=>norm(c.front)===norm(args.corrected))) return ok({status:'already_saved'});
  state.cards.push(createCard({front:args.corrected,back:args.meaning,notes:'Expression originale : '+args.original+'\n'+args.explanation,deck:'ChatGPT Voice',level:state.level}));
  const data=JSON.stringify(state);
  if(new TextEncoder().encode(data).length>1500000) return ok({error:'Storage full'},413);
  sql.exec('UPDATE progress SET version = version + 1, data = ? WHERE id = 1 AND version = ?',data,row.version);
  return ok({status:'added'});
}

async function mcp(request, owner) {
  if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
  let m;try{m=await request.json();}catch{return ok({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}},400);}
  const rpc=(result)=>ok({jsonrpc:'2.0',id:m.id,result});
  if(!m||m.jsonrpc!=='2.0'||typeof m.method!=='string')return ok({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}},400);
  if(m.id===undefined)return new Response(null,{status:202});
  if(m.method==='initialize')return rpc({protocolVersion:['2025-03-26','2025-06-18','2025-11-25'].includes(m.params?.protocolVersion)?m.params.protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'saif-learn-french',version:'1.0'},instructions:'During requested French practice save clear learner mistakes. Skip uncertain transcriptions. Send only the short learning excerpt, corrected French, Darija meaning and explanation.'});
  if(m.method==='ping')return rpc({});
  if(m.method==='tools/list')return rpc({tools:[{name:'save_french_correction',description:'Add a clear mistake from the learner’s own French practice to Mes chunks. Supply the corrected phrase and its Darija meaning and explanation. Duplicate corrected expressions are skipped.',inputSchema:schema,annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false}}]});
  if(m.method==='tools/call' && m.params?.name==='save_french_correction'){
    const r=await owner.fetch('https://internal/correction',{method:'POST',body:JSON.stringify(m.params.arguments||{})});
    return rpc({isError:!r.ok,content:[{type:'text',text:await r.text()}]});
  }
  return ok({jsonrpc:'2.0',id:m.id,error:{code:-32601,message:'Unknown method'}});
}

export async function share(request,env){
  const path=new URL(request.url).pathname;
  const key=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
  const db=env.ACCOUNTS.get(env.ACCOUNTS.idFromName('public-french-journal-v1'));
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin)return ok({},403);
  if(path==='/api/share/setup'){
    if(request.method!=='POST'||!validKey(key)||await digest(key)!==setupDigest)return ok({},403);
    let body;try{body=await request.json();}catch{return ok({},400);}
    if(!validKey(body?.legacy))return ok({},400);
    const legacy=env.ACCOUNTS.get(env.ACCOUNTS.idFromName(body.legacy));
    const source=await legacy.fetch('https://internal/progress');
    if(!source.ok)return ok({},404);
    const {state}=await source.json();
    return db.fetch('https://internal/progress',{method:'PUT',body:JSON.stringify({version:0,state:learningFields(state)})});
  }
  if(path==='/' && request.method==='POST'){
    if(!request.headers.get('Content-Type')?.includes('application/json'))return ok({},415);
    return mcp(request,db);
  }
  if(path!=='/api/share/progress')return ok({},404);
  if(request.method==='GET'){
    const current = await db.fetch('https://internal/progress');
    if (env.ISOLATED_PREVIEW !== '1' || current.status !== 404) return current;
    // Previews have an isolated namespace and no pre-existing shared journal.
    const state = {start:new Date().toISOString().slice(0,10), days:{}, cards:[], clock:null, help:true, level:'A2'};
    const created = await db.fetch('https://internal/progress', {
      method:'PUT', body:JSON.stringify({version:0,state})
    });
    if (!created.ok && created.status !== 409) return created;
    return db.fetch('https://internal/progress');
  }
  if(request.method!=='PUT')return ok({},405);
  let edit;try{edit=await request.json();}catch{return ok({},400);}
  if(!Number.isSafeInteger(edit?.version)||edit.version<1||!edit.state||!Array.isArray(edit.state.cards)
    ||edit.state.cards.some(c=>!c||typeof c.id!=='string'||typeof c.front!=='string'||typeof c.back!=='string')
    ||typeof edit.state.days!=='object'||!edit.state.days||Array.isArray(edit.state.days))return ok({},400);
  return db.fetch('https://internal/progress',{method:'PUT',body:JSON.stringify({version:edit.version,state:learningFields(edit.state)})});
}

function learningFields(state){
  const fields=['start','days','cards','clock','help','level','durations','books','speakingHistory'];
  return Object.fromEntries(fields.filter(k=>Object.hasOwn(state,k)).map(k=>[k,state[k]]));
}
