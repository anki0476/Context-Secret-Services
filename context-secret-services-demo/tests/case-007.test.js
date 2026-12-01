import test from 'node:test';
import assert from 'node:assert/strict';
import * as layout from '../src/cases/case-007/layout.js';
import {objects} from '../src/cases/case-007/objects.js';
import story from '../src/cases/case-007/story.js';
import {useMovementLayout, canStand} from '../src/movement.js';
import {useObjects, nearbyObjects} from '../src/exploration.js';
import {findPath} from '../src/pathfinding.js';
import {caseLogic} from '../src/case.js';

useMovementLayout(layout);
useObjects(objects);
const start = {x: layout.DETECTIVE_START.x, z: layout.DETECTIVE_START.z};

test('case 007: the detective starts on walkable ground', () => assert.ok(canStand(start.x, start.z)));

test('case 007: every evidence object and person can be reached', () => {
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

test('case 007: every room connects', () => {
  const rooms = {yard: {x: -1.0, z: 3.6}, recovery: {x: -4.9, z: 1.4}, chamber: {x: -1.6, z: 1.7}, records: {x: 4.0, z: 1.3}, office: {x: -4.4, z: -2.4}, observation: {x: -0.6, z: -3.0}, pump: {x: 3.3, z: -2.5}};
  for (const [name, p] of Object.entries(rooms)) { assert.ok(canStand(p.x, p.z), name + ' spot is open'); assert.ok(findPath(start, p), name + ' is reachable'); }
});

test('case 007: logic, reconstruction and reactions are consistent', () => {
  const {canReconstruct, evaluateTheory} = caseLogic(story);
  assert.equal(canReconstruct(new Set(['status', 'sync', 'gatelog'])), false);
  const need = new Set(story.requiredClues); assert.equal(canReconstruct(need), true);
  assert.equal(evaluateTheory('halden', need).correct, true);
  for (const id of ['replacement', 'procedure', 'accident']) assert.ok(evaluateTheory(id, need).message.length > 40);
  const ids = new Set(story.clues.map(c => c.id));
  for (const c of story.reconstruction.claims) for (const s of [...c.support, ...c.optional]) assert.ok(ids.has(s), s);
  for (const e of story.reconstruction.events) assert.ok(ids.has(e.clue), e.clue);
  for (const c of story.clues) assert.ok(typeof story.reactions(c.id, new Set()) === 'string', c.id);
});

test('case 007: the two-timeline sightings are consistent with the clues', () => {
  const ids = new Set(story.clues.map(c => c.id)), R = story.reconstruction;
  for (const s of R.sightings) { assert.ok(ids.has(s.clue), s.clue); assert.ok(['shared', 'inside', 'home'].includes(s.lane)); assert.ok(R.laneConflicts[s.id], 'conflict text for ' + s.id); }
  assert.ok(R.sightings.some(s => s.lane === 'inside') && R.sightings.some(s => s.lane === 'home'));
});
