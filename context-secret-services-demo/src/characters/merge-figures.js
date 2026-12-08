// Procedural figures drawn as a handful of meshes instead of ~50, the way games skin a character's parts into one
// mesh.
//
// Why: a built-in townsperson is ~50 small meshes (head, hair tufts, eyes, sleeves, buttons...) with 14-20
// materials, and every mesh costs a draw call in the main pass and another in the shadow pass. On phones the
// processor time spent issuing those calls set the frame rate: Case 2's (The Last Safe) six figures were ~320 of its ~480 draws.
//
// Each figure's parts are grouped by material, ignoring colour (baked into the vertices, as in the kit.js
// batches), and each group becomes one skinned mesh. Every original part stays where it was as the bone that moves
// its own vertices, so all existing animation (breathing, glances, fidgets, case poses, reenactments) works
// unchanged; the parts just stop drawing themselves. See-through and glowing parts keep their own meshes.
// Persons are never climbable and nothing else raycasts them, so the merged meshes skip raycasts.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {colourlessKey} from '../environment/kit.js';

const noRaycast = () => {};
const shown = (o, root) => { for (let n = o; n && n !== root; n = n.parent) if (!n.visible) return false; return true; };

function bake(part, toRoot, bone) {
  const g = part.geometry.clone();
  for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
  const n = g.attributes.position.count;
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.index) { const idx = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); }
  g.clearGroups();
  const m = new THREE.Matrix4().multiplyMatrices(toRoot, part.matrixWorld);
  g.applyMatrix4(m);
  if (m.determinant() < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } } // a mirrored part keeps facing outwards
  const {r, g: gr, b} = part.material.color, c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = gr; c[i * 3 + 2] = b; si[i * 4] = bone; sw[i * 4] = 1; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return g;
}

function mergeFigure(root) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !shown(o, root)) return;
    if (!o.geometry?.attributes.position || Object.keys(o.geometry.morphAttributes).length) return;
    const key = colourlessKey(o.material, true); if (key === null) return;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });
  const toRoot = root.matrixWorld.clone().invert(), bones = [], boneOf = new Map(), meshes = [];
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map(part => { if (!boneOf.has(part)) { boneOf.set(part, bones.length); bones.push(part); } return bake(part, toRoot, boneOf.get(part)); });
    const geometry = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
    if (!geometry) continue;
    const material = list[0].material.clone(); material.color.set(0xffffff); material.vertexColors = true;
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.name = `${root.name || 'figure'} (merged)`; mesh.castShadow = list.some(p => p.castShadow); mesh.receiveShadow = list.some(p => p.receiveShadow);
    mesh.raycast = noRaycast;
    root.add(mesh); meshes.push(mesh);
    for (const part of list) part.layers.disableAll(); // still moves (it's a bone now), no longer drawn or cast
  }
  if (!meshes.length) return 0;
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones); // bind pose: the figure as it stands now
  for (const mesh of meshes) mesh.bind(skeleton, mesh.matrixWorld);
  return meshes.length;
}

// Merge every built-in figure under `scene` (call after the level-of-detail pass). Skips figures about to be
// replaced by a sculpted model, and anything under `skip` (the detective, whose skirt is re-shaped every frame).
export function mergeFigures(scene, skip = []) {
  const roots = [];
  scene.traverse(o => {
    if (!o.userData?.rig || o.userData.npcPending || o.userData.merged) return;
    for (let p = o.parent; p; p = p.parent) if (p.userData?.rig || skip.includes(p)) return;
    if (skip.includes(o)) return;
    roots.push(o);
  });
  let figures = 0, before = 0, after = 0;
  for (const root of roots) {
    let n0 = 0; root.traverse(o => { if (o.isMesh) n0++; });
    const made = mergeFigure(root); root.userData.merged = true;
    if (!made) continue;
    let n1 = 0; root.traverse(o => { if (o.isMesh && o.layers.mask !== 0) n1++; });
    figures++; before += n0; after += n1;
  }
  return {figures, meshesBefore: before, meshesAfter: after};
}
