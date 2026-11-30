import test from 'node:test';
import assert from 'node:assert/strict';
import {detectivePoints, isoWeek, periodKeys, closedPeriods, periodLabel} from '../src/progress-core.js';

const solve = (o = {}) => ({timeMs: 120000, lens: 0, riddle: 0, wrong: 0, found: 10, total: 10, ...o});

test('a perfect fast solve earns the full points', () => {
  assert.equal(detectivePoints(solve(), 0).points, 170); // 100 + 50 speed + 20 clues
});
test('hints, wrong theories and slow solves cost points, streaks add them', () => {
  const base = detectivePoints(solve({timeMs: 11.5 * 60000}), 0).points;
  assert.ok(detectivePoints(solve({timeMs: 11.5 * 60000, lens: 2}), 0).points === base - 20);
  assert.ok(detectivePoints(solve({timeMs: 11.5 * 60000, wrong: 1}), 0).points === base - 15);
  assert.ok(detectivePoints(solve({timeMs: 11.5 * 60000}), 3).points === base + 15);
  assert.equal(detectivePoints(solve({timeMs: 30 * 60000}), 0).parts.find(([n]) => n === 'Speed'), undefined);
});
test('penalties and bonuses are capped, and every solve earns at least 25', () => {
  assert.equal(detectivePoints(solve({lens: 9, riddle: 1}), 0).parts.find(([n]) => n === 'Hints')[1], -40);
  assert.equal(detectivePoints(solve(), 40).parts.find(([n]) => n === 'Streak')[1], 35);
  assert.equal(detectivePoints(solve({timeMs: 99e6, lens: 9, wrong: 9, found: 1}), 0).points, 25);
});
test('ISO weeks follow the standard, including week 53', () => {
  assert.equal(isoWeek('2026-11-28'), '2026-W48');
  assert.equal(isoWeek('2026-11-30'), '2026-W49'); // Monday starts a new week
  assert.equal(isoWeek('2027-01-01'), '2026-W53'); // Friday 1 Jan belongs to the last week of 2026
  assert.equal(isoWeek('2025-12-29'), '2026-W01');
  assert.deepEqual(periodKeys('2026-12-08'), {day: '2026-12-08', week: '2026-W50', month: '2026-12', year: '2026'});
});
test('periods close when the calendar rolls over', () => {
  assert.deepEqual(closedPeriods('2026-12-02'), [{period: 'day', key: '2026-12-01'}]);
  assert.deepEqual(closedPeriods('2026-11-30').map(c => c.period), ['day', 'week']);
  assert.deepEqual(closedPeriods('2027-01-01').map(c => c.period), ['day', 'month', 'year']);
  assert.equal(periodLabel('month', '2026-12'), 'December 2026');
  assert.equal(periodLabel('week', '2026-W48'), 'Week 48, 2026');
});
