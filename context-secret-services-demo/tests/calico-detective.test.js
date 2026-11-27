import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCalicoDetective, STRIDE} from '../src/characters/calico-detective.js';

const step = (cat, seconds, opts = {}) => { for (let i = 0; i < Math.round(seconds * 60); i++) cat.motion.update(1 / 60, 0, opts); };
const worldPos = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };

test('rig exposes the articulated joints the motion system drives', () => {
  const cat = createCalicoDetective();
  for (const name of ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'Hat', 'EarL', 'EarR', 'EyeL', 'EyeR', 'ShoulderL', 'ElbowR', 'HipL', 'KneeR', 'AnkleL', 'TailRoot', 'Tail'])
    assert.ok(cat.object.getObjectByName(name), name + ' exists');
  const box = new THREE.Box3().setFromObject(cat.object), size = box.getSize(new THREE.Vector3());
  assert.ok(size.y > 2.4 && size.y < 2.85, 'about 2.55 units tall like the reference scale, got ' + size.y.toFixed(2));
  assert.ok(box.min.y > -0.02 && box.min.y < 0.05, 'boots rest on the ground');
});

test('walking plants the stance foot: it moves backward at the walking speed while staying low', () => {
  const cat = createCalicoDetective(), speed = 1.5;
  step(cat, 1.5, {worldSpeed: speed});
  const ankle = cat.object.getObjectByName('AnkleL');
  let prev = worldPos(ankle), samples = [];
  for (let i = 0; i < 120; i++) {
    cat.motion.update(1 / 60, 0, {worldSpeed: speed});
    const p = worldPos(ankle);
    if (p.y < 0.125 && prev.y < 0.125) samples.push((p.z - prev.z) * 60);
    prev = p;
  }
  assert.ok(samples.length > 20, 'the foot spends time planted');
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
  assert.ok(Math.abs(avg + speed) < speed * 0.3, `planted foot slides back at ~${speed} (got ${avg.toFixed(2)})`);
  assert.ok(STRIDE > 0.6 && STRIDE < 1.4);
});

test('idle stays alive and the cat blinks', () => {
  const cat = createCalicoDetective();
  const head = cat.object.getObjectByName('Head'), eye = cat.object.getObjectByName('EyeL');
  step(cat, 0.1);
  const start = head.quaternion.clone(); let blinked = false;
  for (let i = 0; i < 60 * 8; i++) { cat.motion.update(1 / 60, 0, {worldSpeed: 0}); if (eye.scale.y < 0.5) blinked = true; }
  assert.ok(start.angleTo(head.quaternion) > 0.001, 'head drifts while idle');
  assert.ok(blinked, 'eyes blink within eight seconds');
});

test('inspect raises a paw to the chin and blends back to rest', () => {
  const cat = createCalicoDetective();
  const shoulder = cat.object.getObjectByName('ShoulderR');
  step(cat, 0.3);
  const rest = shoulder.rotation.x;
  cat.motion.inspect(); step(cat, 0.6);
  assert.ok(shoulder.rotation.x < rest - 0.8, 'arm lifts during inspect');
  step(cat, 1.5);
  assert.ok(Math.abs(shoulder.rotation.x - rest) < 0.15, 'arm returns to rest');
});

test('rapid start/stop/turn transitions stay finite and the tail stays attached', () => {
  const cat = createCalicoDetective();
  for (let i = 0; i < 300; i++) cat.motion.update(1 / 60, 0, {worldSpeed: i % 40 < 20 ? 1.75 : 0, turnRate: i % 30 < 15 ? 3 : -3});
  cat.object.traverse(o => assert.ok([...o.position, ...o.quaternion, ...o.scale].every(Number.isFinite), o.name));
  const tail = cat.object.getObjectByName('Tail'), pos = tail.geometry.attributes.position;
  assert.ok([...pos.array].every(Number.isFinite));
  assert.ok(Math.hypot(pos.getX(0), pos.getY(0), pos.getZ(0)) < 0.12, 'tail starts at its root');
  cat.motion.reset(); cat.motion.update(1 / 60, 0, {worldSpeed: 0});
  assert.ok(cat.motion.walkAmount < 0.2);
});
