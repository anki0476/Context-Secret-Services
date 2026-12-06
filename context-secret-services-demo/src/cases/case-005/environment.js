// Case 005 environment: the town hall's Secret Santa exchange, after the user's reference. One big cosy
// room: the lit tree in the back corner, the wrapping desk and corkboard, the "Town Christmas Exchange"
// banner and Santa's red throne, coat hooks and a bench, frosty windows, the numbered cubby shelves and
// check-in desk, a cocoa table, and the unwrapping table in the middle. Outside: snow, market stalls,
// falling flakes. House style: a bright, saturated diorama on a soil base; warm amber light inside.
// The roof and full exterior walls stay on and lift only while the detective is inside.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PLACES as P, WALLS, HALL, LOT, FLOOR_Y, DOOR_H} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, contact, fadesAtRuntime} from '../../environment/kit.js';
import * as Props from '../../environment/props.js';
import {street as buildStreet, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, crowdModel, winterModel} from '../../characters/npc-models.js';

const C = {
  snow: 0xf3f7fc, snowShade: 0xdbe6f2, wallIn: 0xf6e7cc, wood: 0xb4723f, woodDark: 0x7a4a2a, woodLight: 0xd29a62, stucco: 0xe9d3b4, brick: 0xb5573f,
  trim: 0xfff4e4, cut: 0x3b2a2a, evergreen: 0x2f7c4b, evergreenDark: 0x225f3a, cranberry: 0xc8243e, burgundy: 0x8f2f45, brass: 0xe4b45c, gold: 0xffd46c,
  cream: 0xfff3de, dark: 0x2a2d3c, metal: 0xc4ccd4, white: 0xfbf8f2, blue: 0x3a6bd5, soil: 0x6a4630, soilDark: 0x3e2a1f, asphalt: 0x4a4e6e,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildSantaHall(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-005-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const m = c => mat(c);
  const dark = m(C.dark), wood = m(C.wood), woodDark = m(C.woodDark), white = m(C.white), brass = mat(C.brass, {metalness: 0.55, roughness: 0.35}), cut = m(C.cut), snow = m(C.snow);

  // --- Bright winter afternoon -----------------------------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.04;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb4e6'); gr.addColorStop(0.5, '#c9dcf2'); gr.addColorStop(0.85, '#ffd9c4'); gr.addColorStop(1, '#ffe8cf'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xe6eef8, 30, 80);
  root.add(new THREE.HemisphereLight(0xe4f0ff, 0xbfc9dc, 1.15));
  const sun = new THREE.DirectionalLight(0xffe2c4, 2.4); sun.position.set(-12, 13, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- Lot: soil cross-section under a blanket of snow, a cleared path, the street ------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(C.soil), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(C.soilDark), 0, -1.45, lcz, {r: 0.1});
  for (let i = 0; i < 26; i++) { const side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (lw / 2 + 0.31) : (i * 1.7 % lw) - lw / 2; const z = side >= 2 ? (side === 2 ? 1 : -1) * (ld / 2 + 0.31) + lcz : (i * 1.3 % ld) - ld / 2 + lcz; W.blob(0.12 + (i % 3) * 0.05, m(i % 2 ? 0x8b8478 : 0xa59c8e), x, -0.4 - (i % 5) * 0.2, z, {sy: 0.6}); }
  W.box(lw + 0.62, 0.16, ld + 0.62, snow, 0, 0.04, lcz, {r: 0.08});
  for (let i = 0; i < 30; i++) W.blob(0.25 + (i % 4) * 0.08, m(i % 3 ? C.snow : C.snowShade), -6.5 + (i * 1.71) % 13, 0.1, LOT.minZ - 0.2 + (i % 2) * 0.1, {sy: 0.45}); // drifts along the edges
  W.box(2.0, 0.04, 2.2, m(0xcfc4b6), 0, FLOOR_Y + 0.02, 3.7, {r: 0.03}); // cleared path to the doors
  buildStreet(W, {edge: LOT.maxZ + 0.3, pavement: 1.1, crossX: 0.0, snow: true});

  // --- Floor and walls -------------------------------------------------------------------------------
  const planks = canvasTexture(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c88a52' : '#bd7f48'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#8e5a33'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); g.fillRect((i * 97) % w, i * w / 8, 2, w / 8); } }, [4, 3]);
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, woodDark, (HALL.maxX + HALL.minX) / 2, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(HALL.maxX - HALL.minX, HALL.maxZ - HALL.minZ), new THREE.MeshStandardMaterial({map: planks, roughness: 0.8})); f.rotation.x = -Math.PI / 2; f.position.set((HALL.maxX + HALL.minX) / 2, FLOOR_Y + 0.004, (HALL.maxZ + HALL.minZ) / 2); f.receiveShadow = true; root.add(f); }
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = isTall(w) ? HALL.backWallH : HALL.wallH;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, isOuter(w) ? m(C.stucco) : m(C.wallIn), cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  // wood wainscot and a garland with lights along the tall walls
  W.box(HALL.maxX - HALL.minX, 1.0, 0.04, wood, (HALL.maxX + HALL.minX) / 2, FLOOR_Y + 0.55, HALL.minZ + 0.12);
  W.box(0.04, 1.0, HALL.maxZ - HALL.minZ, wood, HALL.minX + 0.12, FLOOR_Y + 0.55, (HALL.maxZ + HALL.minZ) / 2);
  W.box(HALL.maxX - HALL.minX, 0.06, 0.06, woodDark, (HALL.maxX + HALL.minX) / 2, FLOOR_Y + 1.06, HALL.minZ + 0.14); W.box(0.06, 0.06, HALL.maxZ - HALL.minZ, woodDark, HALL.minX + 0.14, FLOOR_Y + 1.06, (HALL.maxZ + HALL.minZ) / 2);
  const bulbMat = glow(0xffe2a0, 2.2), leafG = [m(C.evergreen), m(C.evergreenDark)];
  for (let i = 0; i < 26; i++) { const x = HALL.minX + 0.3 + i * 0.38; W.blob(0.11, leafG[i % 2], x, FLOOR_Y + 3.15 - Math.sin(i * 0.9) * 0.06, HALL.minZ + 0.2, {sy: 0.7}); if (i % 2) W.add(new THREE.SphereGeometry(0.035, 6, 5), bulbMat, x, FLOOR_Y + 3.05, HALL.minZ + 0.26); }
  for (let i = 0; i < 19; i++) { const z = HALL.minZ + 0.3 + i * 0.39; W.blob(0.11, leafG[i % 2], HALL.minX + 0.2, FLOOR_Y + 3.15 - Math.sin(i * 0.9) * 0.06, z, {sy: 0.7}); if (i % 2) W.add(new THREE.SphereGeometry(0.035, 6, 5), bulbMat, HALL.minX + 0.26, FLOOR_Y + 3.05, z); }

  // --- Tall frosty windows on the back wall ----------------------------------------------------------
  const frost = canvasTexture(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc6f0'); gr.addColorStop(1, '#e6f2ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 160; i++) { const x = (i * 37) % w, y = (i * 71) % h; g.beginPath(); g.arc(x, y, 1 + (i % 3), 0, Math.PI * 2); g.fill(); } const fr = g.createLinearGradient(0, h * 0.7, 0, h); fr.addColorStop(0, 'rgba(255,255,255,0)'); fr.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = fr; g.fillRect(0, 0, w, h); });
  for (const x of P.windows) {
    W.box(1.1, 2.0, 0.12, m(C.woodDark), x, FLOOR_Y + 2.05, HALL.minZ + 0.11, {r: 0.03});
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.82), new THREE.MeshStandardMaterial({map: frost, emissive: 0xbfdcff, emissiveIntensity: 0.25, roughness: 0.2})); pane.position.set(x, FLOOR_Y + 2.05, HALL.minZ + 0.18); root.add(pane);
    W.box(0.05, 1.82, 0.05, m(C.woodDark), x, FLOOR_Y + 2.05, HALL.minZ + 0.2); for (const y of [1.45, 2.05, 2.65]) W.box(0.92, 0.05, 0.05, m(C.woodDark), x, FLOOR_Y + y, HALL.minZ + 0.2);
    W.box(1.2, 0.06, 0.22, m(C.woodDark), x, FLOOR_Y + 1.02, HALL.minZ + 0.2, {r: 0.02}); W.blob(0.1, m(C.snow), x - 0.2, FLOOR_Y + 1.12, HALL.minZ + 0.22, {sy: 0.4}); // snowy sill
  }

  // --- The tree in the back corner --------------------------------------------------------------------
  const TR = P.tree, tg = W.at(TR.x, FLOOR_Y, TR.z);
  tg.cyl(0.12, 0.15, 0.4, woodDark, 0, 0.2, 0); tg.cyl(0.42, 0.48, 0.3, m(C.cranberry), 0, 0.15, 0, {n: 16});
  [[1.15, 1.2, 0.95], [0.92, 1.05, 1.65], [0.68, 0.9, 2.3], [0.42, 0.7, 2.85]].forEach(([r, h, y], i) => tg.cone(r, h, m(i % 2 ? C.evergreen : C.evergreenDark), 0, y, 0, {n: 14}));
  tg.add(new THREE.OctahedronGeometry(0.16), glow(C.gold, 1.6), 0, 3.32, 0);
  const tb = [glow(0xffe2a0, 2.4), m(C.cranberry), brass];
  for (let i = 0; i < 64; i++) { const tY = 0.6 + (i / 64) * 2.4, r = 1.1 - (tY - 0.6) * 0.38, a = i * 2.39; tg.add(new THREE.SphereGeometry(i % 3 === 0 ? 0.035 : 0.065, 8, 6), tb[i % 3], Math.cos(a) * r * 0.85, tY, Math.sin(a) * r * 0.85); }
  for (let k = 0; k < 5; k++) { const a = k * 1.25 + 0.4; tg.box(0.2, 0.12, 0.05, brass, Math.cos(a) * 0.75, 1.4 + k * 0.32, Math.sin(a) * 0.75, {ry: -a, r: 0.02}); } // bows
  point(0xffd09a, 4, 6, TR.x + 0.9, FLOOR_Y + 2.2, TR.z + 0.9);
  const present = (x, z, w, h, d, c, rib, ry = 0, y = FLOOR_Y) => { const p = W.at(x, y, z, ry); p.box(w, h, d, m(c), 0, h / 2, 0, {r: 0.02}); p.box(w + 0.01, h + 0.01, 0.05, m(rib), 0, h / 2, 0, {r: 0.005}); p.box(0.05, h + 0.01, d + 0.01, m(rib), 0, h / 2, 0, {r: 0.005}); p.box(0.14, 0.06, 0.14, m(rib), 0, h + 0.03, 0, {r: 0.02, ry: 0.7}); };
  [[TR.x + 0.95, TR.z + 0.65, 0.42, 0.3, 0.36, C.cranberry, C.gold, 0.3], [TR.x + 1.3, TR.z + 0.15, 0.3, 0.36, 0.3, C.cream, C.cranberry, -0.2], [TR.x + 0.35, TR.z + 1.15, 0.5, 0.24, 0.4, C.evergreen, C.gold, 0.5], [TR.x + 1.05, TR.z + 1.05, 0.28, 0.22, 0.28, C.gold, C.cranberry, 0.1], [TR.x + 1.5, TR.z + 0.75, 0.36, 0.42, 0.32, C.blue, C.white, -0.4]].forEach(a => present(...a));

  // --- West wall: corkboard and wrapping desk, curtain, banner and throne, coat hooks and bench ---------------
  const WD = P.wrapDesk, wd = W.at(WD.x, FLOOR_Y, WD.z, Math.PI / 2);
  wd.box(WD.d, 0.07, WD.w, wood, 0, 0.78, 0, {r: 0.02}); for (const s of [-1, 1]) wd.box(0.07, 0.74, WD.w - 0.08, woodDark, s * (WD.d / 2 - 0.06), 0.37, 0);
  wd.cyl(0.07, 0.07, 0.75, m(C.burgundy), 0.15, 0.88, 0.0, {rz: Math.PI / 2, n: 14}); wd.cyl(0.075, 0.075, 0.05, m(0xf4ede0), 0.55, 0.88, 0.0, {rz: Math.PI / 2, n: 14}); // the public roll
  for (let k = 0; k < 3; k++) wd.cyl(0.06, 0.06, 0.05, m([C.gold, C.cranberry, C.evergreen][k]), -0.5 + k * 0.14, 0.84, -0.18, {n: 12});
  wd.box(0.18, 0.02, 0.06, m(C.metal), -0.2, 0.82, 0.15, {ry: 0.4}); wd.cyl(0.07, 0.09, 0.03, dark, 0.55, 0.83, -0.2, {n: 10}); wd.rod([0.55, 0.85, -0.2], [0.5, 1.25, -0.18], 0.015, dark); wd.cone(0.12, 0.14, glow(0xffd28a, 1.6), 0.47, 1.25, -0.15, {n: 12});
  point(0xffd28a, 2.5, 4, WD.x + 0.4, FLOOR_Y + 1.5, WD.z);
  W.box(0.05, 0.75, 1.1, m(0xb98a55), HALL.minX + 0.13, FLOOR_Y + 1.9, WD.z, {r: 0.02}); for (let k = 0; k < 6; k++) W.box(0.02, 0.2, 0.22, m([0xfff3de, 0x9fd3e6, 0xffd46c][k % 3]), HALL.minX + 0.16, FLOOR_Y + 1.75 + Math.floor(k / 3) * 0.3, WD.z - 0.35 + (k % 3) * 0.35, {r: 0.005});
  const BN = P.bin; W.cyl(0.18, 0.15, 0.4, m(0x9aa3b8), BN.x, FLOOR_Y + 0.2, BN.z, {n: 14}); for (let k = 0; k < 4; k++) W.box(0.12, 0.06, 0.1, m([C.burgundy, C.gold, C.evergreen, C.cream][k]), BN.x - 0.08 + k * 0.05, FLOOR_Y + 0.42, BN.z, {ry: k, r: 0.02});
  W.box(0.08, 2.6, 0.7, m(0xe8dcc6), HALL.minX + 0.16, FLOOR_Y + 1.5, -1.45, {r: 0.04}); W.rod([HALL.minX + 0.2, FLOOR_Y + 2.85, -2.0], [HALL.minX + 0.2, FLOOR_Y + 2.85, -1.0], 0.025, woodDark); // curtain
  // banner and throne on a red rug
  W.box(1.4, 0.012, 1.8, m(C.cranberry), P.throne.x + 0.4, FLOOR_Y + 0.008, P.throne.z, {r: 0.02});
  const banner = label('Town\nChristmas\nExchange', {w: 1.0, h: 1.35, bg: '#a8243a', fg: '#fff3de', size: 0.42, radius: 0.04, family: '"Young Serif", Georgia, serif', weight: 400, border: '#2f7c4b'});
  banner.position.set(HALL.minX + 0.16, FLOOR_Y + 2.25, P.throne.z); banner.rotation.y = Math.PI / 2; root.add(banner);
  const TH = P.throne, th = W.at(TH.x, FLOOR_Y, TH.z, Math.PI / 2);
  th.box(0.95, 0.5, 0.8, m(C.burgundy), 0, 0.35, 0, {r: 0.1}); th.box(0.95, 1.5, 0.2, m(C.burgundy), 0, 1.05, -0.32, {r: 0.1}); th.box(0.75, 1.2, 0.05, m(0xa8243a), 0, 1.0, -0.21, {r: 0.04});
  for (const s of [-1, 1]) { th.box(0.16, 0.65, 0.8, woodDark, s * 0.52, 0.42, 0, {r: 0.05}); th.blob(0.1, brass, s * 0.52, 0.78, 0.36, {detail: 1}); }
  th.box(1.0, 0.1, 0.24, brass, 0, 1.82, -0.32, {r: 0.04});
  const SK = P.sack, sk = W.at(SK.x, FLOOR_Y, SK.z); sk.blob(0.36, m(0xc9a46e), 0, 0.32, 0, {sy: 0.95, detail: 2}); sk.cone(0.14, 0.22, m(0xc9a46e), 0, 0.72, 0); sk.torus(0.1, 0.02, m(C.cranberry), 0, 0.62, 0, {rx: Math.PI / 2});
  // coat hooks with coats and a hat, a bench with a tote and boots
  const HK = P.hooks; W.box(0.06, 0.08, 1.4, woodDark, HALL.minX + 0.15, FLOOR_Y + 2.0, HK.z, {r: 0.02});
  const coat = (z, c, long = true) => { W.box(0.22, long ? 1.0 : 0.75, 0.42, m(c), HALL.minX + 0.3, FLOOR_Y + (long ? 1.42 : 1.55), z, {r: 0.08}); W.box(0.24, 0.24, 0.44, m(c), HALL.minX + 0.3, FLOOR_Y + 1.88, z, {r: 0.08}); };
  coat(HK.z - 0.25, 0x6f7a8c); coat(HK.z + 0.3, 0x3f6b5a, false); W.blob(0.16, m(0x2a2d3c), HALL.minX + 0.3, FLOOR_Y + 2.12, HK.z + 0.62, {sy: 0.6}); // the grey coat is Adrian's
  const BE = P.bench, be = W.at(BE.x, FLOOR_Y, BE.z, Math.PI / 2); be.box(1.0, 0.08, 0.45, m(C.burgundy), 0, 0.46, 0, {r: 0.03}); for (const s of [-1, 1]) be.box(0.08, 0.44, 0.4, woodDark, s * 0.42, 0.22, 0);
  be.box(0.34, 0.32, 0.12, m(0xe8dcc6), -0.2, 0.66, 0, {r: 0.04}); be.torus(0.1, 0.015, m(0xc9b48a), -0.2, 0.86, 0, {rx: 0}); // Nora's tote
  for (const s of [-1, 1]) be.box(0.12, 0.3, 0.24, m(0x5a3a2a), 0.25 + s * 0.08, 0.15, 0.32, {r: 0.04}); // boots
  // coat-check desk (front-left): glasses, clipboard of ticket stubs, a flask
  const CD = P.coatDesk, cd = W.at(CD.x, FLOOR_Y, CD.z); cd.box(CD.w, 0.08, 0.5, m(C.burgundy), 0, 0.72, 0, {r: 0.03}); cd.box(CD.w, 0.66, 0.04, woodDark, 0, 0.36, 0.23); for (const s of [-1, 1]) cd.box(0.06, 0.68, 0.46, woodDark, s * (CD.w / 2 - 0.04), 0.34, 0);
  cd.box(0.24, 0.02, 0.3, m(0xb98a55), 0.15, 0.77, 0, {r: 0.01}); cd.cyl(0.04, 0.04, 0.18, m(0x5aa29e), -0.4, 0.85, 0.05, {n: 10}); for (const s of [-1, 1]) cd.torus(0.025, 0.006, dark, -0.15 + s * 0.035, 0.78, -0.05, {rx: Math.PI / 2});

  // --- Back wall: cubby shelves and the check-in desk ------------------------------------------------------
  const CB = P.cubbies, cols = 7, rows = 5, cw = CB.w / cols;
  W.box(CB.w + 0.1, 2.6, 0.5, wood, CB.x, FLOOR_Y + 1.3, CB.z, {r: 0.03});
  const parcelCols = [C.cranberry, C.evergreen, C.gold, C.blue, C.cream, C.burgundy];
  // The 35 number tags share one texture (a grid of numbers) and one merged mesh: one draw call, not 35.
  const TAG_W = 146, TAG_H = 73, tagCanvas = document.createElement('canvas'); tagCanvas.width = TAG_W * cols; tagCanvas.height = TAG_H * rows;
  const tagTex = new THREE.CanvasTexture(tagCanvas); tagTex.colorSpace = THREE.SRGBColorSpace; tagTex.anisotropy = 8;
  const tagFont = '"Fredoka Variable", "Trebuchet MS", sans-serif', drawTags = () => { const x = tagCanvas.getContext('2d'); x.clearRect(0, 0, tagCanvas.width, tagCanvas.height);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { x.fillStyle = '#fff3de'; x.beginPath(); x.roundRect(c * TAG_W + 1, r * TAG_H + 1, TAG_W - 2, TAG_H - 2, 0.2 * TAG_H); x.fill();
      x.fillStyle = '#6a4626'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${Math.round(TAG_H * 0.8 / 0.82)}px ${tagFont}`; x.fillText(String(r * cols + c + 1), c * TAG_W + TAG_W / 2, r * TAG_H + TAG_H / 2, TAG_W * 0.9); }
    tagTex.needsUpdate = true; };
  drawTags(); document.fonts?.load(`600 48px ${tagFont}`).then(drawTags).catch(() => {});
  const tagGeos = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = CB.x - CB.w / 2 + cw / 2 + c * cw, y = FLOOR_Y + 0.3 + r * 0.48, n = r * cols + c + 1;
    W.box(cw - 0.06, 0.4, 0.03, woodDark, x, y + 0.2, CB.z + 0.26, {r: 0.005}); // dark opening on the shelf front
    if (n !== 14 && (n * 7) % 5 > 1) present(x, CB.z + 0.33, cw * 0.55, 0.22, 0.14, parcelCols[n % 6], parcelCols[(n + 2) % 6], 0, y + 0.02);
    const tg = new THREE.PlaneGeometry(0.14, 0.07), uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (c + uv.getX(i)) / cols, (rows - 1 - r + uv.getY(i)) / rows);
    tagGeos.push(tg.translate(x, y - 0.03, CB.z + 0.285));
  }
  { const tags = new THREE.Mesh(mergeGeometries(tagGeos), new THREE.MeshStandardMaterial({map: tagTex, transparent: true, roughness: 0.75, alphaTest: 0.05, side: THREE.DoubleSide})); tags.receiveShadow = true; root.add(tags); }
  // (presents in the cubbies are placed at floor level by present(); lift them to their shelf)
  const CK = P.checkin, ck = W.at(CK.x, FLOOR_Y, CK.z); ck.box(CK.w, 0.08, CK.d, wood, 0, 0.76, 0, {r: 0.03}); ck.box(CK.w, 0.7, 0.04, woodDark, 0, 0.36, CK.d / 2 - 0.02); for (const s of [-1, 1]) ck.box(0.06, 0.72, CK.d - 0.06, woodDark, s * (CK.w / 2 - 0.04), 0.36, 0);
  ck.box(0.5, 0.03, 0.36, m(0xfff8ec), -0.1, 0.81, 0.0, {r: 0.01}); ck.box(0.02, 0.035, 0.36, m(0xc9b48a), -0.1, 0.815, 0); ck.cyl(0.05, 0.06, 0.12, woodDark, 0.45, 0.86, -0.1, {n: 10}); ck.box(0.2, 0.14, 0.14, m(0xffffff), -0.55, 0.87, -0.05, {r: 0.03});
  point(0xffd09a, 3, 6, CB.x, FLOOR_Y + 2.6, CB.z + 1.4);

  // --- The unwrapping table in the middle --------------------------------------------------------------
  const T = P.table, tt = W.at(T.x, FLOOR_Y, T.z);
  tt.box(T.w, 0.08, T.d, wood, 0, 0.76, 0, {r: 0.03}); for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) tt.box(0.08, 0.74, 0.08, woodDark, x, 0.37, z);
  tt.box(1.2, 0.01, 0.4, m(C.burgundy), -0.1, 0.805, 0.05, {r: 0.005}); // runner
  tt.cyl(0.14, 0.18, 0.12, m(C.evergreen), 0.25, 0.86, -0.15, {n: 14}); for (let k = 0; k < 5; k++) tt.add(new THREE.SphereGeometry(0.035, 8, 6), glow(0xffe2a0, 1.6), 0.25 + Math.cos(k * 1.3) * 0.1, 0.96, -0.15 + Math.sin(k * 1.3) * 0.1); tt.cyl(0.03, 0.03, 0.2, m(C.cream), 0.25, 1.04, -0.15, {n: 8}); // centrepiece
  tt.box(0.2, 0.01, 0.14, m(0xfffaf0), -0.3, 0.81, 0.25, {ry: 0.3}); tt.box(0.08, 0.01, 0.12, m(C.gold), 0.0, 0.81, 0.3, {ry: -0.2}); // card and numbered tag
  tt.cyl(0.05, 0.045, 0.1, m(C.cream), 0.75, 0.86, 0.25, {n: 10});
  // torn burgundy paper at the west end
  for (let k = 0; k < 3; k++) tt.box(0.28 - k * 0.05, 0.01, 0.2, m(C.burgundy), -0.65 + k * 0.08, 0.815 + k * 0.004, 0.1 - k * 0.05, {ry: k * 0.8, rz: 0.04});
  // the open watch box (on the table in play; in Hana's hands in the photo)
  const boxOnTable = group(root, T.x, FLOOR_Y + 0.8, T.z, 0.2);
  const watchBox = (parent) => { live(parent, rbox(0.2, 0.08, 0.16, 0.02), m(0x2b2735), 0, 0.04, 0); const lid = live(parent, rbox(0.2, 0.02, 0.16, 0.01), m(0x2b2735), 0, 0.12, -0.08, {rx: -1.2}); lid.position.z = -0.12; live(parent, new THREE.BoxGeometry(0.16, 0.01, 0.12), m(C.burgundy), 0, 0.085, 0); live(parent, new THREE.TorusGeometry(0.035, 0.01, 6, 16), brass, 0, 0.095, 0, {rx: -Math.PI / 2}); };
  watchBox(boxOnTable);
  // the second parcel behind the centrepiece (a container: tug the ribbon, the lid lifts)
  const PG = group(root, T.x + 0.65, FLOOR_Y + 0.8, T.z - 0.15, -0.15);
  live(PG, rbox(0.34, 0.24, 0.26, 0.02), m(C.blue), 0, 0.12, 0); live(PG, new THREE.BoxGeometry(0.34, 0.245, 0.04), m(C.white), 0, 0.12, 0);
  live(PG, rbox(0.22, 0.04, 0.16, 0.01), m(C.evergreen), 0, 0.2, 0); // the book inside
  const parcelLid = group(PG, 0, 0.24, -0.13); live(parcelLid, rbox(0.36, 0.05, 0.28, 0.02), m(C.blue), 0, 0.02, 0.13); live(parcelLid, new THREE.BoxGeometry(0.37, 0.055, 0.04), m(C.white), 0, 0.02, 0.13); live(parcelLid, rbox(0.12, 0.06, 0.12, 0.02), m(C.white), 0, 0.06, 0.13, {ry: 0.7});
  // chairs around the table
  const chair = (x, z, ry) => Props.diningChair(W.at(x, FLOOR_Y, z, ry), {color: 0xb98a55, seat: 0xe8dcc6});
  chair(T.x - 0.75, T.z - 0.75, 0.0); chair(T.x + 0.6, T.z + 0.8, Math.PI); chair(T.x - 0.5, T.z + 0.8, Math.PI); chair(T.x + 1.25, T.z, -Math.PI / 2);
  point(0xffd09a, 3.5, 6, T.x, FLOOR_Y + 2.6, T.z);

  // --- Cocoa table (front right) and the event photographer's camera ----------------------------------------
  const CO = P.cocoa, co = W.at(CO.x, FLOOR_Y, CO.z); co.box(CO.w, 0.05, CO.d, m(0xf4ede0), 0, 0.72, 0, {r: 0.02}); for (const s of [-1, 1]) { co.rod([s * 0.45, 0, -0.22], [-s * 0.45, 0.7, 0.22], 0.015, dark); co.rod([s * 0.45, 0, 0.22], [-s * 0.45, 0.7, -0.22], 0.015, dark); }
  co.cyl(0.13, 0.14, 0.36, m(C.metal), 0.3, 0.93, 0, {n: 16}); co.cyl(0.05, 0.05, 0.06, dark, 0.3, 1.14, 0); for (let k = 0; k < 4; k++) co.cyl(0.045, 0.04, 0.09, m(k % 2 ? C.cranberry : C.cream), -0.05 + (k % 2) * 0.1, 0.79, -0.15 + Math.floor(k / 2) * 0.12, {n: 10});
  co.cyl(0.12, 0.12, 0.015, m(0xffffff), 0.05, 0.755, 0.15, {n: 16}); for (let k = 0; k < 4; k++) co.cyl(0.035, 0.035, 0.012, m(0xb07a44), 0.0 + (k % 2) * 0.08, 0.77, 0.12 + Math.floor(k / 2) * 0.06, {n: 10});
  co.box(0.22, 0.04, 0.3, m(0x2f3a5c), -0.35, 0.76, 0.02, {r: 0.01}); // Adrian's work binder
  const CA = P.camera, ca = W.at(CA.x, FLOOR_Y, CA.z, 0.8); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; ca.rod([Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26], [0, 1.3, 0], 0.018, dark); } ca.box(0.3, 0.2, 0.16, dark, 0, 1.42, 0, {r: 0.03}); ca.cyl(0.06, 0.07, 0.16, m(0x4a4f5c), 0, 1.42, 0.14, {rx: Math.PI / 2, n: 12}); ca.box(0.2, 0.13, 0.01, glow(0x9fb4ff, 0.9), 0, 1.42, -0.09);
  // door wreath and doormat
  W.box(1.4, 0.012, 0.6, m(C.cranberry), 0, FLOOR_Y + 0.01, HALL.maxZ - 0.45, {r: 0.02});

  // --- Outside: market stalls, snowy trees, street lamps ----------------------------------------------------
  const stall = (x, z, ry, goods) => { const s = W.at(x, FLOOR_Y, z, ry); s.box(1.5, 0.9, 0.7, wood, 0, 0.45, 0, {r: 0.03}); for (const k of [-1, 1]) s.box(0.08, 2.0, 0.08, woodDark, k * 0.7, 1.0, -0.3); s.box(1.7, 0.1, 1.0, woodDark, 0, 2.05, -0.05, {r: 0.03, rx: 0.15}); s.box(1.75, 0.14, 1.05, snow, 0, 2.15, -0.05, {r: 0.06, rx: 0.15});
    for (let k = 0; k < 8; k++) s.add(new THREE.SphereGeometry(0.035, 6, 5), bulbMat, -0.75 + k * 0.215, 1.92, 0.42); for (let k = 0; k < 4; k++) s.box(0.22, 0.14, 0.2, m(goods[k % goods.length]), -0.5 + k * 0.33, 0.97, 0.05, {r: 0.03}); };
  stall(-4.3, 3.9, 0, [C.cranberry, C.gold, C.evergreen]); stall(3.3, 3.9, 0, [0xb07a44, C.cream, C.cranberry]); stall(5.75, -2.2, -Math.PI / 2, [C.blue, C.gold, C.white]); stall(5.75, 0.6, -Math.PI / 2, [C.evergreen, C.cranberry, C.cream]);
  const snowyTree = (x, z, s = 1) => { const t2 = W.at(x, FLOOR_Y, z, 0, s); t2.cyl(0.1, 0.13, 0.4, woodDark, 0, 0.2, 0); [[0.8, 0.9, 0.7], [0.62, 0.8, 1.25], [0.42, 0.7, 1.75]].forEach(([r, h, y], i) => { t2.cone(r, h, m(i % 2 ? C.evergreen : C.evergreenDark), 0, y, 0, {n: 12}); t2.cone(r * 0.75, h * 0.35, snow, 0, y + h * 0.36, 0, {n: 12}); }); };
  for (const [x, z, s] of [[-6.2, 3.6, 1.1], [6.1, 3.7, 1.0], [-6.1, -2.0, 1.2], [6.2, -4.3, 1.1], [-7.4, 0.8, 1.4], [7.4, 2.2, 1.3], [-6.0, -4.5, 1.0]]) snowyTree(x, z, s);
  for (const x of [-2.4, 2.0]) { W.cyl(0.05, 0.06, 3.6, dark, x, FLOOR_Y + 1.8, LOT.maxZ - 0.3); W.box(0.32, 0.4, 0.32, glow(0xffe0a8, 1.4), x, FLOOR_Y + 3.7, LOT.maxZ - 0.3, {r: 0.05}); }
  point(0xffd9a0, 3, 6, 0, FLOOR_Y + 3.4, 3.6);
  // the neighbourhood, snowed in (plain flat roofs)
  const lit = glow(0xffd28a, 0.9), coping = m(0xf3e3c8);
  const terrace = (x0, x1, z0, z1, top, c) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.18}); W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1}); W.box(w - 0.3, 0.16, d - 0.3, snow, cx, top + 0.2, cz, {r: 0.06});
    let k = 0; for (let y = base + 1.4; y < top - 0.6; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.7) { W.box(0.9, 1.0, 0.08, (k++ % 3) ? lit : mat(0x3b4a8f, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03}); W.box(1.1, 0.12, 0.24, snow, x, y - 0.56, z1 + 0.09, {r: 0.04}); } };
  terrace(-19, -8, -9, 4.5, 2.4, 0xc98a72); terrace(8.2, 19, -9, 4.0, 1.6, 0xb7aee2);
  [[-17, -10.5, 5.0, 0xa9b9de], [-10.5, -4, 6.6, 0xe6a7a5], [-4, 2.5, 5.4, 0x97c3c8], [2.5, 9, 6.9, 0xf0c9a8], [9, 16, 5.2, 0xc9a4d8]].forEach(([x0, x1, top, c], k) => terrace(x0, x1, -20, -9.6 - (k % 2) * 1.0, top, c));
  W.box(60, 0.4, 40, m(C.snowShade), 0, -1.2, -6);

  // --- Roof and full-height exterior walls (lift only while the detective is inside) ---------------------
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, FZ = HALL.maxZ, RX = HALL.maxX;
  const uStucco = own(C.stucco), uTrim = own(C.trim), uGlass = own(0xffd9a0, {emissive: 0xffc070, emissiveIntensity: 0.55, roughness: 0.2});
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uStucco, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, FZ, -0.85, FZ); upWall(0.85, FZ, RX, FZ); upWall(-0.85, FZ, 0.85, FZ, lintel); upWall(RX, HALL.minZ, RX, FZ);
  UW.box(HALL.maxX - HALL.minX + 0.26, 0.14, 0.26, own(C.cranberry), (HALL.maxX + HALL.minX) / 2, upH - 0.2, FZ, {r: 0.03}); UW.box(0.26, 0.14, HALL.maxZ - HALL.minZ + 0.26, own(C.cranberry), RX, upH - 0.2, (HALL.maxZ + HALL.minZ) / 2, {r: 0.03});
  const win = (x, z, w, side) => { const c = side ? UW.at(x, 0, z, Math.PI / 2) : UW.at(x, 0, z); c.box(w + 0.22, 1.0, 0.28, uTrim, 0, 0.95, 0, {r: 0.04}); c.box(w, 0.8, 0.3, uGlass, 0, 0.95, 0, {r: 0.02}); c.box(0.05, 0.8, 0.31, uTrim, 0, 0.95, 0); c.box(w + 0.3, 0.1, 0.42, own(C.snow), 0, 0.42, 0.05, {r: 0.04}); };
  win(-4.2, FZ, 1.0); win(-2.3, FZ, 1.0); win(2.4, FZ, 1.0); win(RX, -3.4, 1.0, true); win(RX, -0.6, 1.0, true);
  const wreath = (x, y, z, side) => { const g = side ? UW.at(x, y, z, Math.PI / 2) : UW.at(x, y, z); g.torus(0.28, 0.08, own(C.evergreen), 0, 0, 0.14); g.box(0.16, 0.12, 0.05, own(C.cranberry), 0, -0.28, 0.2, {r: 0.03}); };
  wreath(0, lintel + 0.4, FZ, false); wreath(RX, 1.0, 1.4, true);
  const sign = label('TOWN HALL · SECRET SANTA TONIGHT', {w: 3.0, h: 0.34, bg: '#2f7c4b', fg: '#fff4e4', size: 0.55, radius: 0.3}); sign.position.set(-2.8, lintel + 0.5, FZ + 0.13); upperG.add(sign);
  for (let i = 0; i < 26; i++) UW.add(new THREE.SphereGeometry(0.04, 6, 5), own(0xfff0c0, {emissive: 0xffd28a, emissiveIntensity: 1.6}), HALL.minX + 0.2 + i * 0.39, upH - 0.04 - Math.sin(i * 0.8) * 0.05, FZ + 0.15); // eave lights
  UB.flush(upperG);
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25, x0 = HALL.minX - o, x1 = HALL.maxX + o, z0 = HALL.minZ - o, z1 = HALL.maxZ + o, rcx = (x0 + x1) / 2, rcz = (z0 + z1) / 2;
  const {fans: roofFans} = flatRoof(RW, {x0, x1, z0, z1, y0, own, wall: C.brick, coping: C.trim, snow: true, units: [[2.6, -3.6]], vents: [[0.4, -3.9]], hatch: [4.6, 0.4], liveParent: roofG});
  RW.box(0.7, 1.0, 0.7, own(C.brick), -3.5, y0 + 0.7, -3.8, {r: 0.04}); RW.box(0.8, 0.14, 0.8, own(C.snow), -3.5, y0 + 1.25, -3.8, {r: 0.06}); // chimney
  for (let i = 0; i < 12; i++) RW.cone(0.04, 0.22 + (i % 3) * 0.08, own(0xe6f2ff, {roughness: 0.2}), x0 + 0.4 + i * ((x1 - x0 - 0.8) / 11), y0 - 0.1, z1 + 0.02, {rx: Math.PI, n: 6}); // icicles
  RB.flush(roofG);
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh) roofMats.push(mm.material); });
  fadesAtRuntime(roofMats); // its see-through shader is compiled while loading (kit.js)
  const roof = {k: 0, last: null};
  function applyRoof() { const k = roof.k, e = k * k * (3 - 2 * k); roofG.visible = k < 0.999; roofG.position.y = e * 1.4; for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = 1 - e; mm.depthWrite = k < 0.5; } upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e); }

  batch.flush(root);
  // lift the cubby presents onto their shelves (they were authored at floor level)
  // (done by drawing them directly above instead)

  // --- Falling snow (outside the hall only) ---------------------------------------------------------
  const flakes = 520, fpos = new Float32Array(flakes * 3);
  const outside = (x, z) => x < HALL.minX - 0.3 || x > HALL.maxX + 0.3 || z > HALL.maxZ + 0.3 || z < HALL.minZ - 0.3;
  for (let i = 0; i < flakes; i++) { let x, z; do { x = (Math.random() - 0.5) * 22; z = (Math.random() - 0.5) * 16 + 0.5; } while (!outside(x, z)); fpos.set([x, Math.random() * 8, z], i * 3); }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false})); root.add(snowPts);

  // --- People ----------------------------------------------------------------------------------------
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); return {g, ...a}; };
  // The owner's sculpted Santa replaces the built-in one, in all three of his poses. Bones are turned about the
  // character's own left-right axis, so the pose works whichever way he faces.
  const santaPose = {
    sit: B => { turn(B.LeftUpLeg, -1.5); turn(B.RightUpLeg, -1.5); turn(B.LeftLeg, 1.5); turn(B.RightLeg, 1.5); turn(B.LeftArm, -0.35); turn(B.RightArm, -0.35); turn(B.LeftForeArm, -0.5); turn(B.RightForeArm, -0.5); },
    reach: B => { turn(B.RightArm, -1.3); turn(B.RightForeArm, -0.2); },
    carry: B => { turn(B.LeftArm, -0.85); turn(B.RightArm, -0.85); turn(B.LeftForeArm, -0.9); turn(B.RightForeArm, -0.9); },
  };
  const _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion();
  function turn(bone, angle) { if (!bone) return; bone.parent.updateWorldMatrix(true, false); let r = bone; while (r.parent && !r.userData.npcRoot) r = r.parent; r.getWorldQuaternion(_q); _ax.set(1, 0, 0).applyQuaternion(_q); bone.parent.getWorldQuaternion(_pq); _ax.applyQuaternion(_pq.invert()).normalize(); bone.quaternion.premultiply(_q.setFromAxisAngle(_ax, angle)); }
  const sculptedSanta = (a, pose) => useNpcModel(a, 'santa', {pose: santaPose[pose], onReady: (B, inst) => { inst.object.userData.npcRoot = true; if (pose === 'carry') { live(inst.object, rbox(0.22, 0.16, 0.18, 0.02), m(C.blue), -0.16, 1.32, 0.42); live(inst.object, rbox(0.2, 0.14, 0.16, 0.02), m(C.burgundy), 0.17, 1.36, 0.42); } }});
  const sit = (a, drop = 0.36) => { const r = a.object.userData.rig; for (const s of ['L', 'R']) { r.legs[s].hip.rotation.x = -1.45; r.legs[s].knee.rotation.x = 1.45; } a.g.position.y -= drop; return a; };
  const cast = {
    hana: useNpcModel(actor(LOOKS.hana, P.hana.x, P.hana.z, P.hana.rotation), 'hana'), // the owner's sculpted Hana
    santa: sit(sculptedSanta(actor(LOOKS.santa, P.santa.x, P.santa.z, P.santa.rotation), 'sit'), 0.3),
    nora: useNpcModel(actor(LOOKS.nora, P.nora.x, P.nora.z, P.nora.rotation), 'nora'), // the owner's sculpted Nora
    coatcheck: useNpcModel(actor(LOOKS.coatcheck, P.coatcheck.x, P.coatcheck.z, P.coatcheck.rotation), 'coatcheck'), // the owner's sculpted volunteer (a still figure)
  };
  const guestLooks = [{...LOOKS.mara, scarf: C.cranberry}, {...LOOKS.leon, scarf: C.evergreen}, {...LOOKS.nadia, scarf: C.cranberry}, {...LOOKS.eli, brace: false, jersey: false, sleeves: 'long', scarf: C.gold}];
  const guests = P.guests.map(([x, z, ry], i) => actor({...guestLooks[i % guestLooks.length], name: 'Guest'}, x, z, ry));
  guests.forEach((a, i) => { if (i % 4 !== 0) useNpcModel(a, winterModel(i)); }); // most of the crowd are sculpted models, mixed
  const street = [[-2.9, 3.4, 0.4, LOOKS.nadia], [4.6, 3.3, -0.6, LOOKS.mara], [5.4, -0.9, -1.6, LOOKS.leon]].map(([x, z, ry, look]) => actor({...look, scarf: C.cranberry, name: 'Passer-by'}, x, z, ry));
  street.forEach((a, i) => useNpcModel(a, winterModel(i + 1))); // the people outside in the snow, bundled up
  // posed copies for the photo and the reenactment
  const holdBox = (a) => { const r = a.object.userData.rig; for (const s of ['L', 'R']) { r.arms[s].shoulder.rotation.set(-0.85, 0, s === 'L' ? -0.25 : 0.25); r.arms[s].elbow.rotation.set(-0.9, 0, 0); } const bx = group(r.chest, 0, 0.02, 0.48); bx.scale.setScalar(1.7); bx.rotation.x = 0.5; watchBox(bx); return a; };
  // Hana's model, seated with the open watch box in both hands (the built-in pose above, on her own skeleton).
  const hanaHoldingBox = {pose: B => { santaPose.sit(B); turn(B.LeftArm, -0.5); turn(B.RightArm, -0.5); turn(B.LeftForeArm, -0.4); turn(B.RightForeArm, -0.4); },
    onReady: (B, inst) => { inst.object.userData.npcRoot = true; const bx = group(inst.object, 0, 1.4, 0.4); bx.scale.setScalar(1.7); bx.rotation.x = 0.5; watchBox(bx); }};
  const reach = (a, side = 'R') => { const r = a.object.userData.rig; r.arms[side].shoulder.rotation.set(-1.25, side === 'R' ? -0.2 : 0.2, side === 'R' ? -0.1 : 0.1); r.arms[side].elbow.rotation.set(-0.25, 0, 0); return a; };
  const carryTwo = (a) => { const r = a.object.userData.rig; for (const s of ['L', 'R']) { r.arms[s].shoulder.rotation.set(-0.9, 0, s === 'L' ? 0.25 : -0.25); r.arms[s].elbow.rotation.set(-0.9, 0, 0); } const p1 = group(r.chest, -0.15, -0.15, 0.42), p2 = group(r.chest, 0.17, -0.12, 0.42); live(p1, rbox(0.22, 0.16, 0.18, 0.02), m(C.blue), 0, 0, 0); live(p2, rbox(0.2, 0.14, 0.16, 0.02), m(C.burgundy), 0, 0, 0); return a; };
  const C14 = {x: P.cubbies.x - P.cubbies.w / 2 + cw / 2 + 6 * cw, y: FLOOR_Y + 0.3 + 1 * 0.48};
  const stage = {
    photo: [sit(useNpcModel(holdBox(actor(LOOKS.hana, -2.3, -2.55, 0.55)), 'hana', hanaHoldingBox), 0.3), reach(sculptedSanta(actor(LOOKS.santa, -1.5, -2.85, -1.2), 'reach'))],
    noraCubby: [useNpcModel(reach(actor(LOOKS.nora, C14.x + 0.35, P.cubbies.z + 0.8, Math.PI + 0.5), 'L'), 'nora', {pose: B => { turn(B.LeftArm, -1.25); turn(B.LeftForeArm, -0.25); }, onReady: (B, inst) => { inst.object.userData.npcRoot = true; }})],
    santaCollect: [carryTwo(sculptedSanta(actor(LOOKS.santa, C14.x - 0.1, P.cubbies.z + 0.8, 0.3), 'carry'))],
    final: [useNpcModel(actor(LOOKS.hana, -3.5, -2.6, 0.95), 'hana'), useNpcModel(actor(LOOKS.nora, -2.9, -2.95, 0.15), 'nora')],
  };
  const parcel14 = group(root, C14.x, C14.y + 0.02, P.cubbies.z + 0.33); live(parcel14, rbox(0.22, 0.16, 0.18, 0.02), m(C.burgundy), 0.06, 0.08, 0); live(parcel14, rbox(0.2, 0.18, 0.18, 0.02), m(C.blue), -0.14, 0.09, 0); stage.noraCubby.push({g: parcel14});
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  const realFor = {photo: ['hana', 'santa'], noraCubby: ['nora'], santaCollect: ['santa'], final: ['hana', 'nora']};
  function setStage(key) {
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
    boxOnTable.visible = key !== 'photo' && key !== 'final';
  }

  let toastFn = null, found = null, investigating = 0, nudges = 0;
  function setPhotoMoment(on) { setStage(on ? 'photo' : null); }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    if (!reduced) for (const f of roofFans) f.rotation.y += dt * 9;
    const p = ctx.player, inside = p && p.x > HALL.minX && p.x < HALL.maxX && p.z > HALL.minZ && p.z < HALL.maxZ + 0.05;
    const k = reduced ? (inside ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (inside ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    const look = ctx.state === 'investigate' ? ctx.player : null;
    for (const [n, a] of Object.entries(cast)) { a.motion.update(dt, 0, {reducedMotion: reduced, look}); if (n === 'santa') { const r = a.object.userData.rig; for (const s of ['L', 'R']) { r.legs[s].hip.rotation.x = -1.45; r.legs[s].knee.rotation.x = 1.45; } } }
    for (const a of [...guests, ...street]) a.motion.update(dt, 0, {reducedMotion: reduced});
    // Adrian wants that box. Until the detective secures it, Marlowe keeps an eye on him.
    if (ctx.state === 'investigate' && found && toastFn && !found.has('watch')) { investigating += dt; if ((nudges === 0 && investigating > 28) || (nudges === 1 && investigating > 70)) { nudges++; toastFn(nudges === 1 ? 'Marlowe: Adrian has drifted over to the unwrapping table. He’s reaching for the watch box. Secure it.' : 'Marlowe: He’s back by the table, Detective. That box needs to be in your hands, not his.', 'chief'); } }
    if (!reduced) { const arr = snowGeo.attributes.position.array; for (let i = 0; i < flakes; i++) { arr[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.08); arr[i * 3] += Math.sin(t * 0.8 + i) * dt * 0.08; if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 8; } snowGeo.attributes.position.needsUpdate = true; }
  }
  return {
    root, sun, update, setPhotoMoment, setStage,
    setToast(fn) { toastFn = fn; },
    setFound(f) { found = f; },
    silence() {},
    containers: {parcel: {lid: parcelLid, closed: 0, open: -1.9}},
  };
}
