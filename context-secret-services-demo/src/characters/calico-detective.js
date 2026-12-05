// The calico cat detective — built from scratch from the supplied turnaround
// (front / three-quarter / side / back). Proportions are measured from the
// front view: 593 px tall → 2.55 units, so 1 px ≈ 0.0043 units.
//
// Look: soft felt-like fur with calico patches (dark brown, orange, white),
// big glossy green eyes, tall ears with pink insides, a houndstooth
// deerstalker, a tan double-breasted trench coat with shoulder cape, belt,
// cuffs and buttons, a brown scarf, dark brown boots and a banded tail.
//
// Motion: procedural and continuous (no baked clips), so it never snaps:
//  • walking plants the feet with two-bone IK, stride driven by real distance;
//  • hips bob and sway, arms counter-swing, the head stabilises;
//  • the coat hem is pushed by the knees and lags behind, the tail is a spring chain;
//  • idle breathes, blinks, twitches ears and glances around;
//  • inspect is a thinking pose (lean in, head tilt, paw to chin).
import * as THREE from 'three';

const HAS_DOM = typeof document !== 'undefined';
const C = {
  dark: 0x3a2520, orange: 0xdf8a3e, white: 0xf4efe9, pink: 0xf09db2, pinkLight: 0xf7c4cf, nose: 0xf2a4b4,
  coat: 0x9c8870, coatDark: 0x84725c, belt: 0x6f5c48, button: 0x4c3d32, scarf: 0x6a5242,
  boot: 0x4f2b22, bootSole: 0x3a1f19, hat: 0x8f775a, iris: 0x79c23e,
};

// ---------------------------------------------------------------- textures
function canvas(w, h, paint) {
  if (!HAS_DOM) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
// Organic calico patch: many overlapping soft circles along a path, wrapped horizontally.
function patch(g, w, color, blobs, seed = 3) {
  const r = rng(seed); g.fillStyle = color;
  for (const [x, y, rad] of blobs) for (let k = 0; k < 7; k++) {
    const a = r() * Math.PI * 2, d = r() * rad * 0.45, rr = rad * (0.55 + r() * 0.5);
    for (const ox of [-w, 0, w]) { g.beginPath(); g.arc(x + ox + Math.cos(a) * d, y + Math.sin(a) * d, rr, 0, Math.PI * 2); g.fill(); }
  }
}
// Head map (equirectangular on a sphere): u=0.25 is the face (+Z), u=0 the cat's
// right (−X), u=0.5 its left (+X), u=0.75 the back. Canvas top is the crown.
function headTexture() {
  return canvas(1024, 512, (g, w, h) => {
    const dark = '#3a2520', orange = '#d9853b', white = '#f4efe9';
    g.fillStyle = dark; g.fillRect(0, 0, w, h);
    // Back of the head: a large orange patch inside the dark.
    patch(g, w, orange, [[770, 340, 90], [730, 300, 60], [815, 300, 60], [770, 410, 85], [700, 390, 55], [845, 390, 55]], 7);
    // Lower sides and nape: orange toward the jaw on the cat's left, a little on its right.
    patch(g, w, orange, [[575, 380, 60], [615, 410, 65], [650, 430, 60], [545, 420, 45]], 23);
    patch(g, w, orange, [[940, 410, 50], [905, 430, 45]], 29);
    // Face blaze: forehead centre-right down between the eyes, around the cat's left eye to the cheek.
    patch(g, w, orange, [[268, 150, 32], [276, 195, 36], [286, 240, 34], [300, 275, 30], [326, 245, 40], [350, 272, 44], [362, 308, 40], [342, 330, 32]], 15);
    // White lower face: muzzle, chin, throat.
    patch(g, w, white, [[256, 345, 56], [256, 305, 26], [256, 400, 90], [205, 400, 70], [305, 405, 62], [256, 480, 120], [190, 360, 34]], 19);
    patch(g, w, white, [[256, 505, 130], [175, 498, 70], [337, 498, 70]], 31);
    const r = rng(21); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.035)`; g.fillRect(r() * w, r() * h, 2, 2); }
  });
}
function eyeTexture() {
  return canvas(256, 256, (g) => {
    g.fillStyle = '#1f2a14'; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
    const gr = g.createRadialGradient(128, 160, 10, 128, 135, 112);
    gr.addColorStop(0, '#c8f06c'); gr.addColorStop(0.55, '#7cc23e'); gr.addColorStop(1, '#3e7a1d');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0d1408'; g.beginPath(); g.ellipse(128, 128, 54, 60, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(94, 86, 22, 18, -0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(160, 168, 9, 0, Math.PI * 2); g.fill();
  });
}
function houndstooth() {
  const t = canvas(128, 128, (g, w) => {
    g.fillStyle = '#7d6b57'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#3d3027';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 0) {
      const px = x * 16, py = y * 16; g.beginPath(); g.moveTo(px, py + 8); g.lineTo(px + 8, py); g.lineTo(px + 16, py); g.lineTo(px + 16, py + 8); g.lineTo(px + 8, py + 16); g.lineTo(px, py + 16); g.closePath(); g.fill();
    }
    const r = rng(4); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,240,220,${r() * 0.08})`; g.fillRect(r() * w, r() * w, 1, 1); }
  });
  if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 6); }
  return t;
}
function twill(base) {
  const t = canvas(256, 256, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let i = -w; i < w * 2; i += 4) { g.strokeStyle = 'rgba(70,50,30,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); }
    const r = rng(8); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,250,240' : '50,35,20'},0.06)`; g.fillRect(r() * w, r() * w, 1.5, 1.5); }
  });
  if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); }
  return t;
}
function tailTexture() {
  // Along the tail (u = 0 root → 1 tip): dark, orange, dark, orange, white tip.
  const t = canvas(512, 8, (g, w, h) => {
    const bands = [[0, '#d9853b'], [0.1, '#3a2520'], [0.4, '#d9853b'], [0.55, '#3a2520'], [0.8, '#d9853b'], [0.88, '#f4efe9']];
    bands.forEach(([s, col], i) => { const e = bands[i + 1]?.[0] ?? 1; g.fillStyle = col; g.fillRect(s * w, 0, (e - s) * w + 1, h); });
  });
  return t;
}

