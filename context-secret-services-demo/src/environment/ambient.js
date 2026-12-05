// Background life shared by every case, configured per case (caseDef.ambient):
//   walkers – townsfolk strolling along a pavement and back, with a simple walk cycle
//   smoke   – soft puffs rising from chimneys or vents
//   sconces – warm wall lamps inside the building (emissive only, no extra lights, so phones stay fast)
// It never touches clue objects or colliders, and the world hides it for photo moments and stills.
import * as THREE from 'three';
import {createTownsperson, LOOKS} from '../characters/townsfolk.js';
import {useNpcModel, crowdModel, winterModel} from '../characters/npc-models.js';

const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
const CROWD = [
  {name: 'Passer-by', hair: 'bob', colors: {tee: 0xe8805f, teeDark: 0xc4643f, denim: 0x3b4a7a}},
  {name: 'Passer-by', hair: 'cap', capColor: 0x3aa8a2, colors: {tee: 0xffd46c, teeDark: 0xe0b44a, denim: 0x2a2d3c}},
  {name: 'Passer-by', hair: 'pony', trousers: true, colors: {tee: 0x7d4fb8, teeDark: 0x5f3a91, denim: 0x5a4a3a}},
  {name: 'Passer-by', hair: 'beanie', trousers: true, colors: {tee: 0x63b84b, teeDark: 0x3f9752, denim: 0x34407a}},
];

export function createAmbient(scene, cfg = {}) {
  const root = new THREE.Group(); root.name = 'ambient'; scene.add(root);
  const parts = [];

  // ---- walkers
  for (const [i, w] of (cfg.walkers || []).entries()) {
    const look = {...pick(CROWD, i + (w.seed || 0)), ...(w.look || {}), ...(cfg.winter ? {scarf: 0xc8243e, trousers: true, sleeves: 'long'} : {})};
    const p = createTownsperson(look), g = new THREE.Group();
    g.scale.setScalar(w.scale ?? 0.88); g.add(p.object); root.add(g);
    p.object.traverse(o => { if (o.isMesh) o.castShadow = true; });
    useNpcModel(p, cfg.winter ? winterModel(i + (w.seed || 0)) : crowdModel(i + (w.seed || 0))); // passers-by are the sculpted models
    const rig = p.object.userData.rig, hipY = rig?.hips.position.y ?? 0, len = w.x1 - w.x0, speed = w.speed ?? 0.55 + (i % 3) * 0.08;
    let s = (w.start ?? (0.2 + i * 0.37)) * len * 2, phase = i * 1.3;
    parts.push((t, dt, reduced) => {
      if (reduced) dt = 0;
      s = (s + dt * speed) % (len * 2); phase += dt * speed * 6.2;
      const fwd = s < len, x = fwd ? w.x0 + s : w.x1 - (s - len);
      g.position.set(x, w.y ?? 0, w.z + (fwd ? -0.18 : 0.18)); g.rotation.y = fwd ? Math.PI / 2 : -Math.PI / 2;
      p.motion.update(dt, 0, {reducedMotion: reduced, worldSpeed: reduced ? 0 : speed});
      if (!rig || reduced) return;
      const sw = Math.sin(phase), sw2 = Math.sin(phase + Math.PI);
      rig.legs.L.hip.rotation.x = sw * 0.5; rig.legs.R.hip.rotation.x = sw2 * 0.5;
      rig.legs.L.knee.rotation.x = Math.max(0, -sw) * 0.7; rig.legs.R.knee.rotation.x = Math.max(0, -sw2) * 0.7;
      rig.arms.L.shoulder.rotation.x = sw2 * 0.45; rig.arms.R.shoulder.rotation.x = sw * 0.45;
      rig.hips.position.y = hipY + Math.abs(Math.cos(phase)) * 0.03;
    });
  }

  // ---- smoke puffs
  for (const [sx, sy, sz] of cfg.smoke || []) {
    const mat = new THREE.MeshStandardMaterial({color: 0xf4f1ff, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false});
    const puffs = Array.from({length: 5}, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), mat.clone()); m.castShadow = false; root.add(m); return m; });
    parts.push((t, dt, reduced) => puffs.forEach((m, k) => {
      const u = reduced ? k / 5 : ((t * 0.22 + k / 5) % 1);
      m.position.set(sx + Math.sin(u * 5 + k) * 0.15 + u * 0.5, sy + u * 2.2, sz + u * 0.2);
      m.scale.setScalar(0.6 + u * 1.6); m.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 6);
    }));
  }

  // ---- warm wall sconces (inside walls; part of the room, not the roof)
  if (cfg.sconces?.length) {
    const brass = new THREE.MeshStandardMaterial({color: 0xe4b45c, metalness: 0.5, roughness: 0.35});
    const glow = new THREE.MeshStandardMaterial({color: 0xfff0c8, emissive: 0xffc878, emissiveIntensity: 1.6, roughness: 0.4});
    const halo = new THREE.MeshBasicMaterial({color: 0xffd9a0, transparent: true, opacity: 0.22, depthWrite: false});
    for (const [x, y, z, ry] of cfg.sconces) {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; root.add(g);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 14), brass); plate.rotation.x = Math.PI / 2; g.add(plate);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), brass); arm.rotation.x = Math.PI / 2; arm.position.z = 0.08; g.add(arm);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.13, 14, 1, true), glow); shade.position.set(0, 0.04, 0.16); g.add(shade);
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), halo); h.position.set(0, 0.05, 0.02); g.add(h);
    }
  }

  return {
    root,
    update(t, dt, reduced) { for (const f of parts) f(t, dt, reduced); },
    setVisible(v) { root.visible = v; },
  };
}
