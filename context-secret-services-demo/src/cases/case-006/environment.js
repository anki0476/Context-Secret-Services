// Case 006 environment: fan night at the Orpheum, after the user's reference. An outdoor loading bay (brick,
// lockers, trolley), the lobby with the "WHO'S BEHIND THE MASK?" fan-theory wall, ticket desk and refreshments,
// the teal projection corridor (security camera, PROJECTION — STAFF ONLY, service hatch), the booth, the
// screening room (screen, stage, two performers), and the dressing room (bulb mirror, rack, mannequin).
// House style: bright and saturated, a wet street that catches the marquee. Roof lifts only when inside.
import * as THREE from 'three';
import {PLACES as P, WALLS, HALL, BAY, LOT, FLOOR_Y, DOOR_H} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, contact, fadesAtRuntime} from '../../environment/kit.js';
import * as Props from '../../environment/props.js';
import {puddleGeo} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, crowdModel, turnBone} from '../../characters/npc-models.js';

const C = {
  teal: 0x2f7f7a, tealDeep: 0x24605d, corridor: 0x4f8f8a, burgundy: 0x8f2f45, burgundyDark: 0x6e2234, brass: 0xe4b45c, cream: 0xfff3de,
  wood: 0xb4723f, woodDark: 0x7a4a2a, stucco: 0xe9d3b4, trim: 0xfff4e4, cut: 0x3b2a3a, brick: 0xa8553f, brickDark: 0x8a4434,
  concrete: 0xcfc7bd, wet: 0x5a607a, grass: 0x84c25a, grassDark: 0x6aa64a, soil: 0x6a4630, soilDark: 0x3e2a1f,
  dark: 0x2a2d3c, metal: 0xc4ccd4, white: 0xfbf8f2, gold: 0xffd46c, green: 0x2f6b3a, neon: 0x7dffb0, red: 0xc8243e,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildFanNight(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-006-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const m = c => mat(c);
  const dark = m(C.dark), metal = mat(C.metal, {metalness: 0.5, roughness: 0.35}), wood = m(C.wood), woodDark = m(C.woodDark), white = m(C.white), brass = mat(C.brass, {metalness: 0.55, roughness: 0.35}), cut = m(C.cut);

  // --- Evening after rain, still bright -------------------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a5ab0'); gr.addColorStop(0.5, '#a786c8'); gr.addColorStop(0.85, '#ffb08e'); gr.addColorStop(1, '#ffd2a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xdcb0c4, 32, 80);
  root.add(new THREE.HemisphereLight(0xd4c8ff, 0x8a7aa6, 1.05));
  const sun = new THREE.DirectionalLight(0xffc49a, 2.3); sun.position.set(-13, 11, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- Lot, wet street ----------------------------------------------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(C.soil), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(C.soilDark), 0, -1.45, lcz, {r: 0.1});
  for (let i = 0; i < 26; i++) { const side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (lw / 2 + 0.31) : (i * 1.7 % lw) - lw / 2; const z = side >= 2 ? (side === 2 ? 1 : -1) * (ld / 2 + 0.31) + lcz : (i * 1.3 % ld) - ld / 2 + lcz; W.blob(0.12 + (i % 3) * 0.05, m(i % 2 ? 0x8b8478 : 0xa59c8e), x, -0.4 - (i % 5) * 0.2, z, {sy: 0.6}); }
  W.box(lw + 0.6, 0.12, ld + 0.6, m(C.grass), 0, 0.02, lcz, {r: 0.06});
  W.box(lw + 0.4, 0.05, 2.1, mat(C.wet, {roughness: 0.15, metalness: 0.4}), 0, FLOOR_Y, 3.65, {r: 0.03}); // rain-wet pavement
  for (let i = 0; i < 8; i++) W.add(puddleGeo(0.3 + (i % 3) * 0.15, i * 2.1), mat(0x8fa2d8, {roughness: 0.05, metalness: 0.6}), -5.5 + i * 1.6, FLOOR_Y + 0.03, 3.3 + (i % 3) * 0.35, {rx: -Math.PI / 2}); // puddles
  // The street: worn wet asphalt with patches and cracks, granite kerbs, a gutter, markings, a zebra crossing
  {
    const RZ0 = LOT.maxZ + 1.35, RZ1 = RZ0 + 5.6, RY = -0.32, rcz = (RZ0 + RZ1) / 2;
    const asphalt = canvasTexture(512, 256, (g, w, h) => {
      g.fillStyle = '#5c5f78'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = (i * 7919) % 97; g.fillStyle = v < 30 ? 'rgba(30,32,50,.35)' : v < 60 ? 'rgba(120,124,150,.22)' : 'rgba(90,94,120,.25)'; g.fillRect((i * 131) % w, (i * 71 + i * i * 3) % h, 1 + (i % 3), 1 + (i % 2)); }
      for (const [x, y, pw, ph] of [[40, 30, 90, 50], [300, 150, 120, 60], [420, 20, 60, 40], [180, 190, 70, 45]]) { g.fillStyle = 'rgba(80,82,104,.45)'; g.fillRect(x, y, pw, ph); g.strokeStyle = 'rgba(45,46,62,.25)'; g.lineWidth = 2; g.strokeRect(x, y, pw, ph); } // repair patches
      g.strokeStyle = 'rgba(28,30,46,.7)'; g.lineWidth = 1.5;
      for (const c of [[[120, 120], [150, 135], [165, 128], [200, 150]], [[350, 60], [362, 90], [380, 96], [390, 130]], [[20, 200], [60, 210], [70, 240]]]) { g.beginPath(); g.moveTo(...c[0]); c.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); }
      const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,200,140,.10)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(160,190,255,.08)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    }, [5, 1]);
    W.box(44, 0.3, RZ1 - RZ0 + 0.4, mat(0xffffff, {map: asphalt, roughness: 0.38, metalness: 0.25}), 0, RY - 0.15, rcz, {r: 0.02});
    // gutters along both kerbs (darker, wetter)
    for (const z of [RZ0 + 0.18, RZ1 - 0.18]) W.box(44, 0.02, 0.32, mat(0x34364e, {roughness: 0.12, metalness: 0.5}), 0, RY + 0.01, z, {r: 0.005});
    // granite kerb stones (individual blocks), near and far side
    const kerbA = m(0xc9c2b8), kerbB = m(0xb8b1a8);
    for (const [z, zs] of [[RZ0 - 0.1, 1], [RZ1 + 0.1, -1]]) for (let i = 0; i < 44; i++) W.box(0.98, 0.36, 0.24, i % 3 ? kerbA : kerbB, -21.5 + i, RY + 0.06, z, {r: 0.04});
    // near pavement between the lot edge and the kerb (concrete slabs with joints)
    const slabs = canvasTexture(256, 128, (g, w, h) => { g.fillStyle = '#cfc7bd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(150,140,130,.25)' : 'rgba(255,255,255,.18)'; g.fillRect((i * 53) % w, (i * 29 + i * i) % h, 2, 2); } g.strokeStyle = 'rgba(120,110,100,.55)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, [11, 1]);
    W.box(44, 0.3, 1.25, mat(0xffffff, {map: slabs, roughness: 0.5, metalness: 0.08}), 0, -0.13, LOT.maxZ + 0.62, {r: 0.04});
    W.box(44, 0.3, 1.6, mat(0xffffff, {map: slabs, roughness: 0.5, metalness: 0.08}), 0, -0.13, RZ1 + 1.0, {r: 0.04});
    W.box(44, 0.14, 4, m(C.grassDark), 0, -0.22, RZ1 + 3.7, {r: 0.04});
    // markings: worn dashed centre line, solid edge lines, a zebra crossing outside the doors
    const paint = mat(0xf6f1e4, {roughness: 0.55}), yellow = mat(0xf2c64a, {roughness: 0.55});
    for (let x = -21; x < 22; x += 2.2) if (Math.abs(x + 3.15) > 2.7) W.box(1.2, 0.012, 0.13, paint, x, RY + 0.012, rcz, {r: 0.004});
    for (const z of [RZ0 + 0.48, RZ1 - 0.48]) { W.box(44, 0.012, 0.08, yellow, 0, RY + 0.012, z, {r: 0.003}); W.box(44, 0.012, 0.08, yellow, 0, RY + 0.012, z + (z < rcz ? 0.14 : -0.14), {r: 0.003}); }
    for (let k = 0; k < 7; k++) W.box(0.42, 0.014, RZ1 - RZ0 - 1.2, paint, -5.0 + k * 0.62, RY + 0.014, rcz, {r: 0.004});
    // storm drains, manholes, puddles catching the marquee
    const iron = mat(0x2a2b38, {roughness: 0.45, metalness: 0.7});
    for (const x of [-8.5, 2.2, 9.5]) { W.box(0.7, 0.03, 0.3, iron, x, RY + 0.02, RZ0 + 0.2, {r: 0.01}); for (let k = 0; k < 5; k++) W.box(0.04, 0.035, 0.26, mat(0x14151d), x - 0.24 + k * 0.12, RY + 0.025, RZ0 + 0.2, {r: 0.005}); }
    for (const x of [0.9, 6.8]) { W.cyl(0.38, 0.38, 0.03, iron, x, RY + 0.015, rcz + 1.1, {n: 24}); W.torus(0.3, 0.02, mat(0x3a3c4c, {metalness: 0.7, roughness: 0.4}), x, RY + 0.03, rcz + 1.1, {rx: Math.PI / 2}); }
    const pud = mat(0x9fb0e6, {roughness: 0.03, metalness: 0.75});
    for (const [x, z, r, sx] of [[-3.0, RZ0 + 0.7, 0.55, 2.2], [1.8, rcz - 0.6, 0.4, 1.6], [4.4, RZ0 + 0.5, 0.35, 2.6], [-7.0, rcz + 0.8, 0.5, 1.8], [8.2, RZ1 - 0.7, 0.45, 2.0]]) W.add(puddleGeo(r, x + z), pud, x, RY + 0.018, z, {rx: -Math.PI / 2, sx});
    // a bike rack and a fire hydrant on the pavement, and a parked delivery van at the far kerb
    const red = m(0xd8433f), van = m(0xf3efe6), vanTrim = m(C.teal), glass = mat(0x6f86b8, {roughness: 0.1, metalness: 0.4});
    W.cyl(0.12, 0.14, 0.45, red, 4.6, 0.25, LOT.maxZ + 0.75, {n: 14}); W.blob(0.12, red, 4.6, 0.5, LOT.maxZ + 0.75, {detail: 1}); W.cyl(0.05, 0.05, 0.36, red, 4.6, 0.32, LOT.maxZ + 0.75, {rz: Math.PI / 2, n: 8});
    for (let k = 0; k < 3; k++) W.torus(0.22, 0.025, m(0x8a93a3), -1.4 + k * 0.45, 0.22, LOT.maxZ + 0.75, {});
    const v = W.at(9.5, RY, RZ1 - 1.15);
    v.box(3.2, 1.35, 1.5, van, 0, 1.0, 0, {r: 0.18}); v.box(1.1, 0.95, 1.46, van, -2.0, 0.8, 0, {r: 0.2}); v.box(0.7, 0.5, 1.48, glass, -2.1, 1.05, 0, {r: 0.08}); v.box(3.22, 0.2, 1.52, vanTrim, 0, 0.62, 0, {r: 0.04});
    for (const wx of [-1.9, 1.1]) for (const wz of [-0.72, 0.72]) { v.cyl(0.3, 0.3, 0.2, mat(0x22232c, {roughness: 0.7}), wx, 0.3, wz, {rx: Math.PI / 2, n: 18}); v.cyl(0.14, 0.14, 0.22, m(0xc4ccd4), wx, 0.3, wz, {rx: Math.PI / 2, n: 12}); }
    v.box(0.12, 0.12, 0.3, glow(0xfff2c8, 1.4), -2.55, 0.7, -0.5, {r: 0.04}); v.box(0.12, 0.12, 0.3, glow(0xfff2c8, 1.4), -2.55, 0.7, 0.5, {r: 0.04});
  }
  for (const x of [-4.75, -2.75]) for (let k = 0; k < 3; k++) { const z = 2.9 + k * 0.6; W.cyl(0.05, 0.08, 0.8, brass, x, FLOOR_Y + 0.4, z, {n: 10}); W.blob(0.06, brass, x, FLOOR_Y + 0.82, z, {detail: 1}); if (k < 2) W.rod([x, FLOOR_Y + 0.72, z], [x, FLOOR_Y + 0.66, z + 0.6], 0.025, m(C.burgundy)); }

  // --- Floors ------------------------------------------------------------------------------------
  const checker = canvasTexture(128, 128, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#5fa79f' : '#f4ead6'; g.fillRect(x * w / 4, y * w / 4, w / 4, w / 4); } }, [7, 6]);
  const carpet = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#8f2f45'; g.fillRect(0, 0, w, w); g.fillStyle = '#a63b55'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 32 + 16, y * 32 + 16, 6, 0, Math.PI * 2); g.fill(); } }, [6, 5]);
  const planks = canvasTexture(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c88a52' : '#bd7f48'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#8e5a33'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); } }, [2, 2]);
  const conc = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#9fb3b0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(60,80,80,.3)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, w - 2); }, [4, 2]);
  const yard = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#6b6f80'; g.fillRect(0, 0, w, w); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(160,180,220,.18)'; g.fillRect((i * 37) % w, (i * 53) % w, 10, 4); } }, [3, 2]);
  const floor = (tex, x0, x1, z0, z1, y = FLOOR_Y + 0.004, o = {}) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.8, ...o})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, woodDark, 0, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(checker, -6.4, -0.8, -2.4, 2.6); floor(carpet, -0.8, 1.0, -2.4, 2.6, FLOOR_Y + 0.005); floor(carpet, 1.0, 6.4, -2.4, 2.6, FLOOR_Y + 0.005);
  floor(yard, BAY.minX, BAY.maxX, BAY.minZ, BAY.maxZ, FLOOR_Y + 0.006, {roughness: 0.2, metalness: 0.35}); floor(conc, -2.4, 1.6, -4.95, -2.4, FLOOR_Y + 0.006);
  floor(planks, 1.6, 4.2, -4.95, -2.4, FLOOR_Y + 0.006); floor(planks, 4.2, 6.4, -4.95, -2.4, FLOOR_Y + 0.006);

  // --- Walls -------------------------------------------------------------------------------------
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX) || (x0 === x1 && x0 === BAY.maxX) || (z0 === z1 && z0 === BAY.maxZ && x1 <= BAY.maxX + 0.2);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = isTall(w) ? HALL.backWallH : HALL.wallH;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, isOuter(w) ? m(C.stucco) : m(0xf4e6d0), cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  const panel = (x, z, w, h, c, y0 = 0, side = false) => W.box(side ? 0.04 : w, h, side ? w : 0.04, m(c), x, FLOOR_Y + y0 + h / 2, z, {r: 0.01});
  // loading bay: brick on the tall back and west walls
  panel(-4.4, HALL.minZ + 0.12, 4.0, 3.3, C.brick, 0.05); panel(HALL.minX + 0.12, -3.7, 2.5, 3.3, C.brick, 0.05, true);
  for (let r = 0; r < 14; r++) W.box(4.0, 0.02, 0.05, m(C.brickDark), -4.4, FLOOR_Y + 0.25 + r * 0.24, HALL.minZ + 0.145);
  // lobby: wood panelling on the tall west wall; corridor teal; booth and dressing warm
  panel(HALL.minX + 0.12, 0.1, 4.9, 3.3, C.woodDark, 0.05, true); panel(HALL.minX + 0.13, 0.1, 4.9, 0.08, C.brass, 2.2, true);
  panel(-0.4, HALL.minZ + 0.12, 4.0, 3.3, C.corridor, 0.05); panel(-0.4, HALL.minZ + 0.125, 4.0, 0.9, C.tealDeep, 0.05); panel(-0.4, HALL.minZ + 0.13, 4.0, 0.08, C.brass, 0.95);
  panel(2.9, HALL.minZ + 0.12, 2.5, 3.3, 0xf2c9a0, 0.05); panel(5.3, HALL.minZ + 0.12, 2.1, 3.3, 0xf0d8b8, 0.05);

  // --- Lobby: the fan-theory wall, ticket desk, refreshments --------------------------------------------
  const neonSign = label('WHO’S BEHIND THE MASK?', {w: 2.2, h: 0.36, bg: '#123a2a', fg: '#7dffb0', size: 0.55, radius: 0.15, emissive: 1.0});
  neonSign.position.set(HALL.minX + 0.16, FLOOR_Y + 2.9, -0.6); neonSign.rotation.y = Math.PI / 2; root.add(neonSign);
  const maskPoster = label('?', {w: 0.75, h: 1.0, bg: '#1f1a24', fg: '#8f979f', size: 0.9, radius: 0.04, family: '"Young Serif", Georgia, serif', weight: 400});
  maskPoster.position.set(HALL.minX + 0.165, FLOOR_Y + 1.85, -0.6); maskPoster.rotation.y = Math.PI / 2; root.add(maskPoster);
  for (const [z, l] of [[-1.7, 'A'], [0.5, 'B']]) { W.box(0.04, 1.0, 1.1, m(0xb98a55), HALL.minX + 0.15, FLOOR_Y + 1.85, z, {r: 0.02}); const eye = label(`EYES ${l}\n◉ ◉\n?`, {w: 0.9, h: 0.8, bg: '#fff3de', fg: '#3a3340', size: 0.42, radius: 0.04}); eye.position.set(HALL.minX + 0.18, FLOOR_Y + 1.85, z); eye.rotation.y = Math.PI / 2; root.add(eye); }
  for (const [a, b] of [[[-1.4, 2.2], [-0.6, 1.6]], [[0.2, 2.1], [-0.6, 1.6]], [[-1.5, 1.5], [0.3, 1.5]]]) W.rod([HALL.minX + 0.2, FLOOR_Y + a[1], a[0]], [HALL.minX + 0.2, FLOOR_Y + b[1], b[0]], 0.008, m(C.red)); // red strings
  point(0x7dffb0, 2.5, 4, HALL.minX + 0.9, FLOOR_Y + 2.6, -0.6);
  const DK = P.desk; W.cyl(0.6, 0.65, 0.95, m(C.woodDark), DK.x, FLOOR_Y + 0.48, DK.z, {n: 24}); W.cyl(0.66, 0.66, 0.06, brass, DK.x, FLOOR_Y + 0.98, DK.z, {n: 24});
  W.box(0.34, 0.24, 0.04, dark, DK.x - 0.35, FLOOR_Y + 1.18, DK.z - 0.2, {r: 0.02, ry: 0.4}); W.box(0.3, 0.19, 0.01, glow(0x9fb4ff, 0.9), DK.x - 0.34, FLOOR_Y + 1.18, DK.z - 0.17, {ry: 0.4}); // CCTV monitor
  W.box(0.3, 0.02, 0.22, m(0x9aa3b8), DK.x + 0.35, FLOOR_Y + 1.03, DK.z + 0.1, {r: 0.01}); W.box(0.28, 0.18, 0.01, glow(0xdfe8ff, 0.8), DK.x + 0.35, FLOOR_Y + 1.14, DK.z, {rx: -0.25}); // laptop
  W.blob(0.06, brass, DK.x, FLOOR_Y + 1.05, DK.z + 0.35, {sy: 0.6});
  const SN = P.snacks, sn = W.at(SN.x, FLOOR_Y, SN.z); sn.box(SN.w, 0.9, 0.55, m(0xdcd3c3), 0, 0.45, 0, {r: 0.04}); sn.box(SN.w + 0.04, 0.05, 0.6, brass, 0, 0.92, 0, {r: 0.02});
  const pm = sn.at(-0.35, 0.95, 0); pm.box(0.38, 0.5, 0.32, m(C.red), 0, 0.25, 0, {r: 0.04}); pm.box(0.3, 0.3, 0.33, glow(0xfff0a0, 0.8), 0, 0.27, 0, {r: 0.02});
  sn.box(0.26, 0.36, 0.26, dark, 0.4, 1.13, 0, {r: 0.04});
  W.box(0.6, 0.28, 0.3, m(0x8f2f45), -0.9 - 0.45, FLOOR_Y + 0.14, 1.0, {r: 0.1}); W.add(new THREE.SphereGeometry(0.16, 14, 10), mat(0xe07a2e, {roughness: 0.65}), -1.0, FLOOR_Y + 0.16, 0.65); // duffel and a basketball
  point(0xffd09a, 4, 8, -3.6, FLOOR_Y + 2.6, 0.3);

  // --- Side corridor + exit ---------------------------------------------------------------------------
  for (const x of [-0.8, 1.0]) W.box(0.14, DOOR_H, 0.24, m(C.burgundyDark), x, FLOOR_Y + DOOR_H / 2, HALL.maxZ, {r: 0.02});
  W.cyl(0.2, 0.18, 0.55, m(0x6f7a8c), 1.55, FLOOR_Y + 0.28, 3.15, {n: 14});

  // --- Screening room: seats, stage with screen, mic, marks, rehearsal camera --------------------------------
  const seat = (x, z) => { const s = W.at(x, FLOOR_Y, z, Math.PI / 2); s.box(0.42, 0.12, 0.42, m(C.burgundy), 0, 0.4, 0, {r: 0.05}); s.box(0.42, 0.5, 0.1, m(C.burgundyDark), 0, 0.68, -0.2, {r: 0.04}); for (const k of [-1, 1]) s.box(0.06, 0.45, 0.4, dark, k * 0.23, 0.32, 0, {r: 0.02}); };
  for (const x of [2.2, 2.95, 3.7]) { for (let z = -1.75; z <= -0.45; z += 0.47) seat(x, z); for (let z = 1.05; z <= 2.0; z += 0.47) seat(x, z); }
  for (let i = 0; i < 6; i++) W.box(0.06, 0.04, 0.06, glow(0xffc070, 1.6), 1.85, FLOOR_Y + 0.04, -1.8 + i * 0.75); // aisle lights
  const ST = P.stage; W.box(ST.w, ST.h, ST.d, m(C.woodDark), ST.x, FLOOR_Y + ST.h / 2, ST.z, {r: 0.04}); W.box(ST.w + 0.04, 0.04, ST.d + 0.04, m(0xc88a52), ST.x, FLOOR_Y + ST.h + 0.02, ST.z, {r: 0.02});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.7), new THREE.MeshStandardMaterial({color: 0xdfe4ea, emissive: 0xc8d0dc, emissiveIntensity: 0.35})); screen.position.set(HALL.maxX - 0.13, FLOOR_Y + 2.05, ST.z); screen.rotation.y = -Math.PI / 2; root.add(screen);
  for (const z of [ST.z - 1.75, ST.z + 1.75]) for (let k = 0; k < 3; k++) W.box(0.1, 2.9, 0.18, m(k % 2 ? C.burgundy : C.burgundyDark), HALL.maxX - 0.2, FLOOR_Y + 1.6, z + (z < ST.z ? -k * 0.16 : k * 0.16), {r: 0.04});
  const mic = W.at(ST.x - 0.4, FLOOR_Y + ST.h, P.jonah.z - 0.35); mic.cyl(0.12, 0.14, 0.03, dark, 0, 0.02, 0); mic.rod([0, 0, 0], [0, 1.2, 0], 0.015, dark); mic.blob(0.05, metal, 0, 1.25, 0.03);
  for (const z of [P.cal.z, P.jonah.z]) { W.box(0.3, 0.005, 0.05, m(C.gold), ST.x - 0.1, FLOOR_Y + ST.h + 0.045, z); W.box(0.05, 0.005, 0.3, m(C.gold), ST.x - 0.1, FLOOR_Y + ST.h + 0.045, z); }
  W.box(0.5, 0.75, 0.42, dark, ST.x + 0.3, FLOOR_Y + ST.h + 0.38, ST.z - 1.4, {r: 0.05});
  const TR = P.tripod, tr = W.at(TR.x, FLOOR_Y, TR.z, -0.9); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; tr.rod([Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [0, 1.25, 0], 0.02, dark); } tr.box(0.42, 0.28, 0.26, dark, 0, 1.4, 0, {r: 0.04}); tr.box(0.26, 0.18, 0.02, glow(0x9fb4ff, 0.9), 0, 1.66, -0.08, {rx: 0.3});
  point(0xffd0a0, 3.5, 7, 3.0, FLOOR_Y + 2.6, 0.2); point(0xdfe8ff, 2.5, 5, ST.x - 0.8, FLOOR_Y + 2.0, ST.z);

  // --- Projection corridor: teal light, security camera, staff-only door, spill, hatch ---------------------
  point(0x6fe8ff, 3.5, 6, -0.3, FLOOR_Y + 2.7, -3.6); // the teal corridor light (why the eye slits look pale blue)
  for (const x of [-1.6, 0.6]) W.box(1.2, 0.07, 0.07, glow(0xbff4ff, 2.0), x, FLOOR_Y + 3.0, HALL.minZ + 0.18, {r: 0.03});
  const SC = P.secCam; W.box(0.12, 0.12, 0.3, m(0xd7dde3), SC.x, FLOOR_Y + 3.0, SC.z + 0.25, {r: 0.03, rx: -0.4, ry: 0.6}); W.blob(0.04, glow(C.red, 2), SC.x + 0.05, FLOOR_Y + 3.02, SC.z + 0.42, {detail: 1});
  for (const z of [-4.4, -2.4]) W.box(0.24, DOOR_H, 0.14, m(C.tealDeep), 1.6, FLOOR_Y + DOOR_H / 2, z + (z < -3 ? 0.07 : -0.07), {r: 0.02});
  const staff = label('PROJECTION\nSTAFF ONLY', {w: 0.6, h: 0.28, bg: '#fff3de', fg: '#2a2d3c', size: 0.42, radius: 0.04}); staff.position.set(1.48, FLOOR_Y + 2.2, -3.4); staff.rotation.y = -Math.PI / 2; root.add(staff);
  const door = W.at(1.55, FLOOR_Y, -4.62, Math.PI); // folded flat against the corridor wall door.box(1.3, DOOR_H - 0.1, 0.06, m(C.corridor), 0.65, (DOOR_H - 0.1) / 2, 0, {r: 0.03}); // standing open
  const SP = P.spill; W.add(new THREE.CircleGeometry(0.45, 20), mat(0xf4f1ea, {roughness: 1}), SP.x, FLOOR_Y + 0.012, SP.z, {rx: -Math.PI / 2, s: [1.3, 0.8, 1]});
  for (let i = 0; i < 14; i++) W.box(0.1, 0.004, i % 3 === 0 ? 0.015 : 0.03, m(0xe9e5dc), SP.x - 0.3 - i * 0.24, FLOOR_Y + 0.013, SP.z + 0.05 + i * 0.03, {ry: 0.12}); // wheel track toward the bay door
  const MP = P.mop; W.cyl(0.18, 0.15, 0.3, m(C.gold), MP.x, FLOOR_Y + 0.15, MP.z, {n: 14}); W.rod([MP.x + 0.05, FLOOR_Y + 0.25, MP.z], [MP.x - 0.1, FLOOR_Y + 1.6, MP.z - 0.2], 0.022, wood);
  const HT = P.hatch; W.box(0.24, 0.7, 0.9, m(0x6f7a8c), -2.4, FLOOR_Y + 1.15, HT.z + 0.15, {r: 0.03}); W.box(0.26, 0.5, 0.7, mat(0x9fb0b4, {roughness: 0.3}), -2.4, FLOOR_Y + 1.15, HT.z + 0.15); W.box(0.06, 0.18, 0.04, m(C.green), -2.27, FLOOR_Y + 1.42, HT.z - 0.25, {rz: 0.4}); // fabric caught in the hinge
  for (const z of [-4.5, -2.7]) W.box(0.24, DOOR_H, 0.14, m(0x6f7a8c), -2.4, FLOOR_Y + DOOR_H / 2, z, {r: 0.02});

  // --- Booth: projector at the window, archive cabinet, AV cupboard, reels ----------------------------------
  W.box(1.8, 0.8, 0.06, mat(0xbfe9f2, {transparent: true, opacity: 0.35, roughness: 0.05}), 2.9, FLOOR_Y + 1.7, -2.4, {r: 0.02}); W.box(1.9, 0.1, 0.24, m(C.trim), 2.9, FLOOR_Y + 2.15, -2.4, {r: 0.02});
  const PJ = P.projector, pj = W.at(PJ.x, FLOOR_Y, PJ.z); pj.box(0.5, 0.9, 0.45, dark, 0, 0.45, 0, {r: 0.04}); pj.box(0.56, 0.36, 0.4, m(0x4a4f5c), 0, 1.08, 0, {r: 0.05}); for (const z of [-0.18, 0.18]) pj.cyl(0.24, 0.24, 0.05, metal, 0, 1.5, z, {rx: Math.PI / 2, n: 24});
  point(0xdff0ff, 2.5, 4, 2.9, FLOOR_Y + 2.4, -3.4);
  const cabinet = (x, z, label$, empty) => { const c = W.at(x, FLOOR_Y, z); c.box(0.8, 1.6, 0.5, m(0x5a3a2a), 0, 0.8, 0, {r: 0.03}); for (let k = 0; k < 4; k++) c.box(0.7, 0.3, 0.04, m(k === empty ? 0x1a1310 : 0xc4ccd4), 0, 0.3 + k * 0.36, 0.25, {r: 0.02}); const l = label(label$, {w: 0.5, h: 0.12, bg: '#fff3de', fg: '#3a3340', size: 0.6, radius: 0.15}); l.position.set(x, FLOOR_Y + 1.7, z + 0.26); root.add(l); };
  cabinet(P.archive.x, P.archive.z, 'ARCHIVE', 2); cabinet(P.av.x, P.av.z, 'AV CASES', 1);
  for (let k = 0; k < 4; k++) W.cyl(0.18, 0.18, 0.04, metal, 2.0 + k * 0.42, FLOOR_Y + 2.35, HALL.minZ + 0.2, {rx: Math.PI / 2, n: 20});

  // --- Dressing room: bulb mirror, rack of costumes, mannequin with an eye insert -------------------------
  const MI = P.mirror, mi = W.at(MI.x, FLOOR_Y, MI.z); mi.box(1.0, 0.08, 0.45, wood, 0, 0.76, 0.05, {r: 0.02}); for (const s of [-1, 1]) mi.box(0.07, 0.74, 0.42, woodDark, s * 0.46, 0.37, 0.05);
  mi.box(0.85, 0.75, 0.04, mat(0xdff4ff, {roughness: 0.05, metalness: 0.4}), 0, 1.38, -0.18); const bulb = glow(0xfff0c0, 2.0); for (let k = 0; k < 6; k++) mi.blob(0.04, bulb, -0.42 + k * 0.168, 1.82, -0.15, {detail: 1}); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) mi.blob(0.04, bulb, s * 0.47, 1.05 + k * 0.24, -0.15, {detail: 1});
  point(0xffe0b0, 3, 4, MI.x, FLOOR_Y + 1.8, MI.z + 0.6);
  const RK = P.rack, rk = W.at(RK.x, FLOOR_Y, RK.z, Math.PI / 2); rk.rod([-0.6, 0, 0], [-0.6, 1.8, 0], 0.025, metal); rk.rod([0.6, 0, 0], [0.6, 1.8, 0], 0.025, metal); rk.rod([-0.65, 1.8, 0], [0.65, 1.8, 0], 0.02, metal);
  const cloakHang = (x, extra) => { rk.box(0.38, 1.05, 0.12, m(C.green), x, 1.2, 0.05, {r: 0.06}); rk.box(0.4, 0.2, 0.14, m(C.green), x, 1.68, 0.05, {r: 0.06}); extra?.(x); };
  cloakHang(-0.4, x => { rk.blob(0.1, m(0x8a929c), x - 0.16, 1.72, 0.08, {sy: 0.6}); rk.blob(0.1, m(0x8a929c), x + 0.16, 1.72, 0.08, {sy: 0.6}); }); // Cal's shoulder plates
  cloakHang(0.0, x => rk.box(0.12, 0.1, 0.02, m(0x3f6b3a), x + 0.08, 1.3, 0.12)); // Jonah's stitched repair
  rk.box(0.36, 0.85, 0.12, m(0x3f7b46), 0.42, 1.3, 0.05, {r: 0.06}); rk.box(0.12, 0.1, 0.02, m(0xefe7da), 0.5, 1.68, 0.12); // the spare, torn at the collar
  const BU = P.bust; W.cyl(0.04, 0.12, 1.2, dark, BU.x, FLOOR_Y + 0.6, BU.z, {n: 10}); W.blob(0.2, m(0xe8dcc6), BU.x, FLOOR_Y + 1.35, BU.z, {sy: 1.1}); W.blob(0.05, m(0x9aa0a8), BU.x + 0.06, FLOOR_Y + 1.4, BU.z + 0.17, {detail: 1});
  W.cyl(0.05, 0.07, 0.25, dark, BU.x + 0.4, FLOOR_Y + 0.9, BU.z + 0.05); W.cone(0.1, 0.14, glow(0x6fe8ff, 1.4), BU.x + 0.38, FLOOR_Y + 1.1, BU.z + 0.12, {n: 12}); // the teal gel lamp

  // --- Loading bay: lockers, transit locker (a container), trolley, ramp, camera, awning ------------------
  W.box(2.4, 0.08, 1.0, m(0x3a4250), -3.4, FLOOR_Y + 2.7, -2.95, {r: 0.03, rx: 0.2}); // awning over the service door
  W.box(0.2, 0.12, 0.1, glow(0xfff0c0, 1.6), -2.55, FLOOR_Y + 2.45, -3.6, {r: 0.03}); point(0xfff0c0, 2.5, 5, -3.6, FLOOR_Y + 2.4, -3.4);
  const LK = P.lockers; Props.lockerBank(W.at(LK.x, FLOOR_Y, LK.z), {n: 3, w: 0.34, h: 1.8, color: 0x8a96a8});
  const TL = P.locker; const lockG = group(root, TL.x, FLOOR_Y, TL.z);
  live(lockG, rbox(0.9, 0.7, 0.6, 0.04), m(0x9aa3b8), 0, 0.35, 0); live(lockG, new THREE.BoxGeometry(0.8, 0.02, 0.5), m(0x3a4250), 0, 0.69, 0);
  live(lockG, rbox(0.62, 0.22, 0.36, 0.03), m(C.green), 0, 0.6, 0); live(lockG, rbox(0.42, 0.14, 0.26, 0.02), m(0xc4ccd4), 0, 0.72, 0.02); // the cloak-wrapped silver case
  const lockLid = group(lockG, 0, 0.7, -0.3); live(lockLid, rbox(0.92, 0.07, 0.62, 0.03), m(0x8a96a8), 0, 0.03, 0.3); const tag = label('COLLECT 20:30', {w: 0.36, h: 0.1, bg: '#ffd46c', fg: '#2c3140', size: 0.6, radius: 0.2}); tag.position.set(0, 0.07, 0.62); tag.rotation.x = -0.05; lockLid.add(tag);
  const TY = P.trolley, ty = W.at(TY.x, FLOOR_Y, TY.z, 0.3); ty.box(0.9, 0.06, 0.6, m(0x4a6b8c), 0, 0.2, 0, {r: 0.02}); ty.rod([-0.45, 0.2, -0.25], [-0.55, 1.0, -0.25], 0.02, metal); ty.rod([-0.45, 0.2, 0.25], [-0.55, 1.0, 0.25], 0.02, metal); for (const [x, z] of [[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]]) ty.cyl(0.07, 0.07, 0.05, dark, x, 0.07, z, {rx: Math.PI / 2, n: 10});
  ty.blob(0.03, m(0xf4f1ea), 0.35, 0.07, 0.28, {detail: 1});
  W.box(0.9, 0.12, 1.1, m(0x8a96a8), -5.9, FLOOR_Y + 0.06, -2.95, {r: 0.02, rx: 0.12}); // ramp
  const LC = P.loadCam; W.box(0.14, 0.12, 0.3, m(0xd7dde3), LC.x, FLOOR_Y + 2.6, LC.z, {r: 0.03, rx: -0.4, ry: Math.PI / 2 - 0.5}); W.blob(0.04, glow(C.red, 2), LC.x + 0.15, FLOOR_Y + 2.6, LC.z, {detail: 1});
  for (const [x, z] of [[-3.3, -4.55], [-2.9, -4.5]]) { W.box(0.6, 0.45, 0.42, m(0x2c3140), x, FLOOR_Y + 0.23, z, {r: 0.04}); W.box(0.62, 0.04, 0.44, metal, x, FLOOR_Y + 0.44, z, {r: 0.02}); }

  // --- Outside: neighbourhood (plain roofs), street lamps -------------------------------------------------
  const lit = glow(0xffd28a, 0.9), coping = m(0xf3e3c8);
  const terrace = (x0, x1, z0, z1, top, c) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.18}); W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1}); W.box(w - 0.5, 0.06, d - 0.5, m(0x9a95a8), cx, top + 0.17, cz, {r: 0.03});
    let k = 0; for (let y = base + 1.4; y < top - 0.6; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.7) W.box(0.9, 1.0, 0.08, (k++ % 3) ? lit : mat(0x3b4a8f, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03}); };
  terrace(-19, -8, -9, 4.5, 2.4, 0xc9a4d8); terrace(8.2, 19, -9, 4.0, 1.6, 0xf2b7a0);
  [[-17, -10.5, 5.0, 0xa9b9de], [-10.5, -4, 6.6, 0xf0c9a8], [-4, 2.5, 5.4, 0x97c3c8], [2.5, 9, 6.9, 0xe6a7a5], [9, 16, 5.2, 0xb7aee2]].forEach(([x0, x1, top, c], k) => terrace(x0, x1, -20, -9.6 - (k % 2) * 1.0, top, c));
  W.box(60, 0.4, 40, m(C.grassDark), 0, -1.2, -6);
  for (const x of [-6.0, 5.6]) { W.cyl(0.05, 0.06, 4, dark, x, 2, LOT.maxZ + 1.3); W.box(0.5, 0.12, 0.25, glow(0xffe0a8, 1.6), x + 0.2, 4.0, LOT.maxZ + 1.3, {r: 0.04}); }

  // --- Roof (two blocks; the loading bay stays open), full-height outer walls, marquee -----------------------
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, FZ = HALL.maxZ, RX = HALL.maxX;
  const uStucco = own(C.stucco);
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uStucco, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, FZ, -4.6, FZ); upWall(-2.9, FZ, -0.8, FZ); upWall(1.0, FZ, RX, FZ); upWall(-4.6, FZ, -2.9, FZ, lintel); upWall(-0.8, FZ, 1.0, FZ, lintel); upWall(RX, HALL.minZ, RX, FZ);
  upWall(BAY.minX, BAY.maxZ, BAY.maxX, BAY.maxZ); upWall(BAY.maxX, BAY.minZ, BAY.maxX, BAY.maxZ);
  UW.box(HALL.maxX - HALL.minX + 0.26, 0.14, 0.26, own(C.burgundy), 0, upH - 0.2, FZ, {r: 0.03});
  UB.flush(upperG);
  const marquee = group(upperG, -3.75, lintel + 0.35, FZ + 0.55);
  live(marquee, rbox(2.6, 0.7, 0.9, 0.06), own(0x2a2730), 0, 0, 0); live(marquee, rbox(2.7, 0.08, 0.95, 0.03), own(C.brass, {metalness: 0.5, roughness: 0.35}), 0, 0.38, 0);
  const mq1 = label('THE ORPHEUM', {w: 2.3, h: 0.36, bg: '#1f1a24', fg: '#ffd46c', size: 0.72, radius: 0.1, family: '"Young Serif", Georgia, serif', weight: 400, emissive: 0.9}); mq1.position.set(0, 0.12, 0.46); marquee.add(mq1);
  const mq2 = label('FAN SCREENING TONIGHT', {w: 2.3, h: 0.22, bg: '#fff4e4', fg: '#3a3340', size: 0.7, radius: 0.1, emissive: 0.5}); mq2.position.set(0, -0.2, 0.46); marquee.add(mq2);
  const bulbs = []; for (let k = 0; k < 16; k++) bulbs.push(live(marquee, new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({color: 0xfff0c0, emissive: 0xffd28a, emissiveIntensity: 1.6}), -1.25 + k * (2.5 / 15), -0.38, 0.47));
  point(0xffd28a, 3, 5, -3.75, FLOOR_Y + DOOR_H + 0.2, FZ + 1.3);
  // ----- The rooftop: an art-deco cinema roof, wet after rain ------------------------------------------
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25;
  const gravel = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#8f8a9e'; g.fillRect(0, 0, w, w); for (let i = 0; i < 700; i++) { g.fillStyle = ['#7d788c', '#a29db0', '#6f6a7e', '#b3aec0'][i % 4]; g.fillRect((i * 37) % w, (i * 53 + i * i) % w, 2 + (i % 3), 2); } }, [5, 5]);
  const deck = own(0xffffff, {map: gravel, roughness: 0.95}), copeR = own(0xf4e2c4), brickR = own(C.brick), plum = own(0x3b2a4a), brassR = own(C.brass, {metalness: 0.55, roughness: 0.35}), steel = own(0x7d8796, {metalness: 0.5, roughness: 0.4}), darkR = own(C.dark);
  const block = (x0, x1, z0, z1) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    RW.box(w, 0.24, d, own(C.trim), cx, y0 + 0.12, cz, {r: 0.05});
    RW.box(w - 0.5, 0.05, d - 0.5, deck, cx, y0 + 0.265, cz, {r: 0.02});
    // brick parapet with cream deco copeR, a burgundy band, and stepped pylons at the corners
    for (const [pw, pd, px, pz] of [[w, 0.22, cx, z0 + 0.11], [w, 0.22, cx, z1 - 0.11], [0.22, d, x0 + 0.11, cz], [0.22, d, x1 - 0.11, cz]]) {
      RW.box(pw, 0.42, pd, brickR, px, y0 + 0.45, pz, {r: 0.03}); RW.box(pw + 0.04, 0.07, pd + 0.06, copeR, px, y0 + 0.69, pz, {r: 0.02}); RW.box(pw + 0.01, 0.06, pd + 0.01, own(C.burgundy), px, y0 + 0.36, pz);
    }
    for (const [px, pz] of [[x0 + 0.18, z0 + 0.18], [x1 - 0.18, z0 + 0.18], [x0 + 0.18, z1 - 0.18], [x1 - 0.18, z1 - 0.18]]) {
      RW.box(0.5, 0.75, 0.5, brickR, px, y0 + 0.62, pz, {r: 0.04}); RW.box(0.42, 0.18, 0.42, copeR, px, y0 + 1.08, pz, {r: 0.03}); RW.box(0.28, 0.16, 0.28, copeR, px, y0 + 1.25, pz, {r: 0.03}); RW.blob(0.07, brassR, px, y0 + 1.37, pz, {detail: 1});
    }
  };
  block(HALL.minX - o, HALL.maxX + o, BAY.maxZ, HALL.maxZ + o);           // front block (lobby, corridor, screening room)
  block(BAY.maxX, HALL.maxX + o, HALL.minZ - o, BAY.maxZ + 0.2);          // back block (corridor, booth, dressing)


  // rain puddles on the deck
  const puddle = own(0x9fb0e0, {roughness: 0.05, metalness: 0.6});
  for (const [x, z, r] of [[-4.6, 0.8, 0.5], [-1.5, -1.2, 0.35], [0.8, 1.6, 0.42], [3.6, -3.6, 0.38], [5.4, -0.4, 0.3]]) RW.add(puddleGeo(r, x * 3 + z), puddle, x, y0 + 0.295, z, {rx: -Math.PI / 2, sx: 1.4});
  // roof access hut with a door, a lamp and a little awning
  const hut = RW.at(-4.6, y0 + 0.27, -1.3);
  hut.box(1.3, 1.2, 1.0, own(C.stucco), 0, 0.6, 0, {r: 0.05}); hut.box(1.45, 0.12, 1.15, copeR, 0, 1.26, 0, {r: 0.03});
  hut.box(0.55, 0.95, 0.05, own(C.tealDeep), 0.2, 0.48, 0.51, {r: 0.02}); hut.blob(0.03, brassR, 0.38, 0.48, 0.55, {detail: 1});
  hut.box(0.75, 0.05, 0.4, own(C.burgundy), 0.2, 1.05, 0.68, {rx: 0.25, r: 0.02}); hut.box(0.12, 0.12, 0.08, own(0xfff0c0, {emissive: 0xffd28a, emissiveIntensity: 1.5}), -0.35, 0.95, 0.53, {r: 0.03});
  // a water tank on legs (very much a city cinema)
  const tank = RW.at(-2.9, y0 + 0.27, 1.3);
  for (const [lx, lz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) tank.rod([lx, 0, lz], [lx * 0.8, 0.8, lz * 0.8], 0.04, steel);
  tank.cyl(0.55, 0.55, 0.85, own(0xa8774e), 0, 1.25, 0, {n: 20}); for (const y of [0.95, 1.25, 1.55]) tank.torus(0.56, 0.025, steel, 0, y, 0, {rx: Math.PI / 2}); tank.cone(0.6, 0.35, own(0x6a4a36), 0, 1.85, 0, {n: 20});
  // HVAC units with spinning fans, ducting, vent stacks, a skylight over the auditorium, a satellite dish
  const fanBlades = [];
  for (const [x, z] of [[1.0, -3.6], [5.3, -3.7]]) {
    const u = RW.at(x, y0 + 0.27, z); u.box(1.1, 0.55, 0.8, own(0xc4ccd4), 0, 0.28, 0, {r: 0.05}); for (let k = 0; k < 6; k++) u.box(0.02, 0.4, 0.82, steel, -0.45 + k * 0.18, 0.28, 0); u.cyl(0.3, 0.3, 0.06, darkR, 0.0, 0.58, 0, {n: 20}); u.torus(0.3, 0.02, steel, 0.0, 0.61, 0, {rx: Math.PI / 2});
    const fan = group(roofG, x, y0 + 0.27 + 0.62, z); for (let k = 0; k < 4; k++) live(fan, new THREE.BoxGeometry(0.26, 0.015, 0.08), steel, Math.cos(k * Math.PI / 2) * 0.13, 0, Math.sin(k * Math.PI / 2) * 0.13, {ry: -k * Math.PI / 2}); fanBlades.push(fan);
  }
  RW.box(2.6, 0.32, 0.32, steel, 3.15, y0 + 0.45, -3.65, {r: 0.06}); RW.box(0.32, 0.32, 1.1, steel, 1.0, y0 + 0.45, -2.95, {r: 0.06}); // duct run
  for (const [x, z] of [[-0.5, -3.9], [2.6, -4.4], [-5.6, 1.9]]) { RW.cyl(0.08, 0.08, 0.7, steel, x, y0 + 0.6, z, {n: 12}); RW.cone(0.16, 0.14, steel, x, y0 + 1.0, z, {n: 12}); }
  const sky = RW.at(3.0, y0 + 0.27, 0.0); sky.box(2.0, 0.22, 1.3, copeR, 0, 0.11, 0, {r: 0.04});
  for (let k = 0; k < 4; k++) sky.box(0.44, 0.04, 1.2, own(0xbfe9f2, {roughness: 0.08, metalness: 0.2, emissive: 0x6fa8c8, emissiveIntensity: 0.25}), -0.72 + k * 0.48, 0.3, 0, {rz: k % 2 ? -0.22 : 0.22, r: 0.01});
  const dish = RW.at(5.6, y0 + 0.27, 1.5, -0.6); dish.rod([0, 0, 0], [0, 0.55, 0], 0.03, steel); dish.lathe([[0.0, 0], [0.22, 0.05], [0.34, 0.15]], own(0xe8ecf0), 0, 0.55, 0, {rx: -0.9, n: 20});
  // cables across the deck
  RW.rod([-4.0, y0 + 0.3, -0.8], [1.0, y0 + 0.3, -3.2], 0.018, darkR); RW.rod([1.6, y0 + 0.3, -3.3], [3.0, y0 + 0.3, 1.5], 0.018, darkR);

  // ----- The fan-night sign: an art-deco marquee board on a steel truss --------------------------------
  const SX = 3.35, SZ = HALL.maxZ - 0.15, SY = y0 + 0.27;
  const sg = RW.at(SX, SY, SZ);
  for (const lx of [-1.75, -0.6, 0.6, 1.75]) { sg.rod([lx, 0, -0.35], [lx, 1.05, -0.05], 0.04, steel); sg.rod([lx, 0, 0.1], [lx, 1.05, -0.05], 0.04, steel); }  // truss legs
  sg.rod([-1.75, 0.5, -0.12], [1.75, 0.5, -0.12], 0.03, steel); sg.rod([-1.75, 0.5, -0.12], [-0.6, 1.0, -0.06], 0.025, steel); sg.rod([0.6, 1.0, -0.06], [1.75, 0.5, -0.12], 0.025, steel);
  sg.box(4.0, 1.45, 0.16, plum, 0, 1.75, 0, {r: 0.06});                       // the board
  sg.box(4.12, 0.08, 0.2, brassR, 0, 2.5, 0, {r: 0.03}); sg.box(4.12, 0.08, 0.2, brassR, 0, 1.0, 0, {r: 0.03});
  sg.box(0.08, 1.58, 0.2, brassR, -2.04, 1.75, 0, {r: 0.03}); sg.box(0.08, 1.58, 0.2, brassR, 2.04, 1.75, 0, {r: 0.03});
  sg.add(new THREE.CircleGeometry(0.78, 28, 0, Math.PI), plum, 0, 2.52, -0.02); sg.add(new THREE.RingGeometry(0.74, 0.82, 28, 1, 0, Math.PI), brassR, 0, 2.52, 0.0);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + k * 0.1); sg.box(0.06, 0.62, 0.05, k % 2 ? copeR : brassR, Math.cos(a) * 0.36, 2.52 + Math.sin(a) * 0.36, 0.03, {rz: a - Math.PI / 2, r: 0.01}); } // sunburst crest
  sg.blob(0.12, brassR, 0, 2.56, 0.05, {detail: 2});
  sg.box(1.3, 0.12, 0.18, brassR, 0, 2.6, 0, {r: 0.04});
  RB.flush(roofG);
  // neon text and an original mask emblem (live, glowing)
  const neon1 = label('FAN NIGHT', {w: 2.6, h: 0.62, bg: 'rgba(0,0,0,0)', fg: '#7dffb0', size: 0.85, radius: 0, family: '"Young Serif", Georgia, serif', weight: 400, emissive: 1.4});
  neon1.position.set(SX + 0.55, SY + 1.95, SZ + 0.09); roofG.add(neon1);
  const neon2 = label('WHO’S BEHIND THE MASK?', {w: 2.6, h: 0.26, bg: 'rgba(0,0,0,0)', fg: '#ffd46c', size: 0.7, radius: 0, emissive: 1.1});
  neon2.position.set(SX + 0.55, SY + 1.4, SZ + 0.09); roofG.add(neon2);
  const maskTex = canvasTexture(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#7dffb0'; g.shadowBlur = 18; g.strokeStyle = '#7dffb0'; g.lineWidth = 12;
    g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(70, 70); g.quadraticCurveTo(128, 40, 186, 70); g.lineTo(186, 150); g.quadraticCurveTo(170, 205, 128, 214); g.quadraticCurveTo(86, 205, 70, 150); g.closePath(); g.stroke();
    g.fillStyle = 'rgba(160,170,180,.55)'; g.fill(); g.shadowColor = '#9fd8ff'; g.fillStyle = '#bfe8ff'; g.fillRect(84, 110, 34, 9); g.fillRect(138, 110, 34, 9); g.fillStyle = '#7dffb0'; g.shadowColor = '#7dffb0'; g.fillRect(124, 124, 8, 50); g.fillRect(98, 182, 60, 6); });
  const emblem = live(roofG, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({map: maskTex, emissiveMap: maskTex, emissive: 0xffffff, emissiveIntensity: 1.3, transparent: true, alphaTest: 0.04, roughness: 0.6}), SX - 1.45, SY + 1.76, SZ + 0.1);



  // chasing marquee bulbs around the board, and two uplights
  const signBulbs = [];
  const bulbAt = (x, y) => signBulbs.push(live(roofG, new THREE.SphereGeometry(0.045, 8, 6), own(0xfff0c0, {emissive: 0xffd28a, emissiveIntensity: 1.4}), SX + x, SY + y, SZ + 0.13));
  for (let k = 0; k <= 18; k++) { bulbAt(-1.95 + k * 0.2167, 2.42); bulbAt(-1.95 + k * 0.2167, 1.08); }
  for (let k = 1; k < 6; k++) { bulbAt(-1.95, 1.08 + k * 0.223); bulbAt(1.95, 1.08 + k * 0.223); }
  for (const lx of [-1.2, 1.2]) { live(roofG, new THREE.CylinderGeometry(0.1, 0.13, 0.16, 12), darkR, SX + lx, SY + 0.12, SZ + 0.55); live(roofG, new THREE.ConeGeometry(0.42, 1.3, 16, 1, true), own(0xfff2c0, {transparent: true, opacity: 0.07, emissive: 0xffe2a0, emissiveIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false}), SX + lx, SY + 0.85, SZ + 0.42, {rx: Math.PI + 0.25}); }
  const signLight = point(0x7dffb0, 2.5, 5, SX, SY + 1.9, SZ + 1.2);
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh && !roofMats.includes(mm.material)) { mm.material.userData.baseOp = mm.material.transparent ? mm.material.opacity : 1; roofMats.push(mm.material); } });
  fadesAtRuntime(roofMats); // its see-through shader is compiled while loading (kit.js)
  const roof = {k: 0, last: null};
  function applyRoof() { const k = roof.k, e = k * k * (3 - 2 * k); roofG.visible = k < 0.999; roofG.position.y = e * 1.4; for (const mm of roofMats) { const tr2 = k > 0.001; if (mm.transparent !== tr2) { mm.transparent = tr2; mm.needsUpdate = true; } mm.opacity = (mm.userData.baseOp ?? 1) * (1 - e); mm.depthWrite = k < 0.5; } upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e); }

  batch.flush(root);

  // --- People ------------------------------------------------------------------------------------------
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); return {g, ...a}; };
  // The same mask-in-hand pose on a sculpted performer: left forearm raised, the grey mask held in the left hand.
  const maskModel = {pose: B => { turnBone(B.LeftArm, -0.6, B.__root); turnBone(B.LeftForeArm, -1.2, B.__root); },
    onReady: B => { const hand = B.LeftHand; if (!hand) return; const g = new THREE.Group(); hand.add(g); g.scale.setScalar(1 / (hand.getWorldScale(new THREE.Vector3()).y || 1)); g.position.set(0, 0.06 / (hand.getWorldScale(new THREE.Vector3()).y || 1), 0.06 / (hand.getWorldScale(new THREE.Vector3()).y || 1));
      live(g, new THREE.SphereGeometry(0.13, 16, 10, -Math.PI * 0.5, Math.PI, 0.3, 2.2), mat(0x8f979f, {metalness: 0.55, roughness: 0.35, side: THREE.DoubleSide}), 0, 0, 0); }};
  const holdMask = a => { const r = a.object.userData.rig; r.arms.L.shoulder.rotation.set(-0.6, 0, 0.2); r.arms.L.elbow.rotation.set(-1.2, 0, 0); const mk = group(r.arms.L.hand, 0, -0.04, 0.06); live(mk, new THREE.SphereGeometry(0.13, 16, 10, -Math.PI * 0.5, Math.PI, 0.3, 2.2), mat(0x8f979f, {metalness: 0.55, roughness: 0.35, side: THREE.DoubleSide}), 0, 0, 0); return a; };
  const cast = {
    dana: useNpcModel(actor(LOOKS.dana, P.dana.x, P.dana.z, P.dana.rotation), 'dana'), // the owner's sculpted organizer
    manager: useNpcModel(actor(LOOKS.manager, P.manager.x, P.manager.z, P.manager.rotation), 'okafor'), // the owner's sculpted manager
    cal: useNpcModel(holdMask(actor(LOOKS.performerA, P.cal.x, P.cal.z, P.cal.rotation, P.cal.y)), 'cal', maskModel),
    jonah: useNpcModel(holdMask(actor(LOOKS.performerB, P.jonah.x, P.jonah.z, P.jonah.rotation, P.jonah.y)), 'jonah', maskModel), // the owner's sculpted performer
  };
  const fans = P.fans.map(([x, z, ry], i) => actor({...[LOOKS.nadia, LOOKS.leon, LOOKS.mara, LOOKS.eli][i], brace: false, jersey: false, sweatband: false, name: 'Fan'}, x, z, ry));
  fans.forEach((a, i) => useNpcModel(a, crowdModel(i + 1))); // every fan is a sculpted model
  // posed copies for the photo and the reenactment
  const carry = (a) => { const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(0.1, 0, -0.2); r.arms.R.elbow.rotation.set(-0.2, 0, 0); const cs = group(r.arms.R.hand, 0, -0.18, 0.02); live(cs, rbox(0.42, 0.3, 0.14, 0.02), mat(0xc4ccd4, {metalness: 0.6, roughness: 0.3}), 0, 0, 0); live(cs, rbox(0.1, 0.1, 0.02, 0.01), m(0xe8805f), -0.12, 0.06, 0.075); return a; };
  const reach = (a) => { const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(-1.2, -0.2, -0.1); r.arms.R.elbow.rotation.set(-0.3, 0, 0); return a; };
  // The masked visitor: the owner's sculpted hooded, cloaked figure (green cloak, hood up, grey mask). Neither booked
  // costume (a clue). When carrying, the silver archive case hangs from the right hand.
  const maskedModel = (carrying) => ({
    pose: B => { if (carrying) turnBone(B.RightArm, 0.08, B.__root); },
    onReady: B => {
      const R = B.__root, V = THREE.Vector3; R.updateMatrixWorld(true);
      // The pale-blue eye slits the whole internet argues about: found on the mask's surface by casting a ray at it.
      if (B.Head) {
        const top = new THREE.Box3().setFromObject(R).max.y, head = B.Head.getWorldPosition(new V()), hh = top - head.y;
        const fwd = new V(0, 0, 1).transformDirection(R.matrixWorld), side = new V(1, 0, 0).transformDirection(R.matrixWorld), ray = new THREE.Raycaster();
        const glow = new THREE.MeshStandardMaterial({color: 0x9fd8ff, emissive: 0x9fd8ff, emissiveIntensity: 1.4});
        const meshes = []; R.traverse(o => { if (o.isMesh && !o.userData.__slit) meshes.push(o); });
        for (const sx of [-1, 1]) {
          const from = head.clone().addScaledVector(side, sx * hh * 0.17).add(new V(0, hh * 0.42, 0)).addScaledVector(fwd, hh * 3);
          ray.set(from, fwd.clone().negate()); const hit = ray.intersectObjects(meshes, false)[0]; if (!hit) continue;
          const p = R.worldToLocal(hit.point.clone().addScaledVector(fwd, hh * 0.01)), s = R.getWorldScale(new V()).x || 1;
          const slit = live(R, rbox(hh * 0.2 / s, hh * 0.05 / s, hh * 0.03 / s, hh * 0.012 / s), glow, p.x, p.y, p.z); slit.userData.__slit = true;
        }
      }
      if (!carrying || !B.RightHand) return;
      // Once the carrying pose is applied (right after this setup), hang the case below the hand and parent it to
      // the hand bone, so it moves with the arm.
      queueMicrotask(() => {
        R.updateMatrixWorld(true);
        const h = R.worldToLocal(B.RightHand.getWorldPosition(new V())), cs = group(R, h.x, h.y - 0.2, h.z + 0.04);
        live(cs, rbox(0.42, 0.3, 0.14, 0.02), mat(0xc4ccd4, {metalness: 0.6, roughness: 0.3}), 0, 0, 0); live(cs, rbox(0.1, 0.1, 0.02, 0.01), m(0xe8805f), -0.12, 0.06, 0.075);
        R.updateMatrixWorld(true); B.RightHand.attach(cs);
      });
    },
  });
  const stage = {
    photo: [useNpcModel(carry(actor(LOOKS.masked, 0.3, -3.6, -Math.PI / 2 + 0.15)), 'hooded', maskedModel(true))],
    escort: [useNpcModel(actor(LOOKS.masked, DK.x + 0.95, DK.z - 0.75, 2.37), 'hooded', maskedModel(false)), useNpcModel(reach(actor(LOOKS.dana, DK.x + 1.6, DK.z - 0.35, 2.7)), 'dana', {pose: B => { turnBone(B.RightArm, -1.2, B.__root); turnBone(B.RightForeArm, -0.3, B.__root); }})],
    take: [useNpcModel(carry(actor(LOOKS.masked, P.archive.x + 0.45, P.archive.z + 0.7, -Math.PI / 2 - 0.3)), 'hooded', maskedModel(true))],
    locker: [useNpcModel(actor(LOOKS.techUnmasked, TL.x + 0.85, TL.z + 0.5, -0.6), 'leonTech')],
    final: [useNpcModel(actor(LOOKS.dana, -4.0, -0.75, 0.5), 'dana'), useNpcModel(actor(LOOKS.manager, -3.3, -0.95, -0.2), 'okafor')],
  };
  const recovered = group(root, DK.x, FLOOR_Y + 1.01, DK.z); live(recovered, rbox(0.42, 0.14, 0.3, 0.02), mat(0xc4ccd4, {metalness: 0.6, roughness: 0.3}), 0.1, 0.07, -0.25); stage.final.push({g: recovered});
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  const realFor = {escort: ['dana'], final: ['dana', 'manager']};
  function setStage(key) {
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
  }

  // --- Live: marquee chase, fan phone flashes, the ransom message ----------------------------------------
  let toastFn = null, found = null, ransomSent = false;
  function setPhotoMoment(on) { setStage(on ? 'photo' : null); }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    const p = ctx.player, inBay = p && p.x < BAY.maxX && p.z < BAY.maxZ;
    const inside = !ctx.pov && p && !inBay && p.x > HALL.minX && p.x < HALL.maxX && p.z > HALL.minZ && p.z < HALL.maxZ + 0.05;
    const k = reduced ? (inside ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (inside ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    const look = ctx.state === 'investigate' ? ctx.player : null;
    for (const a of Object.values(cast)) a.motion.update(dt, 0, {reducedMotion: reduced, look});
    for (const n of ['cal', 'jonah']) { const r = cast[n].object.userData.rig; r.arms.L.shoulder.rotation.set(-0.6, 0, 0.2); r.arms.L.elbow.rotation.set(-1.2, 0, 0); }
    for (const a of fans) a.motion.update(dt, 0, {reducedMotion: reduced});
    if (!reduced) bulbs.forEach((b, i) => { b.material.emissiveIntensity = ((Math.floor(t * 6) + i) % 4 === 0) ? 2.4 : 1.1; });
    if (!reduced) { for (const f of fanBlades) f.rotation.y += dt * 9; signBulbs.forEach((b, i) => { b.material.emissiveIntensity = ((Math.floor(t * 7) + i) % 3 === 0) ? 2.6 : 0.9; }); signLight.intensity = (2.2 + Math.sin(t * 3) * 0.3) * (1 - roof.k); }
    // halfway in, the thief makes contact; the public thinks it's about the casting reveal
    if (!ransomSent && found && toastFn && ctx.state === 'investigate' && found.size >= 5) {
      ransomSent = true;
      toastFn('New message to the cinema: “Cancel the screening. Keep the police out of it. Instructions follow.”');
      setTimeout(() => toastFn('Marlowe: The fans think that’s about a secret casting reveal. It’s about the archive. Ask Mr Okafor to hold outgoing collections.', 'chief'), 4200);
    }
  }
  return {
    root, sun, update, setPhotoMoment, setStage,
    setToast(fn) { toastFn = fn; }, setFound(f) { found = f; }, silence() {},
    containers: {locker: {lid: lockLid, closed: 0, open: -1.85}},
  };
}
