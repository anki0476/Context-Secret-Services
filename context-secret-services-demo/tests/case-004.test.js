import test from 'node:test';
import assert from 'node:assert/strict';
import * as layout from '../src/cases/case-004/layout.js';
import {objects} from '../src/cases/case-004/objects.js';
import story from '../src/cases/case-004/story.js';
import {useMovementLayout, canStand} from '../src/movement.js';
import {useObjects, nearbyObjects} from '../src/exploration.js';
import {findPath} from '../src/pathfinding.js';
import {caseLogic} from '../src/case.js';

useMovementLayout(layout);
useObjects(objects);
const start = {x: layout.DETECTIVE_START.x, z: layout.DETECTIVE_START.z};

test('case 004: the detective starts on walkable ground', () => assert.ok(canStand(start.x, start.z)));

test('case 004: every evidence object and person can be reached', () => {
  for (const item of objects.filter(o => o.clue || o.talk)) {
    let ok = false;
    for (let x = layout.WALK_BOUNDS.minX; x <= layout.WALK_BOUNDS.maxX && !ok; x += 0.15)
      for (let z = layout.WALK_BOUNDS.minZ; z <= layout.WALK_BOUNDS.maxZ; z += 0.15) {
        if (!canStand(x, z) || !nearbyObjects({x, z}).some(o => o.id === item.id)) continue;
        if (findPath(start, {x, z})) { ok = true; break; }
      }
    assert.ok(ok, `${item.name} must be reachable`);
  }
  assert.deepEqual(new Set(objects.filter(o => o.clue).map(o => o.clue)), new Set(story.clues.map(c => c.id)));
});

test('case 004: every room connects', () => {
  const rooms = {lobby: {x: -3.6, z: 1.2}, corridor: {x: 0.1, z: 0.6}, screening: {x: 3.0, z: 0.35}, passage: {x: -1.8, z: -3.0}, dressing: {x: 2.9, z: -3.5}, booth: {x: 4.9, z: -3.8}, street: {x: 3.0, z: 3.3}};
  for (const [name, p] of Object.entries(rooms)) { assert.ok(canStand(p.x, p.z), name + ' spot is open'); assert.ok(findPath(start, p), name + ' is reachable'); }
});

test('case 004: logic, reconstruction and reactions are consistent', () => {
  const {canReconstruct, evaluateTheory} = caseLogic(story);
  assert.equal(canReconstruct(new Set(['frame', 'stands', 'clasp'])), false);
  const need = new Set(story.requiredClues); assert.equal(canReconstruct(need), true);
  assert.equal(evaluateTheory('celia', need).correct, true);
  for (const id of ['robert', 'stunt']) assert.ok(evaluateTheory(id, need).message.length > 40);
  const ids = new Set(story.clues.map(c => c.id));
  for (const c of story.reconstruction.claims) for (const s of [...c.support, ...c.optional]) assert.ok(ids.has(s), s);
  for (const e of story.reconstruction.events) assert.ok(ids.has(e.clue), e.clue);
  for (const c of story.clues) assert.ok(typeof story.reactions(c.id, new Set()) === 'string', c.id);
});