// ---------------------------------------------------------------- building helpers
function fabric(color, opts = {}) { return new THREE.MeshPhysicalMaterial({color, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.75, sheenColor: new THREE.Color(0xfff1dd), ...opts}); }
function felt(color, opts = {}) { return new THREE.MeshStandardMaterial({color, roughness: 0.85, ...opts}); }
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s);
  m.castShadow = true; m.receiveShadow = true; if (o.name) m.name = o.name; parent.add(m); return m;
}
function joint(parent, name, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; }
const lathe = (pts, n = 40, start = 0, len = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n, start, len);
// Ear: a flattened, slightly curved cone with a rounded tip.
function earGeometry(w, h, d, cup = 0) {
  const g = new THREE.ConeGeometry(w, h, 24, 10); g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / h;
    // Rounded tip: pull the last 15% down into a soft cap; keep a broad base.
    const tip = Math.max(0, y - 0.85) / 0.15;
    p.setY(i, p.getY(i) - tip * tip * h * 0.06);
    p.setX(i, p.getX(i) * (1 + 0.18 * (1 - y)) * (1 - 0.1 * y));
    p.setZ(i, p.getZ(i) * d);
  }
  g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- the model
export function createCalicoDetective() {
  const textures = {head: headTexture(), eye: eyeTexture(), hat: houndstooth(), coat: twill('#9c8870'), tail: tailTexture()};
  const M = {
    head: felt(0xffffff, textures.head ? {map: textures.head} : {color: C.white}),
    dark: felt(C.dark), orange: felt(C.orange), white: felt(C.white), pink: felt(C.pink, {roughness: 0.7}), pinkLight: felt(C.pinkLight), nose: felt(C.nose, {roughness: 0.5}),
    eye: new THREE.MeshPhysicalMaterial({color: 0xffffff, map: textures.eye, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, ...(textures.eye ? {} : {color: C.iris})}),
    coat: fabric(0xffffff, textures.coat ? {map: textures.coat} : {color: C.coat}),
    coatSide: fabric(0xffffff, {...(textures.coat ? {map: textures.coat} : {color: C.coat}), side: THREE.DoubleSide}),
    coatDark: fabric(C.coatDark), belt: fabric(C.belt), button: felt(C.button, {roughness: 0.45}), scarf: fabric(C.scarf),
    boot: new THREE.MeshStandardMaterial({color: C.boot, roughness: 0.55}), sole: felt(C.bootSole),
    hat: fabric(0xffffff, textures.hat ? {map: textures.hat} : {color: C.hat}), hatSide: fabric(0xffffff, {...(textures.hat ? {map: textures.hat} : {color: C.hat}), side: THREE.DoubleSide}),
    tail: felt(0xffffff, textures.tail ? {map: textures.tail} : {color: C.orange}), whisker: new THREE.MeshBasicMaterial({color: 0xfdfbf6}), mouth: felt(0x4a2a24),
  };

  const root = new THREE.Group(); root.name = 'CalicoDetective';
  const hips = joint(root, 'Hips', 0, 0.62, 0);
  const spine = joint(hips, 'Spine', 0, 0.2, 0);          // y 0.82
  const chest = joint(spine, 'Chest', 0, 0.38, 0);        // y 1.20
  const neck = joint(chest, 'Neck', 0, 0.42, 0);          // y 1.62
  const head = joint(neck, 'Head', 0, 0.38, 0.03);        // head centre y ≈ 2.00
  head.scale.setScalar(1.12);

  // --- Coat: skirt (deformable), torso, belt, cape, collar, scarf ------------
  const SKIRT_TOP = 0.9 - 0.62; // local to hips
  const skirtGeo = lathe([[0.405, 0.385 - 0.62], [0.445, 0.395 - 0.62], [0.44, 0.5 - 0.62], [0.415, 0.7 - 0.62], [0.385, SKIRT_TOP]], 48);
  skirtGeo.scale(0.86, 1, 0.74);
  const skirt = mesh(hips, skirtGeo, M.coatSide, 0, 0, 0, {name: 'CoatSkirt'});
  const skirtBase = skirtGeo.attributes.position.array.slice();
  // Front overlap edge and pocket flaps on the skirt.
  mesh(hips, new THREE.BoxGeometry(0.03, 0.5, 0.02), M.coatDark, 0.05, 0.64 - 0.62, 0.322, {r: [-0.05, 0, 0]});
  for (const s of [-1, 1]) mesh(hips, new THREE.BoxGeometry(0.17, 0.018, 0.02), M.coatDark, s * 0.19, 0.6 - 0.62, 0.3, {r: [-0.08, s * 0.5, s * -0.55]});
  for (const [x, y] of [[-0.1, 0.8], [0.1, 0.8], [-0.1, 0.68], [0.1, 0.68]]) mesh(hips, new THREE.CylinderGeometry(0.02, 0.02, 0.015, 14), M.button, x, y - 0.62, 0.318 - Math.abs(x) * 0.15, {r: [Math.PI / 2, 0, 0]});

  const torsoGeo = lathe([[0.38, 0.86], [0.385, 1.0], [0.39, 1.18], [0.37, 1.36], [0.31, 1.5], [0.2, 1.6], [0.12, 1.63]].map(([r, y]) => [r, y - 0.82]), 40);
  torsoGeo.scale(0.84, 1, 0.72);
  const torso = mesh(spine, torsoGeo, M.coat, 0, 0, 0, {name: 'CoatTorso'});
  // Belt with buckle.
  const beltGeo = lathe([[0.392, 0.83], [0.405, 0.85], [0.405, 0.95], [0.392, 0.97]].map(([r, y]) => [r, y - 0.82]), 40); beltGeo.scale(0.845, 1, 0.73);
  mesh(spine, beltGeo, M.belt);
  const buckle = new THREE.Group(); buckle.position.set(0.02, 0.9 - 0.82, 0.302); spine.add(buckle);
  mesh(buckle, new THREE.BoxGeometry(0.15, 0.13, 0.025), M.belt);
  mesh(buckle, new THREE.TorusGeometry(0.058, 0.014, 6, 4), M.button, 0, 0, 0.016, {r: [0, 0, Math.PI / 4], s: [1.25, 1, 1]});
  mesh(buckle, new THREE.BoxGeometry(0.012, 0.07, 0.01), M.button, 0.0, 0, 0.022);
  for (const s of [-1, 1]) mesh(spine, new THREE.BoxGeometry(0.06, 0.12, 0.03), M.coatDark, s * 0.34, 0.9 - 0.82, 0.03, {r: [0, s * Math.PI / 2, 0]}); // belt loops
  // Double-breasted buttons and lapels on the chest.
  for (const [x, y] of [[-0.1, 1.0], [0.1, 1.0], [-0.105, 1.11], [0.105, 1.11], [-0.11, 1.22], [0.11, 1.22]]) mesh(chest, new THREE.CylinderGeometry(0.02, 0.02, 0.015, 14), M.button, x, y - 1.2, 0.278 - Math.abs(x) * 0.12 + (y - 1.0) * -0.04, {r: [Math.PI / 2, 0, 0]});
  for (const s of [-1, 1]) {
    const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(0.05, 0.0); lp.lineTo(0.17, 0.3); lp.lineTo(0.12, 0.36); lp.lineTo(0.02, 0.2); lp.closePath();
    const lg = new THREE.ExtrudeGeometry(lp, {depth: 0.025, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.008, bevelSegments: 2}); if (s < 0) lg.scale(-1, 1, 1);
    mesh(chest, lg, M.coatSide, s * 0.02, 1.22 - 1.2, 0.26, {r: [-0.28, s * -0.25, 0]});
  }
  mesh(chest, new THREE.BoxGeometry(0.03, 0.3, 0.02), M.coatDark, 0.045, 1.08 - 1.2, 0.276);
  // Shoulder cape, open at the front like the reference.
  const capeGeo = lathe([[0.52, 1.18], [0.52, 1.21], [0.49, 1.31], [0.42, 1.43], [0.32, 1.53], [0.23, 1.6]].map(([r, y]) => [r, y - 1.2]), 48, 0.55, Math.PI * 2 - 1.1);
  capeGeo.scale(0.86, 1, 0.76);
  const cape = mesh(chest, capeGeo, M.coatSide, 0, 0, 0, {name: 'Cape'});
  const capeHem = new THREE.TorusGeometry(0.52, 0.018, 6, 44, Math.PI * 2 - 1.1); capeHem.rotateX(Math.PI / 2); capeHem.rotateY(Math.PI / 2 + 0.55); capeHem.scale(0.86, 1, 0.76);
  mesh(chest, capeHem, M.coatDark, 0, -0.03, 0);
  // Standing collar and scarf.
  const collarGeo = new THREE.CylinderGeometry(0.26, 0.2, 0.26, 36, 1, true, 0.5, Math.PI * 2 - 1.0); collarGeo.scale(1, 1, 0.86);
  mesh(chest, collarGeo, M.coatSide, 0, 1.66 - 1.2, -0.02, {name: 'Collar'});
  const collarRim = new THREE.TorusGeometry(0.26, 0.018, 6, 36, Math.PI * 2 - 1.0); collarRim.rotateX(Math.PI / 2); collarRim.rotateY(Math.PI / 2 + 0.5); collarRim.scale(1, 1, 0.86);
  mesh(chest, collarRim, M.coat, 0, 1.79 - 1.2, -0.02);
  mesh(chest, new THREE.CylinderGeometry(0.165, 0.18, 0.14, 24), M.scarf, 0, 1.63 - 1.2, 0, {s: [1, 1, 0.88]});
  // Scarf showing in the V of the lapels, and the turned-up collar points beside the chin.
  { const v = new THREE.ConeGeometry(0.11, 0.26, 3); v.rotateZ(Math.PI); mesh(chest, v, M.scarf, 0, 1.47 - 1.2, 0.215, {r: [-0.35, 0, 0], s: [1, 1, 0.35]}); }
  for (const s of [-1, 1]) {
    const pt = new THREE.Shape(); pt.moveTo(0, 0); pt.lineTo(0.17, 0.02); pt.lineTo(0.08, 0.27); pt.lineTo(-0.02, 0.2); pt.closePath();
    const g = new THREE.ExtrudeGeometry(pt, {depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2}); if (s < 0) g.scale(-1, 1, 1);
    mesh(chest, g, M.coatSide, s * 0.09, 1.5 - 1.2, 0.15, {r: [-0.32, s * -0.5, 0]});
  }

  // --- Arms -----------------------------------------------------------------
  const arms = {};
  for (const [side, s] of [['R', -1], ['L', 1]]) {
    const shoulder = joint(chest, 'Shoulder' + side, s * 0.37, 1.4 - 1.2, -0.01);
    const upper = mesh(shoulder, new THREE.CylinderGeometry(0.105, 0.098, 0.34, 18), M.coat, 0, -0.15, 0);
    const elbow = joint(shoulder, 'Elbow' + side, 0, -0.34, 0);
    mesh(elbow, new THREE.SphereGeometry(0.097, 14, 10), M.coat);
    mesh(elbow, new THREE.CylinderGeometry(0.098, 0.115, 0.26, 18), M.coat, 0, -0.13, 0);
    mesh(elbow, new THREE.CylinderGeometry(0.122, 0.122, 0.075, 18), M.coatDark, 0, -0.235, 0); // cuff
    mesh(elbow, new THREE.BoxGeometry(0.05, 0.03, 0.02), M.coatDark, s * 0.02, -0.235, 0.12);
    mesh(elbow, new THREE.CylinderGeometry(0.014, 0.014, 0.01, 10), M.button, s * 0.04, -0.235, 0.132, {r: [Math.PI / 2, 0, 0]});
    const paw = joint(elbow, 'Paw' + side, 0, -0.29, 0.01);
    mesh(paw, new THREE.SphereGeometry(0.072, 18, 14), M.white, 0, -0.035, 0, {s: [0.95, 1.15, 0.9]});
    shoulder.rotation.z = s * 0.16;
    arms[side] = {shoulder, elbow, paw, s};
  }

  // --- Legs (thigh hidden under the coat, fur shin, boot) ---------------------
  const legs = {};
  const THIGH = 0.26, SHIN = 0.26;
  for (const [side, s] of [['R', -1], ['L', 1]]) {
    const hip = joint(hips, 'Hip' + side, s * 0.17, 0, 0);
    const furMat = s < 0 ? M.white : M.orange;
    mesh(hip, new THREE.CylinderGeometry(0.11, 0.1, THIGH, 14), furMat, 0, -THIGH / 2, 0);
    const knee = joint(hip, 'Knee' + side, 0, -THIGH, 0);
    mesh(knee, new THREE.SphereGeometry(0.1, 14, 10), furMat);
    mesh(knee, new THREE.CylinderGeometry(0.1, 0.095, SHIN, 14), furMat, 0, -SHIN / 2, 0);
    const ankle = joint(knee, 'Ankle' + side, 0, -SHIN, 0);
    // Boot: rounded shaft with a slight top flare, toe box and sole.
    const shaft = lathe([[0.0, -0.02], [0.115, -0.02], [0.118, 0.06], [0.112, 0.14], [0.118, 0.19], [0.13, 0.215], [0.125, 0.225], [0.105, 0.225]], 28);
    shaft.scale(1, 1, 1.05);
    mesh(ankle, shaft, M.boot, 0, 0.0, -0.01);
    mesh(ankle, new THREE.SphereGeometry(0.12, 20, 14), M.boot, 0, -0.035, 0.07, {s: [0.98, 0.62, 1.25]});
    mesh(ankle, new THREE.CylinderGeometry(0.122, 0.122, 0.03, 22), M.sole, 0, -0.085, 0.045, {s: [1, 1, 1.42]});
    legs[side] = {hip, knee, ankle, s};
  }

  // --- Head -----------------------------------------------------------------
  const headGeo = new THREE.SphereGeometry(0.4, 72, 52);
  {
    const p = headGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const ny = v.y / 0.4, nz = v.z / 0.4, nx = v.x / 0.4;
      const cheek = Math.exp(-(((ny + 0.22) / 0.45) ** 2));   // fullness low on the face
      v.x *= 1.06 + 0.1 * cheek;
      v.y *= 0.9; if (ny > 0) v.y *= 1 - 0.06 * ny;           // slightly flatter crown under the hat
      v.z *= 0.92;
      const muzzle = Math.max(0, nz) * Math.exp(-((nx / 0.3) ** 2) - (((ny + 0.45) / 0.2) ** 2));
      v.z += 0.035 * muzzle;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    headGeo.computeVertexNormals();
  }
  mesh(head, headGeo, M.head, 0, 0, 0, {name: 'HeadFur'});
  // Cheek fur tufts (dark on both sides, as in the reference).
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const tuft = new THREE.ConeGeometry(0.03, 0.09, 8); tuft.rotateZ(-s * Math.PI / 2);
    mesh(head, tuft, M.dark, s * 0.485, -0.07 - k * 0.07, 0.02 - k * 0.04, {r: [0, 0, s * (0.15 + k * 0.3)]});
  }
  // Nose: a small pink rounded triangle on the smooth white muzzle.
  { const ng = new THREE.ConeGeometry(0.05, 0.045, 3); ng.rotateX(Math.PI / 2); ng.rotateZ(Math.PI); mesh(head, ng, M.nose, 0, -0.13, 0.372, {s: [1.25, 0.85, 0.55]}); }
  for (const s of [-1, 1]) { const mc = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.16, 0.372), new THREE.Vector3(s * 0.022, -0.188, 0.374), new THREE.Vector3(s * 0.045, -0.172, 0.366)); mesh(head, new THREE.TubeGeometry(mc, 8, 0.0035, 4), M.mouth); }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const wcurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.07, -0.15 - k * 0.02, 0.355), new THREE.Vector3(s * 0.26, -0.135 - k * 0.025, 0.33), new THREE.Vector3(s * 0.5, -0.1 - k * 0.055, 0.22));
      mesh(head, new THREE.TubeGeometry(wcurve, 12, 0.0022, 4), M.whisker).castShadow = false;
    }
  }
  // Eyes: big glossy green, planar-mapped from the front so the iris faces forward.
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.SphereGeometry(0.115, 32, 24);
    const p = eg.attributes.position, uv = eg.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.23 + 0.5, p.getY(i) / 0.23 + 0.5);
    const holder = joint(head, 'Eye' + (s < 0 ? 'R' : 'L'), s * 0.205, -0.035, 0.305);
    holder.rotation.y = s * 0.32;
    const e = mesh(holder, eg, M.eye, 0, 0, 0, {s: [1, 1, 0.5]});
    // Dark fur lid rim around the eye.
    eyes.push(holder);
  }
  // Ears: tall, wide-based, dark outside with pink inner and pale rim.
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = joint(head, 'Ear' + (s < 0 ? 'R' : 'L'), s * 0.255, 0.19, -0.05);
    ear.rotation.set(-0.08, s * -0.22, s * -0.32);
    mesh(ear, earGeometry(0.19, 0.43, 0.5), M.dark);
    mesh(ear, earGeometry(0.15, 0.355, 0.32), M.pink, 0, 0.035, 0.06);
    ears.push(ear);
  }

  // --- Deerstalker hat ---------------------------------------------------------
  const hat = joint(head, 'Hat', 0, 0.255, 0.01);
  hat.rotation.x = 0.1;
  hat.scale.setScalar(1.02);
  mesh(hat, new THREE.SphereGeometry(0.235, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.hat, 0, 0, 0, {s: [1, 0.9, 1.05]});
  mesh(hat, new THREE.CylinderGeometry(0.24, 0.242, 0.03, 40), M.hat, 0, 0.0, 0, {s: [1, 1, 1.05]});
  const brim = new THREE.CylinderGeometry(0.25, 0.25, 0.02, 32, 1, false, -Math.PI / 2, Math.PI); brim.scale(0.95, 1, 0.55);
  mesh(hat, brim, M.hatSide, 0, -0.01, 0.13, {r: [0.62, 0, 0]});
  const rear = new THREE.CylinderGeometry(0.25, 0.25, 0.02, 28, 1, false, Math.PI / 2, Math.PI); rear.scale(0.95, 1, 0.5);
  mesh(hat, rear, M.hatSide, 0, -0.01, -0.13, {r: [-0.62, 0, 0]});
  for (let k = 0; k < 4; k++) { // panel seams
    const a = k * Math.PI / 2 + Math.PI / 4, pts = [];
    for (let j = 0; j <= 8; j++) { const t = (j / 8) * Math.PI / 2; pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(t) * 0.24, Math.sin(t) * 0.235 * 0.9 + 0.003, Math.sin(a) * Math.cos(t) * 0.24 * 1.05)); }
    mesh(hat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0045, 4), M.coatDark);
  }
  mesh(hat, new THREE.SphereGeometry(0.022, 12, 8), M.hat, 0, 0.215, 0);
  for (const s of [-1, 1]) mesh(hat, new THREE.TorusGeometry(0.038, 0.013, 8, 16), M.hat, s * 0.04, 0.225, 0, {r: [0, s * 0.4, s * 0.5], s: [1, 0.7, 1]}); // tied ear flaps (bow)

  // --- Tail: a tapered tube rebuilt every frame from a spring chain ------------
  const TAIL_SEG = 40, TAIL_RAD = 10;
  const tailRest = [[0, 0, 0], [-0.04, -0.18, -0.08], [-0.18, -0.29, -0.16], [-0.44, -0.22, -0.22], [-0.66, 0.06, -0.24], [-0.77, 0.46, -0.2], [-0.78, 0.86, -0.15], [-0.7, 1.12, -0.1], [-0.6, 1.22, -0.07]].map(p => new THREE.Vector3(...p));
  const tailPts = tailRest.map(p => p.clone()), tailVel = tailRest.map(() => new THREE.Vector3());
  const tailGeo = new THREE.BufferGeometry();
  const tailPos = new Float32Array((TAIL_SEG + 1) * (TAIL_RAD + 1) * 3 + 3), tailUv = new Float32Array((TAIL_SEG + 1) * (TAIL_RAD + 1) * 2 + 2);
  const tailIdx = [];
  for (let i = 0; i < TAIL_SEG; i++) for (let j = 0; j < TAIL_RAD; j++) { const a = i * (TAIL_RAD + 1) + j, b = a + TAIL_RAD + 1; tailIdx.push(a, b, a + 1, b, b + 1, a + 1); }
  const capIndex = (TAIL_SEG + 1) * (TAIL_RAD + 1);
  for (let j = 0; j < TAIL_RAD; j++) { const a = TAIL_SEG * (TAIL_RAD + 1) + j; tailIdx.push(a, capIndex, a + 1); }
  for (let i = 0; i <= TAIL_SEG; i++) for (let j = 0; j <= TAIL_RAD; j++) { const k = (i * (TAIL_RAD + 1) + j) * 2; tailUv[k] = i / TAIL_SEG; tailUv[k + 1] = j / TAIL_RAD; }
  tailUv[capIndex * 2] = 0.999; tailUv[capIndex * 2 + 1] = 0.5;
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPos, 3));
  tailGeo.setAttribute('uv', new THREE.BufferAttribute(tailUv, 2));
  tailGeo.setIndex(tailIdx);
  const tailRoot = joint(hips, 'TailRoot', 0, 0.44 - 0.62, -0.25);
  const tailMesh = mesh(tailRoot, tailGeo, M.tail, 0, 0, 0, {name: 'Tail'});
  tailMesh.frustumCulled = false;
  const curve = new THREE.CatmullRomCurve3(tailPts, false, 'centripetal');
  const tmpN = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpP = new THREE.Vector3();
  function rebuildTail() {
    curve.points = tailPts; curve.updateArcLengths();
    const frames = curve.computeFrenetFrames(TAIL_SEG, false);
    for (let i = 0; i <= TAIL_SEG; i++) {
      const t = i / TAIL_SEG; curve.getPointAt(t, tmpP);
      const r = 0.078 * (1 - 0.15 * t) * (t > 0.93 ? Math.sqrt(Math.max(0, 1 - ((t - 0.93) / 0.07) ** 2)) * 0.85 + 0.15 : 1);
      for (let j = 0; j <= TAIL_RAD; j++) {
        const a = (j / TAIL_RAD) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        tmpN.copy(frames.normals[i]).multiplyScalar(c * r); tmpB.copy(frames.binormals[i]).multiplyScalar(sn * r);
        const k = (i * (TAIL_RAD + 1) + j) * 3; tailPos[k] = tmpP.x + tmpN.x + tmpB.x; tailPos[k + 1] = tmpP.y + tmpN.y + tmpB.y; tailPos[k + 2] = tmpP.z + tmpN.z + tmpB.z;
      }
    }
    curve.getPointAt(1, tmpP); tailPos[capIndex * 3] = tmpP.x; tailPos[capIndex * 3 + 1] = tmpP.y; tailPos[capIndex * 3 + 2] = tmpP.z;
    tailGeo.attributes.position.needsUpdate = true; tailGeo.computeVertexNormals(); tailGeo.computeBoundingSphere();
  }
  rebuildTail();

  // ======================================================================= motion
  const motion = createMotion({root, hips, spine, chest, neck, head, arms, legs, ears, eyes, cape, skirtGeo, skirtBase, tailPts, tailVel, tailRest, rebuildTail, THIGH, SHIN});
  return {object: root, motion, parts: {hips, spine, chest, neck, head, arms, legs, ears, eyes, tailPts}};
}

