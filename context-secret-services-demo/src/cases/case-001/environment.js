// Case 001 environment — a rooftop office reception at Quay House.
//
// Art direction (from the supplied indie references): a cut-away isometric
// diorama of chunky, softly bevelled forms; warm key light with cool lavender
// shadows; a small coherent palette (sandstone, cream plaster, teal, coral,
// butter yellow, leafy greens, turquoise water); overgrown greenery on roofs;
// dense miniature clutter that makes the place feel lived in.
//
// Static geometry is merged per material (few draw calls on phones). Anything
// that animates (container lids, lanterns, balloons) stays a live mesh.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PLACES as P, SUPPLY_CRATES, PLANTERS, LANTERN_X, TERRACE, FLOOR_Y} from './layout.js';

const COL = {
  sky: 0x9fd8ec, horizon: 0xe4f4ee,
  sand: 0xf1ddb9, sand2: 0xe8cfa6, sand3: 0xf6e8cc,
  plaster: 0xf4e7d1, plasterShade: 0xe4d1b4, coping: 0xdcc6a2, base: 0xc9b08c,
  terracotta: 0xdd7b5c, terracottaDark: 0xb85e45,
  teal: 0x3aa8a2, tealDark: 0x25706f, glass: 0xa6e1ee, interior: 0x46667d,
  wood: 0xc68a55, woodDark: 0x8f5b37, woodLight: 0xe0b582,
  leaf1: 0x63b84b, leaf2: 0x3f9752, leaf3: 0xa4d65d, leafDark: 0x2f7c4b, grass: 0x92cf62,
  coral: 0xff7b66, butter: 0xffd46c, pink: 0xf690b3, lavender: 0xa293e2,
  cream: 0xfff3de, white: 0xfbf8f2, metal: 0xc4ccd4, gold: 0xe4b45c, dark: 0x2d3b4a,
  choc: 0x4b2d23, ivory: 0xfaf0d9, cardboard: 0xd3a56d, cardboardDark: 0xb98a55,
  water: 0x38c2d1, stone: 0xd3cabe, stoneDark: 0xaaa094, roof: 0x7d8fb8,
};

// ---------------------------------------------------------------- helpers
const mats = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({color, roughness: 0.82, metalness: 0, ...opts}));
  return mats.get(key);
}
const glassMat = () => mat(COL.glass, {transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.1, depthWrite: false});

const geoCache = new Map();
function cached(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
const rbox = (w, h, d, r) => cached(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))));
const cylG = (rt, rb, h, n = 20) => cached(`c${rt},${rb},${h},${n}`, () => new THREE.CylinderGeometry(rt, rb, h, n));
const blobG = (r, d = 2) => cached(`s${r},${d}`, () => new THREE.IcosahedronGeometry(r, d));
const coneG = (r, h, n = 12) => cached(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
const torusG = (r, t) => cached(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 32));
const latheG = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);

const tmp = new THREE.Object3D();
function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.scale.set(sx, sy, sz); tmp.updateMatrix();
  return tmp.matrix.clone();
}

// Collects static geometry per material and merges it at the end.
class Batch {
  constructor() { this.byMat = new Map(); }
  add(geo, material, matrix) {
    if (!material?.isMaterial) throw new Error('Batch.add: missing material for ' + geo?.type);
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(matrix);
    if (!this.byMat.has(material)) this.byMat.set(material, []);
    this.byMat.get(material).push(g);
  }
  flush(parent) {
    for (const [material, list] of this.byMat) {
      const merged = mergeGeometries(list, false);
      list.forEach(g => g.dispose());
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = !material.transparent && !material.userData.noCast;
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.byMat.clear();
  }
}

// A drawing context with its own transform, so props can be authored locally.
class Ctx {
  constructor(batch, matrix = new THREE.Matrix4()) { this.batch = batch; this.matrix = matrix; }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { return new Ctx(this.batch, this.matrix.clone().multiply(M(x, y, z, 0, ry, 0, s, s, s))); }
  add(geo, m, x = 0, y = 0, z = 0, o = {}) {
    this.batch.add(geo, m, this.matrix.clone().multiply(M(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)));
  }
  box(w, h, d, m, x, y, z, o = {}) { this.add(rbox(w, h, d, o.r ?? 0.06), m, x, y, z, o); }
  cyl(rt, rb, h, m, x, y, z, o = {}) { this.add(cylG(rt, rb, h, o.n ?? 20), m, x, y, z, o); }
  blob(r, m, x, y, z, o = {}) { this.add(blobG(r, o.detail ?? 1), m, x, y, z, o); }
  cone(r, h, m, x, y, z, o = {}) { this.add(coneG(r, h, o.n ?? 12), m, x, y, z, o); }
  torus(r, t, m, x, y, z, o = {}) { this.add(torusG(r, t), m, x, y, z, o); }
  lathe(pts, m, x, y, z, o = {}) { this.add(latheG(pts, o.n ?? 28), m, x, y, z, o); }
  // A thin rod between two local points.
  rod(a, b, r, m) {
    const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b), len = av.distanceTo(bv);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bv.clone().sub(av).normalize());
    const mid = av.add(bv).multiplyScalar(0.5);
    const m4 = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
    this.batch.add(cylG(r, r, len, 6), m, this.matrix.clone().multiply(m4));
  }
}

// Live (non-merged) mesh helpers for animated parts.
function live(parent, geo, m, x = 0, y = 0, z = 0, o = {}) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z); mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.s) mesh.scale.set(...o.s);
  mesh.castShadow = !m.transparent; mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
}

