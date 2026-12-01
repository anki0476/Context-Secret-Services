// Shared, believable street and flat-roof builders, so every case gets the same level of detail.
// street(): pavement slabs, granite kerbs, a gutter, textured asphalt with patches and cracks, worn markings,
//   a zebra crossing, drains, manholes and puddles (or slush and banked snow in winter).
// flatRoof(): brick parapet with coping and corner posts, a gravel deck, puddles (or soft snow), AC units with
//   fans, vent stacks, a roof hatch and cables. It takes an `own` material factory so the roof can fade.
import * as THREE from 'three';
import {mat, canvasTexture} from './kit.js';

// An irregular puddle outline (lies in XY; rotate -PI/2 on X like a CircleGeometry).
export function puddleGeo(r, seed = 0) {
  const sh = new THREE.Shape(), n = 22;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + 0.18 * Math.sin(a * 3 + seed * 1.7) + 0.1 * Math.sin(a * 5 + seed * 2.3) + 0.06 * Math.cos(a * 7 + seed); const x = Math.cos(a) * r * k, y = Math.sin(a) * r * k; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  return new THREE.ShapeGeometry(sh, 2);
}

const texCache = new Map();
const tex = (key, make) => { if (!texCache.has(key)) texCache.set(key, make()); return texCache.get(key); };