// ---------------------------------------------------------------- motion system
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = t => t * t * (3 - 2 * t);
export const STRIDE = 0.95; // world units travelled per full gait cycle (two steps)

function createMotion(P) {
  const {hips, spine, chest, neck, head, arms, legs, ears, eyes, skirtGeo, skirtBase, tailPts, tailVel, tailRest, rebuildTail, THIGH, SHIN} = P;
  let phase = 0, amount = 0, speed = 0, turn = 0, t = 0;
  let blinkAt = 2.2, blink = -1, earAt = [3.1, 4.6], earKick = [0, 0];
  let lookAt = 4, lookYaw = 0, lookPitch = 0, lookTargetYaw = 0, lookTargetPitch = 0;
  let inspecting = false, inspectT = 0; const INSPECT = 1.45;
  let hemLag = 0, prevSpeed = 0;
  const r = rng(77);

  // Two-bone IK in the leg's sagittal plane (hip at origin, +z forward, −y down).
  function solveLeg(leg, fz, fy) {
    const dz = fz, dy = fy; let d = Math.hypot(dz, dy); const max = THIGH + SHIN - 0.002; if (d > max) d = max;
    const a = Math.acos(THREE.MathUtils.clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1));
    const base = Math.atan2(dz, -dy); // angle from straight down toward forward
    const thigh = base + a; // knee bends forward
    const kneeAngle = Math.acos(THREE.MathUtils.clamp((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN), -1, 1));
    leg.hip.rotation.x = -thigh; leg.knee.rotation.x = Math.PI - kneeAngle; leg.ankle.rotation.x = thigh - (Math.PI - kneeAngle);
    return Math.sin(thigh) * THIGH; // knee forward offset (for the coat)
  }

  function reset() {
    phase = 0; amount = 0; speed = 0; turn = 0; inspecting = false; inspectT = 0; hemLag = 0;
    tailPts.forEach((p, i) => { p.copy(tailRest[i]); tailVel[i].set(0, 0, 0); });
    update(0, 0, {worldSpeed: 0});
  }
  function inspect() { if (!inspecting) { inspecting = true; inspectT = 0; } }

  function update(dt, legacySpeed = 0, options = {}) {
    dt = Math.min(Math.max(dt, 0), 0.1); // the world loop's cap: a slow frame animates in real time, not slow motion
    const reduced = !!options.reducedMotion;
    t += dt;
    const ws = options.worldSpeed ?? legacySpeed * 1.75;
    speed = damp(speed, ws, 10, dt);
    amount = damp(amount, THREE.MathUtils.clamp(ws / 0.9, 0, 1), 9, dt);
    turn = damp(turn, THREE.MathUtils.clamp(options.turnRate || 0, -3, 3), 7, dt);
    const accel = dt > 0 ? (speed - prevSpeed) / dt : 0; prevSpeed = speed;
    if (!reduced) phase = (phase + (speed * dt) / STRIDE) % 1;

    // Inspect envelope.
    let ins = 0;
    if (inspecting) { inspectT += dt; ins = smooth(Math.min(1, inspectT / 0.3)) * smooth(Math.min(1, Math.max(0, (INSPECT - inspectT) / 0.4))); if (inspectT >= INSPECT) inspecting = false; }
    const w = amount * (1 - ins);
    const TAU = Math.PI * 2, p = phase * TAU;

    // Hip height: highest at passing, lowest at contact.
    const bob = Math.abs(Math.cos(p)) * 0.035 * w;
    const hipDrop = 0.035 * w - bob;
    // --- Legs: planted stance, arcing swing --------------------------------
    const STANCE = 0.62, A = STRIDE * STANCE / 2;
    const kneeFwd = {};
    for (const [side, offset] of [['L', 0], ['R', 0.5]]) {
      const lp = (phase + offset) % 1;
      let fz, lift;
      if (lp < STANCE) { fz = A - (lp / STANCE) * 2 * A; lift = 0; }
      else { const s = (lp - STANCE) / (1 - STANCE); fz = -A + smooth(s) * 2 * A; lift = Math.sin(Math.PI * s) * 0.11; }
      const restY = -(THIGH + SHIN) + 0.012;
      kneeFwd[side] = solveLeg(legs[side], fz * w, restY + lift * w + hipDrop + 0.05 * ins);
    }

    // --- Hips & spine -----------------------------------------------------
    const breathe = reduced ? 0 : Math.sin(t * 1.7) * 0.5 + 0.5;
    const idleShift = reduced ? 0 : Math.sin(t * 0.42) * 0.012 * (1 - amount);
    hips.position.set(Math.sin(p) * 0.022 * w + idleShift, 0.62 - hipDrop - 0.05 * ins, 0);
    hips.rotation.set(0, Math.sin(p) * 0.09 * w, Math.sin(p) * -0.035 * w - turn * 0.035 * amount);
    spine.rotation.set(0.07 * amount + 0.22 * ins + accel * -0.008, -Math.sin(p) * 0.12 * w, -hips.rotation.z * 0.6);
    chest.scale.set(1 + breathe * 0.012, 1 + breathe * 0.008, 1 + breathe * 0.012);
    chest.rotation.set(0.04 * ins, -spine.rotation.y * 0.4, 0);

    // --- Arms: counter-swing; inspect = paw to chin ------------------------
    for (const side of ['L', 'R']) {
      const a = arms[side], s = a.s, swing = (side === 'L' ? -1 : 1) * Math.sin(p) * 0.42 * w;
      const idleSway = reduced ? 0 : Math.sin(t * 1.1 + s) * 0.02 * (1 - amount);
      const think = side === 'R' ? ins : 0;
      a.shoulder.rotation.set(swing + idleSway - think * 1.55, think * 0.35 * -s, s * (0.16 + 0.04 * amount) + think * -s * 0.25);
      a.elbow.rotation.set(-0.12 - Math.max(0, -swing) * 0.5 - 0.06 * amount - think * 1.75, 0, 0);
      a.paw.rotation.set(think * 0.4, 0, 0);
    }

    // --- Head: stabilised, glances around, leans into turns ----------------
    lookAt -= dt;
    if (lookAt <= 0) { lookAt = 2.5 + r() * 4; const calm = amount < 0.2; lookTargetYaw = calm ? (r() - 0.5) * 0.9 : 0; lookTargetPitch = calm ? (r() - 0.5) * 0.25 : 0; }
    lookYaw = damp(lookYaw, reduced ? 0 : lookTargetYaw * (1 - amount), 3, dt);
    lookPitch = damp(lookPitch, reduced ? 0 : lookTargetPitch * (1 - amount), 3, dt);
    neck.rotation.set(-spine.rotation.x * 0.6 + 0.12 * ins, -(hips.rotation.y + spine.rotation.y) * 0.8 + turn * 0.1, -hips.rotation.z * 0.5);
    head.rotation.set(lookPitch + Math.cos(p * 2) * 0.02 * w + 0.18 * ins, lookYaw + turn * 0.08, 0.2 * ins + (reduced ? 0 : Math.sin(t * 0.6) * 0.015));

    // --- Face: blinks and ear twitches ------------------------------------
    blinkAt -= dt;
    if (blinkAt <= 0 && blink < 0) { blink = 0; blinkAt = 2 + r() * 3.5; }
    let lid = 1;
    if (blink >= 0) { blink += dt; const b = blink / 0.16; lid = b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8; if (b >= 1) { blink = -1; lid = 1; } }
    if (reduced) lid = 1;
    eyes.forEach(e => e.scale.set(1, Math.max(0.1, Math.min(1, lid)), 1));
    ears.forEach((ear, i) => {
      earAt[i] -= dt; if (earAt[i] <= 0) { earAt[i] = 2.5 + r() * 5; earKick[i] = 1; }
      earKick[i] = Math.max(0, earKick[i] - dt * 5);
      const s = i === 0 ? -1 : 1, k = reduced ? 0 : Math.sin(earKick[i] * Math.PI) * 0.35;
      ear.rotation.set(-0.08 - k * 0.5 - amount * 0.08, s * (-0.22 - k * 0.3), s * -0.32);
    });

    // --- Coat skirt: knees push the front, hem lags behind motion ----------
    hemLag = damp(hemLag, THREE.MathUtils.clamp(speed * 0.06 + accel * 0.012, -0.12, 0.14), 6, dt);
    const pos = skirtGeo.attributes.position, arr = pos.array, top = 0.9 - 0.62;
    for (let i = 0; i < arr.length; i += 3) {
      const x = skirtBase[i], y = skirtBase[i + 1], z = skirtBase[i + 2];
      const h = THREE.MathUtils.clamp((top - y) / 0.5, 0, 1);
      const wl = Math.exp(-(((x - 0.17) / 0.2) ** 2)), wr = Math.exp(-(((x + 0.17) / 0.2) ** 2));
      const front = z > 0 ? 1 : 0.35;
      const push = ((kneeFwd.L || 0) * wl + (kneeFwd.R || 0) * wr) * front * h * 0.9;
      const flare = 1 + Math.abs((kneeFwd.L || 0) - (kneeFwd.R || 0)) * h * 0.25;
      arr[i] = x * flare; arr[i + 1] = y + h * h * Math.abs(hemLag) * 0.15; arr[i + 2] = z * flare + push - hemLag * h * h;
    }
    pos.needsUpdate = true; skirtGeo.computeVertexNormals();
    P.cape.rotation.x = -hemLag * 0.4;

    // --- Tail: spring chain toward a swaying rest pose ----------------------
    const sway = reduced ? 0 : Math.sin(t * 1.5) * 0.12 * (1 - amount) + Math.sin(p) * 0.18 * w;
    for (let i = 1; i < tailPts.length; i++) {
      const k = i / (tailPts.length - 1), rest = tailRest[i];
      const target = tmpV.set(rest.x + sway * k * k * 0.9 + turn * 0.08 * k, rest.y - amount * 0.12 * k + (reduced ? 0 : Math.sin(t * 2.1 + i) * 0.01), rest.z - amount * 0.22 * k * k - hemLag * k);
      const v = tailVel[i]; const stiff = 60 - k * 30, dampK = 9;
      v.x += ((target.x - tailPts[i].x) * stiff - v.x * dampK) * dt; v.y += ((target.y - tailPts[i].y) * stiff - v.y * dampK) * dt; v.z += ((target.z - tailPts[i].z) * stiff - v.z * dampK) * dt;
      tailPts[i].addScaledVector(v, dt);
      if (reduced || dt === 0) tailPts[i].copy(target);
    }
    rebuildTail();
  }
  const tmpV = new THREE.Vector3();
  return {update, inspect, reset, get phase() { return phase; }, get walkAmount() { return amount; }};
}
