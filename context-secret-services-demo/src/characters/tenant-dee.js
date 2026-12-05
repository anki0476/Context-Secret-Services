// Dee Marsh, the tenant at Palm Hollow, Unit 4 (Case 002). Built on the same
// procedural rig as the host CEO, to match the cat and the diorama: chibi proportions,
// soft forms. Freshly cherry-red hair in a messy bun, a worried expression, an
// oversized sage "LOCKED IN" tee, denim shorts, fluffy slippers, and a white cast
// on her right arm in a navy sling. She glances at the detective, cradles her cast
// and sighs: a prank war that went too far, two weeks into a six-week cast.
import * as THREE from 'three';

const C = {
  tee: 0x9cbf9a, teeDark: 0x84a882, denim: 0x5d7fb0, slipper: 0xf6c7d4, cast: 0xf4f1ea, sling: 0x34466b, red: 0xc8243e, redDark: 0x9c1730,
  skin: 0xe9bf98, skinShade: 0xd9a582, blush: 0xf09a8a, hair: 0x7e7c82, hairShade: 0x77757b, brow: 0x3a3539,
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

export function createTenantDee() {
  const M = {
    skin: felt(C.skin), blush: felt(C.blush, {transparent: true, opacity: 0.55}), hair: felt(C.hair, {roughness: 0.7}), hairShade: felt(C.hairShade), brow: felt(C.brow),
    suit: cloth(C.suit, {sheenColor: new THREE.Color(0x777788)}), suitDark: cloth(C.suitDark, {sheenColor: new THREE.Color(0x555566)}), shirt: felt(C.shirt), tie: cloth(C.tie), pocket: felt(C.pocket),
    leather: new THREE.MeshPhysicalMaterial({color: C.leather, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0x8a8aa0)}),
    zip: new THREE.MeshStandardMaterial({color: 0xb8bcc4, metalness: 0.8, roughness: 0.3}), hairSilver: felt(0xb9bbc2, {roughness: 0.7}),
    shoe: new THREE.MeshStandardMaterial({color: C.shoe, roughness: 0.45}), sole: felt(C.sole), glasses: new THREE.MeshStandardMaterial({color: C.glasses, roughness: 0.35, metalness: 0.4}),
    tee: cloth(C.tee), teeDark: cloth(C.teeDark), denim: cloth(C.denim), slipper: felt(C.slipper, {roughness: 1}), cast: felt(C.cast, {roughness: 0.95}), sling: cloth(C.sling), red: felt(C.red, {roughness: 0.6}), redDark: felt(C.redDark),
    lens: new THREE.MeshPhysicalMaterial({color: 0xdff2ff, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1}), eye: felt(C.eye, {roughness: 0.3}), white: felt(0xffffff, {roughness: 0.2}), mouth: felt(C.mouth), watch: new THREE.MeshStandardMaterial({color: C.watch, metalness: 0.6, roughness: 0.3}),
  };
  const root = new THREE.Group(); root.name = 'TenantDee'; root.scale.setScalar(0.94);
  const hips = joint(root, 'Hips', 0, 0.95, 0);
  const chest = joint(hips, 'Chest', 0, 0.4, 0);        // y 1.35
  const neck = joint(chest, 'Neck', 0, 0.42, 0);         // y 1.77
  const head = joint(neck, 'Head', 0, 0.36, 0.02);       // head centre y ≈ 2.13

  // --- legs, shorts and slippers -------------------------------------------------
  const legs = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = joint(hips, 'Hip' + side, s * 0.13, 0, 0);
    mesh(hip, new THREE.CylinderGeometry(0.135, 0.125, 0.3, 16), M.denim, 0, -0.12, 0); // shorts leg
    mesh(hip, new THREE.CylinderGeometry(0.09, 0.08, 0.2, 14), M.skin, 0, -0.36, 0);
    const knee = joint(hip, 'Knee' + side, 0, -0.46, 0);
    mesh(knee, new THREE.SphereGeometry(0.083, 12, 10), M.skin);
    mesh(knee, new THREE.CylinderGeometry(0.08, 0.065, 0.4, 14), M.skin, 0, -0.2, 0);
    const shoe = joint(knee, 'Foot' + side, 0, -0.44, 0.04);
    mesh(shoe, new THREE.SphereGeometry(0.15, 18, 12), M.slipper, 0, -0.01, 0.04, {s: [0.75, 0.5, 1.15]}); // fluffy slipper
    mesh(shoe, rbox(0.2, 0.025, 0.32, 0.01), M.redDark, 0, -0.07, 0.04);
    legs[side] = {hip, knee};
  }
  mesh(hips, lathe([[0.32, -0.32], [0.33, -0.12], [0.31, 0.06]].map(([r, y]) => [r, y]), 36), M.denim, 0, 0, 0, {s: [1, 1, 0.8]});

  // --- oversized tee ----------------------------------------------------------------
  const tee = lathe([[0.37, -0.55], [0.38, -0.3], [0.36, 0.0], [0.35, 0.3], [0.36, 0.36], [0.3, 0.42], [0.15, 0.45], [0.0, 0.45]].map(([r, y]) => [r, y]), 40);
  tee.scale(1, 1, 0.8);
  mesh(chest, tee, M.tee, 0, 0, 0);
  mesh(chest, new THREE.TorusGeometry(0.12, 0.02, 8, 26), M.teeDark, 0, 0.43, 0.02, {r: [Math.PI / 2, 0, 0], s: [1, 0.85, 1]});
  // "LOCKED IN" print as a small padlock badge
  mesh(chest, rbox(0.16, 0.12, 0.02, 0.03), M.sling, -0.08, 0.12, 0.29);
  mesh(chest, new THREE.TorusGeometry(0.045, 0.012, 6, 16, Math.PI), M.sling, -0.08, 0.2, 0.29);

  // --- arms: left free, right in a cast and sling -----------------------------------------
  const arms = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const shoulder = joint(chest, 'Shoulder' + side, s * 0.31, 0.3, 0);
    mesh(shoulder, new THREE.SphereGeometry(0.11, 16, 12), M.tee, 0, -0.03, 0);
    mesh(shoulder, new THREE.CylinderGeometry(0.11, 0.1, 0.2, 16), M.tee, 0, -0.1, 0); // short sleeve
    mesh(shoulder, new THREE.CylinderGeometry(0.075, 0.07, 0.2, 14), M.skin, 0, -0.27, 0);
    const elbow = joint(shoulder, 'Elbow' + side, 0, -0.35, 0);
    mesh(elbow, new THREE.SphereGeometry(0.07, 12, 10), M.skin);
    if (side === 'R') {
      mesh(elbow, new THREE.CylinderGeometry(0.095, 0.085, 0.32, 16), M.cast, 0, -0.16, 0); // cast
      for (const [y, c] of [[-0.08, C.coral || 0xff7b66], [-0.2, 0x3aa8a2]]) mesh(elbow, new THREE.TorusGeometry(0.09, 0.006, 4, 16), felt(c), 0, y, 0, {r: [Math.PI / 2, 0, 0]}); // doodles
    } else {
      mesh(elbow, new THREE.CylinderGeometry(0.068, 0.06, 0.3, 14), M.skin, 0, -0.15, 0);
    }
    const hand = joint(elbow, 'Hand' + side, 0, -0.36, 0);
    mesh(hand, new THREE.SphereGeometry(0.065, 16, 12), M.skin, 0, 0, 0, {s: [0.85, 1.05, 0.8]});
    shoulder.rotation.z = s * 0.1;
    arms[side] = {shoulder, elbow, hand, s};
  }
  // Right arm rests across the chest in the sling.
  arms.R.shoulder.rotation.set(-0.15, 0, -0.08); arms.R.elbow.rotation.set(-1.45, 1.05, 0);
  mesh(chest, rbox(0.42, 0.2, 0.12, 0.05), M.sling, 0.0, -0.05, 0.32, {r: [0.1, 0, 0.12]});
  const strap = new THREE.CatmullRomCurve3([[-0.18, -0.02, 0.33], [-0.24, 0.3, 0.22], [-0.05, 0.47, 0.0], [0.24, 0.36, -0.1], [0.2, 0.0, 0.3]].map(p => new THREE.Vector3(...p)));
  mesh(chest, new THREE.TubeGeometry(strap, 24, 0.03, 6), M.sling);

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
  // Cherry-red hair: full cap, side locks, a fringe and a messy bun.
  mesh(head, new THREE.SphereGeometry(0.35, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.5), M.red, 0, 0.03, -0.02, {s: [0.98, 1.05, 1.0], r: [-0.15, 0, 0]});
  mesh(head, new THREE.SphereGeometry(0.345, 32, 20, Math.PI * 0.85, Math.PI * 1.3, Math.PI * 0.3, Math.PI * 0.42), M.red, 0, 0.0, -0.01);
  for (const s of [-1, 1]) mesh(head, new THREE.CapsuleGeometry(0.06, 0.32, 6, 10), M.red, s * 0.28, -0.08, 0.06, {r: [0.1, 0, s * 0.12]});
  for (let i = 0; i < 4; i++) mesh(head, new THREE.SphereGeometry(0.09, 14, 10), M.red, -0.15 + i * 0.1, 0.25 - Math.abs(i - 1.5) * 0.02, 0.22, {s: [1.1, 0.6, 0.7], r: [0.5, 0, (i - 1.5) * 0.25]}); // fringe
  const bun = mesh(head, new THREE.SphereGeometry(0.15, 20, 14), M.red, 0.04, 0.4, -0.12, {s: [1.0, 0.85, 1.0]}); bun.name = 'Bun';
  for (let i = 0; i < 3; i++) mesh(head, new THREE.CapsuleGeometry(0.025, 0.12, 4, 8), M.redDark, 0.1 + i * 0.05, 0.47, -0.1 + i * 0.04, {r: [0.4 * i, 0, 0.9 - i * 0.5]}); // stray strands
  mesh(head, new THREE.TorusGeometry(0.1, 0.022, 8, 20), felt(0xffd46c), 0.04, 0.33, -0.12, {r: [Math.PI / 2 + 0.3, 0, 0]}); // scrunchie

  const motion = createMotion({root, hips, chest, neck, head, arms, legs, eyes});
  return {object: root, motion};
}

// ---------------------------------------------------------------- motion
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = t => t * t * (3 - 2 * t);
function createMotion({root, hips, chest, neck, head, arms, legs, eyes}) {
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
    // Glance at the detective when she is close.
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
    R.shoulder.rotation.set(-0.15 + sway * 0.5, 0, -0.08); R.elbow.rotation.set(-1.45, 1.05, 0);
    // Blink.
    blinkAt -= dt; if (blinkAt <= 0 && blink < 0) { blink = 0; blinkAt = 2.5 + Math.random() * 3.5; }
    let lid = 1; if (blink >= 0) { blink += dt; const b = blink / 0.15; lid = b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8; if (b >= 1) { blink = -1; lid = 1; } }
    eyes.forEach(e => e.scale.set(1, reduced ? 1 : Math.max(0.1, Math.min(1, lid)), 1));
  }
  return {update, inspect() {}, reset() { fidget = null; yaw = pitch = 0; }};
}