// Canvas-texture text on a plane. Redraws once the web fonts are available.
function label(text, {w, h, bg = '#fff3de', fg = '#6a4626', family = '"Fredoka Variable", "Trebuchet MS", sans-serif', weight = 600, size = 0.42, border = null, radius = 0.12, emissive = 0, scallop = false, lineGap = 1.15}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w));
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    const r = radius * c.height, W = c.width, H = scallop ? c.height * 0.86 : c.height;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, W, H, r); ctx.fill();
    if (scallop) { const n = 9, sw = W / n; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(sw * i + sw / 2, H - 2, sw / 2, 0, Math.PI); ctx.fill(); } }
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = c.height * 0.035; ctx.beginPath(); ctx.roundRect(c.height * 0.06, c.height * 0.06, W - c.height * 0.12, H - c.height * 0.12, r * 0.7); ctx.stroke(); }
    const lines = text.split('\n'), px = Math.round(H * size / Math.max(1, lines.length * 0.82));
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${weight} ${px}px ${family}`;
    lines.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * lineGap, W * 0.9));
    tex.needsUpdate = true;
  }
  draw();
  document.fonts?.load(`${weight} 48px ${family}`).then(draw).catch(() => {});
  const m = new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: 0.75, alphaTest: 0.05, side: THREE.DoubleSide,
    ...(emissive ? {emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive} : {})});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.receiveShadow = true;
  return mesh;
}

function canvasTexture(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// Soft contact shadow decal (grounds props the way baked AO does in the references).
let blobTex;
function contact(parent, x, z, w, d, opacity = 0.5, y = FLOOR_Y + 0.004) {
  blobTex ||= canvasTexture(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(70,48,96,0.55)'); gr.addColorStop(0.55, 'rgba(70,48,96,0.22)'); gr.addColorStop(1, 'rgba(70,48,96,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: blobTex, transparent: true, opacity, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; parent.add(m); return m;
}

// Leafy canopy: a cluster of soft blobs in two or three greens.
function canopy(ctx, x, y, z, s = 1, seed = 0) {
  const greens = [mat(COL.leaf1), mat(COL.leaf2), mat(COL.leaf3)];
  const pts = [[0, 0, 0, 1], [0.45, -0.12, 0.2, 0.72], [-0.42, -0.08, 0.15, 0.75], [0.1, 0.38, -0.1, 0.7], [-0.15, -0.2, -0.42, 0.68], [0.3, 0.1, -0.35, 0.6]];
  pts.forEach(([px, py, pz, r], i) => ctx.blob(0.55 * r * s, greens[(((i + seed) % 3) + 3) % 3], x + px * s, y + py * s, z + pz * s, {sy: 0.88, detail: 2}));
}
function shrub(ctx, x, y, z, s = 1, seed = 0) {
  const greens = [mat(COL.leaf2), mat(COL.leaf1), mat(COL.leaf3)];
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed; ctx.blob(0.26 * s, greens[(((i + seed) % 3) + 3) % 3], x + Math.cos(a) * 0.2 * s, y + (i % 2) * 0.08 * s, z + Math.sin(a) * 0.16 * s, {sy: 0.85}); }
}

// ---------------------------------------------------------------- builder
export function buildOfficeParty(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-001-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const live$ = {lanterns: [], balloons: []};

  // --- Atmosphere and light -------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  scene.background = canvasTexture(4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7fcbe8'); gr.addColorStop(0.55, '#b9e4f0'); gr.addColorStop(1, '#e7f5ee');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  scene.fog = new THREE.Fog(0xcdeaf0, 34, 78);
  const hemi = new THREE.HemisphereLight(0xd6eeff, 0x9f8fd6, 0.95); root.add(hemi);
  const sun = new THREE.DirectionalLight(0xffefd6, 3.1);
  sun.position.set(-9, 17, 11); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -15, right: 15, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  root.add(sun, sun.target);
  const bounce = new THREE.DirectionalLight(0xffd9c2, 0.45); bounce.position.set(10, 4, -6); root.add(bounce);

  const plaster = mat(COL.plaster), shade = mat(COL.plasterShade), coping = mat(COL.coping);
  const teal = mat(COL.teal), tealDark = mat(COL.tealDark), wood = mat(COL.wood), woodDark = mat(COL.woodDark), woodLight = mat(COL.woodLight);
  const gold = mat(COL.gold, {metalness: 0.55, roughness: 0.35}), metal = mat(COL.metal, {metalness: 0.5, roughness: 0.35});
  const cream = mat(COL.cream), white = mat(COL.white), dark = mat(COL.dark), coral = mat(COL.coral), butter = mat(COL.butter);
  const terracotta = mat(COL.terracotta), stone = mat(COL.stone), stoneDark = mat(COL.stoneDark);

  // --- Quay House: terrace slab on a cut-away building ------------------------
  const tw = TERRACE.maxX - TERRACE.minX, td = TERRACE.maxZ - TERRACE.minZ, tcx = 0, tcz = (TERRACE.maxZ + TERRACE.minZ) / 2;
  W.box(tw + 0.5, 0.42, td + 0.4, coping, tcx, -0.2, tcz, {r: 0.12});
  W.box(tw + 0.25, 0.22, td + 0.2, mat(COL.base), tcx, -0.5, tcz, {r: 0.08});
  // Facade below the terrace (two floors) down to the quay.
  const bx0 = TERRACE.minX + 0.1, bx1 = TERRACE.maxX - 0.1, bz0 = TERRACE.minZ - 4.2, bz1 = TERRACE.maxZ - 0.1;
  const QUAY_Y = -7.4;
  W.box(bx1 - bx0, -0.55 - QUAY_Y, bz1 - bz0, plaster, (bx0 + bx1) / 2, (QUAY_Y - 0.55) / 2, (bz0 + bz1) / 2, {r: 0.1});
  W.box(bx1 - bx0 + 0.2, 0.25, bz1 - bz0 + 0.2, coping, (bx0 + bx1) / 2, -3.9, (bz0 + bz1) / 2, {r: 0.08}); // floor band
  const win = (ctx, w, h, awning) => { // local: window centred at 0, facing +z
    ctx.box(w + 0.24, h + 0.24, 0.12, mat(COL.terracottaDark), 0, 0, 0.02, {r: 0.05});
    ctx.box(w, h, 0.1, mat(0x4f7d92, {roughness: 0.25}), 0, 0, 0.05, {r: 0.03});
    ctx.box(0.06, h, 0.06, cream, 0, 0, 0.11); ctx.box(w, 0.06, 0.06, cream, 0, h * 0.18, 0.11);
    ctx.box(w + 0.4, 0.1, 0.28, coping, 0, -h / 2 - 0.12, 0.12, {r: 0.03});
    if (awning) { ctx.box(w + 0.35, 0.08, 0.6, coral, 0, h / 2 + 0.3, 0.32, {rx: 0.35, r: 0.03}); }
  };
  for (const [face, len, cx] of [['front', bx1 - bx0, 0], ['side', bz1 - bz0, (bz0 + bz1) / 2]]) {
    const n = face === 'front' ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const u = -len / 2 + (i + 0.5) * len / n;
      const ctx = face === 'front' ? W.at(u, -2.2, bz1 + 0.02) : W.at(bx1 + 0.02, -2.2, cx + u, Math.PI / 2);
      win(ctx, 1.0, 1.5, false);
      if (i % 2 === 0) { ctx.box(1.4, 0.32, 0.36, terracotta, 0, -1.08, 0.3, {r: 0.06}); shrub(ctx, -0.35, -0.82, 0.32, 0.8, i); shrub(ctx, 0.35, -0.82, 0.32, 0.75, i + 1); }
    }
  }
  // Ground floor: café front with striped awning and a door.
  const shopFront = W.at(0, QUAY_Y, bz1 + 0.02);
  for (let i = 0; i < 4; i++) { const x = -4.5 + i * 3; shopFront.box(2.3, 2.1, 0.12, mat(0x5a8ea3, {roughness: 0.2}), x, 1.6, 0.06, {r: 0.05}); shopFront.box(2.5, 0.16, 0.2, cream, x, 0.5, 0.1); }
  const awn = canvasTexture(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff3de' : '#3aa8a2'; g.fillRect(i * w / 16, 0, w / 16, h); } });
  const awning = live(root, new THREE.BoxGeometry(12.6, 0.1, 1.4), new THREE.MeshStandardMaterial({map: awn, roughness: 0.85}), 0, QUAY_Y + 3.05, bz1 + 0.7, {rx: 0.32});
  awning.castShadow = true;
  const shopSign = label('QUAY HOUSE · CAFÉ', {w: 3.6, h: 0.55, bg: '#25706f', fg: '#fff3de', size: 0.62, radius: 0.3});
  shopSign.position.set(0, QUAY_Y + 3.65, bz1 + 0.09); root.add(shopSign);

  // --- Quay, canal and harbour life ------------------------------------------
  W.box(64, 1.2, 30, stone, 0, QUAY_Y - 0.6, -6, {r: 0.2});
  W.box(64, 0.3, 0.8, stoneDark, 0, QUAY_Y - 0.05, 9.0, {r: 0.1});
  const water = live(root, new THREE.PlaneGeometry(140, 80), mat(COL.water, {roughness: 0.18, metalness: 0.08}), 0, QUAY_Y - 1.1, 48, {rx: -Math.PI / 2});
  water.castShadow = false;
  W.box(64, 0.06, 0.5, mat(0xe9fbfb, {transparent: true, opacity: 0.7}), 0, QUAY_Y - 1.06, 9.6); // foam
  for (let i = 0; i < 9; i++) { const x = -16 + i * 4; W.cyl(0.16, 0.2, 0.5, dark, x, QUAY_Y + 0.25, 8.4); W.blob(0.17, dark, x, QUAY_Y + 0.5, 8.4); }
  for (const x of [-10, 9, 15]) { // street trees and lamps
    W.cyl(0.12, 0.17, 1.6, woodDark, x, QUAY_Y + 0.8, 6.5); canopy(W, x, QUAY_Y + 2.2, 6.5, 1.25, x);
    W.cyl(0.06, 0.06, 2.6, dark, x + 2, QUAY_Y + 1.3, 7.6); W.blob(0.22, mat(COL.butter, {emissive: 0xffd46c, emissiveIntensity: 0.6}), x + 2, QUAY_Y + 2.7, 7.6);
  }
  // A little moored boat.
  const boat = W.at(4.5, QUAY_Y - 1.05, 11.2, 0.15);
  boat.lathe([[0, 0], [0.95, 0.05], [1.05, 0.45], [1.1, 0.55]], mat(0xf8f2e6), 0, 0, 0, {sz: 0.42, sx: 2.6, n: 20});
  boat.box(3.8, 0.12, 0.8, woodLight, 0, 0.5, 0, {r: 0.05}); boat.box(1.2, 0.6, 0.7, coral, -0.4, 0.85, 0, {r: 0.12});
  boat.box(0.9, 0.5, 0.6, mat(0x5a8ea3), -0.4, 0.9, 0, {r: 0.08});

  // --- Neighbouring rooftops (lower) and the city behind (taller) ------------
  function building(x0, x1, z0, z1, top, color, {garden = false, sign = null, windows = true} = {}) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = top - QUAY_Y;
    W.box(w, h, d, mat(color), cx, QUAY_Y + h / 2, cz, {r: 0.18});
    W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1});
    if (windows) for (let y = QUAY_Y + 1.8; y < top - 1; y += 2.2) for (let x = x0 + 1.1; x < x1 - 0.6; x += 1.9) {
      W.box(0.9, 1.2, 0.08, mat(y % 3 > 1.2 ? 0xffe3a6 : 0x5f8fa6, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03});
      W.box(1.1, 0.1, 0.22, coping, x, y - 0.68, z1 + 0.08, {r: 0.03});
    }
    if (garden) {
      W.box(w - 0.6, 0.22, d - 0.6, mat(COL.grass), cx, top + 0.22, cz, {r: 0.12});
      for (let i = 0; i < Math.round(w * d / 14); i++) { const px = x0 + 0.9 + ((i * 7.3) % (w - 1.8)), pz = z0 + 0.9 + ((i * 4.1) % (d - 1.8)); i % 3 ? shrub(W, px, top + 0.45, pz, 1.4, i) : (W.cyl(0.1, 0.14, 1.2, woodDark, px, top + 0.9, pz), canopy(W, px, top + 1.9, pz, 1.1, i)); }
      // Overgrowth spilling down the facade.
      for (let i = 0; i < Math.round(w / 1.1); i++) { const px = x0 + 0.5 + i * 1.1; for (let k = 0; k < 2 + (i % 3); k++) W.blob(0.32, mat(k % 2 ? COL.leaf2 : COL.leaf1), px + (k % 2) * 0.2, top - 0.25 - k * 0.42, z1 + 0.05, {sy: 0.8, sz: 0.6}); }
    }
    if (sign) { const s = label(sign.text, {w: sign.w, h: 0.8, bg: sign.bg, fg: '#fff8e8', size: 0.62, radius: 0.3}); s.position.set(cx + (sign.dx || 0), sign.y, z1 + 0.12); root.add(s); }
  }
  building(-19, -7.2, -14, 6.2, -2.4, 0xb9c7e6, {garden: true});
  {
    const gy = -2.4 + 0.34;
    W.box(1.2, 0.04, 18, mat(COL.sand2), -10.2, gy, -3.9, {r: 0.02});
    W.box(9.5, 0.04, 1.2, mat(COL.sand2), -13.5, gy, 0.8, {r: 0.02});
    const pg = W.at(-13.6, gy, 0.8);
    for (const x of [-1.6, 1.6]) for (const z of [-0.7, 0.7]) pg.box(0.16, 2.0, 0.16, woodLight, x, 1.0, z, {r: 0.04});
    for (let k = 0; k < 6; k++) pg.box(0.1, 0.12, 1.8, woodDark, -1.5 + k * 0.6, 2.05, 0, {r: 0.03});
    for (let k = 0; k < 5; k++) pg.blob(0.32, mat(k % 2 ? COL.leaf1 : COL.leaf3), -1.4 + k * 0.7, 2.2, (k % 2) * 0.3 - 0.15, {sy: 0.6});
    for (const z of [-5.5, -9]) { const b = W.at(-11.1, gy, z, Math.PI / 2); b.box(1.6, 0.12, 0.5, woodLight, 0, 0.5, 0, {r: 0.04}); b.box(1.6, 0.4, 0.1, woodLight, 0, 0.75, -0.22, {r: 0.03}); for (const x of [-0.65, 0.65]) b.box(0.1, 0.45, 0.45, dark, x, 0.24, 0, {r: 0.02}); }
    for (const [x, z] of [[-16.5, -9], [-14, -12], [-17.5, 4]]) { W.box(2.2, 0.5, 1.2, terracotta, x, gy + 0.25, z, {r: 0.08}); for (let k = 0; k < 4; k++) W.blob(0.2, mat([COL.coral, COL.butter, COL.pink, COL.lavender][k]), x - 0.75 + k * 0.5, gy + 0.65, z, {detail: 1}); }
  }
  building(7.2, 19, -14, 5.2, -4.0, 0xf2b7a0, {garden: true, sign: {text: 'BAKERY', w: 2.6, bg: '#dd7b5c', y: -5.4, dx: -2}});
  // Right neighbour's roof café: umbrellas and tables.
  for (const [x, z, c] of [[10, 0.5, COL.butter], [13.5, -2.5, COL.coral], [11, -6, COL.teal]]) {
    W.cyl(0.05, 0.05, 1.6, dark, x, -3.0, z); W.cone(1.05, 0.45, mat(c), x, -2.05, z, {n: 10});
    W.cyl(0.55, 0.55, 0.06, white, x, -3.15, z); W.cyl(0.06, 0.1, 0.7, dark, x, -3.5, z);
  }
  const back = [[-17, -11.4, 6.2, 0xa9b9de], [-11.4, -5.6, 8.4, 0xf0c9a8], [-5.6, 0.8, 6.9, 0x97c3c8], [0.8, 6.6, 9.2, 0xe6a7a5], [6.6, 12.6, 7.4, 0xb7aee2], [12.6, 19, 5.6, 0xf2d6a0]];
  // Balconies with plants and striped awnings break up the city facades.
  back.forEach(([x0, x1, top, c], i) => {
    const zf = -10.5 - (i % 2) * 1.2;
    for (let y = QUAY_Y + 4; y < top - 1.5; y += 4.4) {
      const bxm = (x0 + x1) / 2 + ((i % 3) - 1) * 1.2;
      W.box(2.4, 0.16, 0.8, coping, bxm, y - 0.75, zf + 0.42, {r: 0.05});
      W.box(2.4, 0.5, 0.06, mat(COL.tealDark), bxm, y - 0.45, zf + 0.8, {r: 0.02});
      shrub(W, bxm - 0.7, y - 0.4, zf + 0.5, 0.9, i); shrub(W, bxm + 0.75, y - 0.42, zf + 0.5, 0.8, i + 1);
      W.box(2.6, 0.08, 0.9, mat([COL.coral, COL.butter, COL.teal][i % 3]), bxm, y + 1.0, zf + 0.45, {rx: 0.3, r: 0.03});
    }
    W.box(1.2, 1.0, 1.2, metal, x0 + 1.4, top + 0.65, zf - 2.5, {r: 0.1});
    W.cyl(0.55, 0.55, 1.5, mat(COL.woodLight), x1 - 1.6, top + 1.2, zf - 3, {n: 14}); W.cone(0.62, 0.45, mat(COL.terracottaDark), x1 - 1.6, top + 2.15, zf - 3, {n: 14});
  });
  back.forEach(([x0, x1, top, c], i) => building(x0, x1, -24, -10.5 - (i % 2) * 1.2, top, c, {garden: i % 2 === 0, sign: i === 3 ? {text: 'SODA', w: 2.2, bg: '#f2559e', y: top - 2.4} : i === 1 ? {text: 'HELLO', w: 2.4, bg: '#7f6ad6', y: top - 3} : null}));

  // --- The office pavilion on the roof ---------------------------------------
  const PZ = TERRACE.minZ, PH = 4.05, pd = 4.1;
  W.box(tw - 0.2, PH, pd, plaster, 0, FLOOR_Y + PH / 2, PZ - pd / 2 - 0.02, {r: 0.1});
  W.box(tw + 0.05, 0.34, pd + 0.3, coping, 0, FLOOR_Y + PH + 0.12, PZ - pd / 2, {r: 0.1});
  // Glass curtain wall with pilasters; warm interior behind.
  W.box(tw - 0.6, PH - 0.5, 0.05, mat(COL.interior, {emissive: 0x2a3d4d, emissiveIntensity: 0.25}), 0, FLOOR_Y + PH / 2, PZ - 0.55);
  for (let i = 0; i < 5; i++) W.box(1.6, 0.1, 0.5, mat(0xfff0c8, {emissive: 0xffe2a0, emissiveIntensity: 0.9}), -5 + i * 2.5, FLOOR_Y + PH - 0.45, PZ - 0.9, {r: 0.04});
  for (let i = 0; i < 4; i++) { W.box(1.4, 0.75, 0.7, woodLight, -5.2 + i * 2.6, FLOOR_Y + 0.75, PZ - 1.4); W.box(0.5, 0.5, 0.06, dark, -5.2 + i * 2.6, FLOOR_Y + 1.4, PZ - 1.55); }
  const doorX = P.door.x, pilasters = [-6.45, -4.5, -1.9, 0.7, 3.3, doorX - 0.85, doorX + 0.85, 6.45];
  for (const x of pilasters) W.box(0.34, PH, 0.42, plaster, x, FLOOR_Y + PH / 2, PZ + 0.05, {r: 0.05});
  W.box(tw - 0.2, 0.36, 0.5, plaster, 0, FLOOR_Y + PH - 0.18, PZ + 0.06, {r: 0.06});
  W.box(tw - 0.2, 0.3, 0.5, shade, 0, FLOOR_Y + 0.15, PZ + 0.06, {r: 0.05});
  for (let i = 0; i < pilasters.length - 1; i++) {
    const a = pilasters[i] + 0.17, b = pilasters[i + 1] - 0.17; if (b - a < 0.3) continue;
    const cx = (a + b) / 2, w = b - a, isDoor = Math.abs(cx - doorX) < 0.2;
    if (isDoor) {
      for (const s of [-1, 1]) { W.box(w / 2 - 0.04, PH - 0.95, 0.06, glassMat(), cx + s * w / 4, FLOOR_Y + (PH - 0.95) / 2 + 0.3, PZ + 0.02); W.box(0.06, 0.6, 0.08, gold, cx + s * 0.12, FLOOR_Y + 1.5, PZ + 0.12); }
      W.box(w, 0.1, 0.12, tealDark, cx, FLOOR_Y + PH - 0.6, PZ + 0.06);
      W.box(0.08, PH - 0.95, 0.1, tealDark, cx, FLOOR_Y + (PH - 0.95) / 2 + 0.3, PZ + 0.06);
      W.box(w + 0.4, 0.09, 0.9, coral, cx, FLOOR_Y + PH - 0.42, PZ + 0.5, {rx: 0.18, r: 0.03});
    } else {
      W.box(w, PH - 0.66, 0.05, glassMat(), cx, FLOOR_Y + PH / 2 - 0.02, PZ);
      W.box(w, 0.08, 0.1, tealDark, cx, FLOOR_Y + 1.15, PZ + 0.04);
      for (let k = 1; k < Math.round(w / 1.2); k++) W.box(0.07, PH - 0.66, 0.1, tealDark, a + k * w / Math.round(w / 1.2), FLOOR_Y + PH / 2, PZ + 0.04);
    }
  }
  const houseSign = label('QUAY HOUSE', {w: 1.9, h: 0.36, bg: '#25706f', fg: '#fff3de', size: 0.7, radius: 0.35});
  houseSign.position.set(doorX, FLOOR_Y + PH - 0.18, PZ + 0.33); root.add(houseSign);
  // Roof garden on the pavilion: overgrown planters and a couple of trees.
  for (let i = 0; i < 9; i++) { const x = -6 + i * 1.5; W.box(1.3, 0.4, 0.7, terracotta, x, FLOOR_Y + PH + 0.5, PZ - 0.45, {r: 0.08}); shrub(W, x - 0.25, FLOOR_Y + PH + 0.82, PZ - 0.45, 1.05, i); shrub(W, x + 0.3, FLOOR_Y + PH + 0.78, PZ - 0.42, 0.95, i + 2); for (let k = 0; k < (i % 3) + 1; k++) W.blob(0.2, mat(k % 2 ? COL.leaf1 : COL.leaf2), x + 0.4 - k * 0.15, FLOOR_Y + PH + 0.1 - k * 0.32, PZ + 0.05, {sz: 0.6}); }
  for (const x of [-3.8, 3.4]) { W.cyl(0.12, 0.16, 1.2, woodDark, x, FLOOR_Y + PH + 0.9, PZ - 2.3); canopy(W, x, FLOOR_Y + PH + 2, PZ - 2.3, 1.2, x | 0); }
  W.box(1.6, 0.9, 1.1, metal, 0.6, FLOOR_Y + PH + 0.75, PZ - 2.6, {r: 0.1}); W.cyl(0.38, 0.38, 0.05, dark, 0.6, FLOOR_Y + PH + 1.22, PZ - 2.6);

  // Timber pergola beam that carries lanterns and bunting.
  const beamY = FLOOR_Y + 3.72, beamZ = PZ + 0.55;
  W.box(tw - 0.4, 0.16, 0.16, woodDark, 0, beamY, beamZ, {r: 0.04});
  for (const x of [-6.1, -3.05, 0, 3.05, 6.1]) W.box(0.12, 0.12, 0.6, woodDark, x, beamY, beamZ - 0.3, {r: 0.03});
  const flagCols = [mat(COL.butter), mat(COL.coral), mat(COL.teal), mat(COL.pink)];
  for (let i = 0; i < 26; i++) {
    const x = -6.1 + i * 0.49, sag = Math.sin(((i % 6.5) / 6.5) * Math.PI) * 0.18;
    W.cone(0.13, 0.3, flagCols[i % 4], x, beamY - 0.3 - sag, beamZ + 0.03, {rz: Math.PI, n: 3, sz: 0.25});
  }
  for (const [i, x] of LANTERN_X.entries()) {
    const g = group(root, x, beamY - 0.08, beamZ - 0.05);
    live(g, cylG(0.008, 0.008, 0.45, 4), dark, 0, -0.22, 0);
    live(g, blobG(0.24, 2), mat([COL.butter, COL.coral, COL.pink][i % 3], {emissive: [0xffc861, 0xff8a6a, 0xff9cc0][i % 3], emissiveIntensity: 0.35}), 0, -0.68, 0, {s: [1, 1.2, 1]});
    live(g, cylG(0.1, 0.1, 0.05, 10), gold, 0, -0.98, 0);
    live$.lanterns.push(g);
  }

  // --- Terrace floor ------------------------------------------------------------
  const tiles = [];
  for (let x = TERRACE.minX + 0.5; x < TERRACE.maxX - 0.3; x += 1) for (let z = TERRACE.minZ + 0.5; z < TERRACE.maxZ - 0.3; z += 1) tiles.push([x, z]);
  const tileMesh = new THREE.InstancedMesh(rbox(0.96, 0.08, 0.96, 0.025), mat(0xffffff), tiles.length);
  const tileCols = [COL.sand, COL.sand2, COL.sand3, COL.sand];
  tiles.forEach(([x, z], i) => { tileMesh.setMatrixAt(i, M(x, 0.04, z)); tileMesh.setColorAt(i, new THREE.Color(tileCols[(Math.round(x * 3 + z * 7) % 4 + 4) % 4])); });
  tileMesh.receiveShadow = true; root.add(tileMesh);
  // Outdoor rug under the mingling area.
  const rugTex = canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#fff1d8'; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill();
    g.fillStyle = '#ff8a72'; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 48); g.fill();
    g.fillStyle = '#fff1d8'; g.beginPath(); g.roundRect(34, 34, w - 68, h - 68, 36); g.fill();
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffd46c' : '#3aa8a2'; g.fillRect(70 + i * 54, 60, 26, h - 120); }
  });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.3), new THREE.MeshStandardMaterial({map: rugTex, transparent: true, roughness: 0.95}));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, FLOOR_Y + 0.006, 1.3); rug.receiveShadow = true; root.add(rug);

  // --- Balustrade: low curb, chunky posts, glass panes, timber rail ------------
  function balustrade(x0, z0, x1, z1) {
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const c = W.at(cx, 0, cz, ang);
    c.box(len, 0.32, 0.36, coping, 0, 0.16, 0, {r: 0.06});
    c.box(len, 0.12, 0.2, woodLight, 0, 1.42, 0, {r: 0.05});
    const n = Math.max(2, Math.round(len / 1.6));
    for (let i = 0; i <= n; i++) c.box(0.2, 1.2, 0.2, plaster, -len / 2 + i * len / n, 0.86, 0, {r: 0.05});
    for (let i = 0; i < n; i++) c.box(len / n - 0.24, 1.0, 0.04, glassMat(), -len / 2 + (i + 0.5) * len / n, 0.86, 0);
  }
  balustrade(TERRACE.minX + 0.1, TERRACE.maxZ - 0.05, TERRACE.maxX - 0.1, TERRACE.maxZ - 0.05);
  balustrade(TERRACE.minX + 0.05, TERRACE.minZ + 0.2, TERRACE.minX + 0.05, TERRACE.maxZ - 0.05);
  balustrade(TERRACE.maxX - 0.05, TERRACE.minZ + 0.2, TERRACE.maxX - 0.05, TERRACE.maxZ - 0.05);
  // Planter troughs along the side balustrades.
  for (const [x, z0, z1] of [[TERRACE.minX + 0.45, 0.9, 2.0], [TERRACE.maxX - 0.45, -0.2, 0.9]]) {
    W.box(0.5, 0.45, z1 - z0, terracotta, x, FLOOR_Y + 0.22, (z0 + z1) / 2, {r: 0.08});
    for (let z = z0 + 0.2; z < z1; z += 0.35) shrub(W, x, FLOOR_Y + 0.55, z, 0.75, Math.round(z * 10));
  }

  // String lights from the pergola to slim posts at the front rail.
  const bulb = mat(0xfff2c4, {emissive: 0xffe6a0, emissiveIntensity: 1.1});
  for (const x of [-3.9, 0.3, 4.2]) {
    W.cyl(0.045, 0.06, 3.4, dark, x, FLOOR_Y + 1.7, TERRACE.maxZ - 0.25); W.blob(0.08, gold, x, FLOOR_Y + 3.42, TERRACE.maxZ - 0.25);
    const a = new THREE.Vector3(x * 0.92, beamY - 0.02, beamZ), b = new THREE.Vector3(x, FLOOR_Y + 3.38, TERRACE.maxZ - 0.25);
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 0.55; pts.push(p); }
    for (let i = 0; i < 14; i++) W.rod(pts[i].toArray(), pts[i + 1].toArray(), 0.008, dark);
    for (let i = 1; i < 14; i++) W.blob(0.055, bulb, pts[i].x, pts[i].y - 0.07, pts[i].z, {detail: 1});
  }
  bulb.userData.noCast = true;

  // --- Props ---------------------------------------------------------------
  const F = FLOOR_Y;

  // Dessert table: long buffet table, skirted cloth, a pennant garland on the front.
  const T = P.dessertTable, tbl = W.at(T.x, F, T.z);
  tbl.box(T.w, 0.07, T.d, white, 0, T.h - 0.035, 0, {r: 0.03});
  tbl.box(T.w - 0.04, T.h - 0.1, T.d - 0.04, cream, 0, (T.h - 0.1) / 2 + 0.02, 0, {r: 0.04});
  for (let i = 0; i < 24; i++) tbl.box(0.05, T.h - 0.16, 0.04, mat(0xf7e6c8), -T.w / 2 + 0.08 + i * (T.w - 0.16) / 23, (T.h - 0.16) / 2 + 0.04, T.d / 2 - 0.005, {r: 0.02});
  for (let i = 0; i < 11; i++) { const x = -T.w / 2 + 0.15 + i * (T.w - 0.3) / 10, sag = Math.sin((i / 10) * Math.PI) * 0.12; tbl.cone(0.11, 0.24, flagCols[i % 4], x, T.h - 0.2 - sag, T.d / 2 + 0.03, {rz: Math.PI, n: 3, sz: 0.25}); }
  contact(root, T.x, T.z, T.w + 0.8, T.d + 0.8, 0.55);
  // The farewell cake on a board, with an upright chocolate plaque.
  const cake = W.at(P.cake.x, F + T.h, P.cake.z);
  cake.box(1.15, 0.05, 0.82, mat(0xe9e2d8, {metalness: 0.3, roughness: 0.4}), 0, 0.025, 0, {r: 0.02});
  cake.box(0.98, 0.34, 0.66, mat(COL.choc), 0, 0.22, 0, {r: 0.05});
  cake.box(1.0, 0.1, 0.68, mat(COL.ivory), 0, 0.4, 0, {r: 0.05});
  for (let i = 0; i < 14; i++) { cake.blob(0.045, mat(COL.ivory), -0.46 + i * 0.071, 0.46, 0.32, {detail: 1}); cake.blob(0.045, mat(COL.ivory), -0.46 + i * 0.071, 0.46, -0.32, {detail: 1}); }
  for (const x of [-0.36, 0.36]) cake.blob(0.06, coral, x, 0.5, 0.22, {detail: 1});
  cake.box(0.86, 0.3, 0.035, mat(COL.choc), 0, 0.62, -0.08, {rx: -0.22, r: 0.03});
  const goodRiddance = label('GOOD RIDDANCE', {w: 0.8, h: 0.22, bg: '#4b2d23', fg: '#ffe7b0', size: 0.64, family: '"Young Serif", Georgia, serif', weight: 400, radius: 0.15});
  goodRiddance.position.set(P.cake.x, F + T.h + 0.625, P.cake.z - 0.058); goodRiddance.rotation.x = -0.22; root.add(goodRiddance);
  // Cupcake stand and plate stack.
  const stand = W.at(P.cake.x + 1.25, F + T.h, P.cake.z - 0.1);
  stand.cyl(0.04, 0.04, 0.62, gold, 0, 0.31, 0);
  [[0.34, 0.06], [0.25, 0.34], [0.16, 0.6]].forEach(([r, y], k) => {
    stand.cyl(r, r * 0.9, 0.03, white, 0, y, 0);
    const n = [6, 5, 3][k]; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cr = r * 0.62; stand.cyl(0.055, 0.042, 0.07, mat([COL.coral, COL.butter, COL.teal][i % 3]), Math.cos(a) * cr, y + 0.05, Math.sin(a) * cr); stand.blob(0.06, mat([COL.pink, COL.cream, COL.butter][(i + k) % 3]), Math.cos(a) * cr, y + 0.11, Math.sin(a) * cr, {detail: 1}); }
  });
  const plates = W.at(P.cake.x - 1.05, F + T.h, P.cake.z - 0.15);
  for (let i = 0; i < 6; i++) plates.cyl(0.22, 0.18, 0.03, white, 0, 0.02 + i * 0.035, 0);
  for (let i = 0; i < 4; i++) plates.box(0.03, 0.01, 0.24, gold, 0.38 + i * 0.05, 0.01, 0.05, {r: 0.004});
  W.at(T.x + T.w / 2 - 0.25, F + T.h, T.z + 0.2).box(0.32, 0.06, 0.32, mat(COL.pink), 0, 0.03, 0, {r: 0.02});
  // Balloon clusters tied to the table ends.
  for (const [bx, cols] of [[T.x - T.w / 2 - 0.05, [COL.coral, COL.butter, COL.teal]], [T.x + T.w / 2 + 0.3, [COL.pink, COL.teal, COL.butter]]]) {
    cols.forEach((c, i) => {
      const g = group(root, bx + (i - 1) * 0.2, F + 2.25 + (i % 2) * 0.25, T.z + 0.3);
      live(g, blobG(0.22, 2), mat(c, {roughness: 0.35}), 0, 0, 0, {s: [1, 1.15, 1]});
      live(g, coneG(0.04, 0.06, 6), mat(c), 0, -0.27, 0, {rx: Math.PI});
      live(g, cylG(0.004, 0.004, 1.2, 3), dark, (bx - g.position.x) * 0.5, -0.88, 0, {rz: (g.position.x - bx) * 0.35});
      live$.balloons.push({g, base: g.position.y, phase: i * 1.7 + bx});
    });
  }

  // Cold-storage cooler (evidence: matching order number). Lid is hinged at the back.
  const cooler = group(root, P.cooler.x, F, P.cooler.z, 0.08);
  live(cooler, rbox(1.0, 0.62, 0.66, 0.1), mat(0x5fb6c8), 0, 0.33, 0);
  live(cooler, rbox(1.04, 0.1, 0.7, 0.04), mat(0xe9f4f4), 0, 0.08, 0);
  for (const s of [-1, 1]) live(cooler, rbox(0.06, 0.12, 0.3, 0.03), mat(0xe9f4f4), s * 0.53, 0.5, 0);
  const coolerTag = label('COLD STORAGE\n#0417 · 17–24 NOV', {w: 0.62, h: 0.26, bg: '#fff8e6', fg: '#3c5c66', size: 0.5, radius: 0.12});
  coolerTag.position.set(0, 0.36, 0.335); cooler.add(coolerTag);
  const coolerLid = group(cooler, 0, 0.64, -0.33);
  live(coolerLid, rbox(1.06, 0.14, 0.7, 0.06), mat(0xf4fbfb), 0, 0.05, 0.34);
  live(coolerLid, rbox(0.3, 0.06, 0.08, 0.02), dark, 0, 0.0, 0.7);
  contact(root, P.cooler.x, P.cooler.z, 1.6, 1.2, 0.5);

  // Drinks cart with the work phone (evidence: the group chat).
  const D = P.drinksCart, cart = W.at(D.x, F, D.z);
  cart.box(D.w, 0.1, D.d, woodLight, 0, 1.27, 0, {r: 0.04});
  cart.box(D.w - 0.1, 1.17, D.d - 0.12, wood, 0, 0.66, -0.02, {r: 0.05});
  for (let i = 0; i < 9; i++) cart.box(0.16, 1.05, 0.04, woodDark, -D.w / 2 + 0.2 + i * (D.w - 0.4) / 8, 0.64, D.d / 2 - 0.05, {r: 0.02});
  cart.box(D.w + 0.04, 0.09, D.d + 0.04, woodDark, 0, 0.06, 0, {r: 0.03});
  // Lemonade dispenser, bottles, glasses, ice bucket.
  cart.cyl(0.24, 0.24, 0.5, glassMat(), 0.45, 1.6, -0.12); cart.cyl(0.22, 0.22, 0.38, mat(COL.butter, {transparent: true, opacity: 0.85}), 0.45, 1.53, -0.12);
  cart.blob(0.07, mat(0xfff7a8), 0.4, 1.7, -0.08, {detail: 1}); cart.cyl(0.26, 0.26, 0.05, metal, 0.45, 1.87, -0.12); cart.box(0.06, 0.06, 0.12, metal, 0.45, 1.42, 0.13);
  [[0.0, COL.teal], [-0.16, COL.coral], [0.12, 0x6fbf6a]].forEach(([x, c]) => cart.lathe([[0.07, 0], [0.075, 0.25], [0.03, 0.36], [0.025, 0.42], [0, 0.42]], mat(c, {roughness: 0.3}), x - 0.15, 1.32, -0.25, {n: 14}));
  for (let i = 0; i < 6; i++) cart.cyl(0.055, 0.045, 0.16, glassMat(), -0.6 + (i % 3) * 0.14, 1.4, 0.05 + Math.floor(i / 3) * 0.14, {n: 12});
  cart.cyl(0.2, 0.16, 0.26, metal, -0.65, 1.45, -0.18); for (let i = 0; i < 5; i++) cart.box(0.08, 0.08, 0.08, mat(0xe8fbff, {transparent: true, opacity: 0.8}), -0.7 + (i % 3) * 0.06, 1.6, -0.2 + (i % 2) * 0.07, {r: 0.02, ry: i});
  // The phone, screen up and lit.
  const phoneG = group(root, P.phone.x, F + 1.33, P.phone.z, -0.35);
  live(phoneG, rbox(0.26, 0.035, 0.48, 0.04), dark, 0, 0, 0);
  const screen = label("18:12\nHE'S BACK!\nUse the cold\nstorage cake", {w: 0.22, h: 0.42, bg: '#cfeee2', fg: '#244a4a', size: 0.62, radius: 0.12, emissive: 0.55});
  screen.rotation.x = -Math.PI / 2; screen.position.y = 0.02; phoneG.add(screen);
  contact(root, D.x, D.z, D.w + 0.7, D.d + 0.7, 0.5);

  // Catering trolley with the bakery receipt clipped to the front (evidence).
  const tr = W.at(P.trolley.x, F, P.trolley.z, 0.06);
  for (const y of [0.42, 1.18]) { tr.box(1.25, 0.07, 0.66, teal, 0, y, 0, {r: 0.03}); tr.box(1.25, 0.08, 0.03, tealDark, 0, y + 0.06, 0.32); tr.box(1.25, 0.08, 0.03, tealDark, 0, y + 0.06, -0.32); }
  for (const x of [-0.58, 0.58]) for (const z of [-0.28, 0.28]) { tr.cyl(0.025, 0.025, 1.12, metal, x, 0.78, z, {n: 8}); tr.cyl(0.09, 0.09, 0.06, dark, x, 0.11, z, {rz: Math.PI / 2, n: 14}); }
  tr.rod([0.62, 1.2, -0.28], [0.78, 1.4, -0.28], 0.025, metal); tr.rod([0.62, 1.2, 0.28], [0.78, 1.4, 0.28], 0.025, metal); tr.rod([0.78, 1.4, -0.3], [0.78, 1.4, 0.3], 0.028, metal);
  tr.lathe([[0, 0], [0.28, 0], [0.3, 0.03], [0.27, 0.06], [0.25, 0.17], [0.19, 0.26], [0.08, 0.31], [0, 0.32]], gold, 0.22, 1.22, 0, {n: 24}); tr.blob(0.045, gold, 0.22, 1.56, 0, {detail: 1});
  for (let i = 0; i < 5; i++) tr.cyl(0.2, 0.17, 0.03, white, -0.3, 1.24 + i * 0.035, 0);
  for (let i = 0; i < 3; i++) tr.box(0.34, 0.2, 0.5, mat([COL.coral, COL.butter, COL.lavender][i]), -0.4 + i * 0.4, 0.56, 0, {r: 0.04});
  const receipt = label('QUAY BAKERY\nORDER #0417\nFAREWELL CAKE\n17 NOV · PAID', {w: 0.3, h: 0.46, bg: '#fffaf0', fg: '#5a405e', size: 0.66, radius: 0.04, family: '"Jost Variable", sans-serif', weight: 500});
  receipt.position.set(P.trolley.x + 0.12, F + 1.0, P.trolley.z + 0.36); receipt.rotation.set(0.12, 0.06, -0.04); root.add(receipt);
  W.box(0.12, 0.05, 0.04, gold, P.trolley.x + 0.12, F + 1.22, P.trolley.z + 0.37, {r: 0.01});
  contact(root, P.trolley.x, P.trolley.z, 1.8, 1.2, 0.45);

  // Pastry delivery box by the door (evidence: the unused WELCOME BACK plaque).
  const pastry = group(root, P.pastryBox.x, F, P.pastryBox.z, -0.4);
  const card = mat(COL.cardboard), cardD = mat(COL.cardboardDark);
  live(pastry, rbox(1.05, 0.06, 0.8, 0.02), cardD, 0, 0.03, 0);
  for (const s of [-1, 1]) { live(pastry, rbox(0.05, 0.5, 0.8, 0.02), card, s * 0.5, 0.28, 0); live(pastry, rbox(1.05, 0.5, 0.05, 0.02), card, 0, 0.28, s * 0.38); }
  for (let i = 0; i < 6; i++) live(pastry, rbox(0.42, 0.02, 0.36, 0.008), mat(0xffb7c6), -0.24 + (i % 3) * 0.24, 0.42 + (i % 2) * 0.04, -0.12 + Math.floor(i / 3) * 0.24, {ry: i * 0.7, rx: 0.12 * (i % 2)});
  const plaque = group(pastry, 0.06, 0.47, 0.06); plaque.rotation.x = -Math.PI / 2; plaque.rotation.z = 0.2;
  live(plaque, cylG(0.24, 0.24, 0.025, 24), mat(COL.ivory), 0, 0, -0.01, {rx: Math.PI / 2, s: [1.4, 1, 1]});
  const welcome = label('WELCOME\nBACK', {w: 0.5, h: 0.28, bg: 'rgba(0,0,0,0)', fg: '#c2325c', size: 0.66, family: '"Young Serif", Georgia, serif', weight: 400});
  welcome.position.z = 0.006; plaque.add(welcome);
  const bakeryStamp = label('QUAY BAKERY', {w: 0.6, h: 0.18, bg: 'rgba(0,0,0,0)', fg: '#8a5a2e', size: 0.7, border: '#8a5a2e'});
  bakeryStamp.position.set(0, 0.3, 0.408); pastry.add(bakeryStamp);
  const pastryLid = group(pastry, 0, 0.53, -0.4);
  live(pastryLid, rbox(1.07, 0.04, 0.82, 0.015), card, 0, 0.02, 0.41);
  live(pastryLid, rbox(0.3, 0.02, 0.04, 0.01), mat(COL.coral), 0, 0.04, 0.6);
  contact(root, P.pastryBox.x, P.pastryBox.z, 1.6, 1.3, 0.45);

  // WELCOME BACK, BOSS banner — outside the newspaper photo's crop (evidence).
  const bn = W.at(P.banner.x, F, P.banner.z, P.banner.rotation);
  for (const s of [-1, 1]) { bn.box(0.34, 0.12, 0.34, woodDark, s * 0.9, 0.06, 0, {r: 0.04}); bn.cyl(0.05, 0.05, 3.2, woodLight, s * 0.9, 1.7, 0); bn.blob(0.09, gold, s * 0.9, 3.33, 0, {detail: 1}); }
  bn.rod([-0.9, 3.05, 0], [0.9, 3.05, 0], 0.02, woodDark);
  const bannerText = label('WELCOME BACK,\nBOSS!', {w: 1.7, h: 1.0, bg: '#3aa8a2', fg: '#fff3de', size: 0.62, border: '#ffd46c', scallop: true, radius: 0.08});
  bannerText.position.set(P.banner.x, F + 2.5, P.banner.z); bannerText.rotation.y = P.banner.rotation; root.add(bannerText);
  [[COL.coral, 0.1], [COL.butter, -0.15], [COL.pink, 0.05]].forEach(([c, dx], i) => {
    const g = group(root, 0, 0, 0); const local = new THREE.Vector3(-1.05 + dx * 2, F + 2.05 + i * 0.28, 0.12 * i).applyAxisAngle(new THREE.Vector3(0, 1, 0), P.banner.rotation);
    g.position.set(P.banner.x + local.x, local.y, P.banner.z + local.z);
    live(g, blobG(0.2, 2), mat(c, {roughness: 0.35}), 0, 0, 0, {s: [1, 1.15, 1]});
    live$.balloons.push({g, base: g.position.y, phase: i * 2.1});
  });
  contact(root, P.banner.x, P.banner.z, 2.2, 1.1, 0.35);

  // Cocktail tables.
  for (const [place, k] of [[P.cocktailA, 0], [P.cocktailB, 1]]) {
    const c = W.at(place.x, F, place.z);
    c.cyl(0.36, 0.42, 0.06, dark, 0, 0.03, 0); c.cyl(0.05, 0.06, 1.48, metal, 0, 0.77, 0, {n: 10});
    c.cyl(0.52, 0.5, 0.06, woodLight, 0, 1.52, 0, {n: 28}); c.cyl(0.53, 0.53, 0.02, wood, 0, 1.49, 0, {n: 28});
    c.cyl(0.05, 0.045, 0.17, glassMat(), 0.18, 1.64, 0.1, {n: 12}); c.cyl(0.045, 0.04, 0.11, mat(COL.butter, {transparent: true, opacity: 0.85}), 0.18, 1.61, 0.1, {n: 12});
    c.cyl(0.05, 0.045, 0.17, glassMat(), -0.12, 1.64, -0.18, {n: 12});
    c.box(0.2, 0.02, 0.2, mat(k ? COL.coral : COL.teal), -0.15, 1.56, 0.17, {r: 0.005, ry: 0.4});
    c.cyl(0.05, 0.07, 0.14, mat(COL.cream), 0.02, 1.62, -0.02); c.blob(0.06, coral, 0.02, 1.74, -0.02, {detail: 1}); c.blob(0.05, mat(COL.leaf1), 0.07, 1.71, 0.02, {detail: 1});
    contact(root, place.x, place.z, 1.3, 1.3, 0.45);
  }

  // Supply crates (dead ends with a satisfying lid).
  const crateLids = {};
  for (const crate of SUPPLY_CRATES) {
    const body = group(root, crate.x, F, crate.z, crate.x > 0 ? -0.15 : 0.12);
    const ply = mat(COL.woodLight), band = mat(crate.color);
    live(body, rbox(1.0, 0.08, 0.8, 0.02), ply, 0, 0.05, 0);
    for (const s of [-1, 1]) { live(body, rbox(0.06, 0.66, 0.8, 0.02), ply, s * 0.47, 0.4, 0); live(body, rbox(1.0, 0.66, 0.06, 0.02), ply, 0, 0.4, s * 0.37); }
    for (const s of [-1, 1]) for (const y of [0.22, 0.58]) live(body, rbox(1.03, 0.08, 0.04, 0.01), band, 0, y, s * 0.41);
    for (let i = 0; i < 3; i++) {
      if (crate.id === 'supplies-napkins') live(body, rbox(0.6, 0.07, 0.42, 0.02), cream, 0, 0.18 + i * 0.075, 0);
      else live(body, cylG(0.11, 0.11, 0.3, 16), mat(crate.id === 'supplies-cups' ? COL.cream : COL.pink), -0.26 + i * 0.26, 0.3, 0, crate.id === 'supplies-ribbons' ? {rx: Math.PI / 2} : {});
    }
    const lid = group(body, 0, 0.74, -0.4);
    live(lid, rbox(1.06, 0.08, 0.84, 0.03), band, 0, 0.03, 0.4);
    live(lid, rbox(0.24, 0.05, 0.04, 0.01), gold, 0, -0.02, 0.83);
    crateLids[crate.id] = lid;
    contact(root, crate.x, crate.z, 1.4, 1.2, 0.5);
  }

  // Potted trees in chunky planters.
  for (const [i, p] of PLANTERS.entries()) {
    const c = W.at(p.x, F, p.z, i, p.size);
    c.box(0.9, 0.75, 0.9, i % 2 ? terracotta : mat(0xe8d8c0), 0, 0.375, 0, {r: 0.14});
    c.box(0.78, 0.06, 0.78, mat(0x6b4c3a), 0, 0.74, 0, {r: 0.03});
    c.cyl(0.07, 0.1, 1.1, woodDark, 0, 1.25, 0, {n: 8});
    canopy(c, 0, 2.05, 0, 1.0, i);
    contact(root, p.x, p.z, 1.4 * p.size, 1.4 * p.size, 0.5);
  }
  // A few small potted plants and a speaker for clutter.
  for (const [x, z, s] of [[-1.15, -3.95, 0.7], [-3.2, 3.95, 0.8], [3.4, 3.95, 0.75], [-0.25, -3.95, 0.6]]) {
    const c = W.at(x, F, z); c.cyl(0.2 * s, 0.16 * s, 0.32 * s, terracotta, 0, 0.16 * s, 0); shrub(c, 0, 0.4 * s, 0, 0.7 * s, Math.round(x));
  }
  const spk = W.at(-5.6, F, 0.9, 0.5); spk.box(0.5, 0.8, 0.45, dark, 0, 0.4, 0, {r: 0.08}); spk.cyl(0.14, 0.14, 0.03, mat(0x55606c), 0, 0.5, 0.23, {rx: Math.PI / 2}); spk.cyl(0.07, 0.07, 0.03, mat(0x55606c), 0, 0.2, 0.23, {rx: Math.PI / 2});

  batch.flush(root);

  const containers = {
    storage: {lid: coolerLid, closed: 0, open: -1.9},
    packing: {lid: pastryLid, closed: 0, open: -1.95},
    ...Object.fromEntries(Object.entries(crateLids).map(([id, lid]) => [id, {lid, closed: 0, open: -1.85}])),
  };

  function update(t, reduced) {
    if (reduced) return;
    live$.lanterns.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.1 + i) * 0.05; g.rotation.x = Math.sin(t * 0.8 + i * 2) * 0.03; });
    live$.balloons.forEach(b => { b.g.position.y = b.base + Math.sin(t * 1.3 + b.phase) * 0.05; b.g.rotation.z = Math.sin(t * 0.9 + b.phase) * 0.06; });
  }

  return {root, containers, sun, update};
}
