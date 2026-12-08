// Townsfolk for Case 003 (Mara, Leon, Nadia, and posed copies of Eli for the reenactment).
// The same procedural rig as Eli/Dee: chibi proportions, soft forms, so everyone matches the cat.
// A "look" picks colours, hair, sleeves, trousers, accessories and whether the right wrist is braced.
import * as THREE from 'three';

const BASE = {
  tee: 0x2fa39c, teeDark: 0x23827c, denim: 0x26335a, slipper: 0xf6f3ee, cast: 0x26335a, sling: 0xffffff, red: 0x221b1f, redDark: 0x141114,
  skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52, hair: 0x7e7c82, hairShade: 0x77757b, brow: 0x3a3539,
  suit: 0x1f1e22, suitDark: 0x141316, shirt: 0x2a2a2e, tie: 0x2fa39c, pocket: 0xff7b66, leather: 0x1c1b1f,
  shoe: 0x1a1a1d, sole: 0x2e2e33, glasses: 0x2b2b33, eye: 0x2a1f1c, mouth: 0x8a4a3e, watch: 0xe4b45c,
};
const felt = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.85, ...o});
const cloth = (color, o = {}) => new THREE.MeshPhysicalMaterial({color, roughness: 0.9, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xc9d4ff), ...o});
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function joint(parent, name, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; }
const lathe = (pts, n = 36) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
const rbox = (w, h, d, r = 0.05) => { const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, v = new THREE.Vector3(); const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = new THREE.Vector3(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z))); v.sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };

