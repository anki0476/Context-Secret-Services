import test from 'node:test';
import assert from 'node:assert/strict';
import {nextStreak, liveStreak, cleanSolve, boardScores, describeScore, grade, caseForDay, hintsUsed} from '../src/progress-core.js';

test('streak grows on consecutive UTC days, holds within a day, resets after a gap', () => {
  let u = nextStreak(null, '2026-12-01'); assert.equal(u.streak, 1);
  u = nextStreak(u, '2026-12-01'); assert.equal(u.streak, 1); assert.equal(u.changed, false);
  u = nextStreak(u, '2026-12-02'); assert.equal(u.streak, 2);
  u = nextStreak(u, '2026-12-03'); assert.equal(u.streak, 3); assert.equal(u.best, 3);
  u = nextStreak(u, '2026-12-05'); assert.equal(u.streak, 1); assert.equal(u.best, 3);
  assert.equal(nextStreak({lastDay: '2026-12-31', streak: 4}, '2027-01-01').streak, 5, 'crosses year boundary');
});

test('displayed streak lapses when yesterday was missed', () => {
  assert.equal(liveStreak({lastDay: '2026-12-02', streak: 3}, '2026-12-03'), 3);
  assert.equal(liveStreak({lastDay: '2026-12-01', streak: 3}, '2026-12-03'), 0);
  assert.equal(liveStreak(null, '2026-12-03'), 0);
});

test('solve reports are clamped and server time wins over client time', () => {
  const s = cleanSolve({timeMs: 5, lens: -3, riddle: 'yes', wrong: 400, found: 5, total: 5}, 42_000);
  assert.deepEqual(s, {timeMs: 42_000, lens: 0, riddle: 1, wrong: 9, found: 5, total: 5});
  assert.equal(cleanSolve({timeMs: 10}).timeMs, 1000, 'minimum one second');
  assert.equal(hintsUsed({lens: 2, riddle: 1, wrong: 1}), 4);
});

test('board scores order by the primary stat, then by time', () => {
  const a = boardScores(cleanSolve({timeMs: 90_000, lens: 0, wrong: 0})), b = boardScores(cleanSolve({timeMs: 30_000, lens: 1, wrong: 0}));
  assert.ok(b.time < a.time, 'faster wins fastest');
  assert.ok(a.hints < b.hints, 'no hints beats a fast lens user');
  assert.ok(a.lens < b.lens);
  assert.equal(describeScore('hints', b.hints), '1 hint · 30s');
  assert.equal(describeScore('time', 125_000), '2m 05s');
});

test('rating rewards thorough, first-try, hint-free solves', () => {
  assert.equal(grade({found: 5, total: 5, wrong: 0, lens: 0, riddle: 0}).letter, 'S');
  assert.equal(grade({found: 3, total: 5, wrong: 3, lens: 4, riddle: 1}).letter, 'C');
});

test('daily schedule maps calendar days to catalog order', () => {
  const cat = [{id: 'a'}, {id: 'b'}, {id: 'c'}];
  assert.equal(caseForDay(cat, '2026-12-01', '2026-12-01').entry.id, 'a');
  assert.equal(caseForDay(cat, '2026-12-01', '2026-12-03').entry.id, 'c');
  assert.equal(caseForDay(cat, '2026-12-01', '2026-12-03').day, 3);
  assert.equal(caseForDay(cat, '2026-12-01', '2026-12-09').exhausted, true);
  assert.equal(caseForDay(cat, '2026-12-05', '2026-12-01'), null);
});
