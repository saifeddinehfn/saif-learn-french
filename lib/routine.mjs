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
    "Expressions en contexte",
    "cards",
    5,
    "Relevez cinq expressions du jour. Pour chacune, notez le sens et inventez une phrase sur votre propre vie.",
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
  [
    "talk",
    "Conversation réelle",
    "chat",
    10,
    "Parlez avec un collègue ou racontez votre idée à voix haute. Réutilisez deux expressions. Si un mot vous échappe, décrivez-le en français.",
    "هضر مع شي زميل. إلا نسيتي شي كلمة، شرحها بالفرنسية وكمل كلامك.",
  ],
  [
    "feedback",
    "Journal d’erreurs",
    "edit",
    5,
    "Après avoir parlé, choisissez jusqu’à trois erreurs. Notez la formulation entendue, la correction et une nouvelle phrase. Redites votre idée.",
    "من بعد الهضرة، اختار حتى لثلاثة أخطاء. صححهم وعاود استعمل التركيب فجملة أخرى.",
  ],
  [
    "review",
    "Révision espacée",
    "repeat",
    5,
    "Regardez le sens, retrouvez le français à voix haute, puis révélez la réponse. Employez le chunk dans une nouvelle phrase avant de vous évaluer.",
    "شوف المعنى، قول التعبير بالفرنسية من ذاكرتك، عاد قلب البطاقة وقيّم راسك.",
  ],
].map(([id, title, icon, minutes, guide, ar]) => ({
  id,
  title,
  icon,
  minutes,
  guide,
  ar,
}));

export const prompts = [
  "Discutez librement d’un sujet qui vous plaît.",
  "Racontez votre week-end.",
  "Expliquez un problème au travail.",
  "Défendez votre avis sur un sujet.",
  "Proposez une idée ou une solution.",
  "Parlez de vos objectifs.",
  "Résumez un livre ou une vidéo.",
];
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
  const max = routine.find((t) => t.id === id).minutes * 60000;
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