export function createTownsperson(look = {}) {
  const C = {...BASE, ...(look.colors || {})};
  const M = {
    skin: felt(C.skin), blush: felt(C.blush, {transparent: true, opacity: 0.55}), hair: felt(C.hair, {roughness: 0.7}), hairShade: felt(C.hairShade), brow: felt(C.brow),
    suit: cloth(C.suit, {sheenColor: new THREE.Color(0x777788)}), suitDark: cloth(C.suitDark, {sheenColor: new THREE.Color(0x555566)}), shirt: felt(C.shirt), tie: cloth(C.tie), pocket: felt(C.pocket),
    leather: new THREE.MeshPhysicalMaterial({color: C.leather, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0x8a8aa0)}),
    zip: new THREE.MeshStandardMaterial({color: 0xb8bcc4, metalness: 0.8, roughness: 0.3}), hairSilver: felt(0xb9bbc2, {roughness: 0.7}),
    shoe: new THREE.MeshStandardMaterial({color: C.shoe, roughness: 0.45}), sole: felt(C.sole), glasses: new THREE.MeshStandardMaterial({color: C.glasses, roughness: 0.35, metalness: 0.4}),
    tee: cloth(C.tee), teeDark: cloth(C.teeDark), denim: cloth(C.denim), slipper: felt(C.slipper, {roughness: 1}), cast: felt(C.cast, {roughness: 0.95}), sling: cloth(C.sling), red: felt(C.red, {roughness: 0.6}), redDark: felt(C.redDark),
    lens: new THREE.MeshPhysicalMaterial({color: 0xdff2ff, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1}), eye: felt(C.eye, {roughness: 0.3}), white: felt(0xffffff, {roughness: 0.2}), mouth: felt(C.mouth), watch: new THREE.MeshStandardMaterial({color: C.watch, metalness: 0.6, roughness: 0.3}),
  };
  const root = new THREE.Group(); root.name = look.name || 'Townsperson'; root.scale.setScalar(look.scale || 0.96);
  const hips = joint(root, 'Hips', 0, 0.95, 0);
  const chest = joint(hips, 'Chest', 0, 0.4, 0);        // y 1.35
  const neck = joint(chest, 'Neck', 0, 0.42, 0);         // y 1.77
  const head = joint(neck, 'Head', 0, 0.36, 0.02);       // head centre y ≈ 2.13

  // --- legs, shorts and slippers -------------------------------------------------
  const legs = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = joint(hips, 'Hip' + side, s * 0.13, 0, 0);
    mesh(hip, new THREE.CylinderGeometry(0.135, 0.125, 0.3, 16), M.denim, 0, -0.12, 0); // shorts leg
    const legM = look.trousers ? M.denim : M.skin, lw = look.trousers ? 1.25 : 1;
    mesh(hip, new THREE.CylinderGeometry(0.09 * lw, 0.08 * lw, 0.2, 14), legM, 0, -0.36, 0);
    const knee = joint(hip, 'Knee' + side, 0, -0.46, 0);
    mesh(knee, new THREE.SphereGeometry(0.083 * lw, 12, 10), legM);
    mesh(knee, new THREE.CylinderGeometry(0.08 * lw, 0.07 * lw, 0.4, 14), legM, 0, -0.2, 0);
    const shoe = joint(knee, 'Foot' + side, 0, -0.44, 0.04);
    mesh(shoe, new THREE.SphereGeometry(0.15, 18, 12), M.slipper, 0, -0.01, 0.04, {s: [0.75, 0.5, 1.15]}); // fluffy slipper
    mesh(shoe, rbox(0.2, 0.03, 0.32, 0.01), felt(0xe0813a), 0, -0.07, 0.04); // orange sole
    legs[side] = {hip, knee};
  }
  mesh(hips, lathe([[0.32, -0.32], [0.33, -0.12], [0.31, 0.06]].map(([r, y]) => [r, y]), 36), M.denim, 0, 0, 0, {s: [1, 1, 0.8]});

  // --- oversized tee ----------------------------------------------------------------
  const tee = lathe([[0.37, -0.55], [0.38, -0.3], [0.36, 0.0], [0.35, 0.3], [0.36, 0.36], [0.3, 0.42], [0.15, 0.45], [0.0, 0.45]].map(([r, y]) => [r, y]), 40);
  tee.scale(1, 1, 0.8);
  mesh(chest, tee, M.tee, 0, 0, 0);
  mesh(chest, new THREE.TorusGeometry(0.12, 0.02, 8, 26), M.teeDark, 0, 0.43, 0.02, {r: [Math.PI / 2, 0, 0], s: [1, 0.85, 1]});
  // "LOCKED IN" print as a small padlock badge
  if (look.jersey) for (const [x, w] of [[-0.05, 0.05], [0.05, 0.05]]) mesh(chest, rbox(w, 0.16, 0.02, 0.01), M.sling, x, 0.1, 0.29); // "23"
  mesh(chest, new THREE.TorusGeometry(0.13, 0.018, 6, 24), look.jersey ? M.sling : M.teeDark, 0, 0.43, 0.02, {r: [Math.PI / 2, 0, 0], s: [1, 0.85, 1]}); // collar trim
  if (look.blazer) { for (const s of [-1, 1]) mesh(chest, rbox(0.12, 0.42, 0.04, 0.02), M.teeDark, s * 0.11, 0.18, 0.3, {r: [0, 0, s * -0.25]}); mesh(chest, rbox(0.14, 0.3, 0.02, 0.02), felt(0xfff4e4), 0, 0.22, 0.29); } // lapels and shirt
  if (look.lanyard) { mesh(chest, new THREE.TorusGeometry(0.17, 0.01, 4, 20, Math.PI), felt(0xe8805f), 0, 0.42, 0.12, {r: [Math.PI * 0.62, 0, Math.PI]}); mesh(chest, rbox(0.09, 0.12, 0.02, 0.01), felt(0xfff4e4), 0, 0.16, 0.3); }
  if (look.tie) { mesh(chest, rbox(0.06, 0.3, 0.02, 0.01), felt(look.tie), 0, 0.18, 0.305); mesh(chest, rbox(0.08, 0.05, 0.03, 0.01), felt(look.tie), 0, 0.37, 0.3); }
  if (look.bowtie) for (const s of [-1, 1]) mesh(chest, new THREE.ConeGeometry(0.045, 0.08, 4), felt(look.bowtie), s * 0.04, 0.4, 0.3, {r: [0, 0, s * Math.PI / 2]});
  if (look.apron) { mesh(chest, rbox(0.34, 0.5, 0.03, 0.03), felt(look.apron), 0, -0.05, 0.31); mesh(chest, rbox(0.12, 0.05, 0.035, 0.01), felt(0xc4ccd4), 0.08, 0.05, 0.33); }
  if (look.emblem) mesh(chest, new THREE.TorusGeometry(0.06, 0.018, 6, 18, Math.PI * 1.3), felt(look.emblem), 0, 0.16, 0.31, {r: [0, 0, 0.9]}); // original crescent emblem
  if (look.cape) { const cape = mesh(chest, new THREE.CylinderGeometry(0.33, 0.5, 1.05, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), felt(look.cape, {side: THREE.DoubleSide}), 0, -0.12, -0.02); cape.scale.z = 0.8; }
  if (look.coat) { mesh(hips, new THREE.CylinderGeometry(0.34, 0.4, 0.5, 24, 1, true), felt(look.coat, {side: THREE.DoubleSide}), 0, -0.2, 0, {s: [1, 1, 0.85]}); for (const k of [-1, 1]) mesh(chest, rbox(0.15, 0.52, 0.04, 0.02), felt(0x3a3642), k * 0.12, 0.14, 0.3, {r: [0, 0, k * -0.14]}); } // coat lapels
  if (look.belt) { mesh(chest, new THREE.CylinderGeometry(0.385, 0.385, 0.09, 28), felt(0x1a1a1d), 0, -0.42, 0, {s: [1, 1, 0.82]}); mesh(chest, rbox(0.12, 0.1, 0.03, 0.01), felt(0xe4b45c), 0, -0.42, 0.315); }
  if (look.fur) { mesh(chest, rbox(0.1, 0.8, 0.04, 0.03), felt(0xfbf8f2), 0, 0.0, 0.31); mesh(chest, new THREE.TorusGeometry(0.15, 0.04, 8, 24), felt(0xfbf8f2), 0, 0.43, 0.02, {r: [Math.PI / 2, 0, 0]}); }
  if (look.scarf) { mesh(chest, new THREE.TorusGeometry(0.15, 0.055, 8, 24), felt(look.scarf), 0, 0.44, 0.02, {r: [Math.PI / 2, 0, 0]}); mesh(chest, rbox(0.1, 0.3, 0.05, 0.03), felt(look.scarf), 0.08, 0.25, 0.3, {r: [0, 0, 0.1]}); }
  if (look.plates) for (const k of [-1, 1]) mesh(chest, new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), felt(0x8a929c, {metalness: 0.5, roughness: 0.4}), k * 0.3, 0.33, 0, {s: [1, 0.6, 1.1]});
  if (look.patch) { mesh(chest, rbox(0.14, 0.12, 0.02, 0.01), felt(0x3f6b3a), 0.12, 0.05, 0.3, {r: [0, 0, 0.3]}); for (let i = 0; i < 4; i++) mesh(chest, rbox(0.012, 0.05, 0.01, 0.003), felt(0xfff4e4), 0.07 + i * 0.035, 0.05 + (i % 2) * 0.01, 0.312, {r: [0, 0, 1.2]}); }
  if (look.fastener) mesh(chest, new THREE.TorusGeometry(0.04, 0.014, 6, 14), felt(0xd7dde3, {metalness: 0.8, roughness: 0.25}), 0.1, 0.4, 0.3);
  if (look.headphones) { mesh(chest, new THREE.TorusGeometry(0.16, 0.025, 6, 20), felt(0x2a2d3c), 0, 0.5, 0.02, {r: [Math.PI / 2 - 0.3, 0, 0]}); for (const s of [-1, 1]) mesh(chest, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14), felt(0xb06cff), s * 0.15, 0.48, 0.06, {r: [0, 0, Math.PI / 2]}); }

  // --- arms: left free, right in a cast and sling -----------------------------------------
  const arms = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const shoulder = joint(chest, 'Shoulder' + side, s * 0.31, 0.3, 0);
    mesh(shoulder, new THREE.SphereGeometry(look.sleeves ? 0.11 : 0.1, 16, 12), look.sleeves ? M.tee : M.skin, 0, -0.03, 0);
    mesh(shoulder, new THREE.CylinderGeometry(look.sleeves ? 0.1 : 0.085, look.sleeves ? 0.09 : 0.078, look.sleeves === 'long' ? 0.34 : 0.2, 16), look.sleeves ? M.tee : M.skin, 0, look.sleeves === 'long' ? -0.16 : -0.1, 0);
    mesh(shoulder, new THREE.CylinderGeometry(0.075, 0.07, 0.2, 14), M.skin, 0, -0.27, 0);
    const elbow = joint(shoulder, 'Elbow' + side, 0, -0.35, 0);
    mesh(elbow, new THREE.SphereGeometry(0.07, 12, 10), M.skin);
    if (side === 'R' && look.brace) {
      mesh(elbow, new THREE.CylinderGeometry(0.068, 0.06, 0.3, 14), M.skin, 0, -0.15, 0);
      mesh(elbow, new THREE.CylinderGeometry(0.078, 0.074, 0.15, 16), M.cast, 0, -0.27, 0); // wrist brace
      for (const y of [-0.22, -0.31]) mesh(elbow, new THREE.TorusGeometry(0.078, 0.008, 4, 16), M.sling, 0, y, 0, {r: [Math.PI / 2, 0, 0]}); // velcro straps
    } else {
      mesh(elbow, new THREE.CylinderGeometry(0.068, 0.06, 0.3, 14), M.skin, 0, -0.15, 0);
    }
    const hand = joint(elbow, 'Hand' + side, 0, -0.36, 0);
    mesh(hand, new THREE.SphereGeometry(0.065, 16, 12), M.skin, 0, 0, 0, {s: [0.85, 1.05, 0.8]});
    shoulder.rotation.z = s * 0.1;
    arms[side] = {shoulder, elbow, hand, s};
  }
  if (look.brace) { arms.R.shoulder.rotation.set(-0.15, 0, -0.08); arms.R.elbow.rotation.set(-1.45, 1.05, 0); } // wrist held close

  // --- head --------------------------------------------------------------------------
  mesh(neck, new THREE.CylinderGeometry(0.085, 0.095, 0.16, 14), M.skin, 0, 0.06, 0);
  const headGeo = new THREE.SphereGeometry(0.33, 48, 36);
  { const p = headGeo.attributes.position, v3 = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i); const ny = v3.y / 0.33; v3.x *= 0.92 + (ny < -0.2 ? 0.06 * (ny + 0.2) : 0); v3.y *= 1.05; v3.z *= 0.92; p.setXYZ(i, v3.x, v3.y, v3.z); } headGeo.computeVertexNormals(); }
  mesh(head, headGeo, M.skin);
  for (const s of [-1, 1]) mesh(head, new THREE.SphereGeometry(0.07, 14, 10), M.skin, s * 0.3, -0.01, -0.01, {s: [0.5, 1, 0.8]}); // ears
  mesh(head, new THREE.SphereGeometry(0.045, 14, 10), M.skin, 0, -0.06, 0.3, {s: [0.9, 1.1, 1]}); // nose
  for (const s of [-1, 1]) mesh(head, new THREE.CircleGeometry(0.05, 18), M.blush, s * 0.17, -0.1, 0.281, {r: [0, s * 0.45, 0]});
  // Eyes (behind round glasses), raised hopeful brows, small awkward smile.
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = joint(head, 'Eye' + (s < 0 ? 'R' : 'L'), s * 0.11, 0.03, 0.288);
    mesh(e, new THREE.SphereGeometry(0.032, 14, 10), M.eye, 0, 0, 0, {s: [0.9, 1.15, 0.5]});
    mesh(e, new THREE.SphereGeometry(0.009, 8, 6), M.white, -0.01, 0.014, 0.014);
    eyes.push(e);
    const brow = mesh(head, rbox(0.09, 0.022, 0.03, 0.01), M.redDark, s * 0.11, 0.135, 0.29, {r: [0, 0, s * 0.28]}); // worried
    mesh(head, rbox(0.05, 0.012, 0.02, 0.005), M.eye, s * 0.135, 0.075, 0.3, {r: [0, 0, s * -0.4]}); // lash
    brow.name = 'Brow' + (s < 0 ? 'R' : 'L');
  }
  const smile = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.045, -0.165, 0.29), new THREE.Vector3(0, -0.158, 0.298), new THREE.Vector3(0.045, -0.168, 0.29));
  mesh(head, new THREE.TubeGeometry(smile, 12, 0.009, 6), M.mouth);
  if (look.glasses) for (const s of [-1, 1]) mesh(head, new THREE.TorusGeometry(0.06, 0.012, 6, 18), felt(look.glasses), s * 0.11, 0.03, 0.31);
  const capHair = () => mesh(head, new THREE.SphereGeometry(0.345, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.5), M.red, 0, 0.04, -0.02, {r: [-0.18, 0, 0]});
  if (look.hair === 'bob') { // sleek bob with a side part
    capHair(); mesh(head, new THREE.SphereGeometry(0.36, 32, 20, Math.PI * 0.7, Math.PI * 1.6, Math.PI * 0.35, Math.PI * 0.32), M.red, 0, -0.02, -0.02);
    for (const s of [-1, 1]) mesh(head, new THREE.CapsuleGeometry(0.075, 0.2, 6, 10), M.red, s * 0.29, -0.06, 0.05, {r: [0.1, 0, s * 0.1]});
    mesh(head, new THREE.SphereGeometry(0.2, 18, 12), M.red, 0.08, 0.24, 0.16, {s: [1.3, 0.5, 0.7], r: [0.5, 0, -0.3]});
  } else if (look.hair === 'pony') { // ponytail and a scrunchie
    capHair(); mesh(head, new THREE.CapsuleGeometry(0.08, 0.3, 6, 10), M.red, 0, 0.0, -0.4, {r: [0.5, 0, 0]});
    mesh(head, new THREE.TorusGeometry(0.07, 0.022, 8, 18), felt(0x2fa39c), 0, 0.17, -0.34, {r: [0.5, 0, 0]});
    for (let i = 0; i < 3; i++) mesh(head, new THREE.SphereGeometry(0.08, 12, 8), M.red, -0.1 + i * 0.1, 0.25, 0.22, {s: [1.1, 0.55, 0.7], r: [0.5, 0, 0]});
  } else if (look.hair === 'cap') { // short hair under a backwards cap
    capHair(); mesh(head, new THREE.SphereGeometry(0.355, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), felt(look.capColor || 0x2a2d3c), 0, 0.07, -0.02, {r: [-0.12, 0, 0]});
    mesh(head, rbox(0.3, 0.03, 0.2, 0.01), felt(look.capColor || 0x2a2d3c), 0, 0.2, -0.36, {r: [-0.25, 0, 0]});
  } else if (look.hair === 'beanie') { // burglar's knit cap pulled low
    mesh(head, new THREE.SphereGeometry(0.36, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), felt(look.beanie || 0x2a2d3c), 0, 0.05, -0.02, {r: [-0.2, 0, 0]});
    mesh(head, new THREE.TorusGeometry(0.335, 0.05, 8, 32), felt(look.beanie || 0x2a2d3c), 0, 0.12, -0.02, {r: [Math.PI / 2 - 0.2, 0, 0]});
  } else if (look.hair === 'cowl') { // an original vigilante cowl: half mask with two tall points
    mesh(head, new THREE.SphereGeometry(0.355, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.58), felt(look.cowl || 0x22202c), 0, 0.02, -0.01, {r: [-0.12, 0, 0]});
    for (const s of [-1, 1]) mesh(head, new THREE.ConeGeometry(0.07, 0.24, 8), felt(look.cowl || 0x22202c), s * 0.17, 0.42, -0.02, {r: [0, 0, s * -0.18]});
  } else if (look.hair === 'slick') { // tidy, swept-back hair
    capHair(); mesh(head, new THREE.SphereGeometry(0.2, 18, 12), M.red, -0.05, 0.27, 0.14, {s: [1.4, 0.55, 0.8], r: [0.4, 0, 0.25]});
  } else if (look.hair === 'none') { // under a mask and hood
  } else { // Eli: short curls and a teal sweatband
    mesh(head, new THREE.SphereGeometry(0.345, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.46), M.red, 0, 0.04, -0.02, {s: [0.99, 1.0, 1.0], r: [-0.18, 0, 0]});
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; mesh(head, new THREE.SphereGeometry(0.075, 10, 8), M.red, Math.cos(a) * 0.22, 0.27 + (i % 2) * 0.02, Math.sin(a) * 0.2 - 0.03, {s: [1, 0.7, 1]}); }
    if (look.sweatband !== false) mesh(head, new THREE.TorusGeometry(0.325, 0.045, 10, 40), felt(0x2fa39c), 0, 0.17, -0.01, {r: [Math.PI / 2 - 0.18, 0, 0], s: [1, 1.02, 1]});
  }
  if (look.mask) { mesh(head, new THREE.SphereGeometry(0.335, 28, 18, Math.PI * 0.04, Math.PI * 0.92, Math.PI * 0.1, Math.PI * 0.72), felt(0xefe6d4, {roughness: 0.45}), 0, 0.0, 0.03, {s: [1.02, 1.02, 1.08]}); for (const k of [-1, 1]) mesh(head, rbox(0.11, 0.035, 0.03, 0.01), felt(look.eyeGlow || 0x1a1a1d, look.eyeGlow ? {emissive: look.eyeGlow, emissiveIntensity: 0.8} : {}), k * 0.11, 0.05, 0.372, {r: [0, k * 0.25, 0]}); mesh(head, rbox(0.12, 0.02, 0.02, 0.005), felt(0x5b6370), 0, -0.15, 0.355); }
  if (look.hood) { mesh(head, new THREE.SphereGeometry(0.41, 28, 18, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.78), felt(look.hood, {side: THREE.DoubleSide}), 0, 0.03, -0.03); mesh(head, new THREE.ConeGeometry(0.16, 0.3, 12), felt(look.hood), 0, 0.3, -0.33, {r: [-1.0, 0, 0]}); } // open-faced hood, a point at the back
  if (look.beard) { mesh(head, new THREE.SphereGeometry(0.26, 24, 16), felt(0xfbf8f2), 0, -0.2, 0.12, {s: [1.1, 1.0, 0.8]}); mesh(head, new THREE.CapsuleGeometry(0.035, 0.16, 4, 8), felt(0xfbf8f2), 0, -0.1, 0.31, {r: [0, 0, Math.PI / 2]}); }
  if (look.santaHat) { mesh(head, new THREE.ConeGeometry(0.3, 0.55, 24), felt(0xc8243e), 0.05, 0.47, -0.06, {r: [-0.35, 0, -0.25]}); mesh(head, new THREE.TorusGeometry(0.31, 0.06, 10, 32), felt(0xfbf8f2), 0, 0.24, -0.02, {r: [Math.PI / 2 - 0.15, 0, 0]}); mesh(head, new THREE.SphereGeometry(0.075, 12, 10), felt(0xfbf8f2), 0.2, 0.68, -0.25); }
  const motion = createMotion({root, hips, chest, neck, head, arms, legs, eyes, brace: !!look.brace});
  if (look.eyesClosed) eyes.forEach(e => e.scale.set(1, 0.12, 1)); // a still figure (never animated)
  root.userData.rig = {hips, chest, neck, head, arms, legs};
  return {object: root, motion};
}

