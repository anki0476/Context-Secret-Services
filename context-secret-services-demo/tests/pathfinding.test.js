import test from 'node:test';
import assert from 'node:assert/strict';
import {findPath, nearestStandable, clearLine} from '../src/pathfinding.js';
import {canStand} from '../src/movement.js';
import {DETECTIVE_START, PLACES} from '../src/cases/case-001/layout.js';

test('a clear straight line needs a single waypoint', () => {
  const path = findPath({x: -1.5, z: 2.3}, {x: 1.8, z: 2.3});
  assert.equal(path.length, 1);
});

test('routes around the dessert table instead of through it', () => {
  const start = {x: 0, z: -0.6}, goal = {x: 0.2, z: -3.9};
  assert.equal(clearLine(start, goal), false, 'the table blocks the straight line');
  const path = findPath(start, goal);
  assert.ok(path && path.length >= 2, 'path goes around');
  let prev = start;
  for (const p of path) { assert.ok(clearLine(prev, p), 'every leg stays on walkable ground'); prev = p; }
  assert.ok(Math.hypot(prev.x - goal.x, prev.z - goal.z) < 0.3, 'ends at the goal');
});

test('tapping on furniture walks to the nearest standable spot beside it', () => {
  const near = nearestStandable(PLACES.cake.x, PLACES.cake.z);
  assert.ok(near && canStand(near.x, near.z));
  assert.ok(Math.hypot(near.x - PLACES.cake.x, near.z - PLACES.cake.z) < 1.6);
  const path = findPath({x: DETECTIVE_START.x, z: DETECTIVE_START.z}, {x: PLACES.cake.x, z: PLACES.cake.z});
  assert.ok(path, 'the cake is reachable from the start');
});

test('every evidence location can be reached from the start', () => {
  for (const key of ['trolley', 'phone', 'pastryBox', 'cooler', 'banner']) {
    const p = PLACES[key];
    assert.ok(findPath({x: DETECTIVE_START.x, z: DETECTIVE_START.z}, {x: p.x, z: p.z}), key);
  }
});
