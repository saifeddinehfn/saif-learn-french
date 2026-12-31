// Only the exercise counters and optional text travel with the shared journal.
export function writingPlan(cards, batch) {
  const byId = new Map(cards.filter(c=>!c.suspended).map(c=>[c.id,c]));
  const today = (batch?.ids || []).flatMap((id,i)=>{
    const card=byId.get(id);
    return card ? [{card, done:batch.copies?.[i] || 0, goal:10, index:i}] : [];
  });
  const reviews = (batch?.recopies || []).flatMap((id,i)=>{
    const card=byId.get(id);
    return card ? [{card, done:0, goal:1, index:i}] : [];
  });
  const remaining=today.reduce((n,x)=>n+10-x.done,0);
  const paragraph=batch?.paragraph;
  return {today,reviews,remaining,paragraph};
}

export function advanceWriting(batch, task) {
  if (!batch || batch.until!==task.until) return batch;
  const {index,done,id}=task;
  if(task.goal===1){
    if(batch.recopies?.[index]!==id) return batch;
    return {...batch,recopies:batch.recopies.filter((_,i)=>i!==index)};
  }
  if(task.goal===5){
    if(batch.paragraph?.text!==task.text || batch.paragraph.done!==done || done>=5) return batch;
    return {...batch,paragraph:{text:task.text,done:done+1}};
  }
  if(batch.ids[index]!==id || (batch.copies?.[index]||0)!==done || done>=10) return batch;
  const copies=[...(batch.copies||[])];
  copies[index]=done+1;
  return {...batch,copies};
}

const normalize = s=>s.normalize("NFC").toLocaleLowerCase("fr")
  .replace(/[’‘ʼ]/g,"'").replace(/[‐‑–]/g,"-").replace(/\s*(['-])\s*/g,"$1")
  .replace(/[.,;:!?…«»"]/g," ").replace(/\s+/g," ").trim();
export function matchesWriting(original, target) {
  return !!normalize(target) && !original.includes("[?]") && normalize(original)===normalize(target);
}
export function containsAll(text, phrases) {
  const value=" "+normalize(text)+" ";
  return phrases.length>0 && phrases.every(s=>normalize(s) && value.includes(" "+normalize(s)+" "));
}
