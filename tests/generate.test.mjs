import test from "node:test";
import assert from "node:assert/strict";
import {generate} from "../worker/generate.mjs";
const env={OPENAI_API_KEY:"dummy",AI_ACCESS_CODE:"test-passphrase-123"};
const req=(task,code="sk-test-placeholder-only")=>new Request("https://example.org/api/generate",{method:"POST",
  headers:{Origin:"https://example.org",Authorization:"Bearer "+code,"Content-Type":"application/json"},
  body:JSON.stringify({task,level:"B1",text:"Bonjour.",cards:["private"]})});
test("No upstream call for missing key, invalid key or invalid request",async()=>{
  let calls=0;
  const send=()=>{calls++};
  assert.equal((await generate(req("card",""),env,send)).status,401);
  assert.equal((await generate(req("card","wrong"),env,send)).status,401);
  assert.equal((await generate(req("unknown"),env,send)).status,400);
  assert.equal(calls,0);
});
test("Only selected text reaches OpenAI and only requested fields return",async()=>{
  const res=await generate(req("pronunciation"),env,async(url,init)=>{
    assert.equal(url,"https://api.openai.com/v1/chat/completions");
    assert.equal(init.headers.Authorization,"Bearer sk-test-placeholder-only");
    assert.doesNotMatch(init.body,/private|test-passphrase|sk-test/);
    assert.match(init.body,/Bonjour/);
    return Response.json({choices:[{finish_reason:"stop",message:{content:'{"pronunciation":"/bɔ̃.ʒuʁ/","extra":"ignore"}'}}]});
  });
  assert.deepEqual(await res.json(),{pronunciation:"/bɔ̃.ʒuʁ/"});
});
test("Invalid output and throttling return safe errors",async()=>{
  for(const status of [200,401,429]){
    const res=await generate(req("card"),env,async()=>Response.json({error:"dummy"},{status}));
    assert.equal(res.status,status===200?502:status);
    assert.doesNotMatch(await res.text(),/dummy/);
  }
});
test("Speech is generated from the exact sentence and returned as audio",async()=>{
  const response=await generate(req("audio"),env,async(url,init)=>{
    assert.equal(url,"https://api.openai.com/v1/audio/speech");
    const payload=JSON.parse(init.body);
    assert.equal(payload.input,"Bonjour.");
    assert.equal(payload.model,"gpt-4o-mini-tts");
    return new Response(new Uint8Array([1,2,3]),{headers:{"Content-Type":"audio/mpeg"}});
  });
  assert.equal(response.headers.get("content-type"),"audio/mpeg");
  assert.equal((await response.arrayBuffer()).byteLength,3);
});

test("Worker supports both OpenAI endpoints without following redirects or forwarding credentials", async () => {
  for (const task of ["card", "pronunciation", "passage", "audio"]) {
    const calls = [];
    const result = await generate(req(task), env, async (url, init) => {
      calls.push([new URL(url).hostname, init.redirect]);
      if (init.redirect === "error") throw new TypeError("Unsupported redirect mode");
      return Response.redirect("https://example.org/private", 307);
    });
    assert.deepEqual(calls, [["api.openai.com", "manual"]]);
    assert.equal(result.status, 502);
    assert.match((await result.json()).error, /Redirection/);
    assert.equal(result.headers.has("location"), false);
  }
});

test("Separate quota, transient failures and permissions without echoing upstream secrets", async () => {
  for (const [status, reason] of [[429,/Crédit/], [403,/permissions/], [500,/500/]]) {
    const result = await generate(req("card"), env, async () =>
      Response.json({error:{code:"insufficient_quota",message:"secret-data"}},{status}));
    const {error} = await result.json();
    assert.match(error, reason);
    assert.doesNotMatch(error, /secret-data/);
  }
  const timeout = await generate(req("audio"), env, async () => { throw new DOMException("secret-data","TimeoutError"); });
  assert.equal(timeout.status,504);
  assert.doesNotMatch(await timeout.text(),/secret-data/);
});

test("OpenAI 429 distinguishes billing scopes, rate limits and unknown errors", async () => {
  for (const [code,type,pattern] of [
    ["credit_balance_exhausted","insufficient_quota",/prépayé/],
    ["organization_spend_limit_exceeded","insufficient_quota",/dépenses de l’organisation/],
    ["project_spend_limit_exceeded","insufficient_quota",/du projet/],
    ["api_key_spend_limit_exceeded","insufficient_quota",/mensuel/],
    ["organization_usage_limit_exceeded","insufficient_quota",/utilisation/],
    [null,"insufficient_quota",/Crédit ou quota/],
    ["slow_down","rate_limit_error",/temporaire.*23 s/],
    ["rate_limit_exceeded","tokens",/temporaire.*23 s/],
    [null,null,/sans cause précise/],
  ]) {
    let count = 0;
    const result = await generate(req("audio"), env, async () => {
      count++;
      return Response.json({error:{code,type,message:"private"}},{status:429,headers:{"Retry-After":"23"}});
    });
    assert.equal(count,1);
    assert.equal(result.status,429);
    const {error} = await result.json();
    assert.match(error,pattern);
    assert.doesNotMatch(error,/private/);
    if(type==="insufficient_quota") assert.doesNotMatch(error,/23 s/);
  }
});
