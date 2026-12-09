import test from "node:test";
import assert from "node:assert/strict";
import {
  routine,
  resize,
  migrate,
  remaining,
  start,
  pause,
  challengeDay,
} from "../lib/routine.mjs";
const now = Date.parse("2026-12-09T12:00Z"),
  date = "2026-12-09";
test("four adjustable clocks; switching preserves each elapsed interval", () => {
  assert.equal(routine.length, 4);
  assert.equal(
    routine.reduce((s, t) => s + t.minutes, 0),
    40,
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

test("changing a running timer preserves worked time and future preference", () => {
  const s = resize(
    start({ days: {}, clock: null }, "reading", now),
    "reading",
    20,
    now + 9000,
  );
  assert.equal(remaining(s, date, "reading", now + 12000), 1188000);
  assert.equal(remaining(s, "2026-12-10", "reading", now + 12000), 1200000);
  assert.equal(migrate({ ...s, clock: { id: "talk" } }).clock, null);
});
