import test from "node:test";
import assert from "node:assert/strict";
import {
  routine,
  remaining,
  start,
  pause,
  challengeDay,
} from "../lib/routine.mjs";
const now = Date.parse("2026-12-09T12:00Z"),
  date = "2026-12-09";
test("seven clocks total one hour; switching preserves each elapsed interval", () => {
  assert.equal(routine.length, 7);
  assert.equal(
    routine.reduce((s, t) => s + t.minutes, 0),
    60,
  );
  let s = start({ days: {}, clock: null }, "input", now);
  s = start(s, "shadow", now + 9000);
  assert.equal(remaining(s, date, "input", now + 20000), 891000);
  s = pause(JSON.parse(JSON.stringify(s)), now + 14000);
  assert.equal(remaining(s, date, "shadow", now + 20000), 595000);
  s = start(s, "input", now + 20000);
  s = pause(s, now + 990000);
  assert.equal(remaining(s, date, "input", now + 990000), 0);
  assert.equal(remaining(s, "2026-12-10", "input", now + 990000), 900000);
  assert.equal(challengeDay(date, "2026-12-10"), 2);
});
