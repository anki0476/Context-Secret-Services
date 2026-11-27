import test from 'node:test';
import assert from 'node:assert/strict';
import * as layout from '../src/cases/case-003/layout.js';
import {objects} from '../src/cases/case-003/objects.js';
import story from '../src/cases/case-003/story.js';
import {useMovementLayout, canStand} from '../src/movement.js';
import {useObjects, nearbyObjects} from '../src/exploration.js';
import {findPath} from '../src/pathfinding.js';
import {caseLogic} from '../src/case.js';

useMovementLayout(layout);
useObjects(objects);
const start = {x: layout.DETECTIVE_START.x, z: layout.DETECTIVE_START.z};

test('case 003: the detective starts on walkable ground', () => assert.ok(canStand(start.x, start.z)));

test('case 003: every evidence object can be inspected from a reachable spot', () => {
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

test('case 003: every room connects', () => {
  const rooms = {court: {x: -3.3, z: -1.0}, foyer: {x: 1.4, z: 0.4}, bay: {x: 1.5, z: -2.4}, office: {x: 4.2, z: -3.4}, hall: {x: 3.75, z: 0.1}, street: {x: -2.0, z: 3.6}};
  for (const [name, p] of Object.entries(rooms)) { assert.ok(canStand(p.x, p.z), name + ' spot is open'); assert.ok(findPath(start, p), name + ' is reachable'); }
});

test('case 003: logic needs the seven causal clues', () => {
  const {canReconstruct, evaluateTheory} = caseLogic(story);
  assert.equal(canReconstruct(new Set(['speaker', 'kit', 'photo', 'case'])), false);
  const need = new Set(story.requiredClues); assert.equal(canReconstruct(need), true);
  assert.equal(evaluateTheory('mara', need).correct, true);
  for (const id of ['eli', 'leon', 'safe']) assert.ok(evaluateTheory(id, need).message.length > 40);
  // every reconstruction claim is backed by real clue ids, and the event cards point at clues
  const ids = new Set(story.clues.map(c => c.id));
  for (const c of story.reconstruction.claims) for (const s of [...c.support, ...c.optional]) assert.ok(ids.has(s), s);
  for (const e of story.reconstruction.events) assert.ok(ids.has(e.clue), e.clue);
  for (const c of story.clues) assert.ok(typeof story.reactions(c.id, new Set()) === 'string', c.id);
});
