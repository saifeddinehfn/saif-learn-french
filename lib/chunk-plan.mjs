import { writingPlan } from "./writing.mjs";
import { DAY_MS, computeDue, scheduleReview } from "./learning.mjs";

export const LIMIT = 10;
const milestones = [0, 1, 2, 4, 7, 14, 30, 60, 90, 180, 365];
const last = milestones.length - 1;

// Existing cards keep their original deadline. Estimate maturity on first use.
function stepOf(card) {
  if (Number.isInteger(card.memoryStep)) return card.memoryStep;
  if (!card.reviews || card.learningStep) return 0;
  return Math.max(1, milestones.findLastIndex(day => day <= card.interval));
}

export function gradeChunk(card, rating, now) {
  const result = scheduleReview(card, rating, now);
  let step = stepOf(card);
  if (rating === "again" || rating === "hard" ||
      (!step && rating === "good" && card.learningStep !== 2)) {
    const minutes = rating === "again" ? 1 : rating === "hard" ? 6 : 10;
    result.memoryStep = step;
    result.interval = minutes / 1440;
    result.dueAt = now + minutes * 60000;
    if (!step) result.learningStep = rating === "good" ? 2 : 1;
    if (rating !== "good" || card.retryChunk) result.retryChunk = true;
    return result;
  }
  if (card.retryChunk) step = 0;
  const jump = rating === "easy" && step >= 3 ? 2 : 1;
  const target = Math.min(last, step + jump);
  const days = step === last ? 365 : milestones[target] - milestones[step];
  delete result.retryChunk;
  delete result.learningStep;
  delete result.relearnDays;
  return {...result, memoryStep:target, interval:days, dueAt:now + days * DAY_MS};
}

function lane(card) {
  const step = stepOf(card);
  return step === 1 ? 2 : step === 2 ? 1 : step ? 0 : 3;
}

// Draw once per visit so clock ticks cannot change a visible prompt.
export function sessionOrder(cards, random=Math.random){
  const ids=cards.map(c=>c.id);
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return new Map(ids.map((id,i)=>[id,i]));
}

export function chunkPlan(cards, batch, now, order) {
  const active = cards.filter(c => !c.suspended);
  const due = computeDue(active, now);
  const ids = batch?.until > now && Array.isArray(batch.ids) ? batch.ids.slice(0,LIMIT) : [];
  if(order) due.sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));
  const queues = [[], [], [], []];
  const fresh = [];
  for (const c of due) {
    if (c.reviews) queues[lane(c)].push(c);
    else fresh.push(c);
  }
  // A failed recall remains mandatory during its short waiting period.
  const waiting = active.filter(c => c.reviews && c.interval < 1 && c.dueAt > now)
    .sort((a,b) => a.dueAt - b.dueAt);
  const required = waiting.filter(c => c.retryChunk || lane(c) !== 3 || !ids.includes(c.id));
  const counts = queues.map(q => q.length);
  for (const c of required) counts[lane(c)]++;
  const index = counts.findIndex(Boolean);
  const current = index < 0 ? 3 : index;
  const available = queues[current];
  const next = required.find(c => lane(c) === current) || (index < 0 ? waiting[0] : null);
  const slots = LIMIT - ids.length;
  const writing = writingPlan(active,batch);
  const toWrite = writing.reviews.length + (ids.length ? 0 : writing.remaining);
  if (!toWrite && index < 0) available.push(...fresh.slice(0,slots));
  const firstDue = index >= 0 && next && !available.length ? next.dueAt : active.reduce((time,c) => Math.min(time,
    !c.reviews && toWrite ? Infinity : !c.reviews && !slots ? Math.max(batch.until,c.dueAt) : c.dueAt), Infinity);
  return {active, available, next, counts, current, slots, ids, firstDue,
    toWrite, locked: index >= 0 || !slots || toWrite>0, remaining: counts.reduce((a,b)=>a+b,0),
    pending: waiting.length - required.length, fresh:fresh.length};
}

export function rateChunk(state, before, rating, now, order) {
  const plan = chunkPlan(state.cards, state.chunkBatch, now, order);
  const card = plan.available.find(c=>c.id===before.id) ||
    (!plan.available.length && plan.next?.id===before.id ? plan.next : null);
  if (!card || card.reviews !== before.reviews) return state;
  const after = gradeChunk(card,rating,now);
  const next = {...state, cards:state.cards.map(c=>c===card ? after : c)};
  if (!card.reviews) {
    next.chunkBatch = {ids:[...plan.ids,card.id], until:now+DAY_MS,
      copies:plan.ids.length ? state.chunkBatch.copies || [] : []};
  } else if (stepOf(card)===0 && after.memoryStep===1 && state.chunkBatch?.ids.includes(card.id)) {
    next.chunkBatch = {...state.chunkBatch, until:now+DAY_MS};
  }
  if (stepOf(card)>0 && after.interval>=1) {
    const batch=state.chunkBatch || {ids:[],until:0};
    next.chunkBatch={...batch,recopies:[...(batch.recopies||[]),card.id]};
  }
  return next;
}