function asphaltTex(snow) {
  return tex('asphalt' + snow, () => canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = snow ? '#5d6278' : '#5c5f78'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = (i * 7919) % 97; g.fillStyle = v < 30 ? 'rgba(30,32,50,.35)' : v < 60 ? 'rgba(120,124,150,.22)' : 'rgba(90,94,120,.25)'; g.fillRect((i * 131) % w, (i * 71 + i * i * 3) % h, 1 + (i % 3), 1 + (i % 2)); }
    for (const [x, y, pw, ph] of [[40, 30, 90, 50], [300, 150, 120, 60], [420, 20, 60, 40], [180, 190, 70, 45]]) { g.fillStyle = 'rgba(80,82,104,.45)'; g.fillRect(x, y, pw, ph); g.strokeStyle = 'rgba(45,46,62,.25)'; g.lineWidth = 2; g.strokeRect(x, y, pw, ph); }
    g.strokeStyle = 'rgba(28,30,46,.6)'; g.lineWidth = 1.5;
    for (const c of [[[120, 120], [150, 135], [165, 128], [200, 150]], [[350, 60], [362, 90], [380, 96], [390, 130]], [[20, 200], [60, 210], [70, 240]]]) { g.beginPath(); g.moveTo(...c[0]); c.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); }
    if (snow) { g.fillStyle = 'rgba(235,242,255,.55)'; for (let i = 0; i < 40; i++) g.fillRect(0, (i * 37) % h, w, 1 + (i % 2)); } // tyre-packed slush streaks
  }, [5, 1]));
}
function slabTex(tint) {
  return tex('slab' + tint, () => canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = tint; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(150,140,130,.25)' : 'rgba(255,255,255,.18)'; g.fillRect((i * 53) % w, (i * 29 + i * i) % h, 2, 2); }
    g.strokeStyle = 'rgba(120,110,100,.5)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, [11, 1]));
}

/**
 * @param W   a kit Ctx (merged, static)
 * @param o.edge  z of the lot's front edge; the pavement starts here
 * @param o.crossX x of the zebra crossing (or null)
 * @param o.snow  winter variant
 * @param o.centre colour of the centre dashes (defaults to white)
 */
export function street(W, {edge, crossX = null, snow = false, centre = 0xf6f1e4, len = 44, width = 5.6, pavement = 1.25, grassBeyond = 0x6aa64a} = {}) {
  const RZ0 = edge + pavement + 0.1, RZ1 = RZ0 + width, RY = -0.32, rcz = (RZ0 + RZ1) / 2;
  const slab = mat(0xffffff, {map: slabTex(snow ? '#e6ecf4' : '#cfc7bd'), roughness: 0.5, metalness: 0.08});
  W.box(len, 0.3, pavement, slab, 0, -0.13, edge + pavement / 2, {r: 0.04});
  W.box(len, 0.3, 1.6, slab, 0, -0.13, RZ1 + 0.95, {r: 0.04});
  W.box(len, 0.14, 4, mat(snow ? 0xf4f8ff : grassBeyond), 0, -0.22, RZ1 + 3.7, {r: 0.04});
  W.box(len, 0.3, width + 0.4, mat(0xffffff, {map: asphaltTex(snow), roughness: snow ? 0.55 : 0.38, metalness: snow ? 0.1 : 0.25}), 0, RY - 0.15, rcz, {r: 0.02});
  for (const z of [RZ0 + 0.18, RZ1 - 0.18]) W.box(len, 0.02, 0.32, mat(0x34364e, {roughness: 0.12, metalness: 0.5}), 0, RY + 0.01, z, {r: 0.005});
  const kA = mat(0xc9c2b8), kB = mat(0xb8b1a8);
  for (const z of [RZ0 - 0.1, RZ1 + 0.1]) for (let i = 0; i < len; i++) W.box(0.98, 0.36, 0.24, i % 3 ? kA : kB, -len / 2 + 0.5 + i, RY + 0.06, z, {r: 0.04});
  const paint = mat(0xf6f1e4, {roughness: 0.55}), yellow = mat(0xf2c64a, {roughness: 0.55}), dash = mat(centre, {roughness: 0.55});
  for (let x = -len / 2 + 1; x < len / 2; x += 2.2) if (crossX == null || Math.abs(x - crossX) > 2.7) W.box(1.2, 0.012, 0.13, dash, x, RY + 0.012, rcz, {r: 0.004});
  for (const z of [RZ0 + 0.48, RZ1 - 0.48]) { W.box(len, 0.012, 0.08, yellow, 0, RY + 0.012, z, {r: 0.003}); W.box(len, 0.012, 0.08, yellow, 0, RY + 0.012, z + (z < rcz ? 0.14 : -0.14), {r: 0.003}); }
  if (crossX != null) for (let k = 0; k < 7; k++) W.box(0.42, 0.014, width - 1.2, paint, crossX - 1.86 + k * 0.62, RY + 0.014, rcz, {r: 0.004});
  const iron = mat(0x2a2b38, {roughness: 0.45, metalness: 0.7}), slot = mat(0x14151d);
  for (const x of [-8.5, 2.2, 9.5]) { W.box(0.7, 0.03, 0.3, iron, x, RY + 0.02, RZ0 + 0.2, {r: 0.01}); for (let k = 0; k < 5; k++) W.box(0.04, 0.035, 0.26, slot, x - 0.24 + k * 0.12, RY + 0.025, RZ0 + 0.2, {r: 0.005}); }
  const mx = crossX != null && Math.abs(crossX - 0.9) < 3 ? crossX + 3.6 : 0.9;
  for (const x of [mx, -7.6]) { W.cyl(0.38, 0.38, 0.03, iron, x, RY + 0.015, rcz + 1.1, {n: 24}); W.torus(0.3, 0.02, mat(0x3a3c4c, {metalness: 0.7, roughness: 0.4}), x, RY + 0.03, rcz + 1.1, {rx: Math.PI / 2}); }
  if (snow) {
    // banked snow along both kerbs, ploughed into soft lumps (not balls)
    const sn = mat(0xffffff, {roughness: 0.9}), sh = mat(0xe3ecf8, {roughness: 0.9});
    for (const [z, s] of [[RZ0 + 0.35, 1], [RZ1 - 0.35, -1]]) for (let i = 0; i < len / 1.1; i++) { const x = -len / 2 + 0.6 + i * 1.1; if (crossX != null && Math.abs(x - crossX) < 2.2) continue; W.box(1.3 + (i % 3) * 0.2, 0.18 + (i % 4) * 0.04, 0.55, i % 2 ? sn : sh, x, RY + 0.08, z + s * (i % 2) * 0.05, {r: 0.09, ry: (i % 5 - 2) * 0.05}); }
  } else {
    const pud = mat(0x9fb0e6, {roughness: 0.03, metalness: 0.75});
    for (const [x, z, r, sx] of [[-3.0, RZ0 + 0.7, 0.55, 2.2], [1.8, rcz - 0.6, 0.4, 1.6], [4.4, RZ0 + 0.5, 0.35, 2.6], [-7.0, rcz + 0.8, 0.5, 1.8], [8.2, RZ1 - 0.7, 0.45, 2.0]]) W.add(puddleGeo(r, x + z), pud, x, RY + 0.018, z, {rx: -Math.PI / 2, sx});
  }
  return {RZ0, RZ1, RY, rcz};
}

function gravelTex(snow) {
  return tex('gravel' + snow, () => canvasTexture(128, 128, (g, w) => {
    g.fillStyle = snow ? '#f2f6fc' : '#8f8a9e'; g.fillRect(0, 0, w, w);
    const cols = snow ? ['#e2e9f4', '#ffffff', '#d8e2f0', '#f8fbff'] : ['#7d788c', '#a29db0', '#6f6a7e', '#b3aec0'];
    for (let i = 0; i < 700; i++) { g.fillStyle = cols[i % 4]; g.fillRect((i * 37) % w, (i * 53 + i * i) % w, 2 + (i % 3), 2); }
  }, [5, 5]));
}

/**
 * A detailed flat roof over [x0,x1]×[z0,z1] at height y0 (the top of the walls). Everything goes into RW (roof batch).
 * @param o.own   material factory (color, opts) => unique material, so the roof can fade on its own
 * @param o.wall  parapet colour; o.coping, o.band  trim colours
 * @param o.units [[x, z], ...] AC units; o.vents [[x, z]] vent stacks; o.hatch [x, z] roof hatch; o.skip [[x0,x1,z0,z1]] keep-clear zones for puddles
 * @returns {fans} live fan groups to spin (parent them yourself via o.liveParent)
 */
export function flatRoof(RW, {x0, x1, z0, z1, y0, own, wall = 0xa8553f, coping = 0xf4e2c4, base = 0xfff4e4, band = null, snow = false, units = [], vents = [], hatch = null, posts = true, liveParent = null, puddles = []}) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const cope = own(snow ? 0xffffff : coping), wallM = own(wall), steel = own(0x8a93a3, {metalness: 0.5, roughness: 0.4}), dark = own(0x2a2d3c);
  RW.box(w, 0.24, d, own(base), cx, y0 + 0.12, cz, {r: 0.05});
  RW.box(w - 0.4, 0.05, d - 0.4, own(0xffffff, {map: gravelTex(snow), roughness: 0.95}), cx, y0 + 0.265, cz, {r: 0.02});
  for (const [pw, pd, px, pz] of [[w, 0.22, cx, z0 + 0.11], [w, 0.22, cx, z1 - 0.11], [0.22, d, x0 + 0.11, cz], [0.22, d, x1 - 0.11, cz]]) {
    RW.box(pw, 0.42, pd, wallM, px, y0 + 0.45, pz, {r: 0.03}); RW.box(pw + 0.04, 0.07, pd + 0.06, cope, px, y0 + 0.69, pz, {r: 0.02});
    if (band != null) RW.box(pw + 0.01, 0.06, pd + 0.01, own(band), px, y0 + 0.36, pz);
    if (snow) RW.box(pw - 0.05, 0.08, pd + 0.02, own(0xffffff, {roughness: 0.9}), px, y0 + 0.76, pz, {r: 0.04});
  }
  if (posts) for (const [px, pz] of [[x0 + 0.18, z0 + 0.18], [x1 - 0.18, z0 + 0.18], [x0 + 0.18, z1 - 0.18], [x1 - 0.18, z1 - 0.18]]) { RW.box(0.46, 0.7, 0.46, wallM, px, y0 + 0.6, pz, {r: 0.04}); RW.box(0.54, 0.12, 0.54, cope, px, y0 + 1.0, pz, {r: 0.03}); }
  if (snow) {
    // soft drifts piled against the parapets, not floating balls
    const sn = own(0xffffff, {roughness: 0.9}), sh = own(0xe6eef9, {roughness: 0.9});
    for (let i = 0; i < Math.floor(w / 0.9); i++) { const x = x0 + 0.6 + i * 0.9; RW.box(1.1, 0.16 + (i % 3) * 0.05, 0.5, i % 2 ? sn : sh, x, y0 + 0.33, z0 + 0.45, {r: 0.1}); RW.box(1.0, 0.12 + (i % 2) * 0.05, 0.42, i % 2 ? sh : sn, x, y0 + 0.32, z1 - 0.42, {r: 0.1}); }
    for (let i = 0; i < Math.floor(d / 0.9); i++) { const z = z0 + 0.6 + i * 0.9; RW.box(0.45, 0.14 + (i % 3) * 0.04, 1.0, i % 2 ? sn : sh, x0 + 0.42, y0 + 0.32, z, {r: 0.1}); RW.box(0.45, 0.12 + (i % 2) * 0.05, 1.0, i % 2 ? sh : sn, x1 - 0.42, y0 + 0.32, z, {r: 0.1}); }
  } else {
    const pud = own(0x9fb0e0, {roughness: 0.05, metalness: 0.6});
    for (const [x, z, r] of puddles) RW.add(puddleGeo(r, x * 3 + z), pud, x, y0 + 0.295, z, {rx: -Math.PI / 2, sx: 1.4});
  }
  const fans = [];
  for (const [x, z] of units) {
    const u = RW.at(x, y0 + 0.27, z); u.box(1.1, 0.55, 0.8, own(0xc4ccd4), 0, 0.28, 0, {r: 0.05}); for (let k = 0; k < 6; k++) u.box(0.02, 0.4, 0.82, steel, -0.45 + k * 0.18, 0.28, 0);
    u.cyl(0.3, 0.3, 0.06, dark, 0, 0.58, 0, {n: 20}); u.torus(0.3, 0.02, steel, 0, 0.61, 0, {rx: Math.PI / 2});
    if (snow) u.box(1.12, 0.08, 0.82, own(0xffffff, {roughness: 0.9}), 0, 0.6, 0, {r: 0.04});
    u.rod([0.55, 0.1, 0.2], [0.9, 0.04, 0.6], 0.03, steel);
    if (liveParent) { const g = new THREE.Group(); g.position.set(x, y0 + 0.27 + 0.62, z); liveParent.add(g); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.015, 0.08), steel); b.position.set(Math.cos(k * Math.PI / 2) * 0.13, 0, Math.sin(k * Math.PI / 2) * 0.13); b.rotation.y = -k * Math.PI / 2; g.add(b); } fans.push(g); }
  }
  for (const [x, z] of vents) { RW.cyl(0.08, 0.08, 0.7, steel, x, y0 + 0.6, z, {n: 12}); RW.cone(0.16, 0.14, steel, x, y0 + 1.0, z, {n: 12}); }
  if (hatch) { const [hx, hz] = hatch; RW.box(0.9, 0.3, 0.9, own(0xc8c0b4), hx, y0 + 0.42, hz, {r: 0.04}); RW.box(0.8, 0.06, 0.8, own(0x6f7a8c, {metalness: 0.4}), hx, y0 + 0.6, hz, {r: 0.02, rx: -0.05}); for (let k = 0; k < 4; k++) RW.box(0.5, 0.03, 0.04, steel, hx, y0 + 0.3 + k * 0.1, hz + 0.47); }
  return {fans};
}
