// A small skeleton for a sculpted model that was exported without one (Case 1's CEO), so the same idle life
// as every rigged character (breathing, weight shift, arm drift, glances, turning to look at the detective;
// character-animation.js) can drive it. Bones use the names that code looks for; each vertex is weighted to
// them by where it sits on the body, as fractions of the mesh height:
//   feet 0–25%, hands at the sides 25–40%, torso 40–70%, neck about 70%, head above.
// The motion is small (the head turns most, about 30°), so position-based weights hold up on a chibi body.
import * as THREE from 'three';

const s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Returns the clips to pass to characterAnimation ({scene, animations}), or null if there is no single mesh.
export function autoRig(scene, {neck = 0.7, shoulder = 0.645} = {}) {
  let mesh = null, n = 0; scene.traverse(o => { if (o.isMesh) { mesh = mesh || o; n++; } });
  if (!mesh || n !== 1 || mesh.isSkinnedMesh) return null;
  const g = mesh.geometry; g.computeBoundingBox();
  const bb = g.boundingBox, H = bb.max.y - bb.min.y, Y = f => bb.min.y + H * f, cz = (bb.min.z + bb.max.z) / 2;
  const sx = Math.max(Math.abs(bb.min.x), bb.max.x) / 0.176; // arm spacing, measured on the CEO, scaled to this mesh
  const at = {Hips: [0, 0.42], Spine: [0, 0.5], Spine2: [0, 0.6], Neck: [0, neck], Head: [0, neck + 0.03], LeftArm: [0.085 * sx, shoulder], RightArm: [-0.085 * sx, shoulder]};
  const parentOf = {Spine: 'Hips', Spine2: 'Spine', Neck: 'Spine2', Head: 'Neck', LeftArm: 'Spine2', RightArm: 'Spine2'};
  const names = Object.keys(at), bones = {}, abs = k => new THREE.Vector3(at[k][0], Y(at[k][1]), cz);
  for (const k of names) { const b = new THREE.Bone(); b.name = k; bones[k] = b; }
  for (const k of names) { const p = parentOf[k]; bones[k].position.copy(p ? abs(k).sub(abs(p)) : abs(k)); if (p) bones[p].add(bones[k]); }

  // Weights: head and neck by height; an arm where the vertex sits outside the torso (the torso narrows towards
  // the shoulders, so the cut-off does too) and below the shoulder; the rest of the body shades hips → spine → chest.
  const pos = g.attributes.position, idx = new Uint16Array(pos.count * 4), wts = new Float32Array(pos.count * 4);
  const I = Object.fromEntries(names.map((k, i) => [k, i]));
  for (let v = 0; v < pos.count; v++) {
    const f = (pos.getY(v) - bb.min.y) / H, ax = Math.abs(pos.getX(v)) / sx;
    const head = s(neck + 0.01, neck + 0.04, f), nk = s(neck - 0.02, neck + 0.01, f) * (1 - head);
    const thr = 0.12 + (0.088 - 0.12) * Math.min(1, Math.max(0, (f - 0.3) / 0.35));
    const arm = (1 - head - nk) * s(thr - 0.012, thr + 0.012, ax) * (1 - s(shoulder + 0.015, shoulder + 0.045, f)) * s(0.2, 0.26, f);
    const rest = Math.max(0, 1 - head - nk - arm), chest = rest * s(0.52, 0.62, f), spine = (rest - chest) * s(0.38, 0.48, f);
    const list = [['Head', head], ['Neck', nk], [pos.getX(v) > 0 ? 'LeftArm' : 'RightArm', arm], ['Spine2', chest], ['Spine', spine], ['Hips', rest - chest - spine]]
      .filter(e => e[1] > 1e-4).sort((p, q) => q[1] - p[1]).slice(0, 4);
    const sum = list.reduce((a, e) => a + e[1], 0) || 1;
    list.forEach(([k, w], j) => { idx[v * 4 + j] = I[k]; wts[v * 4 + j] = w / sum; });
    if (!list.length) { idx[v * 4] = I.Hips; wts[v * 4] = 1; }
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wts, 4));

  // Swap the plain mesh for a skinned one with the same geometry, material and place in the scene.
  const sm = new THREE.SkinnedMesh(g, mesh.material);
  sm.name = mesh.name; sm.position.copy(mesh.position); sm.quaternion.copy(mesh.quaternion); sm.scale.copy(mesh.scale);
  sm.castShadow = mesh.castShadow; sm.receiveShadow = mesh.receiveShadow; sm.frustumCulled = false; // the skinned bounds stay at rest; a head turn must never cull him
  const parent = mesh.parent; parent.add(sm); parent.remove(mesh);
  sm.add(bones.Hips); sm.updateMatrixWorld(true);
  sm.bind(new THREE.Skeleton(names.map(k => bones[k])));
  // A still standing pose (the sculpt's own) for the idle and walk slots; the life layer moves on top of it.
  const still = name => new THREE.AnimationClip(name, 1, [new THREE.QuaternionKeyframeTrack('Hips.quaternion', [0], [0, 0, 0, 1])]);
  return [still('Idle'), still('Walk')];
}
