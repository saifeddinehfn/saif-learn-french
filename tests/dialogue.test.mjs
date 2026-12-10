import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueCards,mergeDialogueCards} from '../lib/dialogue.mjs';
import worker from '../worker/index.mjs';
import {handleDialogue} from '../worker/dialogue.mjs';

test('only grounded corrections become cards and retries preserve review history',()=>{
 const correction={original:'je suis 20 ans',corrected:"J’ai 20 ans",meaning:'عندي عشرين عام',why:'كنستعملو avoir'};
 const cards=dialogueCards('Bonjour, je suis 20 ans.',[correction,{...correction,original:'une autre phrase'}],'A2');
 assert.equal(cards.length,1);
 const existing={...cards[0],reviews:7};
 assert.deepEqual(mergeDialogueCards([existing],cards),[existing]);
 assert.deepEqual(dialogueCards('Bonjour',[],'A2'),[]);
});

test('turn includes conversational context and uses only caller credentials',async()=>{
 const headers={Origin:'https://example.test',Authorization:'Bearer sk-unit-test-key-only','Content-Type':'application/json'};
 const request=new Request('https://example.test/api/dialogue/turn',{method:'POST',headers,body:JSON.stringify({text:'Très bien.',level:'A2',history:[{text:'Bonjour',reply:'Comment vas-tu ?'}]})});
 const res=await handleDialogue(request,async(url,options)=>{
   assert.equal(url,'https://api.openai.com/v1/chat/completions');
   assert.equal(options.headers.Authorization,headers.Authorization);
   const messages=JSON.parse(options.body).messages;
   assert.deepEqual(messages.slice(1).map(x=>x.content),['Bonjour','Comment vas-tu ?','Très bien.']);
   return Response.json({choices:[{message:{content:'{"reply":"Super !","corrections":[]}'}}]});
 });
 assert.deepEqual(await res.json(),{reply:'Super !',corrections:[]});
 assert.equal((await worker.fetch(new Request(request.url,{method:'POST',headers:{Origin:headers.Origin}}),{})).status,401);
});

test('recorded audio uses the transcription endpoint',async()=>{
 const req=new Request('https://example.test/api/dialogue/transcribe',{method:'POST',headers:{Origin:'https://example.test',Authorization:'Bearer sk-unit-test-key-only','Content-Type':'audio/webm'},body:new Uint8Array([1,2])});
 const res=await handleDialogue(req,async(url,{body})=>{
   assert.equal(url,'https://api.openai.com/v1/audio/transcriptions');
   assert.equal(body.get('file').size,2);
   return Response.json({text:'Bonjour !'});
 });
 assert.deepEqual(await res.json(),{text:'Bonjour !'});
});
