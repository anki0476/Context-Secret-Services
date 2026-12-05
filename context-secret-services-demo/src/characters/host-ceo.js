// The returning CEO — a fictional tech founder, built from scratch to match the
// calico detective and the diorama: chibi proportions, soft rounded forms.
// The classic tech-keynote look: black leather jacket over a black crew-neck
// tee, black trousers and shoes, short swept salt-and-pepper hair, and a
// slightly-too-hopeful smile. (Fictional character; no real person's name or face.)
//
// Motion is procedural: breathing, weight shift, blinks, glancing at the
// detective when she comes close, and fidgets while he waits for his own
// party to start (checking his watch, straightening his tie).
import * as THREE from 'three';

const C = {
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

export function createHostCEO() {
  const M = {
    skin: felt(C.skin), blush: felt(C.blush, {transparent: true, opacity: 0.55}), hair: felt(C.hair, {roughness: 0.7}), hairShade: felt(C.hairShade), brow: felt(C.brow),
    suit: cloth(C.suit, {sheenColor: new THREE.Color(0x777788)}), suitDark: cloth(C.suitDark, {sheenColor: new THREE.Color(0x555566)}), shirt: felt(C.shirt), tie: cloth(C.tie), pocket: felt(C.pocket),
    leather: new THREE.MeshPhysicalMaterial({color: C.leather, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0x8a8aa0)}),
    zip: new THREE.MeshStandardMaterial({color: 0xb8bcc4, metalness: 0.8, roughness: 0.3}), hairSilver: felt(0xb9bbc2, {roughness: 0.7}),
    shoe: new THREE.MeshStandardMaterial({color: C.shoe, roughness: 0.45}), sole: felt(C.sole), glasses: new THREE.MeshStandardMaterial({color: C.glasses, roughness: 0.35, metalness: 0.4}),
    lens: new THREE.MeshPhysicalMaterial({color: 0xdff2ff, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1}), eye: felt(C.eye, {roughness: 0.3}), white: felt(0xffffff, {roughness: 0.2}), mouth: felt(C.mouth), watch: new THREE.MeshStandardMaterial({color: C.watch, metalness: 0.6, roughness: 0.3}),
  };
  const root = new THREE.Group(); root.name = 'HostCEO';
  const hips = joint(root, 'Hips', 0, 0.95, 0);
  const chest = joint(hips, 'Chest', 0, 0.4, 0);        // y 1.35
  const neck = joint(chest, 'Neck', 0, 0.42, 0);         // y 1.77
  const head = joint(neck, 'Head', 0, 0.36, 0.02);       // head centre y ≈ 2.13

  // --- legs and shoes ---------------------------------------------------------
  const legs = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = joint(hips, 'Hip' + side, s * 0.13, 0, 0);
    mesh(hip, new THREE.CylinderGeometry(0.115, 0.105, 0.48, 16), M.suit, 0, -0.24, 0);
    const knee = joint(hip, 'Knee' + side, 0, -0.46, 0);
    mesh(knee, new THREE.CylinderGeometry(0.105, 0.1, 0.42, 16), M.suit, 0, -0.2, 0);
    mesh(knee, new THREE.CylinderGeometry(0.108, 0.108, 0.04, 16), M.suitDark, 0, -0.39, 0); // trouser hem
    const shoe = joint(knee, 'Foot' + side, 0, -0.44, 0.04);
    mesh(shoe, rbox(0.2, 0.12, 0.34, 0.055), M.shoe, 0, 0.0, 0.03);
    mesh(shoe, rbox(0.21, 0.03, 0.35, 0.012), M.sole, 0, -0.06, 0.03);
    legs[side] = {hip, knee};
  }

  // --- jacket, shirt, tie --------------------------------------------------------
  const jacket = lathe([[0.3, -0.05], [0.33, 0.0], [0.345, 0.15], [0.355, 0.45], [0.37, 0.6], [0.37, 0.7], [0.3, 0.79], [0.15, 0.84], [0.0, 0.85]].map(([r, y]) => [r, y - 0.4 + 0.0]), 40);
  jacket.scale(1, 1, 0.78);
  mesh(chest, jacket, M.leather, 0, 0, 0);
  // Jacket skirt over the hips.
  const skirt = lathe([[0.355, -0.42], [0.36, -0.3], [0.335, -0.05]].map(([r, y]) => [r, y]), 40); skirt.scale(1, 1, 0.78);
  mesh(chest, skirt, M.leather, 0, 0, 0);
  // Black crew-neck tee in the open front, wide leather collar, zip and seams.
  const v = new THREE.Shape(); v.moveTo(-0.12, 0.42); v.lineTo(0.12, 0.42); v.lineTo(0.03, 0.02); v.lineTo(-0.03, 0.02); v.closePath();
  mesh(chest, new THREE.ShapeGeometry(v), M.shirt, 0, 0, 0.29, {r: [-0.12, 0, 0]});
  mesh(chest, new THREE.TorusGeometry(0.105, 0.022, 8, 24, Math.PI), M.shirt, 0, 0.415, 0.2, {r: [Math.PI / 2 + 0.25, 0, Math.PI]});
  for (const s of [-1, 1]) {
    const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(0.16, 0.42); lp.lineTo(0.09, 0.46); lp.lineTo(0.0, 0.2); lp.closePath();
    const g = new THREE.ExtrudeGeometry(lp, {depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2}); if (s < 0) g.scale(-1, 1, 1);
    mesh(chest, g, M.leather, s * 0.03, 0.0, 0.285, {r: [-0.12, s * -0.25, 0]});
    mesh(chest, rbox(0.2, 0.09, 0.07, 0.03), M.leather, s * 0.16, 0.41, 0.15, {r: [0.5, s * 0.5, s * 0.35]}); // wide collar
    mesh(chest, new THREE.BoxGeometry(0.008, 0.36, 0.012), M.zip, s * 0.06, -0.12, 0.284, {r: [-0.05, 0, 0]}); // open zip edges
    mesh(chest, new THREE.BoxGeometry(0.13, 0.006, 0.01), M.suitDark, s * 0.2, 0.05, 0.27, {r: [0, s * -0.55, 0]}); // pocket welts
  }
  mesh(chest, new THREE.BoxGeometry(0.03, 0.05, 0.012), M.zip, 0.06, -0.31, 0.29); // zip pull
  // --- arms ------------------------------------------------------------------------
  const arms = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const shoulder = joint(chest, 'Shoulder' + side, s * 0.3, 0.3, 0);
    mesh(shoulder, new THREE.SphereGeometry(0.098, 16, 12), M.leather, 0, -0.02, 0);
    mesh(shoulder, new THREE.CylinderGeometry(0.1, 0.09, 0.36, 16), M.leather, 0, -0.18, 0);
    const elbow = joint(shoulder, 'Elbow' + side, 0, -0.35, 0);
    mesh(elbow, new THREE.SphereGeometry(0.09, 12, 10), M.leather);
    mesh(elbow, new THREE.CylinderGeometry(0.09, 0.085, 0.3, 16), M.leather, 0, -0.15, 0);
    mesh(elbow, new THREE.CylinderGeometry(0.088, 0.088, 0.04, 14), M.suitDark, 0, -0.29, 0); // cuff band
    if (side === 'L') { mesh(elbow, new THREE.TorusGeometry(0.068, 0.014, 6, 18), M.watch, 0, -0.27, 0, {r: [Math.PI / 2, 0, 0]}); mesh(elbow, new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14), M.white, 0, -0.27, 0.07, {r: [Math.PI / 2, 0, 0]}); }
    const hand = joint(elbow, 'Hand' + side, 0, -0.38, 0);
    mesh(hand, new THREE.SphereGeometry(0.075, 16, 12), M.skin, 0, 0, 0, {s: [0.85, 1.1, 0.8]});
    mesh(hand, new THREE.SphereGeometry(0.03, 10, 8), M.skin, s * -0.05, 0.02, 0.03); // thumb
    shoulder.rotation.z = s * 0.1;
    arms[side] = {shoulder, elbow, hand, s};
  }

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
    const brow = mesh(head, rbox(0.1, 0.028, 0.03, 0.012), M.brow, s * 0.115, 0.15, 0.28, {r: [0, 0, s * -0.18]});
    brow.name = 'Brow' + (s < 0 ? 'R' : 'L');
  }
  const smile = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.06, -0.15, 0.285), new THREE.Vector3(0, -0.185, 0.3), new THREE.Vector3(0.06, -0.15, 0.285));
  mesh(head, new THREE.TubeGeometry(smile, 12, 0.009, 6), M.mouth);
  // Swept silver hair: a cap, fuller sides, and a front swoop.
  const cap = new THREE.SphereGeometry(0.345, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  mesh(head, cap, M.hair, 0, 0.05, -0.03, {s: [0.95, 1.05, 0.98], r: [-0.18, 0, 0]});
  mesh(head, new THREE.SphereGeometry(0.335, 32, 20, Math.PI * 0.92, Math.PI * 1.16, Math.PI * 0.22, Math.PI * 0.36), M.hairShade, 0, 0.0, -0.02, {s: [0.97, 1.03, 0.96]});
  for (const s of [-1, 1]) mesh(head, new THREE.SphereGeometry(0.1, 16, 12), M.hairSilver, s * 0.27, 0.07, -0.02, {s: [0.5, 0.95, 1.2]});
  const swoop = mesh(head, new THREE.SphereGeometry(0.2, 28, 18), M.hair, 0.02, 0.24, 0.06, {s: [1.45, 0.5, 1.15], r: [0.35, 0, -0.08]});
  swoop.name = 'Swoop';
  mesh(head, new THREE.SphereGeometry(0.06, 14, 10), M.hairSilver, 0.12, 0.31, 0.15, {s: [1.6, 0.4, 0.9], r: [0.5, 0, -0.3]}); // silver streak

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
    if (!fidget && fidgetAt <= 0 && !reduced) { fidget = {kind: Math.random() < 0.5 ? 'watch' : 'tie', t: 0, dur: 2.2}; }
    let w = 0;
    if (fidget) { fidget.t += dt; w = smooth(Math.min(1, fidget.t / 0.4)) * smooth(Math.min(1, Math.max(0, (fidget.dur - fidget.t) / 0.5))); if (fidget.t >= fidget.dur) { fidget = null; fidgetAt = 5 + Math.random() * 5; } }
    const watch = fidget?.kind === 'watch' ? w : 0, tie = fidget?.kind === 'tie' ? w : 0;
    if (watch) { targetYaw = targetYaw * (1 - watch) + 0.35 * watch; targetPitch = targetPitch * (1 - watch) + 0.5 * watch; }
    if (tie) targetPitch = targetPitch * (1 - tie) + 0.25 * tie;
    yaw = damp(yaw, targetYaw, 4, dt); pitch = damp(pitch, targetPitch, 4, dt);
    neck.rotation.set(pitch * 0.4, yaw * 0.4, 0); head.rotation.set(pitch * 0.6, yaw * 0.6, shift * 0.02);
    // Arms: rest, with the fidget poses blended in.
    const L = arms.L, R = arms.R, sway = reduced ? 0 : Math.sin(t * 1.1) * 0.02;
    L.shoulder.rotation.set(sway - watch * 1.1, watch * 0.2, 0.1 + watch * 0.5); L.elbow.rotation.set(-0.15 - watch * 1.5, watch * 0.6, 0);
    R.shoulder.rotation.set(-sway - tie * 1.2, -tie * 0.35, -0.1 - tie * 0.45); R.elbow.rotation.set(-0.15 - tie * 1.75, 0, 0);
    // Blink.
    blinkAt -= dt; if (blinkAt <= 0 && blink < 0) { blink = 0; blinkAt = 2.5 + Math.random() * 3.5; }
    let lid = 1; if (blink >= 0) { blink += dt; const b = blink / 0.15; lid = b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8; if (b >= 1) { blink = -1; lid = 1; } }
    eyes.forEach(e => e.scale.set(1, reduced ? 1 : Math.max(0.1, Math.min(1, lid)), 1));
  }
  return {update, inspect() {}, reset() { fidget = null; yaw = pitch = 0; }};
}
