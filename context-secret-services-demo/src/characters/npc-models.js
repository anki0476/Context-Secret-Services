// Sculpted NPC models (the owner's Meshy characters), shared by every case. Each file loads once and is cloned
// per character with its own skeleton and animation. Anything that asks for a model gets the built-in
// townsperson first; the sculpted model replaces it as soon as it has loaded, keeping position and pose.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fitTextures, modelUrl} from '../device-tier.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {characterAnimation} from '../character-animation.js';
import {applyRecolor, applyUniform, lookFor} from './npc-recolor.js';
import {applyVariety} from './npc-variety.js';
let copies = 0; // each new copy gets the next look, so crowds vary

export const NPC_MODELS = {
  youngMan: {url: '/models/npc-young-man.glb', height: 2.35},                         // base 1: young man, casual
  youngWoman: {url: '/models/npc-young-woman.glb', height: 2.3, borrow: 'youngMan'},   // base 2: young woman, casual
  youngMan2: {url: '/models/npc-young-man-2.glb', height: 2.35, borrow: 'youngMan'},   // base 8: second young man
  winterGirl: {url: '/models/npc-winter-girl.glb', height: 2.3, borrow: 'youngMan'},   // winter coat, ginger hair, Nordic sweater
  eli: {url: '/models/npc-eli.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false, brace: 0x26335a}, // Case 3's Eli: the wrist brace is a clue
  floralMan: {url: '/models/npc-floral-man.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Jason (Case 7) and the landlord (Case 2)
  jasonGown: {url: '/models/npc-jason-gown.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 7: the original Jason, in the facility's gown
  lucia: {url: '/models/npc-lucia.glb', height: 2.25, recolor: false, variety: false}, // Case 7's Lucia (unrigged: a still figure)
  nurse: {url: '/models/npc-nurse.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 7's nurse (the owner's model)
  doctor: {url: '/models/ceo.glb', height: 2.4, recolor: false, variety: false, uniform: {color: 0xf6f6f2, match: 'dark', below: 0.71}}, // Case 7's Dr Halden: the CEO model, dressed all in white
  dee: {url: '/models/npc-case2-lady.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false, cast: 0xf4f1ea}, // Case 2's Dee Marsh: the white arm cast is part of her story
  robertSpy: {url: '/models/npc-robert-spy.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 4: Robert dressed as the spy
  robertBat: {url: '/models/npc-robert-bat.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 4: Robert dressed as the caped bat hero
  robertThief: {url: '/models/npc-robert-thief.glb', height: 2.35, recolor: false, variety: false}, // Case 4: Robert as the thief (unrigged still figure, decimated to ~36k tris)
  robertCasual: {url: '/models/npc-robert-casual.glb', height: 2.35, recolor: false, variety: false}, // Case 4's host: Robert as himself, in a green shirt (unrigged still figure, decimated)
  djLeon: {url: '/models/npc-dj-leon.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 3's DJ, as designed
  adrian: {url: '/models/npc-adrian.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 5's host, Adrian Voss, in his grey sweater (the owner's model)
  leonTech: {url: '/models/npc-leon-tech.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's host, Leon Mercer the AV technician, in his cap (the owner's model)
  mara: {url: '/models/npc-mara.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 3's organizer, Mara, in her blazer (the owner's model)
  nadia: {url: '/models/npc-nadia.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 3's volunteer, Nadia, with her ponytail (the owner's model)
  celia: {url: '/models/npc-celia.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 4's event coordinator, Celia Ward, in a maroon blazer (the owner's model)
  attendant: {url: '/models/npc-attendant.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 4's lobby attendant, in a bellhop uniform (the owner's model)
  mira: {url: '/models/npc-mira.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 4's costume supervisor, Mira Sen, in her apron (the owner's model)
  owen: {url: '/models/npc-owen.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 4's projectionist, Owen Price, with his headphones (the owner's model)
  hana: {url: '/models/npc-hana.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 5's Hana Morley, the watch's owner, in her green sweater (the owner's model)
  nora: {url: '/models/npc-nora.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 5's Nora Voss, Adrian's wife, in her beige sweater (the owner's model)
  coatcheck: {url: '/models/npc-coatcheck.glb', height: 2.35, recolor: false, variety: false, heightScale: 0.85}, // sized like Santa: the built-in figure's height includes a tall hat // Case 5's coat-check volunteer in a Santa hat and vest (unrigged: a still figure)
  dana: {url: '/models/npc-dana.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's organizer, Dana Holt, in a teal blazer (the owner's model)
  okafor: {url: '/models/npc-okafor.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's theatre manager, Mr Okafor, in a burgundy suit (the owner's model)
  jonah: {url: '/models/npc-jonah.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's performer Jonah, in the fan costume (the owner's model)
  ortiz: {url: '/models/npc-ortiz.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 7's night guard Ortiz (the owner's model)
  hooded: {url: '/models/npc-hooded.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's masked visitor: hooded, cloaked, grey mask (the owner's model)
  manager: {url: '/models/npc-manager.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 8's Adrian Cole, Mara's manager, in a suit (the owner's model)
  audioTwin: {url: '/models/npc-audio-twin.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 8's Eli Brandt, the audio twin, with headphones and a bag (the owner's model)
  singer: {url: '/models/npc-singer.glb', height: 2.3, borrow: 'youngMan', recolor: false, variety: false}, // Case 8's Mara Vale, the singer, in a maroon jacket (the owner's model)
  cal: {url: '/models/npc-cal.glb', height: 2.35, borrow: 'youngMan', recolor: false, variety: false}, // Case 6's performer Cal, in the green-cloak fan costume (the owner's model)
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
  const url = modelUrl(def.url); // the phone copy (512 px textures) on mobile tiers
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url).catch(() => url === def.url ? null : loader.loadAsync(def.url)).then(g => g && fitTextures(g.scene).then(() => g)).catch(() => null));
  return cache.get(url);
};

// A fresh copy of a model: its own skeleton, matte materials, standing on y = 0, scaled to the given height.
// Every instance being built, so the newspaper photo can wait until sculpted models are in place.
const pending = new Set();
export async function npcModelsSettled(timeoutMs = 5000) {
  const all = Promise.allSettled([...pending]).then(() => new Promise(r => setTimeout(r, 30)));
  return Promise.race([all, new Promise(r => setTimeout(r, timeoutMs))]);
}
export function npcInstance(key, height, seed = copies++) { const p = buildInstance(key, height, seed); pending.add(p); p.finally(() => pending.delete(p)); return p; }
async function buildInstance(key, height, seed) {
  const gltf = await load(key); if (!gltf) return null;
  const scene = cloneSkinned(gltf.scene);
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene), h = box.max.y - box.min.y;
  const k = (height || NPC_MODELS[key].height || 2.35) / (h || 1); scene.scale.multiplyScalar(k); scene.position.y -= box.min.y * k;
  scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = true; o.userData.cullPad = true; if (o.material) { o.material = o.material.clone(); o.material.metalness = 0; o.material.roughness = Math.max(0.6, o.material.roughness ?? 0.8); if (NPC_MODELS[key].recolor !== false) applyRecolor(o.material, key, lookFor(key, seed)); if (NPC_MODELS[key].uniform) applyUniform(o, NPC_MODELS[key].uniform); } } });
  const holder = new THREE.Group(); holder.add(scene);
  // Frustum culling for skinned meshes: a bind-pose bounding sphere, padded for swinging limbs, so off-screen
  // characters cost nothing to draw. Rendering also stamps the time, so their animation can sleep (below).
  scene.traverse(o => { if (o.isMesh && o.userData.cullPad) { if (o.isSkinnedMesh) { o.computeBoundingSphere(); o.boundingSphere.radius *= 1.6; } else { o.geometry.computeBoundingSphere(); } o.onBeforeRender = () => { holder.userData.seenAt = performance.now(); }; } });
  if (NPC_MODELS[key].variety !== false) applyVariety(holder, key, seed); // height, build and an accessory per copy
  if (NPC_MODELS[key].cast) { // a plaster cast over the whole right forearm, wrist to elbow
    holder.updateMatrixWorld(true); let hand = null, fore = null; holder.traverse(o => { if (o.isBone && /RightHand$/.test(o.name)) hand = o; if (o.isBone && /RightForeArm$/.test(o.name)) fore = o; });
    if (hand && fore) { const ws = fore.getWorldScale(new THREE.Vector3()).y || 1, H = holder.scale.y * (height || NPC_MODELS[key].height || 2.35), g = new THREE.Group(); fore.add(g); g.scale.setScalar(1 / ws);
      const hp = fore.worldToLocal(hand.getWorldPosition(new THREE.Vector3())).multiplyScalar(ws), len = hp.length();
      g.position.copy(hp.clone().multiplyScalar(0.5 / ws)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hp.clone().normalize());
      const cm = new THREE.MeshStandardMaterial({color: NPC_MODELS[key].cast, roughness: 0.95});
      const c = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.042, H * 0.05, len * 1.02, 18), cm); c.castShadow = true; g.add(c);
      for (const y of [-0.5, 0.5]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), cm); cap.scale.set(H * (y > 0 ? 0.042 : 0.05), H * 0.02, H * (y > 0 ? 0.042 : 0.05)); cap.position.y = y * len * 1.02; g.add(cap); } }
  }
  if (NPC_MODELS[key].brace) { // a wrist brace on the right forearm, just above the hand (follows the arm)
    holder.updateMatrixWorld(true); let hand = null, fore = null; holder.traverse(o => { if (o.isBone && /RightHand$/.test(o.name)) hand = o; if (o.isBone && /RightForeArm$/.test(o.name)) fore = o; });
    if (hand && fore) { const H = holder.scale.y * (height || NPC_MODELS[key].height || 2.35), g = new THREE.Group(); fore.add(g); g.scale.setScalar(1 / (fore.getWorldScale(new THREE.Vector3()).y || 1));
      const hp = fore.worldToLocal(hand.getWorldPosition(new THREE.Vector3())).multiplyScalar(fore.getWorldScale(new THREE.Vector3()).y || 1);
      g.position.copy(hp.clone().multiplyScalar(0.62 / (fore.getWorldScale(new THREE.Vector3()).y || 1))); // a forearm brace, clearly bigger than a sweatband
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hp.clone().normalize());
      const m = new THREE.MeshStandardMaterial({color: NPC_MODELS[key].brace, roughness: 0.8});
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(H * 0.05, H * 0.044, H * 0.15, 18), m));
      for (const y of (NPC_MODELS[key].cast ? [] : [-0.045, 0.045])) { const band = new THREE.Mesh(new THREE.TorusGeometry(H * 0.05, H * 0.008, 6, 20), new THREE.MeshStandardMaterial({color: 0xf6f3ee, roughness: 0.6})); band.rotation.x = Math.PI / 2; band.position.y = y * H; g.add(band); }
      
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  }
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
  // Standing still, a borrowing model keeps its own legs and spine (another rig's rotations bend them oddly) and
  // takes only the arms from the borrowed walk, averaged into a relaxed arms-down pose: an "Idle" clip.
  if (def.borrow && !clips.some(c => /^idle/i.test(c.name))) {
    const walk = clips.find(c => /^walk/i.test(c.name));
    if (walk) {
      const arm = /(Shoulder|Arm|ForeArm|Hand)\.quaternion$/;
      const tracks = walk.tracks.filter(t => arm.test(t.name)).map(t => { const n = t.times.length, out = new Float32Array(4), v = t.values; for (let k = 0; k < n; k++) { let sg = 1; if (k) { let d = 0; for (let c = 0; c < 4; c++) d += v[c] * v[k * 4 + c]; sg = d < 0 ? -1 : 1; } for (let c = 0; c < 4; c++) out[c] += sg * v[k * 4 + c] / n; } const l = Math.hypot(...out) || 1; for (let c = 0; c < 4; c++) out[c] /= l; const t2 = t.clone(); t2.times = new Float32Array([0]); t2.values = out; return t2; });
      clips = [...clips, new THREE.AnimationClip('Idle', 1, tracks)];
    }
  }
  const motion = characterAnimation({scene, animations: clips});
  return {object: holder, motion};
}

// Swap a built townsperson ({object, motion}) for a sculpted model in place. The townsperson's motion object is
// kept (callers hold a reference to it) but drives the new model from then on.
// options.pose(bones): a pose re-applied on top of the animation every frame (sitting, reaching, carrying).
// options.onReady(bones, inst): one-time setup once the model is in, e.g. attaching props to a hand.
export function useNpcModel(person, key, options = {}) {
  person.object.userData.npcPending = true; // about to be replaced by a sculpted model: not worth merging (merge-figures.js)
  // match the replaced figure's height in its parent's space, so case-specific scaling still applies
  const ob = new THREE.Box3().setFromObject(person.object), ps = person.object.parent ? person.object.parent.getWorldScale(new THREE.Vector3()).y : 1;
  const height = options.height ?? (ob.max.y - ob.min.y) / (ps || 1); // a lying figure passes its standing height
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
    bones.__root = inst.object;
    options.onReady?.(bones, inst);
    dispatchEvent(new Event('css:scene-changed')); // a paused scene draws one fresh frame with the new figure
    // A pose is applied on top of a fixed base: every limb is restored to its snapshot first, so the pose's
    // rotations never pile up frame after frame (some bones aren't reset by the animation).
    inst.motion.update(0, 0, {}); const base = Object.values(bones).filter(b => b.isBone).map(b => [b, b.quaternion.clone()]);
    const applyPose = () => { if (!options.pose) return; for (const [b, q] of base) b.quaternion.copy(q); options.pose(bones); };
    // Animation LOD: a character nobody has seen for a moment (off screen or hidden) skips its skeleton update,
    // then catches up in one step when it comes back into view.
    let owed = 0; const m = person.motion;
    m.update = (dt, speed, opts = {}) => { if (options.pose) { applyPose(); if (!options.still) inst.motion.layer?.(dt, opts); return; } if (performance.now() - (inst.object.userData.seenAt || 0) > 250 && inst.object.userData.seenAt) { owed = Math.min(1, owed + dt); return; } inst.motion.update(dt + owed, speed, opts); owed = 0; };
    applyPose();
  });
  return person;
}

// Turn a bone about the character's own left-right axis (so a pose works whichever way the character faces).
// `root` is the model's holder (the object useNpcModel puts in the scene).
const _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion();
export function turnBone(bone, angle, root, axis = [1, 0, 0]) {
  if (!bone || !root) return;
  root.getWorldQuaternion(_q); _ax.set(...axis).applyQuaternion(_q);
  bone.parent.getWorldQuaternion(_pq); _ax.applyQuaternion(_pq.invert()).normalize();
  bone.quaternion.premultiply(_q.setFromAxisAngle(_ax, angle));
}
