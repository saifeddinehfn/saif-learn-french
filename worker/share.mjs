import { createCard } from '../lib/learning.mjs';
import {setupDigest} from './share-config.mjs';

const ok = (value,status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
const hex = bytes => Array.from(new Uint8Array(bytes), n=>n.toString(16).padStart(2,'0')).join('');
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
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

// Only the Worker can route a request to the directory's internal URL.
export async function directory(sql, request) {
  sql.exec('CREATE TABLE IF NOT EXISTS sharing (id INTEGER PRIMARY KEY, owner TEXT, editor TEXT, writer TEXT)');
  if(request.method==='POST'){
    const {owner}=await request.json();
    sql.exec('INSERT OR IGNORE INTO sharing VALUES (1, ?, ?, ?)',owner,random(),random());
  }
  const [config]=sql.exec('SELECT owner, editor, writer FROM sharing WHERE id=1').toArray();
  return ok(config||{},config?200:404);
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
  const registry=env.ACCOUNTS.get(env.ACCOUNTS.idFromName('shared-directory-v1'));
  const bootstrap=path==='/api/share/setup';
  let configResponse;
  if(bootstrap){
    if(request.method!=='POST'||!validKey(key)||await digest(key)!==setupDigest)return ok({},403);
    let body;try{body=await request.json();}catch{return ok({},400);}
    if(!validKey(body?.legacy))return ok({},400);
    const owner=env.ACCOUNTS.idFromName(body.legacy);
    if(!(await env.ACCOUNTS.get(owner).fetch('https://internal/progress')).ok)return ok({},404);
    configResponse=await registry.fetch('https://internal/directory',{method:'POST',body:JSON.stringify({owner:owner.toString()})});
    const config=await configResponse.json();
    return ok({ready:config.owner===owner.toString()});
  }
  configResponse=await registry.fetch('https://internal/directory');
  if(!configResponse.ok)return ok({},503);
  const config=await configResponse.json(),owner=env.ACCOUNTS.get(env.ACCOUNTS.idFromString(config.owner));
  if(path==='/api/share/links'){
    if(request.method!=='POST'||!validKey(key)||(key!==config.editor && env.ACCOUNTS.idFromName(key).toString()!==config.owner))return ok({},403);
    return ok({editor:config.editor,writer:config.writer});
  }
  if(path.startsWith('/api/share/mcp/')){
    if(path!=='/api/share/mcp/'+config.writer)return ok({},404);
    return mcp(request,owner);
  }
  if(path!=='/api/share/progress')return ok({},404);
  if(request.method==='GET'){
    if(key && key!==config.editor)return ok({},403);
    const r=await owner.fetch('https://internal/progress');
    if(!r.ok)return r;
    const {version,state}=await r.json();
    const fields=['start','days','cards','clock','help','level','durations','books','speakingHistory'];
    return ok({version,state:key?state:Object.fromEntries(fields.filter(k=>Object.hasOwn(state,k)).map(k=>[k,state[k]]))});
  }
  if(request.method==='PUT' && key===config.editor)return owner.fetch(request);
  return ok({},403);
}
