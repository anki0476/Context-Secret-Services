// Shared diorama kit: palette, cached geometry, merged static batches, live meshes,
// canvas labels, soft contact shadows and foliage. Used by every case environment.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {QUALITY} from '../device-tier.js';

export const FLOOR_Y = 0.08;
export const COL = {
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
// Geometry detail follows the device tier (see device-tier.js): on phones the 3-6 cm bevels and small curves are
// under a pixel wide, so they're built with fewer segments (a bevelled box: 300 triangles on desktop, 108 here).
const SEG = QUALITY.bevel, CURVE = QUALITY.curve, seg = n => CURVE < 1 && n > 6 ? Math.max(6, Math.round(n * CURVE)) : n; // desktop: unchanged
// RoundedBoxGeometry builds itself non-indexed (three.js): weld it, so each shape shares its vertices.
const rbox = (w, h, d, r) => cached(`b${w},${h},${d},${r}`, () => mergeVertices(new RoundedBoxGeometry(w, h, d, SEG, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1)))));
const cylG = (rt, rb, h, n = 20) => cached(`c${rt},${rb},${h},${seg(n)}`, () => new THREE.CylinderGeometry(rt, rb, h, seg(n)));
const blobG = (r, d = 2) => cached(`s${r},${d}`, () => mergeVertices(new THREE.IcosahedronGeometry(r, d)));
const coneG = (r, h, n = 12) => cached(`k${r},${h},${seg(n)}`, () => new THREE.ConeGeometry(r, h, seg(n)));
const torusG = (r, t) => cached(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, CURVE < 1 ? 6 : 8, seg(32)));
const latheG = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg(n));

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
    if (import.meta.env?.DEV) { const st = (globalThis.__batchStats ||= {}), k = geo.type || 'BufferGeometry'; st[k] = (st[k] || 0) + (geo.index ? geo.index.count : geo.attributes.position.count) / 3; }
    // Kept indexed: corners share vertices, so a merged batch has ~3-4x fewer vertices to store and transform
    // (main pass and shadow pass) than the old non-indexed merge, and the GPU's vertex cache works.
    const g = geo.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.index) { const n = g.attributes.position.count, idx = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); }
    g.clearGroups();
    g.applyMatrix4(matrix);
    if (!this.byMat.has(material)) this.byMat.set(material, []);
    this.byMat.get(material).push(g);
  }
  // Parts whose materials differ only in colour become one mesh: each part's colour is baked into its vertices and
  // a white vertex-colour copy of the material draws them (the same pixels as before). A room used to be ~175
  // meshes, one per colour; on phones every mesh costs a draw call in the main pass and another in the shadow
  // pass, and those calls, not pixels, were what held the frame rate down. Glowing, see-through and textured-later
  // materials keep their own meshes, untouched (some are animated, faded or sorted at runtime).
  flush(parent) {
    const out = [], groups = new Map();
    for (const [material, list] of this.byMat) {
      const key = colourlessKey(material);
      if (key === null) { out.push([material, list]); continue; }
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push([material, list]);
    }
    for (const entries of groups.values()) {
      if (entries.length === 1) { out.push(entries[0]); continue; }
      const list = [];
      for (const [material, parts] of entries) {
        const {r, g: gr, b} = material.color;
        for (const g of parts) {
          const n = g.attributes.position.count, c = new Float32Array(n * 3);
          for (let i = 0; i < n * 3; i += 3) { c[i] = r; c[i + 1] = gr; c[i + 2] = b; }
          g.setAttribute('color', new THREE.BufferAttribute(c, 3)); list.push(g);
        }
      }
      const shared = entries[0][0].clone(); shared.color.set(0xffffff); shared.vertexColors = true; shared.name = `batch (${entries.length} colours)`;
      out.push([shared, list]);
    }
    for (const [material, list] of out) {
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
// Everything about a material except its colour, or null when it must keep a mesh of its own. `physical` also
// accepts MeshPhysicalMaterial (the figures' cloth and leather); its sheen/clearcoat/... live behind getters.
const baseCompile = THREE.Material.prototype.onBeforeCompile;
function colourlessKey(m, physical = false) {
  const type = m.type === 'MeshStandardMaterial' || (physical && m.type === 'MeshPhysicalMaterial');
  if (!type || m.transparent || m.vertexColors || m.onBeforeCompile !== baseCompile) return null;
  if (m.emissiveIntensity > 0 && m.emissive.getHex() !== 0) return null;
  const parts = [`alphaTest=${m.alphaTest}`];
  if (m.isMeshPhysicalMaterial) parts.push(`physical=${m.sheen},${m.clearcoat},${m.transmission},${m.iridescence},${m.anisotropy},${m.dispersion}`);
  for (const k of Object.keys(m).sort()) {
    if (k === 'uuid' || k === 'name' || k === 'color' || k === 'version' || k[0] === '_') continue;
    const v = m[k]; if (typeof v === 'function') continue;
    parts.push(`${k}=${v?.isColor ? v.getHexString() : v?.isTexture ? v.uuid : v?.toArray ? v.toArray().join() : v && typeof v === 'object' ? JSON.stringify(v) : String(v)}`);
  }
  return parts.join('|');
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
  // Irregular clumps: size, lump count, squash and colour vary by seed, and some carry a few flowers,
  // so a row of shrubs never reads as identical balls.
  const h = n => { const v = Math.sin((seed + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const greens = [mat(COL.leaf2), mat(COL.leaf1), mat(COL.leaf3)];
  const k = s * (0.8 + h(1) * 0.45), n = 3 + Math.floor(h(2) * 3), rot = h(3) * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = rot + i * (Math.PI * 2 / n) + h(10 + i) * 0.6, rr = (0.12 + h(20 + i) * 0.12) * k;
    ctx.blob((0.2 + h(30 + i) * 0.1) * k, greens[Math.floor(h(40 + i) * 3)], x + Math.cos(a) * rr, y + h(50 + i) * 0.12 * k, z + Math.sin(a) * rr * 0.8, {sy: 0.7 + h(60 + i) * 0.25});
  }
  ctx.blob(0.2 * k, greens[seed % 3 < 0 ? 0 : seed % 3], x, y + 0.12 * k, z, {sy: 0.8});
  if (h(4) > 0.6) { const fl = mat([0xff8fb1, 0xfff1a8, 0xffffff, 0xc9a4ff][Math.floor(h(5) * 4)]); for (let i = 0; i < 4; i++) { const a = h(70 + i) * Math.PI * 2; ctx.blob(0.045 * k, fl, x + Math.cos(a) * 0.2 * k, y + (0.15 + h(80 + i) * 0.1) * k, z + Math.sin(a) * 0.17 * k, {detail: 0}); } }
}

// Materials an environment fades see-through while playing (the roof when the cat walks in). A see-through material
// needs its own shader variant; world.prewarm compiles it during loading, otherwise the first walk into the
// building froze the game while it compiled (about a second on a mid-range phone).
const fadingMaterials = new Set();
const fadesAtRuntime = list => { for (const m of list) fadingMaterials.add(m); return list; };
export {mat, glassMat, cached, rbox, cylG, blobG, coneG, torusG, latheG, M, Batch, Ctx, live, group, label, canvasTexture, contact, canopy, shrub, fadingMaterials, fadesAtRuntime, colourlessKey};
