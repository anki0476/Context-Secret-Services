// Case 007 environment: the Municipal Water Quality Annex at night, after the user's reference (the user chose to
// match its dark, moody look for this case). A chain-link yard beside a black canal; inside, the security office,
// the glass-fronted observation room, the pump hall with its tanks and teal pipes, Recovery and Return, the
// chamber room (chamber, status console, recovery platform with the covered body) and the sealed records room.
// Roof lifts only when the detective is inside.
import * as THREE from 'three';
import {PLACES as P, WALLS, HALL, LOT, FLOOR_Y, DOOR_H, MIDZ, GLASS} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, fadesAtRuntime} from '../../environment/kit.js';
import {puddleGeo, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import * as Props from '../../environment/props.js';
import {useNpcModel} from '../../characters/npc-models.js';

const C = {
  night: 0x0f1424, concrete: 0x5a606c, concreteDark: 0x3e434e, wet: 0x2c3240, cream: 0xe9e2cf, mint: 0x8fcfbf, mintDeep: 0x5fa597,
  teal: 0x2f7f7a, pipe: 0x4f9a96, rust: 0x9a4a32, rustDark: 0x7a3826, enamel: 0xe8dcc0, steel: 0x8a93a3, dark: 0x22252e,
  wood: 0x8a5a3a, woodDark: 0x5a3a26, yellow: 0xe8b84a, red: 0xc8243e, white: 0xf2f2ee, reed: 0x3f5a3a, water: 0x1c3a44,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildAnnex(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-007-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const m = c => mat(c);
  const dark = m(C.dark), steel = mat(C.steel, {metalness: 0.5, roughness: 0.4}), cream = m(C.cream), wood = m(C.wood), woodDark = m(C.woodDark), yellow = m(C.yellow);

  // --- Night, after rain (the user's reference) ----------------------------------------------------------
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0f1c'); gr.addColorStop(0.6, '#161c30'); gr.addColorStop(1, '#232a40'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x141a2a, 26, 70);
  root.add(new THREE.HemisphereLight(0x6a7aaa, 0x14171f, 0.85));
  const sun = new THREE.DirectionalLight(0x9fb4ff, 1.0); sun.position.set(-11, 14, 8); sun.castShadow = true; // the moon
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- Lot, wet yard, chain-link fence, the canal ------------------------------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(0x3a2c24), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(0x241a14), 0, -1.45, lcz, {r: 0.1});
  W.box(lw + 0.6, 0.12, ld + 0.6, m(C.concreteDark), 0, 0.02, lcz, {r: 0.06});
  const yardTex = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#3a404c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? 'rgba(20,24,32,.35)' : 'rgba(120,140,170,.18)'; g.fillRect((i * 37) % w, (i * 53 + i * i) % w, 2 + (i % 4), 2); } g.strokeStyle = 'rgba(15,18,24,.6)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, w - 2); }, [7, 2]);
  W.box(lw + 0.4, 0.05, 2.15, mat(0xffffff, {map: yardTex, roughness: 0.25, metalness: 0.35}), 0, FLOOR_Y, 3.68, {r: 0.02});
  const pud = mat(0x6a7ab0, {roughness: 0.03, metalness: 0.8});
  for (const [x, z, r] of [[-5.2, 3.3, 0.5], [-2.6, 4.0, 0.38], [0.9, 3.4, 0.45], [2.6, 4.1, 0.3], [5.7, 3.2, 0.36]]) W.add(puddleGeo(r, x + z), pud, x, FLOOR_Y + 0.03, z, {rx: -Math.PI / 2, sx: 1.6});
  // fence: posts, mesh panels, barbed wire; the gate stands open at the east end
  const meshTex = canvasTexture(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(190,200,215,.85)'; g.lineWidth = 2; for (let i = -w; i < w * 2; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); g.beginPath(); g.moveTo(i + w, 0); g.lineTo(i, w); g.stroke(); } }, [10, 2]);
  const fenceMat = new THREE.MeshStandardMaterial({map: meshTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4});
  const FZ = 4.6, FH = 1.9;
  for (let x = -6.5; x <= 4.6; x += 1.85) { W.cyl(0.04, 0.05, FH + 0.25, steel, x, FLOOR_Y + (FH + 0.25) / 2, FZ, {n: 8}); W.rod([x, FLOOR_Y + FH + 0.25, FZ], [x, FLOOR_Y + FH + 0.5, FZ + 0.2], 0.02, steel); }
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(11.1, FH), fenceMat); f.position.set(-0.95, FLOOR_Y + FH / 2 + 0.05, FZ); root.add(f); }
  for (const y of [FH + 0.32, FH + 0.42]) W.rod([-6.5, FLOOR_Y + y, FZ + 0.1], [4.6, FLOOR_Y + y, FZ + 0.1], 0.012, steel);
  for (const x of [-6.5]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, FH), fenceMat); f.position.set(x, FLOOR_Y + FH / 2 + 0.05, 3.65); f.rotation.y = Math.PI / 2; root.add(f); }
  { const gate = new THREE.Mesh(new THREE.PlaneGeometry(1.6, FH), fenceMat); gate.position.set(4.95, FLOOR_Y + FH / 2 + 0.05, FZ - 0.75); gate.rotation.y = 1.2; root.add(gate); W.cyl(0.05, 0.05, FH + 0.3, steel, 6.4, FLOOR_Y + (FH + 0.3) / 2, FZ, {n: 8}); }
  const sign = label('MUNICIPAL\nWATER QUALITY\nANNEX', {w: 1.5, h: 0.75, bg: '#d8d2c0', fg: '#2a2d3c', size: 0.7, radius: 0.04, lineGap: 1.0}); sign.position.set(-4.1, FLOOR_Y + 1.25, FZ + 0.03); root.add(sign);
  W.box(1.58, 0.83, 0.03, m(0x8a8270), -4.1, FLOOR_Y + 1.25, FZ + 0.01, {r: 0.02});
  // quay wall and the canal (where a street would be in other cases)
  W.box(44, 1.3, 0.5, m(C.concreteDark), 0, -0.5, LOT.maxZ + 0.55, {r: 0.04});
  const ripple = canvasTexture(256, 256, (g, w) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(150,200,220,.6)'; g.lineWidth = 2; for (let i = 0; i < 50; i++) { const x = (i * 71) % w, y = (i * 43 + i * i * 5) % w, l = 12 + (i % 4) * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } }, [16, 6]);
  const water = live(root, new THREE.PlaneGeometry(60, 14), new THREE.MeshStandardMaterial({color: C.water, map: ripple, roughness: 0.12, metalness: 0.5}), 0, -0.95, LOT.maxZ + 7.6, {rx: -Math.PI / 2}); water.castShadow = false;
  W.box(44, 1.3, 2.4, m(C.concreteDark), 0, -0.6, LOT.maxZ + 13.8, {r: 0.04}); // far bank
  const reedM = m(C.reed), reedTip = m(0x6a5a3a);
  for (let i = 0; i < 40; i++) { const x = -9 + (i * 2.31) % 18, z = LOT.maxZ + 0.95 + (i % 3) * 0.12, h = 0.6 + (i % 4) * 0.18; W.rod([x, -0.95, z], [x + ((i % 3) - 1) * 0.08, -0.95 + h, z + 0.05], 0.02, reedM); if (i % 3 === 0) W.cyl(0.035, 0.035, 0.16, reedTip, x + ((i % 3) - 1) * 0.08, -0.95 + h, z + 0.05, {n: 6}); }
  for (const x of [-3.2, -2.75]) W.rod([x, FLOOR_Y + 0.6, LOT.maxZ + 0.82], [x, -1.05, LOT.maxZ + 0.82], 0.03, m(0x6a4a3a)); for (let k = 0; k < 5; k++) W.rod([-3.2, FLOOR_Y + 0.3 - k * 0.3, LOT.maxZ + 0.82], [-2.75, FLOOR_Y + 0.3 - k * 0.3, LOT.maxZ + 0.82], 0.02, m(0x6a4a3a)); // rusted ladder

  // --- Floors -----------------------------------------------------------------------------------------------------
  const tile = (a, b, n = 4) => canvasTexture(128, 128, (g, w) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * w / n, y * w / n, w / n, w / n); } g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / n); g.lineTo(w, i * w / n); g.stroke(); } }, [6, 4]);
  const conc = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#6a7078'; g.fillRect(0, 0, w, w); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(30,34,40,.25)'; g.fillRect((i * 37) % w, (i * 53) % w, 3, 2); } }, [5, 3]);
  const lino = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#b8a888'; g.fillRect(0, 0, w, w); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(90,70,50,.18)'; g.fillRect((i * 41) % w, (i * 29 + i * i) % w, 4, 3); } }, [4, 3]);
  const floor = (tex, x0, x1, z0, z1, o = {}) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.7, ...o})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, FLOOR_Y + 0.005, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, m(0x2a2d36), 0, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(lino, -6.4, -2.2, -4.95, MIDZ); floor(tile('#3a3f4a', '#444a56', 6), -2.2, 1.4, -4.95, MIDZ); floor(conc, 1.4, 6.4, -4.95, MIDZ);
  floor(tile('#bfe0d6', '#a9d2c6'), -6.4, -3.4, MIDZ, 2.6); floor(tile('#d6dcd2', '#c6cdc2'), -3.4, 2.6, MIDZ, 2.6, {roughness: 0.4}); floor(lino, 2.6, 6.4, MIDZ, 2.6);

  // --- Walls: clinical cream over mint, concrete outside, rust in the pump hall ----------------------------
  const isGlass = ([x0, z0, x1, z1]) => z0 === z1 && z0 === MIDZ && x0 <= GLASS.x0 + 0.01 && x1 >= GLASS.x1 - 0.01;
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  const cut = m(0x1a1c22);
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = isTall(w) ? HALL.backWallH : HALL.wallH;
    if (isGlass(w)) { // split: solid where it meets the office, glass over the chamber room
      const solid = (a, b) => { W.box(b - a + 0.2, HALL.wallH, 0.2, cream, (a + b) / 2, FLOOR_Y + HALL.wallH / 2, MIDZ, {r: 0.02}); W.box(b - a + 0.22, 0.05, 0.22, cut, (a + b) / 2, FLOOR_Y + HALL.wallH + 0.025, MIDZ, {r: 0.01}); };
      solid(x0, GLASS.x0); solid(GLASS.x1, x1); continue;
    }
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, isOuter(w) ? m(C.concrete) : cream, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  const panel = (x, z, w, h, c, y0 = 0, side = false, o = {}) => W.box(side ? 0.04 : w, h, side ? w : 0.04, o.mat || m(c), x, FLOOR_Y + y0 + h / 2, z, {r: 0.01});
  // mint dado on clinical rooms (tall back and west walls), rust in the pump hall, concrete in the yard face
  panel(-4.3, HALL.minZ + 0.12, 4.2, 0.9, C.mintDeep, 0.05); panel(-0.4, HALL.minZ + 0.12, 3.6, 3.3, 0x3a4250, 0.05); panel(3.9, HALL.minZ + 0.12, 5.0, 3.3, C.rust, 0.05); panel(3.9, HALL.minZ + 0.13, 5.0, 0.7, C.rustDark, 0.05);
  panel(HALL.minX + 0.12, -3.1, 3.7, 0.9, C.mintDeep, 0.05, true); panel(HALL.minX + 0.12, 0.7, 3.8, 3.3, 0xcfe8e0, 0.05, true); panel(HALL.minX + 0.13, 0.7, 3.8, 0.9, C.mint, 0.05, true);
  // the observation window: a low sill and glass up to the ceiling line
  const GW = GLASS.x1 - GLASS.x0, GX = (GLASS.x0 + GLASS.x1) / 2;
  W.box(GW, 0.8, 0.22, m(0x4a505c), GX, FLOOR_Y + 0.4, MIDZ, {r: 0.02});
  W.box(GW, 1.6, 0.05, mat(0x9fe0e8, {transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2}), GX, FLOOR_Y + 1.6, MIDZ);
  for (const x of [GLASS.x0 + 0.05, GX, GLASS.x1 - 0.05]) W.box(0.07, 1.6, 0.08, m(0x4a505c), x, FLOOR_Y + 1.6, MIDZ, {r: 0.01});
  W.box(GW, 0.08, 0.1, m(0x4a505c), GX, FLOOR_Y + 2.42, MIDZ, {r: 0.01});

  // --- Security office: gate computer (CRT), CCTV bank, clock, site map, kettle -----------------------------
  const CR = P.crt; { const k = W.at(CR.x, FLOOR_Y, CR.z); Props.officeDesk(k, {w: 1.4, d: 0.6, pedestal: 'left'}); const top = k.at(0, 0.74, 0);
    Props.crtMonitor(top, {x: 0.25, z: -0.05}); Props.keyboard(top, {x: 0.2, z: 0.2}); Props.paperStack(top, {x: -0.38, z: 0.05, ry: 0.2}); top.cyl(0.035, 0.03, 0.09, m(C.teal), -0.6, 0.045, 0.18, {n: 12}); }
  Props.officeChair(W.at(CR.x + 0.2, FLOOR_Y, CR.z + 0.75, Math.PI + 0.3));
  const CV = P.cctv; { const k = W.at(CV.x, FLOOR_Y, CV.z); Props.officeDesk(k, {w: 0.9, d: 0.5, pedestal: 'right'}); const top = k.at(0, 0.74, 0);
    top.box(0.8, 0.03, 0.3, m(0x5a6470), 0, 0.33, -0.08, {r: 0.01}); for (const s2 of [-1, 1]) top.box(0.03, 0.33, 0.28, m(0x5a6470), s2 * 0.39, 0.165, -0.08);
    Props.crtMonitor(top, {x: -0.2, z: -0.08, screen: 0x9fb4ff, intensity: 0.7}); Props.crtMonitor(top, {x: 0.2, z: -0.08, screen: 0x9fb4ff, intensity: 0.7}); Props.crtMonitor(top.at(0, 0.35, 0), {x: 0, z: -0.08, screen: 0x9fb4ff, intensity: 0.8}); Props.keyboard(top, {x: 0, z: 0.16}); }
  Props.wallClock(W.at(-4.4, FLOOR_Y + 2.35, HALL.minZ + 0.14));
  Props.corkboard(W.at(HALL.minX + 0.14, FLOOR_Y + 1.85, P.corkboard.z, Math.PI / 2), {w: 1.15, h: 0.85});
  const map = label('SITE PLAN\n▢ ▢ ▣\nC-2 ⚠', {w: 0.42, h: 0.34, bg: '#f6f2e6', fg: '#3a2a1a', size: 0.36, radius: 0.03}); map.position.set(HALL.minX + 0.18, FLOOR_Y + 1.92, P.corkboard.z + 0.12); map.rotation.y = Math.PI / 2; root.add(map);
  { const fc = W.at(-6.0, FLOOR_Y, -1.75, Math.PI / 2); Props.filingCabinet(fc, {drawers: 4}); Props.kettleSet(fc.at(0, 1.3, 0, 0)); }
  Props.officeChair(W.at(P.ortiz.x + 0.55, FLOOR_Y, P.ortiz.z - 0.6, 2.4));
  Props.fireExtinguisher(W.at(-2.45, FLOOR_Y + 0.2, -1.55, Math.PI)); Props.trashBin(W.at(-3.6, FLOOR_Y, -4.6));
  Props.wallLight(W.at(-4.3, FLOOR_Y + 2.85, HALL.minZ + 0.12), {len: 1.2, color: 0xfff0d8});
  Props.ventGrille(W.at(-5.6, FLOOR_Y + 2.6, HALL.minZ + 0.13));
  point(0xffd09a, 2.2, 5, -4.4, FLOOR_Y + 2.4, -3.2);

  // --- Observation room: consoles along the glass, chairs, clipboard on a side table ------------------------
  const OD = P.obsDesk; { const k = W.at(OD.x, FLOOR_Y, OD.z, Math.PI); Props.consoleDesk(k, {w: 2.6, d: 0.5, screens: 3, screen: 0x7dffb0}); k.box(0.16, 0.07, 0.12, glow(C.red, 1.8), -0.95, 0.86, 0.05, {r: 0.02, rx: 0.35}); k.box(0.1, 0.05, 0.08, m(0xe8b84a), -1.1, 0.86, 0.05, {r: 0.015, rx: 0.35}); } // console 1: the release light and the HOLD switch
  Props.officeChair(W.at(OD.x - 0.75, FLOOR_Y, OD.z - 0.75, Math.PI + 0.2)); Props.officeChair(W.at(OD.x + 0.6, FLOOR_Y, OD.z - 0.8, Math.PI - 0.4));
  const CL = P.clip; { const k = W.at(CL.x, FLOOR_Y, CL.z, 0); Props.filingCabinet(k, {drawers: 2, color: 0x6f7a8c, w: 0.55, d: 0.45}); const top = k.at(0, 0.68, 0); top.box(0.24, 0.015, 0.32, m(0x8a6a4a), 0, 0.008, 0, {r: 0.008}); top.box(0.2, 0.004, 0.26, m(0xfffdf6), 0, 0.018, 0.01); top.box(0.1, 0.02, 0.04, steel, 0, 0.024, -0.14, {r: 0.006}); Props.paperStack(top, {x: 0.0, z: 0.0, n: 2}); }
  Props.wallLight(W.at(-0.4, FLOOR_Y + 2.85, HALL.minZ + 0.12), {len: 1.4, color: 0xd8fff0}); Props.electricalBox(W.at(1.0, FLOOR_Y + 1.4, HALL.minZ + 0.1));
  Props.trashBin(W.at(-1.85, FLOOR_Y, -3.0));
  point(0x9fe8c8, 1.6, 4, -0.4, FLOOR_Y + 2.2, -2.6);

  // --- Pump hall: enamel tanks, teal pipes with flanges and valves, a grated channel, the control panel ----------
  P.tanks.forEach(([x, z], i) => Props.processTank(W.at(x, FLOOR_Y, z, i ? -0.4 : 0.3), {r: 0.52, h: 1.7, ladder: i === 1}));
  Props.pipeRun(W, [[1.75, FLOOR_Y + 0.35, -4.65], [1.75, FLOOR_Y + 2.95, -4.65], [6.25, FLOOR_Y + 2.95, -4.65]], {r: 0.12, color: C.pipe, hangers: false});
  Props.pipeRun(W, [[3.6, FLOOR_Y + 2.95, -4.65], [3.6, FLOOR_Y + 2.95, -4.1]], {r: 0.09, color: C.pipe, hangers: false}); Props.pipeRun(W, [[4.85, FLOOR_Y + 2.95, -4.65], [4.85, FLOOR_Y + 2.95, -4.1]], {r: 0.09, color: C.pipe, hangers: false});
  Props.pipeRun(W, [[6.2, FLOOR_Y + 2.4, -4.6], [6.2, FLOOR_Y + 0.35, -4.6], [6.2, FLOOR_Y + 0.35, -1.75]], {r: 0.1, color: C.pipe, hangers: false});
  Props.valveWheel(W, [1.92, FLOOR_Y + 1.45, -4.65], {axis: 'x'}); Props.valveWheel(W, [6.05, FLOOR_Y + 0.35, -3.0], {axis: 'x', r: 0.15});
  const grate = canvasTexture(64, 64, (g, w) => { g.fillStyle = '#1a2a2c'; g.fillRect(0, 0, w, w); g.fillStyle = '#9a8a5a'; for (let i = 0; i < w; i += 8) { g.fillRect(i, 0, 2, w); g.fillRect(0, i, w, 2); } }, [12, 2]);
  { const ch = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.7), new THREE.MeshStandardMaterial({map: grate, roughness: 0.5, metalness: 0.5, emissive: 0x1f5a5a, emissiveIntensity: 0.25})); ch.rotation.x = -Math.PI / 2; ch.position.set(4.0, FLOOR_Y + 0.012, -2.35); root.add(ch); }
  for (const z of [-2.72, -1.98]) W.box(4.4, 0.04, 0.05, yellow, 4.0, FLOOR_Y + 0.03, z, {r: 0.01}); // channel edging
  const PN = P.panel; Props.controlCabinet(W.at(PN.x, FLOOR_Y, PN.z), {w: 0.9, h: 1.55, d: 0.38, screen: 0xffb0b0});
  const hz = label('CITY WATER · READ-ONLY LOG', {w: 0.9, h: 0.12, bg: '#e8b84a', fg: '#2a2d3c', size: 0.6, radius: 0.1}); hz.position.set(PN.x, FLOOR_Y + 1.42, PN.z + 0.2); root.add(hz);
  Props.fireExtinguisher(W.at(1.55, FLOOR_Y + 0.2, -1.6, Math.PI)); Props.electricalBox(W.at(5.4, FLOOR_Y + 1.3, HALL.minZ + 0.1));
  Props.wallLight(W.at(4.6, FLOOR_Y + 3.1, HALL.minZ + 0.12), {len: 1.4, color: 0xffe8c8});
  point(0xffb08a, 2.0, 6, 4.0, FLOOR_Y + 2.6, -3.0); point(0x6fe8d8, 1.2, 4, 4.0, FLOOR_Y + 0.4, -2.35);

  // --- Recovery and Return: the bed, lockers (07 open and empty), an IV stand, the sign ------------------------
  const CT = P.cot; Props.hospitalBed(W.at(CT.x, FLOOR_Y, CT.z), {w: 0.75, l: 1.7, h: 0.55, blanket: 0x9fd8c8});
  W.box(0.42, 0.06, 0.3, m(0xbfe0d6), CT.x + 0.05, FLOOR_Y + 0.62, CT.z + 0.45, {r: 0.02}); W.cyl(0.04, 0.035, 0.09, m(0xfaf6ea), CT.x + 0.25, FLOOR_Y + 0.6, CT.z - 0.2, {n: 10}); // folded blanket, paper cup
  const LK = P.lockers; Props.lockerBank(W.at(LK.x, FLOOR_Y, LK.z), {n: 3, w: 0.4, color: C.mint, open: 2});
  Props.ivStand(W.at(-4.7, FLOOR_Y, 0.55));
  const rr = label('RECOVERY\nAND RETURN', {w: 1.4, h: 0.6, bg: 'rgba(0,0,0,0)', fg: '#2f6b60', size: 0.62, radius: 0, lineGap: 1.05}); rr.position.set(HALL.minX + 0.17, FLOOR_Y + 2.0, 1.4); rr.rotation.y = Math.PI / 2; root.add(rr);
  Props.wallLight(W.at(HALL.minX + 0.12, FLOOR_Y + 2.75, 0.6, Math.PI / 2), {len: 1.2, color: 0xbff4e8}); point(0x9ff0d8, 2.2, 5, -5.2, FLOOR_Y + 2.3, 0.6);

  // --- Chamber room: the chamber, the status console, the recovery platform, the walkway -------------------
  const CH = P.chamber, ch = W.at(CH.x, FLOOR_Y, CH.z);
  ch.cyl(0.8, 0.86, 0.12, m(0x4a505c), 0, 0.06, 0, {n: 32}); ch.cyl(0.78, 0.82, 0.24, cream, 0, 0.24, 0, {n: 32}); ch.torus(0.8, 0.025, steel, 0, 0.36, 0, {rx: Math.PI / 2}); ch.cyl(0.84, 0.84, 0.04, m(0x4a505c), 0, 0.38, 0, {n: 32});
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ch.box(0.08, 0.16, 0.03, m(0xd6cfbc), Math.cos(a) * 0.83, 0.24, Math.sin(a) * 0.83, {ry: -a + Math.PI / 2, r: 0.01}); } // ribbed base
  ch.cyl(0.78, 0.78, 0.46, cream, 0, 2.55, 0, {n: 32}); ch.torus(0.79, 0.025, steel, 0, 2.33, 0, {rx: Math.PI / 2}); ch.cyl(0.6, 0.68, 0.18, m(0xd6cfbc), 0, 2.87, 0, {n: 32}); ch.cyl(0.3, 0.36, 0.14, m(0x8a93a3), 0, 3.02, 0, {n: 20});
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; if (Math.abs(a - 0.6) < 0.5) continue; ch.box(0.07, 1.95, 0.07, m(0xd6cfbc), Math.cos(a) * 0.68, 1.33, Math.sin(a) * 0.68, {r: 0.02}); ch.box(0.02, 1.7, 0.02, glow(0x7fe8f0, 1.2), Math.cos(a) * 0.64, 1.33, Math.sin(a) * 0.64); }
  for (const y of [0.55, 2.15]) ch.torus(0.62, 0.02, glow(0x7fe8f0, 1.0), 0, y, 0, {rx: Math.PI / 2}); // inner light rings
  Props.pipeRun(ch, [[-0.2, 3.05, -0.1], [-0.2, 3.25, -0.1], [-0.95, 3.25, -0.1], [-0.95, 0.12, -0.1]], {r: 0.07, color: 0x8a93a3, hangers: false}); Props.pipeRun(ch, [[0.15, 3.05, -0.2], [0.15, 3.2, -0.2], [0.15, 3.2, -0.72], [0.15, 0.12, -0.72]], {r: 0.06, color: 0x6f7a8c, hangers: false}); // coolant lines down to the floor
  Props.cableBundle(ch, [0.75, 0.3, -0.3], [1.15, 0.02, -0.7], {n: 3}); ch.box(0.36, 0.5, 0.22, m(0x6f7a8c), -0.85, 0.25, -0.55, {r: 0.03}); ch.box(0.24, 0.06, 0.005, glow(0x7dffb0, 1.0), -0.85, 0.4, -0.439); // power unit
  const chamberGlass = live(root, new THREE.CylinderGeometry(0.66, 0.66, 1.95, 32, 1, true, 1.3, 5.0), new THREE.MeshStandardMaterial({color: 0x9fe8f0, emissive: 0x3fb8c8, emissiveIntensity: 0.6, transparent: true, opacity: 0.38, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false}), CH.x, FLOOR_Y + 1.33, CH.z);
  const chamberLight = point(0x6fe8f0, 3.0, 4.5, CH.x, FLOOR_Y + 1.4, CH.z);
  // the chamber door, swung open from its hinge: clear glass above, frosted below. From where Lucinda stood, the
  // frosted half covers the console's second line, so her photo shows only SUBJECT RETURNED.
  const doorG = group(root, CH.x + 0.6, FLOOR_Y + 0.35, CH.z + 0.13, 0);
  live(doorG, rbox(1.5, 0.98, 0.05, 0.02), new THREE.MeshStandardMaterial({color: 0xdff2f4, roughness: 0.6, transparent: true, opacity: 0.94}), 0.75, 0.49, 0); // frosted lower half
  live(doorG, rbox(1.5, 0.98, 0.04, 0.02), new THREE.MeshStandardMaterial({color: 0xbff0f6, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false}), 0.75, 1.47, 0); // clear upper half
  for (const y of [0.02, 0.99, 1.96]) live(doorG, rbox(1.54, 0.07, 0.07, 0.02), m(0xd6cfbc), 0.75, y, 0); live(doorG, rbox(0.07, 1.98, 0.07, 0.02), m(0xd6cfbc), 1.5, 0.99, 0);
  live(doorG, rbox(0.04, 0.3, 0.06, 0.015), steel, 1.38, 1.05, 0.05); for (const y of [0.25, 1.7]) live(doorG, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 10), steel, 0.0, y, 0); // handle, hinges
  const CO = P.console, co = W.at(CO.x, FLOOR_Y, CO.z, 0.8);
  co.box(0.6, 0.9, 0.42, cream, 0, 0.45, 0, {r: 0.04}); co.box(0.64, 0.08, 0.46, m(0x4a505c), 0, 0.04, 0, {r: 0.02}); co.box(0.66, 0.06, 0.48, m(0x4a505c), 0, 0.93, 0, {r: 0.02});
  co.box(0.5, 0.05, 0.2, m(0x3a3f4a), 0, 0.98, 0.1, {r: 0.02, rx: 0.3}); for (let k = 0; k < 6; k++) co.cyl(0.018, 0.018, 0.02, k % 2 ? m(0x2a2d3c) : glow([0x7dffb0, 0xe8b84a, 0xc8243e][k % 3], 1.3), -0.2 + k * 0.08, 1.01, 0.12, {rx: 0.3, n: 10});
  for (let v = 0; v < 4; v++) co.box(0.4, 0.015, 0.01, m(0x2a2d3c), 0, 0.2 + v * 0.05, 0.212);
  co.box(0.68, 0.5, 0.08, m(0x3a3f4a), 0, 1.4, -0.12, {r: 0.03, rx: -0.2}); co.box(0.04, 0.36, 0.04, m(0x4a505c), 0, 1.1, -0.15);
  const statusTex = canvasTexture(320, 220, (g, w, h) => { g.fillStyle = '#0d1f22'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.font = 'bold 20px monospace'; g.fillStyle = '#7dffb0'; g.fillText('CHAMBER 1 · 23:41', w / 2, 34); g.font = 'bold 30px monospace'; g.fillText('SUBJECT', w / 2, 82); g.fillText('RETURNED', w / 2, 116); g.fillStyle = '#ff8a8a'; g.font = 'bold 22px monospace'; g.fillText('SOURCE SUBJECT', w / 2, 166); g.fillText('RETAINED', w / 2, 194); });
  { const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshStandardMaterial({map: statusTex, emissiveMap: statusTex, emissive: 0xffffff, emissiveIntensity: 0.95})); const g2 = group(root, CO.x, FLOOR_Y + 1.4, CO.z, 0.8); g2.add(sc); sc.position.set(0, 0, -0.075); sc.rotation.x = -0.2; }
  // recovery platform: a steel trolley base with wheels, a drain tray and a padded top; the covered body lies on it
  const PL = P.platform, pl = W.at(PL.x, FLOOR_Y, PL.z);
  pl.box(PL.w - 0.3, 0.38, PL.d - 0.25, m(0x5a6470), 0, 0.3, 0, {r: 0.04}); pl.box(PL.w, 0.06, PL.d, steel, 0, 0.55, 0, {r: 0.02}); pl.box(PL.w + 0.06, 0.03, PL.d + 0.06, m(0x4a505c), 0, 0.59, 0, {r: 0.01});
  for (const [x, z] of [[-PL.w / 2 + 0.12, -PL.d / 2 + 0.1], [PL.w / 2 - 0.12, -PL.d / 2 + 0.1], [-PL.w / 2 + 0.12, PL.d / 2 - 0.1], [PL.w / 2 - 0.12, PL.d / 2 - 0.1]]) { pl.rod([x, 0.08, z], [x, 0.52, z], 0.025, steel); pl.box(0.06, 0.05, 0.08, m(0x1f2229), x, 0.06, z, {r: 0.015}); pl.cyl(0.05, 0.05, 0.035, m(0x16181d), x, 0.05, z + 0.02, {rz: Math.PI / 2, n: 12}); }
  pl.box(PL.w - 0.1, 0.1, PL.d - 0.1, m(0xe8f4f0), 0, 0.66, 0, {r: 0.04}); pl.box(0.4, 0.12, 0.02, m(0x3a3f4a), PL.w / 2 - 0.3, 0.38, PL.d / 2 - 0.12, {r: 0.01}); pl.box(0.3, 0.06, 0.005, glow(0x9fb4ff, 0.7), PL.w / 2 - 0.3, 0.38, PL.d / 2 - 0.11);
  for (const sz of [-1, 1]) pl.rod([-PL.w / 2 + 0.15, 0.78, sz * (PL.d / 2 + 0.02)], [PL.w / 2 - 0.15, 0.78, sz * (PL.d / 2 + 0.02)], 0.012, m(0xc4ccd4));
  // grated walkway around the platform, with a low rail on the chamber side
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.2), new THREE.MeshStandardMaterial({map: grate.clone(), roughness: 0.5, metalness: 0.6})); walk.material.map.repeat.set(10, 5); walk.material.map.needsUpdate = true;
  walk.rotation.x = -Math.PI / 2; walk.position.set(PL.x + 0.6, FLOOR_Y + 0.009, PL.z + 0.1); walk.scale.y = 1.25; root.add(walk);
  for (const x of [PL.x - 1.4, PL.x - 0.4, PL.x + 0.6, PL.x + 1.6, PL.x + 2.6]) { W.rod([x, FLOOR_Y, PL.z + 1.45], [x, FLOOR_Y + 0.9, PL.z + 1.45], 0.025, steel); W.box(0.08, 0.02, 0.08, steel, x, FLOOR_Y + 0.01, PL.z + 1.45); }
  W.rod([PL.x - 1.4, FLOOR_Y + 0.9, PL.z + 1.45], [PL.x + 2.6, FLOOR_Y + 0.9, PL.z + 1.45], 0.022, yellow); W.rod([PL.x - 1.4, FLOOR_Y + 0.5, PL.z + 1.45], [PL.x + 2.6, FLOOR_Y + 0.5, PL.z + 1.45], 0.015, yellow);
  W.box(0.08, 0.06, 0.16, dark, PL.x + 0.6, FLOOR_Y + 0.73, PL.z + 0.28, {r: 0.02}); W.box(0.07, 0.01, 0.13, glow(0x9fb4ff, 0.6), PL.x + 0.6, FLOOR_Y + 0.765, PL.z + 0.28); // study handset
  Props.ivStand(W.at(PL.x - 1.25, FLOOR_Y, PL.z + 0.8));
  point(0xe8f4ff, 2.4, 5, PL.x + 0.2, FLOOR_Y + 2.6, PL.z + 0.2);

  // --- Records room (sealed section C): shelves, desk, lamp, papers, the recorder, door C-2 ----------------
  for (const z of [0.0, 1.8]) W.box(0.26, DOOR_H, 0.2, m(0x5a6470), 2.6, FLOOR_Y + DOOR_H / 2, z, {r: 0.02});
  W.box(0.26, 0.2, 2.0, m(0x5a6470), 2.6, FLOOR_Y + DOOR_H, 0.9, {r: 0.02});
  { const dr = W.at(3.5, FLOOR_Y, MIDZ + 0.18); dr.box(1.6, 2.5, 0.08, m(0x7d8796), 0, 1.25, 0, {r: 0.02}); for (const y of [0.5, 1.25, 2.0]) dr.box(1.5, 0.04, 0.02, m(0x6a7484), 0, y, 0.045); dr.box(0.4, 0.3, 0.02, mat(0x9fe0e8, {roughness: 0.1}), 0, 1.85, 0.045, {r: 0.02}); dr.box(0.06, 0.3, 0.05, m(0xc4ccd4), 0.65, 1.2, 0.06, {r: 0.01}); dr.box(0.2, 0.08, 0.05, m(0xc4ccd4), 0.6, 1.2, 0.05, {r: 0.02}); } // door C-2, heavy and swung open flat against the wall
  { const hz2 = canvasTexture(256, 32, (g, w, h) => { g.fillStyle = '#e8b84a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2229'; for (let x = -h; x < w; x += 28) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 14, h); g.lineTo(x + 14 + h, 0); g.lineTo(x + h, 0); g.fill(); } });
    for (const sx of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.18), new THREE.MeshStandardMaterial({map: hz2, roughness: 0.6})); st.position.set(2.6 + sx * 0.135, FLOOR_Y + DOOR_H, 0.9); st.rotation.y = sx * Math.PI / 2; root.add(st); } } // hazard stripes on the lintel
  const KP = P.keypad; { const kp = W.at(KP.x, FLOOR_Y + 1.45, KP.z, -Math.PI / 2); kp.box(0.26, 0.36, 0.05, m(0x3a3f4a), 0, 0, 0, {r: 0.02}); kp.box(0.2, 0.12, 0.01, glow(0xffb0b0, 1.0), 0, 0.08, 0.028); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) kp.box(0.04, 0.03, 0.012, m(0xc4ccd4), -0.05 + k * 0.05, -0.04 - r * 0.04, 0.03, {r: 0.006}); kp.blob(0.012, glow(C.red, 2), 0.1, 0.15, 0.03, {detail: 0}); }
  const sec = label('SECTION C · SEALED\nCHLORINE STORE ADJACENT', {w: 0.9, h: 0.26, bg: '#e8b84a', fg: '#2a2d3c', size: 0.36, radius: 0.08}); sec.position.set(2.48, FLOOR_Y + 2.1, -0.55); sec.rotation.y = -Math.PI / 2; root.add(sec);
  const SH = P.shelf; Props.bookshelf(W.at(SH.x, FLOOR_Y, SH.z, -Math.PI / 2), {w: 1.5, h: 2.0, d: 0.4, shelves: 4, seed: 7});
  const DS = P.desk; { const k = W.at(DS.x, FLOOR_Y, DS.z); Props.officeDesk(k, {w: 1.3, d: 0.65, pedestal: 'right'}); const top = k.at(0, 0.74, 0); Props.deskLamp(top, {x: 0.42, z: -0.12, ry: -0.6}); Props.paperStack(top, {x: -0.25, z: 0.0, ry: -0.3, n: 5}); Props.paperStack(top, {x: 0.05, z: 0.1, ry: 0.5, n: 2}); top.box(0.3, 0.04, 0.22, m(0x2f5a6a), -0.45, 0.02, -0.12, {r: 0.008, ry: 0.15}); }
  for (let k = 0; k < 6; k++) W.box(0.22, 0.004, 0.3, m(0xfaf6ea), DS.x - 0.9 + k * 0.32, FLOOR_Y + 0.012, DS.z + 0.6 + (k % 2) * 0.25, {ry: k * 0.7}); // papers on the floor
  W.box(0.12, 0.04, 0.18, m(0x3a3f4c), DS.x - 0.45, FLOOR_Y + 0.03, DS.z + 0.05, {r: 0.01, ry: 0.4}); W.box(0.06, 0.005, 0.04, m(0xc4ccd4), DS.x - 0.45, FLOOR_Y + 0.052, DS.z + 0.07, {ry: 0.4}); // the recorder, under the desk
  Props.officeChair(W.at(DS.x - 0.15, FLOOR_Y, DS.z + 0.95, 2.3)); // shoved back in a hurry
  Props.ventGrille(W.at(HALL.maxX - 0.12, FLOOR_Y + 2.4, -0.4, -Math.PI / 2), {w: 0.6, h: 0.35}); Props.wallLight(W.at(HALL.maxX - 0.12, FLOOR_Y + 2.8, 1.4, -Math.PI / 2), {len: 0.9, color: 0xfff0d8});
  const lampLight = point(0xffc078, 2.6, 4.5, DS.x + 0.36, FLOOR_Y + 1.3, DS.z);

  // --- The yard: utility cart, lamp over the recovery exit (flickering) ------------------------------------------
  const CA = P.cart; Props.utilityCart(W.at(CA.x, FLOOR_Y, CA.z, -0.2));
  W.box(0.5, 0.06, 0.3, m(0x3a3f4a), -4.95, FLOOR_Y + DOOR_H + 0.1, HALL.maxZ + 0.2, {r: 0.02}); W.box(0.22, 0.1, 0.12, glow(0xffe0a8, 2.0), -4.95, FLOOR_Y + DOOR_H, HALL.maxZ + 0.28, {r: 0.03});
  W.cone(0.16, 0.12, m(0x3a3f4a), -4.95, FLOOR_Y + DOOR_H + 0.05, HALL.maxZ + 0.28, {n: 14});
  const yardLamp = point(0xffd8a0, 3.2, 6, -4.95, FLOOR_Y + DOOR_H - 0.1, HALL.maxZ + 0.8);
  W.box(0.4, 0.06, 0.25, m(0x3a3f4a), -1.0, FLOOR_Y + DOOR_H + 0.1, HALL.maxZ + 0.2, {r: 0.02}); W.box(0.18, 0.08, 0.1, glow(0xbff4ff, 1.6), -1.0, FLOOR_Y + DOOR_H, HALL.maxZ + 0.26, {r: 0.03});
  point(0xbff4ff, 1.8, 4, -1.0, FLOOR_Y + DOOR_H - 0.2, HALL.maxZ + 0.7);
  for (const z of [2.6]) for (const x of [-5.8, -4.1, -1.9, -0.1]) W.box(0.16, DOOR_H, 0.24, m(0x4a505c), x, FLOOR_Y + DOOR_H / 2, z, {r: 0.02});
  Props.electricalBox(W.at(1.6, FLOOR_Y + 0.75, HALL.maxZ + 0.12), {w: 0.45, h: 0.6}); Props.trashBin(W.at(2.4, FLOOR_Y, 3.1), {color: 0x2f5a3a});
  for (const [x, z] of [[0.9, 3.3], [1.15, 3.45]]) { W.box(0.42, 0.32, 0.32, m(0x8a6a4a), x, FLOOR_Y + 0.16, z, {r: 0.02, ry: x}); W.box(0.43, 0.04, 0.05, m(0x5a4a3a), x, FLOOR_Y + 0.2, z, {ry: x}); } // sample crates
  for (let k = 0; k < 3; k++) W.cyl(0.11, 0.11, 0.4, m([0x2f7f7a, 0x5a6470, 0x2f7f7a][k]), 5.6 + (k % 2) * 0.25, FLOOR_Y + 0.2, 2.95 + k * 0.22, {n: 14}); // water sample drums
  // --- Night city behind: dark blocks with scattered lit windows ------------------------------------------------
  const lit = glow(0xffc878, 1.1), litCool = glow(0x9fd8ff, 0.8), unlit = mat(0x1c2230, {roughness: 0.4});
  const block = (x0, x1, z0, z1, top, c) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.1}); W.box(w + 0.2, 0.2, d + 0.2, m(0x2a3040), cx, top, cz, {r: 0.05});
    let k = 0; for (let y = base + 1.4; y < top - 0.6; y += 1.6) for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.4) { const v = (k++ * 7 + Math.round(top * 3)) % 9; W.box(0.7, 0.9, 0.06, v < 2 ? lit : v === 2 ? litCool : unlit, x, y, z1 + 0.03, {r: 0.02}); } };
  [[-19, -12, 6.0, 0x2c3344], [-12, -6, 8.4, 0x262c3c], [-6, 1, 7.0, 0x30374a], [1, 7, 9.2, 0x282e40], [7, 14, 6.6, 0x2e3546], [14, 20, 8.0, 0x272d3e]].forEach(([x0, x1, top, c], k) => block(x0, x1, -22, -10 - (k % 2) * 1.2, top, c));
  block(-19, -8.5, -9, 4.0, 3.0, 0x2a3142); block(8.6, 19, -9, 4.0, 2.4, 0x2c3344);
  W.box(60, 0.4, 40, m(0x1c2420), 0, -1.2, -6);

  // --- Roof and full-height outer walls: always present; only the detective stepping inside lifts them ----------
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, F = HALL.maxZ, RX = HALL.maxX;
  const uConc = own(C.concrete);
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uConc, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, F, -5.8, F); upWall(-4.1, F, -1.9, F); upWall(-0.1, F, RX, F); upWall(-5.8, F, -4.1, F, lintel); upWall(-1.9, F, -0.1, F, lintel); upWall(RX, HALL.minZ, RX, F);
  for (let k = 0; k < 7; k++) UW.box(0.9, 0.05, 0.22, own(0x2a2f38), -3.0 + k * 1.4, upH - 0.6, F + 0.02, {r: 0.01}); // weathering lines
  // the building's face: a painted name band, lit frosted windows, conduit, a rust streak, a CCTV camera
  const band = label('MUNICIPAL WATER QUALITY ANNEX', {w: 5.6, h: 0.42, bg: '#c9c2ae', fg: '#2a2d3c', size: 0.62, radius: 0.04}); band.position.set(2.9, upH - 0.95, F + 0.12); upperG.add(band);
  for (const x of [1.0, 4.8]) { UW.box(0.9, 0.55, 0.06, own(0xbff4e8, {emissive: 0x7fd8c8, emissiveIntensity: 0.55}), x, upH - 0.38, F + 0.11, {r: 0.02}); }
  for (const x of [-3.0]) UW.box(0.8, 0.5, 0.06, own(0xffe0a8, {emissive: 0xffc878, emissiveIntensity: 0.5}), x, upH - 0.4, F + 0.11, {r: 0.02});
  UW.rod([-6.2, upH - 0.25, F + 0.16], [6.2, upH - 0.25, F + 0.16], 0.04, own(0x6a707c)); UW.rod([6.2, upH - 0.25, F + 0.16], [6.2, -HALL.wallH + 0.2, F + 0.16], 0.04, own(0x6a707c));
  UW.box(0.12, 1.4, 0.03, own(0x7a4a32), 3.4, upH - 0.9, F + 0.115, {r: 0.01}); UW.box(0.08, 0.9, 0.03, own(0x7a4a32), -2.4, upH - 0.7, F + 0.115, {r: 0.01});
  UW.box(0.16, 0.14, 0.32, own(0xd7dde3), -3.0, upH - 0.15, F + 0.3, {r: 0.03, rx: 0.4});
  UB.flush(upperG);
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25;
  const {fans: roofFans} = flatRoof(RW, {x0: HALL.minX - o, x1: HALL.maxX + o, z0: HALL.minZ - o, z1: HALL.maxZ + o, y0, own, wall: 0x4a4f5c, coping: 0x6a707c, base: 0x3a3f4a, units: [[3.6, -3.6], [-4.6, -3.4]], vents: [[0.4, -4.0], [5.6, 0.8], [-1.8, 1.6]], hatch: [-5.2, 1.2], puddles: [[-2.4, 0.2, 0.5], [1.6, 1.4, 0.4], [4.6, -1.6, 0.35]], posts: false, liveParent: roofG});
  RB.flush(roofG);
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh && !roofMats.includes(mm.material)) { mm.material.userData.baseOp = mm.material.transparent ? mm.material.opacity : 1; roofMats.push(mm.material); } });
  fadesAtRuntime(roofMats); // its see-through shader is compiled while loading (kit.js)
  const roof = {k: 0, last: null};
  function applyRoof() { const k = roof.k, e = k * k * (3 - 2 * k); roofG.visible = k < 0.999; roofG.position.y = e * 1.4; for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = (mm.userData.baseOp ?? 1) * (1 - e); mm.depthWrite = k < 0.5; } upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e); }

  batch.flush(root);

  // --- People -------------------------------------------------------------------------------------------------------
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); return {g, ...a}; };
  const cast = {
    lucia: useNpcModel(actor(LOOKS.lucia, P.lucia.x, P.lucia.z, P.lucia.rotation), 'lucia'),
    halden: useNpcModel(actor(LOOKS.halden, P.halden.x, P.halden.z, P.halden.rotation), 'doctor'),
    nurse: useNpcModel(actor({...LOOKS.lucia, name: 'Nurse'}, P.nurse.x, P.nurse.z, P.nurse.rotation), 'nurse'),
    ortiz: useNpcModel(actor(LOOKS.ortiz, P.ortiz.x, P.ortiz.z, P.ortiz.rotation), 'ortiz'),
  };
  // the body: Jaxon in scrubs, lying on the platform, covered to the chin, eyes closed. Never animated.
  const lying = (x, z) => { const outer = group(root, x, FLOOR_Y + 0.72, z, Math.PI / 2); const p = createTownsperson({...LOOKS.jasonScrubs, eyesClosed: true}); const inner = group(outer, 0, 0, 0); inner.rotation.x = -Math.PI / 2; inner.scale.setScalar(S2); inner.add(p.object); p.object.position.y = -0.95; useNpcModel(p, 'jasonGown', {height: 2.35}); return outer; }; // the original Jaxon: same face, facility gown
  const body = group(root, 0, 0, 0);
  body.add(lying(PL.x - 0.05, PL.z));
  // posed copies for the reveal
  const hold = a => { const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(-1.1, 0, -0.1); r.arms.R.elbow.rotation.set(-0.5, 0, 0); return a; };
  const bag = a => { const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(0.1, 0, -0.15); const b = group(r.arms.R.hand, 0, -0.16, 0.02); live(b, rbox(0.28, 0.3, 0.12, 0.04), m(0xe8e4dc), 0, 0, 0); return a; };
  const van = group(root, 3.4, FLOOR_Y, 4.05, Math.PI); // out of the escort shot's frame, by the gate { const v = van; live(v, rbox(2.6, 1.2, 1.3, 0.16), m(0xe8ecef), 0, 0.95, 0); live(v, rbox(0.9, 0.85, 1.26, 0.16), m(0xe8ecef), -1.6, 0.78, 0); live(v, rbox(0.6, 0.45, 1.28, 0.08), mat(0x6f86b8, {roughness: 0.1, metalness: 0.4}), -1.7, 1.0, 0); live(v, rbox(2.62, 0.16, 1.32, 0.04), m(C.teal), 0, 0.6, 0); for (const [x, z] of [[-1.5, -0.62], [0.9, -0.62], [-1.5, 0.62], [0.9, 0.62]]) live(v, new THREE.CylinderGeometry(0.26, 0.26, 0.18, 16), m(0x1a1a1d), x, 0.27, z, {rx: Math.PI / 2}); }
  const stage = {
    photo: [],
    copy: [useNpcModel(actor(LOOKS.jasonScrubs, -1.2, 1.3, 0.6), 'jasonGown'), useNpcModel(actor(LOOKS.jason, -3.75, 0.5, Math.PI / 2), 'floralMan')],
    escort: [useNpcModel(bag(actor(LOOKS.jason, -3.3, 3.25, 1.45)), 'floralMan', {onReady: (B, inst) => { const b = new THREE.Mesh(rbox(0.28, 0.3, 0.12, 0.04), m(0xe8e4dc)); b.position.set(0.32, 0.85, 0.08); inst.object.add(b); }}), useNpcModel(actor(LOOKS.ortiz, -3.95, 3.45, 1.4), 'ortiz'), {g: van}],
    records: [useNpcModel(hold(actor(LOOKS.jasonScrubs, 5.0, 0.2, 0.4)), 'jasonGown')],
    hold: [useNpcModel(hold(actor(LOOKS.halden, 0.5, -2.05, 0)), 'doctor')],
    final: [useNpcModel(actor(LOOKS.jason, -2.9, 3.55, 1.25), 'floralMan'), useNpcModel(actor(LOOKS.lucia, -2.25, 3.2, 1.0), 'lucia')],
  };
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  const realFor = {copy: ['lucia'], escort: ['lucia'], records: ['lucia'], hold: ['halden', 'lucia'], final: ['lucia']}, bodyHiddenFor = ['copy', 'escort', 'records', 'hold'];
  let stageKey = null;
  function setStage(key) {
    stageKey = key;
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
    body.visible = !bodyHiddenFor.includes(key);
  }

  // --- Live: the flickering yard lamp, the chamber's glow, the facility's request ------------------------------------
  let toastFn = null, found = null, requestSent = false;
  function setPhotoMoment(on) { setStage(on ? 'photo' : null); }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    const p = ctx.player, inside = !ctx.pov && p && p.x > HALL.minX && p.x < HALL.maxX && p.z > HALL.minZ && p.z < HALL.maxZ + 0.05;
    const k = reduced ? (inside ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (inside ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    const look = ctx.state === 'investigate' ? ctx.player : null;
    for (const a of Object.values(cast)) a.motion.update(dt, 0, {reducedMotion: reduced, look});
    if (!reduced) {
      for (const f of roofFans) f.rotation.y += dt * 6;
      const flick = Math.sin(t * 23) > 0.93 || Math.sin(t * 7.3) > 0.985; yardLamp.intensity = flick ? 0.6 : 3.2;
      chamberLight.intensity = 2.7 + Math.sin(t * 1.6) * 0.4; chamberGlass.material.emissiveIntensity = 0.55 + Math.sin(t * 1.6) * 0.12;
      lampLight.intensity = 2.5 + Math.sin(t * 9) * 0.05;
      water.material.map.offset.x = t * 0.01;
    }
    // halfway in, the facility asks for its "returned subject" back
    if (!requestSent && found && toastFn && ctx.state === 'investigate' && found.size >= 5) {
      requestSent = true;
      toastFn('The observation terminal chimes: “RETURNED SUBJECT LOCATED. AUTHORIZE RETRIEVAL?”');
      setTimeout(() => toastFn('Jaxon: “Are they coming to arrest me?” · Marlowe: “Their paperwork doesn’t call it an arrest. Keep going, Detective.”', 'chief'), 4200);
    }
  }
  return {
    root, sun, update, setPhotoMoment, setStage,
    setToast(fn) { toastFn = fn; }, setFound(f) { found = f; }, silence() {},
    containers: {},
  };
}
