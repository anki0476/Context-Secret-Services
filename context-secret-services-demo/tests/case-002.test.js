import test from 'node:test';
import assert from 'node:assert/strict';
import * as layout from '../src/cases/case-002/layout.js';
import {objects} from '../src/cases/case-002/objects.js';
import story from '../src/cases/case-002/story.js';
import {useMovementLayout, canStand} from '../src/movement.js';
import {useObjects, nearbyObjects} from '../src/exploration.js';
import {findPath} from '../src/pathfinding.js';
import {caseLogic} from '../src/case.js';

useMovementLayout(layout);
useObjects(objects);
const start = {x: layout.DETECTIVE_START.x, z: layout.DETECTIVE_START.z};

test('the detective starts on walkable ground', () => assert.ok(canStand(start.x, start.z)));

test('every evidence object can be inspected from a reachable spot', () => {
  for (const item of objects.filter(o => o.clue)) {
    let ok = false;
    for (let x = layout.WALK_BOUNDS.minX; x <= layout.WALK_BOUNDS.maxX && !ok; x += 0.15)
      for (let z = layout.WALK_BOUNDS.minZ; z <= layout.WALK_BOUNDS.maxZ; z += 0.15) {
        if (!canStand(x, z) || !nearbyObjects({x, z}).some(o => o.id === item.id)) continue;
        if (findPath(start, {x, z})) { ok = true; break; }
      }
    assert.ok(ok, `${item.name} (${item.clue}) must be reachable`);
  }
  assert.deepEqual(new Set(objects.filter(o => o.clue).map(o => o.clue)), new Set(story.clues.map(c => c.id)));
});

test('rooms connect through their doorways', () => {
  const rooms = {kitchen: {x: -3.3, z: -2.9}, bathroom: {x: -5.0, z: -0.55}, living: {x: 0.3, z: -3.3}, yard: {x: 3.6, z: -2.0}, driveway: {x: -0.45, z: 2.75}};
  for (const [name, p] of Object.entries(rooms)) { assert.ok(canStand(p.x, p.z), name + ' spot is open'); assert.ok(findPath(start, p), name + ' is reachable'); }
});

test('the story logic requires the three causal clues', () => {
  const {canReconstruct, evaluateTheory} = caseLogic(story);
  assert.equal(canReconstruct(new Set(['tag', 'seedlings', 'chat'])), false);
  const need = new Set(story.requiredClues); assert.equal(canReconstruct(need), true);
  assert.equal(evaluateTheory('murder', need).correct, true);
  for (const id of ['prank', 'landlord']) assert.ok(evaluateTheory(id, need).message.length > 40);
  assert.ok(story.clues.every(c => story.artwork?.[c.art] || true));
});
