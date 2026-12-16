import test from "node:test";
import assert from "node:assert/strict";
import {
  lessons, stages, dailyRule, choices, visitGrammar, completedRules, recordRule,
} from "../lib/grammar.mjs";
import { migrate } from "../lib/routine.mjs";

test("120 lessons from A1 to C2 have unique IDs, examples and a single keyed option", () => {
  assert.deepEqual(stages.map(s => s.level), ["A1", "A2", "B1", "B2", "C1", "C2"]);
  assert.equal(lessons.length, 120);
  for (const key of ["id", "title", "example", "question"]) {
    assert.equal(new Set(lessons.map(l => l[key])).size, lessons.length);
  }
  for (const lesson of lessons) {
    assert.match(lesson.ar, /\p{Script=Arabic}/u);
    assert.ok(lesson.rule && lesson.practice);
    assert.equal(lesson.question.split("___").length, 2);
    const options = choices(lesson);
    assert.equal(new Set(options).size, 3);
    assert.ok(options.includes(lesson.answer));
    assert.deepEqual(options, choices(lesson));
  }
});

test("only opening grammar counts a study day, including gaps, repeats and review", () => {
  let state = { days: { "2024-04-05": { times: { reading: 42 } } } };
  for (let i = 0; i <= lessons.length; i++) {
    const date = new Date(Date.UTC(2026, 0, 1 + 3*i)).toISOString().slice(0, 10);
    const expected = { lesson: lessons[i % lessons.length], review: i >= lessons.length };
    assert.deepEqual(dailyRule(state.days, date), expected);
    state = visitGrammar(state, date);
    assert.equal(visitGrammar(state, date), state);
    assert.deepEqual(dailyRule(state.days, date), expected);
  }
});

test("practice saves once and preserves the journal, legacy material and active timers", () => {
  const date = "2026-12-11";
  const original = {
    books: ["b"], speakingHistory: ["s"], cards: ["c"],
    days: { [date]: { notes: { gist: "notes" }, times: { chunks: 500 } } },
    clock: { id: "grammar", date },
  };
  for (const id of ["reading", "speaking"]) {
    assert.deepEqual(migrate({ ...original, clock: { id } }), { ...original, clock: null });
  }
  const visited = visitGrammar(migrate(original), date);
  const state = recordRule(visited, date, lessons[0].id);
  assert.deepEqual(state, {
    ...original,
    days: { [date]: { ...original.days[date], grammarLesson: "oral2-A1-1", rules: ["oral2-A1-1"] } },
  });
  assert.equal(recordRule(state, date, lessons[0].id), state);
  assert.deepEqual([...completedRules(JSON.parse(JSON.stringify(state.days)))], ["oral2-A1-1"]);
});

test("new lessons have worked Arabic explanations and independent progress", () => {
  for(const lesson of lessons) {
    assert.match(lesson.whyAr, /\p{Script=Arabic}/u);
    assert.match(lesson.topic, /^[a-z]+$/);
    assert.ok(!("darija" in lesson));
    assert.ok(lesson.rule.length > 100);
  }
  const days={"2026-12-01":{grammarLesson:"A1-1",rules:["A1-1"]}};
  assert.equal(dailyRule(days,"2026-12-02").lesson.id,lessons[0].id);
  assert.ok(!completedRules(days).has(lessons[0].id));
});
