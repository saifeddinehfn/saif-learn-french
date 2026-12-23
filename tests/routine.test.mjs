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
test("three adjustable clocks; switching preserves each elapsed interval", () => {
  assert.equal(routine.length, 3);
  assert.equal(
    routine.reduce((s, t) => s + t.minutes, 0),
    40,
  );
  let s = start({ days: {}, clock: null }, "oral", now);
  s = start(s, "grammar", now + 9000);
  assert.equal(remaining(s, date, "oral", now + 20000), 1491000);
  s = pause(JSON.parse(JSON.stringify(s)), now + 14000);
  assert.equal(remaining(s, date, "grammar", now + 20000), 595000);
  s = start(s, "oral", now + 20000);
  s = pause(s, now + 1700000);
  assert.equal(remaining(s, date, "oral", now + 1700000), 0);
  assert.equal(remaining(s, "2026-12-10", "oral", now + 1700000), 1500000);
  assert.equal(challengeDay(date, "2026-12-10"), 2);
});

test("changing a running timer preserves worked time and future preference", () => {
  const s = resize(
    start({ days: {}, clock: null }, "grammar", now),
    "grammar",
    20,
    now + 9000,
  );
  assert.equal(remaining(s, date, "grammar", now + 12000), 1188000);
  assert.equal(remaining(s, "2026-12-10", "grammar", now + 12000), 1200000);
  assert.equal(migrate({ ...s, clock: { id: "talk" } }).clock, null);
});

test("merging listening and shadowing preserves elapsed minutes, active timer and notes once",()=>{
  const old={durations:{input:20,shadow:10},clock:{id:"shadow",date,end:now+240000},
    days:{[date]:{notes:{excerpt:"Bonjour"},times:{input:600000,shadow:600000}},
    yesterday:{times:{input:0,shadow:0},targets:{input:12,shadow:8}}}};
  const merged=migrate(old,now);
  assert.equal(merged.clock.id,"oral");
  assert.equal(remaining(merged,date,"oral",now),840000);
  assert.equal(remaining(merged,date,"oral",now+40000),800000);
  assert.equal(remaining(merged,"yesterday","oral",now),0);
  assert.equal(remaining(merged,"tomorrow","oral",now),1800000);
  assert.equal(merged.days[date].notes.excerpt,"Bonjour");
  assert.deepEqual(migrate(merged,now+5000),merged);
  assert.equal(old.clock.id,"shadow");
  const expired=migrate({days:{},clock:{id:"input",date,end:now-100}},now);
  assert.equal(expired.clock,null);
  assert.equal(remaining(expired,date,"oral",now),600000);
});
