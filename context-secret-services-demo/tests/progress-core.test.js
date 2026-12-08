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

test('case clock counts only time spent in the case, across sittings', async () => {
  const {readClock, openSitting, heartbeat, clockTotal} = await import('../src/progress-core.js');
  const m = 60_000;
  let c = openSitting(null, 0);                         // day 1: open the case
  for (let t = 15_000; t <= 10 * m; t += 15_000) c = heartbeat(c, t); // play 10 minutes
  assert.equal(clockTotal(c, 10 * m), 10 * m);
  // closed for a whole day, then reopened: the gap is not counted
  const day = 24 * 60 * m;
  c = readClock(JSON.stringify(c));
  c = openSitting(c, day);
  for (let t = day + 15_000; t <= day + 5 * m; t += 15_000) c = heartbeat(c, t); // 5 more minutes
  assert.equal(clockTotal(c, day + 5 * m), 15 * m);
  // backgrounded for an hour without reopening: the next heartbeat starts a new stretch
  c = heartbeat(c, day + 65 * m);
  for (let t = day + 65 * m + 15_000; t <= day + 66 * m; t += 15_000) c = heartbeat(c, t);
  assert.equal(clockTotal(c, day + 66 * m), 16 * m);
  // solving long after the last heartbeat counts only up to that heartbeat
  assert.equal(clockTotal(c, day + 200 * m), 16 * m);
  // an old plain start time still reads
  assert.deepEqual(readClock('1000'), {banked: 0, start: 1000, beat: 1000});
});

test('a ranked solve needs the server clock and must fit the case', async () => {
  const {verifySolve, MIN_SOLVE_MS} = await import('../src/progress-core.js');
  const meta = {clues: 12, required: 10};
  const good = {timeMs: 1, lens: 1, riddle: true, wrong: 0, found: 11, total: 12};
  assert.equal(verifySolve(good, 300_000, meta).ok, true, 'a real solve passes');
  assert.equal(verifySolve(good, 300_000, meta).solve.timeMs, 300_000, 'time comes from the server, not the body');
  assert.equal(verifySolve(good, null, meta).reason, 'untimed', 'no server clock: not ranked');
  assert.equal(verifySolve({}, null, meta).ok, false, 'the empty payload from the review is refused');
  assert.equal(verifySolve(good, MIN_SOLVE_MS - 1, meta).reason, 'unverified', 'faster than anyone can play');
  assert.equal(verifySolve({...good, total: 20, found: 20}, 300_000, meta).ok, false, 'wrong evidence total');
  assert.equal(verifySolve({...good, found: 9}, 300_000, meta).ok, false, 'fewer clues than the case needs');
  assert.equal(verifySolve({...good, found: 13}, 300_000, meta).ok, false, 'more clues than exist');
  assert.equal(verifySolve({...good, lens: -1}, 300_000, meta).ok, false, 'negative counts');
  assert.equal(verifySolve({...good, wrong: '0'}, 300_000, meta).ok, false, 'counts must be numbers');
  assert.equal(verifySolve({...good, found: 10}, 300_000, meta).ok, true, 'filing every clue stays optional');
});
