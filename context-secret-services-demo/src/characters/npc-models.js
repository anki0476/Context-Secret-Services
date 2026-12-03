// Sculpted NPC models (the owner's Meshy characters), shared by every case. Each file loads once and is cloned
// per character with its own skeleton and animation. Anything that asks for a model gets the built-in
// townsperson first; the sculpted model replaces it as soon as it has loaded, keeping position and pose.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {characterAnimation} from '../character-animation.js';
import {applyRecolor, lookFor} from './npc-recolor.js';
import {applyVariety} from './npc-variety.js';
let copies = 0; // each new copy gets the next look, so crowds vary

export const NPC_MODELS = {
  youngMan: {url: '/models/npc-young-man.glb', height: 2.35},                         // base 1: young man, casual
  youngWoman: {url: '/models/npc-young-woman.glb', height: 2.3, borrow: 'youngMan'},   // base 2: young woman, casual
  youngMan2: {url: '/models/npc-young-man-2.glb', height: 2.35, borrow: 'youngMan'},   // base 8: second young man
  winterGirl: {url: '/models/npc-winter-girl.glb', height: 2.3, borrow: 'youngMan'},   // winter coat, ginger hair, Nordic sweater
  santa: {url: '/models/npc-santa.glb', height: 2.4, borrow: 'youngMan', recolor: false, variety: false, heightScale: 0.84}, // bulkier than the built-in Santa, whose height includes a tall hat // Case 5's Santa (Walt)
};
// The order crowds draw sculpted models in, so a crowd mixes them instead of repeating one.
export const CROWD_MODELS = ['youngMan', 'youngWoman', 'youngMan2', 'winterGirl'];
// Winter scenes (Case 5) draw mostly bundled-up people.
export const WINTER_MODELS = ['winterGirl', 'youngWoman', 'winterGirl', 'youngMan'];
export const winterModel = i => WINTER_MODELS[((i % WINTER_MODELS.length) + WINTER_MODELS.length) % WINTER_MODELS.length];
export const crowdModel = i => CROWD_MODELS[((i % CROWD_MODELS.length) + CROWD_MODELS.length) % CROWD_MODELS.length];
const cache = new Map(), loader = new GLTFLoader();
const load = key => {
  const def = NPC_MODELS[key]; if (!def) return Promise.resolve(null);
  if (!cache.has(key)) cache.set(key, loader.loadAsync(def.url).catch(() => null));
  return cache.get(key);
};

// A fresh copy of a model: its own skeleton, matte materials, standing on y = 0, scaled to the given height.
export async function npcInstance(key, height, seed = copies++) {
  const gltf = await load(key); if (!gltf) return null;
  const scene = cloneSkinned(gltf.scene);
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene), h = box.max.y - box.min.y;
  const k = (height || NPC_MODELS[key].height || 2.35) / (h || 1); scene.scale.multiplyScalar(k); scene.position.y -= box.min.y * k;
  scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (o.material) { o.material = o.material.clone(); o.material.metalness = 0; o.material.roughness = Math.max(0.6, o.material.roughness ?? 0.8); if (NPC_MODELS[key].recolor !== false) applyRecolor(o.material, key, lookFor(key, seed)); } } });
  const holder = new THREE.Group(); holder.add(scene);
  if (NPC_MODELS[key].variety !== false) applyVariety(holder, key, seed); // height, build and an accessory per copy
  // Models exported without real animation (a one-frame pose) borrow another model's clips: the rigs share the
  // same 24 bones, only the names differ ("mixamorig:Hips" vs "Hips"), so tracks are renamed to match. Only
  // rotations are copied (positions and scales stay this model's own), so the walk fits any body.
  let clips = gltf.animations.filter(a => a.duration > 0.1);
  const def = NPC_MODELS[key];
  if (!clips.length && def.borrow) {
    const donor = await load(def.borrow), names = new Set(); scene.traverse(o => names.add(o.name));
    const rename = n => { const [node, prop] = [n.slice(0, n.lastIndexOf('.')), n.slice(n.lastIndexOf('.') + 1)]; const bare = node.replace(/^mixamorig:?/, ''); const hit = names.has(node) ? node : names.has(bare) ? bare : names.has('mixamorig' + bare) ? 'mixamorig' + bare : null; return hit ? `${hit}.${prop}` : null; };
    clips = (donor?.animations || []).map(c => { const tracks = c.tracks.filter(t => /\.quaternion$/.test(t.name) && !/headfront|HeadTop_End|_end\./i.test(t.name)) /* rotations only: bone lengths differ between models, so copied positions or extra face bones would stretch the mesh */.map(t => { const n = rename(t.name); if (!n) return null; const t2 = t.clone(); t2.name = n; return t2; }).filter(Boolean); return new THREE.AnimationClip(c.name, c.duration, tracks); });
  }
  const motion = characterAnimation({scene, animations: clips});
  return {object: holder, motion};
}

// Swap a built townsperson ({object, motion}) for a sculpted model in place. The townsperson's motion object is
// kept (callers hold a reference to it) but drives the new model from then on.
// options.pose(bones): a pose re-applied on top of the animation every frame (sitting, reaching, carrying).
// options.onReady(bones, inst): one-time setup once the model is in, e.g. attaching props to a hand.
export function useNpcModel(person, key, options = {}) {
  // match the replaced figure's height in its parent's space, so case-specific scaling still applies
  const ob = new THREE.Box3().setFromObject(person.object), ps = person.object.parent ? person.object.parent.getWorldScale(new THREE.Vector3()).y : 1;
  const height = (ob.max.y - ob.min.y) / (ps || 1);
  npcInstance(key, height > 0.5 ? height * (NPC_MODELS[key]?.heightScale || 1) : undefined).then(inst => {
    if (!inst || !person.object.parent) return;
    const parent = person.object.parent, old = person.object;
    inst.object.position.copy(old.position); inst.object.rotation.copy(old.rotation);
    parent.add(inst.object); parent.remove(old);
    // Case code may still pose the old figure's joints (e.g. guests raising phones): keep that rig reachable but
    // detached, so those calls are harmless instead of crashing.
    inst.object.userData.rig = old.userData.rig;
    person.object = inst.object; person.sculpted = true;
    const bones = {}; inst.object.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o; });
    options.onReady?.(bones, inst);
    // A pose is applied on top of a fixed base: every limb is restored to its snapshot first, so the pose's
    // rotations never pile up frame after frame (some bones aren't reset by the animation).
    inst.motion.update(0, 0, {}); const base = Object.values(bones).map(b => [b, b.quaternion.clone()]);
    const applyPose = () => { if (!options.pose) return; for (const [b, q] of base) b.quaternion.copy(q); options.pose(bones); };
    const m = person.motion; m.update = (dt, speed, opts = {}) => { if (options.pose) applyPose(); else inst.motion.update(dt, speed, opts); };
    applyPose();
  });
  return person;
}