// ---------------------------------------------------------------- motion
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = t => t * t * (3 - 2 * t);
function createMotion({root, hips, chest, neck, head, arms, legs, eyes, brace}) {
  let t = 0, blinkAt = 2.5, blink = -1, fidget = null, fidgetAt = 5, yaw = 0, pitch = 0;
  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  function update(dt, _speed = 0, options = {}) {
    dt = Math.min(Math.max(dt, 0), 0.1); // the world loop's cap: a slow frame animates in real time, not slow motion t += dt;
    const reduced = !!options.reducedMotion;
    // Breathing and a slow weight shift.
    const breathe = reduced ? 0 : Math.sin(t * 1.6) * 0.5 + 0.5, shift = reduced ? 0 : Math.sin(t * 0.5);
    hips.position.x = shift * 0.015; hips.rotation.z = shift * -0.025; chest.rotation.z = shift * 0.02;
    chest.scale.set(1 + breathe * 0.012, 1 + breathe * 0.01, 1 + breathe * 0.012);
    legs.L.hip.rotation.z = shift * 0.02; legs.R.hip.rotation.z = shift * 0.02;
    // Glance at the detective when he is close.
    let targetYaw = reduced ? 0 : Math.sin(t * 0.33) * 0.25, targetPitch = 0;
    if (options.look && !reduced) {
      root.updateWorldMatrix(true, false); root.getWorldPosition(v);
      const dx = options.look.x - v.x, dz = options.look.z - v.z, d = Math.hypot(dx, dz);
      if (d < 4) { root.getWorldQuaternion(q); const facing = new THREE.Euler().setFromQuaternion(q).y; let a = Math.atan2(dx, dz) - facing; a = Math.atan2(Math.sin(a), Math.cos(a)); targetYaw = Math.max(-1.1, Math.min(1.1, a)); targetPitch = 0.12; }
    }
    // Fidgets while he waits: check watch, straighten tie.
    fidgetAt -= dt;
    if (!fidget && fidgetAt <= 0 && !reduced) { fidget = {kind: Math.random() < 0.5 ? 'cradle' : 'sigh', t: 0, dur: 2.4}; }
    let w = 0;
    if (fidget) { fidget.t += dt; w = smooth(Math.min(1, fidget.t / 0.4)) * smooth(Math.min(1, Math.max(0, (fidget.dur - fidget.t) / 0.5))); if (fidget.t >= fidget.dur) { fidget = null; fidgetAt = 5 + Math.random() * 5; } }
    const watch = fidget?.kind === 'cradle' ? w : 0, tie = fidget?.kind === 'sigh' ? w : 0;
    if (watch) { targetYaw = targetYaw * (1 - watch) - 0.3 * watch; targetPitch = targetPitch * (1 - watch) + 0.45 * watch; }
    if (tie) { targetPitch = targetPitch * (1 - tie) - 0.25 * tie; chest.scale.y *= 1 + 0.04 * Math.sin(Math.min(1, fidget.t / 1.2) * Math.PI); }
    yaw = damp(yaw, targetYaw, 4, dt); pitch = damp(pitch, targetPitch, 4, dt);
    neck.rotation.set(pitch * 0.4, yaw * 0.4, 0); head.rotation.set(pitch * 0.6, yaw * 0.6, shift * 0.02);
    // Arms: rest, with the fidget poses blended in.
    const L = arms.L, R = arms.R, sway = reduced ? 0 : Math.sin(t * 1.1) * 0.02;
    L.shoulder.rotation.set(sway - watch * 0.9, watch * 0.5, 0.1 + watch * 0.35); L.elbow.rotation.set(-0.15 - watch * 1.6, -watch * 0.5, 0);
    if (brace) { R.shoulder.rotation.set(-0.15 + sway * 0.5, 0, -0.08); R.elbow.rotation.set(-1.45, 1.05, 0); } else { R.shoulder.rotation.set(-sway, 0, -0.1); R.elbow.rotation.set(-0.15, 0, 0); }
    // Blink.
    blinkAt -= dt; if (blinkAt <= 0 && blink < 0) { blink = 0; blinkAt = 2.5 + Math.random() * 3.5; }
    let lid = 1; if (blink >= 0) { blink += dt; const b = blink / 0.15; lid = b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8; if (b >= 1) { blink = -1; lid = 1; } }
    eyes.forEach(e => e.scale.set(1, reduced ? 1 : Math.max(0.1, Math.min(1, lid)), 1));
  }
  return {update, inspect() {}, reset() { fidget = null; yaw = pitch = 0; }};
}

