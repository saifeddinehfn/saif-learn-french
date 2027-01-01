export const NEW_COPIES=5, PARAGRAPH_COPIES=2;
// Only the exercise counters and optional text travel with the shared journal.
export function writingPlan(cards, batch) {
  const byId = new Map(cards.filter(c=>!c.suspended).map(c=>[c.id,c]));
  const today = (batch?.ids || []).flatMap((id,i)=>{
    const card=byId.get(id);
    return card ? [{card, done:Math.min(NEW_COPIES,batch.copies?.[i] || 0), goal:NEW_COPIES, index:i}] : [];
  });
  const reviews = (batch?.recopies || []).flatMap((id,i)=>{
    const card=byId.get(id);
    return card ? [{card, done:0, goal:1, index:i}] : [];
  });
  const remaining=today.reduce((n,x)=>n+NEW_COPIES-x.done,0);
  const paragraph=batch?.paragraph && {...batch.paragraph,done:Math.min(PARAGRAPH_COPIES,batch.paragraph.done)};
  return {today,reviews,remaining,paragraph};
}

export function advanceWriting(batch, task) {
  if (!batch || batch.until!==task.until) return batch;
  const {index,done,id}=task;
  if(task.goal===1){
    if(batch.recopies?.[index]!==id) return batch;
    return {...batch,recopies:batch.recopies.filter((_,i)=>i!==index)};
  }
  if(task.goal===PARAGRAPH_COPIES){
    if(batch.paragraph?.text!==task.text || batch.paragraph.done!==done || done>=PARAGRAPH_COPIES) return batch;
    return {...batch,paragraph:{...batch.paragraph,done:done+1}};
  }
  if(task.goal!==NEW_COPIES || batch.ids[index]!==id || (batch.copies?.[index]||0)!==done || done>=NEW_COPIES) return batch;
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
