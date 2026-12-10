const prompt = `You are a friendly French conversation partner for a Moroccan learner. Respond naturally in short French sentences at their level and ask one related follow-up. The learner may pick any everyday topic. Return a JSON object with reply (string) and corrections (array). Analyze only the final user utterance. For each clear French vocabulary or grammatical error, give original (exact excerpt from that utterance), corrected (a useful corrected French phrase), meaning (its Darija translation in Arabic script), and why (one short explanation in Darija). Do not correct punctuation, written accents, conversational register, uncertain transcription or pronunciation inferred from text. Do not invent errors or correct your own words. Return an empty array when appropriate.`;

function json(value, status = 200) {
  return Response.json(value, {status, headers:{'Cache-Control':'no-store'}});
}

export async function handleDialogue(request, fetcher = fetch) {
  if (request.method !== 'POST') return json({},405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return json({},403);
  const auth = request.headers.get('Authorization') || '';
  if (!/^Bearer sk-[\w-]{12,500}$/.test(auth)) return json({},401);
  let body, path;
  try {
    if (new URL(request.url).pathname.endsWith('/transcribe')) {
      const type = (request.headers.get('Content-Type') || '').split(';')[0];
      const ext = {'audio/mp4':'mp4','audio/webm':'webm','audio/ogg':'ogg','audio/wav':'wav'}[type];
      if (!ext) return json({},415);
      if (Number(request.headers.get('Content-Length')) > 8_000_000) return json({},413);
      const audio = await request.blob();
      if (!audio.size || audio.size > 8_000_000) return json({},413);
      body = new FormData();
      body.set('model','gpt-transcribe');
      body.set('file',audio,'francais.' + ext);
      path = 'audio/transcriptions';
    } else {
      const data = await request.json();
      if (typeof data.text !== 'string' || !data.text.trim() || data.text.length > 5000) return json({},400);
      const messages = [{role:'system',content:prompt + ' Level: ' + (['A1','A2','B1','B2','C1','C2'].includes(data.level) ? data.level : 'A2')}];
      for (const turn of (Array.isArray(data.history) ? data.history : []).slice(-8)) {
        if (typeof turn?.text === 'string' && typeof turn?.reply === 'string') messages.push({role:'user',content:turn.text.slice(0,5000)},{role:'assistant',content:turn.reply.slice(0,2500)});
      }
      messages.push({role:'user',content:data.text});
      body = JSON.stringify({model:'gpt-4.1-mini',messages,response_format:{type:'json_object'},max_completion_tokens:2000});
      path = 'chat/completions';
    }
  } catch { return json({},400); }
  try {
    const headers = {Authorization:auth};
    if (typeof body === 'string') headers['Content-Type']='application/json';
    const result = await fetcher('https://api.openai.com/v1/' + path,{method:'POST',headers,body,signal:AbortSignal.timeout(55000)});
    if (!result.ok) return json({},[401,403,429].includes(result.status) ? result.status : 502);
    const data = await result.json();
    if (path === 'audio/transcriptions') return typeof data.text === 'string' && data.text.trim() ? json({text:data.text.trim().slice(0,5000)}) : json({},422);
    const turn = JSON.parse(data.choices?.[0]?.message?.content);
    return typeof turn.reply === 'string' && turn.reply.trim() && Array.isArray(turn.corrections) ? json({reply:turn.reply.slice(0,2500),corrections:turn.corrections.slice(0,12)}) : json({},502);
  } catch { return json({},502); }
}
