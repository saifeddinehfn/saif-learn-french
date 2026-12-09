import { dayKey, DAY_MS } from "./learning.mjs";

export const routine = [
  [
    "input",
    "Écoute compréhensible",
    "headphones",
    15,
    "Écoutez un extrait de 5 à 15 minutes dont vous comprenez environ 85 %. Écoutez sans texte, reprenez avec la transcription française, puis écoutez encore sans regarder.",
    "اسمع بلا نص، عاود مع النص الفرنسي، ومن بعد جرّب تفهم بلا ما تقرا.",
  ],
  [
    "shadow",
    "Shadowing",
    "mic",
    10,
    "Reprenez 30 à 60 secondes du même extrait. Lisez en écoutant, imitez phrase par phrase, puis parlez juste derrière la voix. Enregistrez-vous et comparez le rythme.",
    "قلّد نفس المقطع جملة بجملة، ومن بعد هضر مباشرة ورا المتكلم وقارن التسجيل.",
  ],
  [
    "chunks",
    "Mes chunks",
    "cards",
    5,
    "Relevez cinq expressions du jour. Retrouvez leur sens puis révélez la traduction et le contexte si nécessaire.",
    "خرج خمسة تعابير من اللي سمعتي أو قريتي واستعمل كل واحد فجملة من حياتك.",
  ],
  [
    "reading",
    "Lecture extensive",
    "book",
    10,
    "Lisez plusieurs pages sans interrompre le fil de l’histoire. Cherchez seulement ce qui bloque le sens. Résumez une idée avec vos mots.",
    "قرا باش تتبع الفكرة، وقلب غير على الكلمات اللي حبسات ليك الفهم.",
  ],
  ["speaking","Expression orale","chat",10,"Parlez librement, analysez votre enregistrement puis répétez la reformulation.","تحدث بحرية ثم راجع الأخطاء وأعد نطق الصياغة الصحيحة."],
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
export function migrate(state) {
  if (state.clock && !routine.some((t) => t.id === state.clock.id))
    return { ...state, clock: null };
  return state;
}
