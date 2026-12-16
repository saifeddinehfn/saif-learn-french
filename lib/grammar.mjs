import course from "./grammar-course.json" with { type: "json" };

export const lessons = course.flatMap(({ level, lessons }) =>
  lessons.map((lesson, i) => ({ ...lesson, level, id: "oral2-" + level + "-" + (i + 1) }))
);
export const stages = course.map(({ level, goal }) => ({
  level, goal, lessons: lessons.filter(rule => rule.level === level),
}));

// Count study days in the shared journal, not time since signup.
// The recommendation stays the same all day, including after a correct answer.
export function dailyRule(days, date) {
  const previous = Object.entries(days).filter(([key, day]) =>
    key < date && lessons.some(lesson => lesson.id === day?.grammarLesson)
  ).length;
  const saved = lessons.find(lesson => lesson.id === days[date]?.grammarLesson);
  return { lesson: saved || lessons[previous % lessons.length], review: previous >= lessons.length };
}

export function visitGrammar(state, date) {
  const day = state.days[date] || {};
  const { lesson } = dailyRule(state.days, date);
  if (day.grammarLesson === lesson.id) return state;
  return {
    ...state,
    days: { ...state.days, [date]: { ...day, grammarLesson: lesson.id } },
  };
}

export function choices(lesson) {
  const options = [...lesson.alternatives];
  // Keep the order stable when the timer ticks.
  const slot = [...lesson.title].reduce((n, ch) => n + ch.codePointAt(0), 0) % 3;
  options.splice(slot, 0, lesson.answer);
  return options;
}

export function completedRules(days) {
  return new Set(Object.values(days).flatMap(day =>
    Array.isArray(day?.rules) ? day.rules : []
  ));
}

export function recordRule(state, date, id) {
  const day = state.days[date] || {};
  const rules = Array.isArray(day.rules) ? day.rules : [];
  if (rules.includes(id)) return state;
  return {
    ...state,
    days: { ...state.days, [date]: { ...day, rules: [...rules, id] } },
  };
}
