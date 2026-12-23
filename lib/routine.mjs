import { dayKey, DAY_MS } from "./learning.mjs";

export const routine = [
  [
    "oral",
    "Écoute & shadowing",
    "headphones",
    25,
    "Écoute trois fois, imite la voix puis raconte avec tes mots.",
    "استمع ثلاث مرات، ثم قلّد المتحدث وأعد التعبير بأسلوبك.",
  ],
  [
    "chunks",
    "Mes chunks",
    "cards",
    5,
    "Dis la phrase de mémoire, vérifie-la puis utilise-la dans une autre situation.",
    "استرجع العبارة بصوت مرتفع، ثم تحقّق من الإجابة واستعملها في موقف جديد.",
  ],
  [
    "grammar",
    "Règles de français",
    "book",
    10,
    "Les règles pour parler, de A1 à C2.",
    "قواعد المحادثة من A1 إلى C2.",
  ],
].map(([id, title, icon, minutes, guide, ar]) => ({
  id,
  title,
  icon,
  minutes,
  guide,
  ar,
}));

export const sample =
  "Au travail, je me rends compte que les petites décisions comptent. Hier, un collègue m’a proposé de lancer un projet ensemble. Avant de prendre une décision, je lui ai demandé comment nous allions partager les tâches. Nous avons choisi un premier objectif simple. Vendredi, nous verrons ce qui a bien marché et ce que nous pouvons améliorer.";
export function challengeDay(start, date) {
  return Math.max(
    1,
    Math.min(
      400,
      1 + Math.round((Date.parse(date) - Date.parse(start)) / DAY_MS),
    ),
  );
}
export function remaining(state, date, id, now) {
  const max = minutes(state, id, date) * 60000;
  const saved = state.days[date]?.times?.[id] ?? max;
  const clock = state.clock;
  return clock?.date === date && clock.id === id
    ? Math.max(0, Math.min(saved, clock.end - now))
    : saved;
}
export function pause(state, now) {
  if (!state.clock) return state;
  const { id, date } = state.clock,
    day = state.days[date] || {};
  const left = remaining(state, date, id, now);
  return {
    ...state,
    clock: null,
    days: {
      ...state.days,
      [date]: { ...day, times: { ...day.times, [id]: left } },
    },
  };
}
export function start(state, id, now) {
  const date = dayKey(now),
    stopped = pause(state, now),
    left = remaining(stopped, date, id, now);
  return left ? { ...stopped, clock: { id, date, end: now + left } } : stopped;
}

export function minutes(state, id, date) {
  return (
    state.days[date]?.targets?.[id] ??
    state.durations?.[id] ??
    routine.find((t) => t.id === id)?.minutes ??
    5
  );
}
export function resize(state, id, value, now) {
  if (!Number.isInteger(value) || value < 1 || value > 240) return state;
  const date = dayKey(now),
    active = state.clock?.id === id && state.clock.date === date;
  const stopped = active ? pause(state, now) : state,
    day = stopped.days[date] || {};
  const elapsed =
    minutes(stopped, id, date) * 60000 - remaining(stopped, date, id, now);
  const left = Math.max(0, value * 60000 - elapsed);
  return {
    ...stopped,
    durations: { ...stopped.durations, [id]: value },
    days: {
      ...stopped.days,
      [date]: {
        ...day,
        targets: { ...day.targets, [id]: value },
        times: { ...day.times, [id]: left },
      },
    },
    clock: active && left ? { id, date, end: now + left } : stopped.clock,
  };
}
export function migrate(state, now = Date.now()) {
  // Combine both timers once, keeping the old journal and per-day overrides.
  const old = ["input","shadow"];
  const clock = state.clock;
  const running = old.includes(clock?.id);
  if (state.durations?.oral == null && (running || old.some(k=>state.durations?.[k]!=null) ||
      Object.values(state.days || {}).some(day=>old.some(k=>day?.times?.[k]!=null || day?.targets?.[k]!=null)))) {
    const days = {...state.days};
    if (running && !days[clock.date]) days[clock.date]={};
    const goal = (day,k)=>day?.targets?.[k] ?? state.durations?.[k] ?? (k==="input"?15:10);
    const total = day=>Math.min(240,goal(day,"input")+goal(day,"shadow"));
    let nextClock = running ? null : clock;
    for(const [date,day] of Object.entries(days)){
      const timed = running && clock.date===date;
      if (!timed && !old.some(k=>day?.times?.[k]!=null || day?.targets?.[k]!=null))continue;
      let used=0;
      for(const k of old){
        const max=goal(day,k)*60000;
        const saved=day.times?.[k]??max;
        const remaining=timed && clock.id===k ? Math.min(saved,clock.end-now) : saved;
        used+=max-Math.max(0,Math.min(max,remaining));
      }
      const left=Math.max(0,total(day)*60000-used);
      days[date]={...day,times:{...day.times,oral:left},targets:{...day.targets,oral:total(day)}};
      if(timed && left && clock.end>now)nextClock={id:"oral",date,end:now+left};
    }
    state={...state,days,clock:nextClock,durations:{...state.durations,oral:total()}};
  }
  if (state.clock && !routine.some(t=>t.id===state.clock.id))return {...state,clock:null};
  return state;
}
