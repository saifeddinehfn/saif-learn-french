import {setupDigest} from './share-config.mjs';

const ok = (value,status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
const hex = bytes => Array.from(new Uint8Array(bytes), n=>n.toString(16).padStart(2,'0')).join('');
const digest = async value => hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
const validKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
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
  if(path!=='/api/share/progress')return ok({},404);
  if(request.method==='GET'){
    const production = env.ISOLATED_PREVIEW!=="1" && new URL(request.url).hostname==="saif-flash-cards.saifedhfn1999.workers.dev";
    const current = await db.fetch(production ? "https://internal/progress/writing-v1" : "https://internal/progress");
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
  const fields=['start','days','cards','clock','help','level','durations','books','speakingHistory','chunkBatch','reviewEpoch','splitAt','pratique'];
  return Object.fromEntries(fields.filter(k=>Object.hasOwn(state,k)).map(k=>[k,state[k]]));
}