// The cast's looks.
export const LOOKS = {
  eli: {name: 'Eli', jersey: true, brace: true, scale: 0.98},
  mara: {name: 'Mara', hair: 'bob', blazer: true, sleeves: 'long', trousers: true, colors: {tee: 0x34407a, teeDark: 0x262f5c, denim: 0x3b3150, red: 0x5a3326, redDark: 0x3e2219, skin: 0xe2b48f, skinShade: 0xcf9f7a, blush: 0xe89a8a, slipper: 0x2a2d3c}},
  leon: {name: 'Leon', hair: 'cap', headphones: true, sleeves: true, capColor: 0xe8805f, colors: {tee: 0x7d4fb8, teeDark: 0x5f3a91, denim: 0x2a2d3c, red: 0x1c1719, redDark: 0x110d0f, skin: 0xb7835c, skinShade: 0xa06f4b, blush: 0xc4826a}},
  // Case 004 — the Orpheum. Robert Vale (premiere suit) and his three campaign costumes, plus the crew.
  robert: {name: 'Robert', hair: 'slick', blazer: true, sleeves: 'long', trousers: true, bowtie: 0x1a1a1d, colors: {tee: 0x1f1e24, teeDark: 0x131217, denim: 0x1f1e24, red: 0x4a3226, redDark: 0x33221a, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x141317}},
  robertSpy: {name: 'Robert (spy)', hair: 'slick', blazer: true, sleeves: 'long', trousers: true, tie: 0x2f3a5c, colors: {tee: 0x5b6478, teeDark: 0x454d5e, denim: 0x454d5e, red: 0x4a3226, redDark: 0x33221a, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x141317}},
  robertThief: {name: 'Robert (thief)', hair: 'beanie', sleeves: 'long', trousers: true, coat: 0x2a2730, beanie: 0x1f1d24, colors: {tee: 0x2a2730, teeDark: 0x1f1d24, denim: 0x23212a, red: 0x4a3226, redDark: 0x33221a, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x141317}},
  robertBat: {name: 'Robert (vigilante)', hair: 'cowl', sleeves: 'long', trousers: true, cape: 0x2b2440, cowl: 0x24203a, emblem: 0xffd46c, colors: {tee: 0x2f2a48, teeDark: 0x24203a, denim: 0x24203a, red: 0x4a3226, redDark: 0x33221a, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x18161f}},
  mira: {name: 'Mira', hair: 'pony', sleeves: true, trousers: true, apron: 0x7d4fb8, glasses: 0x2a2d3c, colors: {tee: 0x2fa39c, teeDark: 0x23827c, denim: 0x3b3150, red: 0x1c1416, redDark: 0x110c0d, skin: 0xb7835c, skinShade: 0xa06f4b, blush: 0xc4826a}},
  owen: {name: 'Owen', hair: 'cap', headphones: true, sleeves: 'long', trousers: true, glasses: 0x2a2d3c, capColor: 0x2f3a5c, colors: {tee: 0x8a6440, teeDark: 0x6e4f33, denim: 0x3d4a5c, red: 0xc98a52, redDark: 0xa86d3c, skin: 0xe8c09a, skinShade: 0xd6a983, blush: 0xf0a08a}},
  celia: {name: 'Celia', hair: 'bob', blazer: true, lanyard: true, sleeves: 'long', trousers: true, colors: {tee: 0x8f2f45, teeDark: 0x6e2234, denim: 0x2a2d3c, red: 0xd9b56a, redDark: 0xb8944e, skin: 0xe2b48f, skinShade: 0xcf9f7a, blush: 0xe89a8a, slipper: 0x2a2d3c}},
  attendant: {name: 'Attendant', hair: 'cap', bowtie: 0xffd46c, sleeves: 'long', trousers: true, capColor: 0x8f2f45, colors: {tee: 0x8f2f45, teeDark: 0x6e2234, denim: 0x2a2d3c, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52}},
  // Case 005 — the town hall's Secret Santa exchange.
  santa: {name: 'Santa (Walt)', hair: 'slick', beard: true, santaHat: true, belt: true, fur: true, sleeves: 'long', trousers: true, colors: {tee: 0xc8243e, teeDark: 0xa01c32, denim: 0xc8243e, red: 0xe8e4dc, redDark: 0xd8d2c8, skin: 0xe8c09a, skinShade: 0xd6a983, blush: 0xf0a08a, slipper: 0x1a1a1d}},
  hana: {name: 'Hana', hair: 'bob', sleeves: 'long', trousers: true, scarf: 0xc8243e, colors: {tee: 0x3f9752, teeDark: 0x2f7c4b, denim: 0x3b3150, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0xd9a77e, skinShade: 0xc8946c, blush: 0xe89a8a, slipper: 0x5a3326}},
  adrian: {name: 'Adrian', hair: 'slick', sleeves: 'long', trousers: true, scarf: 0x2f3a5c, colors: {tee: 0x6f7a8c, teeDark: 0x5b6478, denim: 0x2a2d3c, red: 0x6a4a36, redDark: 0x4a3226, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x2a1f1c}},
  nora: {name: 'Nora', hair: 'pony', sleeves: 'long', trousers: true, scarf: 0xc8243e, colors: {tee: 0xf2e6d3, teeDark: 0xe0d0b8, denim: 0x5a7fb0, red: 0x6a4a36, redDark: 0x4a3226, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xf0a08a}},
  coatcheck: {name: 'Coat check', hair: 'cap', santaHat: true, bowtie: 0xc8243e, sleeves: 'long', trousers: true, capColor: 0x2f7c4b, colors: {tee: 0x2f7c4b, teeDark: 0x225f3a, denim: 0x2a2d3c, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52}},
  // Case 006 — fan night at the Orpheum. Fan costumes for Gloom, an original parody villain (green cloak, grey mask), not the film's.
  performerA: {name: 'Cal (performer)', hair: 'slick', cape: 0x5c1f2b, plates: true, sleeves: 'long', trousers: true, colors: {tee: 0x3b4048, teeDark: 0x2c3036, denim: 0x2c3036, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0xb7835c, skinShade: 0xa06f4b, blush: 0xc4826a, slipper: 0x1a1a1d}},
  performerB: {name: 'Jonah (performer)', hair: 'short', sweatband: false, cape: 0x5c1f2b, patch: true, sleeves: 'long', trousers: true, colors: {tee: 0x3b4048, teeDark: 0x2c3036, denim: 0x2c3036, red: 0xc98a52, redDark: 0xa86d3c, skin: 0xe8c09a, skinShade: 0xd6a983, blush: 0xf0a08a, slipper: 0x1a1a1d}},
  masked: {name: 'Masked visitor', hair: 'none', hood: 0x5c1f2b, mask: true, eyeGlow: 0x9fd8ff, cape: 0x5c1f2b, fastener: true, sleeves: 'long', trousers: true, colors: {tee: 0x3b4048, teeDark: 0x2c3036, denim: 0x2c3036, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x1a1a1d}},
  techLeon: {name: 'Leon Mercer', hair: 'cap', capColor: 0x2a2d3c, lanyard: true, sleeves: 'long', trousers: true, glasses: 0x2a2d3c, colors: {tee: 0x3d4a5c, teeDark: 0x2f3a48, denim: 0x2a2d3c, red: 0x6a4a36, redDark: 0x4a3226, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x2a1f1c}},
  techUnmasked: {name: 'Leon (unmasked)', hair: 'slick', cape: 0x5c1f2b, fastener: true, sleeves: 'long', trousers: true, colors: {tee: 0x3b4048, teeDark: 0x2c3036, denim: 0x2c3036, red: 0x6a4a36, redDark: 0x4a3226, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x1a1a1d}},
  dana: {name: 'Dana Holt', hair: 'bob', blazer: true, lanyard: true, sleeves: 'long', trousers: true, colors: {tee: 0x2f7f7a, teeDark: 0x225f5c, denim: 0x2a2d3c, red: 0x1c1416, redDark: 0x110c0d, skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52, slipper: 0x2a2d3c}},
  manager: {name: 'Mr Okafor', hair: 'slick', blazer: true, bowtie: 0xffd46c, sleeves: 'long', trousers: true, colors: {tee: 0x8f2f45, teeDark: 0x6e2234, denim: 0x2a2d3c, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0x7a4b31, skinShade: 0x6a4029, blush: 0x9a5a44, slipper: 0x1a1a1d}},
  nadia: {name: 'Nadia', hair: 'pony', lanyard: true, sleeves: true, colors: {tee: 0xffd46c, teeDark: 0xe8b84a, denim: 0x5a7fb0, red: 0xe0813a, redDark: 0xb85e2a, skin: 0xe8c09a, skinShade: 0xd6a983, blush: 0xf0a08a}},
  // Case 008 — original designs. Fallback figures shown only until the sculpted models load.
  maraVale: {name: 'Lyra Quinn', hair: 'bob', sleeves: 'long', trousers: true, scarf: 0xe8b84a, colors: {tee: 0x8a3f78, teeDark: 0x6e2f60, denim: 0x2a2d3c, red: 0x2a1a14, redDark: 0x1a100c, skin: 0xc48a62, skinShade: 0xb07a55, blush: 0xd08a74, slipper: 0x1a1a1d}},
  eliBrandt: {name: 'Theo Bramley', hair: 'short', headphones: true, sleeves: 'long', trousers: true, colors: {tee: 0x3b5570, teeDark: 0x2c4258, denim: 0x2a2d3c, red: 0x3a2a22, redDark: 0x2a1e18, skin: 0xe2b48f, skinShade: 0xcf9f7a, blush: 0xe89a8a, slipper: 0x2a2d3c}},
  adrianCole: {name: 'Victor Hale', hair: 'slick', blazer: true, tie: 0x8a2a3a, sleeves: 'long', trousers: true, colors: {tee: 0x2f3338, teeDark: 0x222529, denim: 0x2f3338, red: 0x5a4a3a, redDark: 0x3e3226, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x141317}},
  wren: {name: 'Wren', hair: 'pony', sleeves: 'long', trousers: true, apron: 0x2a1e1a, colors: {tee: 0x2f6b6a, teeDark: 0x23524f, denim: 0x3b3150, red: 0x6a4a36, redDark: 0x4a3226, skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52}},
  // Case 2 (The Last Safe): stand-ins until the owner's models
  anikaSen: {name: 'Dr Anika Sen', hair: 'pony', glasses: 0x2a2d3c, lanyard: true, sleeves: 'long', trousers: true, coat: 0xeef0ee, colors: {tee: 0x3a5a7a, teeDark: 0x2c465f, denim: 0x2a2d3c, red: 0x1c1416, redDark: 0x110c0d, skin: 0xb7835c, skinShade: 0xa06f4b, blush: 0xc4826a, slipper: 0x2a2d3c}},
  gideonThorne: {name: 'Gideon Thorne', hair: 'slick', blazer: true, tie: 0x2f4a6a, sleeves: 'long', trousers: true, colors: {tee: 0x3a3f4a, teeDark: 0x2a2e36, denim: 0x2a2e36, red: 0x8a8a8a, redDark: 0x6a6a6a, skin: 0xe6bd98, skinShade: 0xd4a983, blush: 0xe8a08e, slipper: 0x141317}},
  felixPark: {name: 'Felix Park', hair: 'short', sleeves: 'long', trousers: true, apron: 0x3a4250, lanyard: true, colors: {tee: 0x5a6a7a, teeDark: 0x46535f, denim: 0x2f3542, red: 0x1e1a18, redDark: 0x141110, skin: 0xe8c09a, skinShade: 0xd6a983, blush: 0xf0a08a, slipper: 0x22252e}},
  tessRowan: {name: 'Tess Rowan', hair: 'bob', sleeves: 'long', trousers: true, coat: 0x8a5a3a, colors: {tee: 0xd9cbb4, teeDark: 0xbfae94, denim: 0x34407a, red: 0x7a3a2a, redDark: 0x5a2a1e, skin: 0xe2b48f, skinShade: 0xcf9f7a, blush: 0xe89a8a, slipper: 0x2a1e18}},
  browser: {name: 'Shopper', hair: 'beanie', sleeves: 'long', trousers: true, beanie: 0xe8805f, colors: {tee: 0x5a6a4a, teeDark: 0x46523a, denim: 0x34407a, red: 0x2a1f1c, redDark: 0x1a1312, skin: 0xd9a77e, skinShade: 0xc4916a, blush: 0xd88a74}},
  // Case 007 — original designs (no resemblance to any game character). Both Jaxons share one face; the one who
  // stayed inside wears the facility's mint scrubs, the one sent home wears his own clothes.
  jason: {name: 'Jaxon', hair: 'slick', sleeves: 'long', trousers: true, colors: {tee: 0x5b6478, teeDark: 0x485066, denim: 0x34407a, red: 0x3a2a22, redDark: 0x2a1e18, skin: 0xd9a77e, skinShade: 0xc4916a, blush: 0xd88a74, slipper: 0x2a2d3c}},
  jasonScrubs: {name: 'Jaxon (scrubs)', hair: 'slick', sleeves: true, trousers: true, colors: {tee: 0x9fd8c8, teeDark: 0x7fbfae, denim: 0x9fd8c8, red: 0x3a2a22, redDark: 0x2a1e18, skin: 0xd9a77e, skinShade: 0xc4916a, blush: 0xd88a74, slipper: 0xe8eef0}},
  lucia: {name: 'Lucinda', hair: 'pony', sleeves: 'long', trousers: true, scarf: 0xe4b45c, colors: {tee: 0xb8482e, teeDark: 0x96391f, denim: 0x2a2d3c, red: 0x2a1a14, redDark: 0x1a100c, skin: 0xb07a55, skinShade: 0x9a6744, blush: 0xc47a5e, slipper: 0x1a1a1d}},
  halden: {name: 'Dr Royce Halden', hair: 'slick', coat: 0xf2f2ee, glasses: 0x2a2d3c, tie: 0x2f5a6a, sleeves: 'long', trousers: true, colors: {tee: 0xe8ecef, teeDark: 0xd4dade, denim: 0x3a3f4c, red: 0x9aa0a8, redDark: 0x7d838c, skin: 0xe8c4a4, skinShade: 0xd4ae8c, blush: 0xe8a08e, slipper: 0x1a1a1d}},
  ortiz: {name: 'Ortiz', hair: 'cap', capColor: 0x24304a, lanyard: true, sleeves: true, trousers: true, colors: {tee: 0x34407a, teeDark: 0x26305c, denim: 0x24304a, red: 0x1c1416, redDark: 0x110c0d, skin: 0x8d5a3c, skinShade: 0x7a4b31, blush: 0xa86a52, slipper: 0x1a1a1d}},
};
