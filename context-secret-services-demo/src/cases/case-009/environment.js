// Case 004 (The Last Safe) environment: Ashgrove Labs on demonstration night. A polished presentation hall (stage,
// curved screen still reading ARCHIVE UNLOCKED, rows of chairs with abandoned visitor badges, champagne glasses) and,
// behind a glass partition, the working lab (cabinet B standing open, its keypad and sensor panel, the return dock,
// a server rack, a workstation, Felix's repair bench, the dispatch hatch with its pulsing amber light). The director's
// station sits on a mezzanine at the back. Roof lifts only when the detective is inside and not in the cat's POV.
import * as THREE from 'three';
import {PLACES as P, WALLS, GLASS_WALLS, HALL, LOT, FLOOR_Y, DOOR_H, GLASS_X, MEZZ, STAIRS, STAGE, DOORS} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, fadesAtRuntime, canopy, cached} from '../../environment/kit.js';
import {street, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import * as Props from '../../environment/props.js';
import {useNpcModel, turnBone} from '../../characters/npc-models.js';

const C = {
  wall: 0xe4dfd4, pillar: 0x7f93ad, pillarDark: 0x5f7390, floor: 0x55595f, floorLab: 0x6a6e74, wood: 0xa0673a, woodDark: 0x7a4a2a,
  steel: 0x9aa3ad, dark: 0x23272e, amber: 0xffb347, green: 0x5ce08a, red: 0xff5a5a, cream: 0xf2ede4, seat: 0x8f8a84, foam: 0x4a3a5a,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildLab(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-009-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const fb = (ctx, w, h, d, mt, x, y, z, o) => ctx.add(cached(`fb${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mt, x, y, z, o); // a plain (unrounded) box for small parts
  const m = c => mat(c);
  const dark = m(C.dark), steel = mat(C.steel, {metalness: 0.5, roughness: 0.35}), wood = m(C.wood), woodDark = m(C.woodDark), cream = m(C.cream), white = m(0xf6f6f2);

  // --- Evening outside, bright lab light inside -------------------------------------------------------------------
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2440'); gr.addColorStop(0.55, '#4a4a6a'); gr.addColorStop(1, '#b08a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x4a4a62, 26, 70);
  root.add(new THREE.HemisphereLight(0xd8e0f0, 0x2c2a34, 1.0));
  const sun = new THREE.DirectionalLight(0xffe8d0, 0.75); sun.position.set(9, 15, 10); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -15, right: 15, top: 12, bottom: -12, near: 2, far: 60});
  sun.shadow.radius = 4; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- The lot and the forecourt ---------------------------------------------------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(0x8a8680), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.6, 0.12, ld + 0.6, m(0x9a968e), 0, 0.02, lcz, {r: 0.06});
  const pave = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#b8b2a6'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(80,76,70,.45)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); } }, [8, 2]);
  W.box(lw + 0.4, 0.05, LOT.maxZ - HALL.maxZ, mat(0xffffff, {map: pave, roughness: 0.8}), 0, FLOOR_Y, (LOT.maxZ + HALL.maxZ) / 2, {r: 0.02});
  for (const x of [-5.9, 5.9]) { W.box(0.9, 0.5, 0.9, m(0x6a6e74), x, FLOOR_Y + 0.25, 3.9, {r: 0.05}); W.blob(0.42, m(0x4f7a4a), x, FLOOR_Y + 0.75, 3.9, {detail: 1}); }
  { const s = label('ASHGROVE LABS', {w: 2.6, h: 0.4, bg: '#23272e', fg: '#e9e4da', size: 0.6, radius: 0.05}); s.position.set(0.0, FLOOR_Y + 0.55, 4.3); s.rotation.y = 0; root.add(s); W.box(2.8, 0.7, 0.12, m(0x5f7390), 0.0, FLOOR_Y + 0.35, 4.24, {r: 0.04}); }

  // --- Floors -----------------------------------------------------------------------------------------------------
  const conc = (base, n) => canvasTexture(128, 128, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(20,22,26,.16)'; g.fillRect((i * 37) % w, (i * 53 + i * i) % w, 3, 2); } g.strokeStyle = 'rgba(20,22,26,.25)'; g.strokeRect(0, 0, w, w); }, n);
  const floor = (tex, x0, x1, z0, z1, o = {}) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.55, ...o})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, FLOOR_Y + 0.005, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, m(0x2a2d33), 0, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(conc('#565a62', [4, 5]), HALL.minX, GLASS_X, HALL.minZ, HALL.maxZ);
  floor(conc('#6e7279', [5, 5]), GLASS_X, HALL.maxX, HALL.minZ, HALL.maxZ, {roughness: 0.35});

  // --- Walls: warm plaster with blue-grey pillars; the glass partition ------------------------------------------
  const glass = mat(0xbfd8ea, {transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3});
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  const plaster = m(C.wall), cut = m(0x3a3f48);
  WALLS.forEach((w, i) => {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (GLASS_WALLS.includes(i)) { // glass panels in a steel frame, full height of the cutaway
      const h = HALL.wallH + 1.2;
      W.box(0.04, h, len, glass, cx, FLOOR_Y + h / 2, cz);
      for (let k = 0; k <= Math.round(len / 1.2); k++) W.box(0.07, h, 0.07, steel, cx, FLOOR_Y + h / 2, z0 + Math.min(len, k * 1.2));
      W.box(0.09, 0.07, len, steel, cx, FLOOR_Y + h, cz); W.box(0.09, 0.07, len, steel, cx, FLOOR_Y + 0.04, cz);
      return;
    }
    const h = i === 8 ? MEZZ.y : isTall(w) ? HALL.backWallH : HALL.wallH;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, plaster, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  });
  for (const [x, z, h] of [[-6.3, -4.85, HALL.backWallH], [-1.0, -4.85, HALL.backWallH], [3.6, -4.85, HALL.backWallH], [6.3, -4.85, HALL.backWallH], [-6.3, 0.0, HALL.backWallH], [6.3, 0.2, HALL.wallH + 0.02], [-6.3, 2.5, HALL.wallH + 0.02], [6.3, 2.5, HALL.wallH + 0.02]])
    W.box(0.42, h, 0.42, m(C.pillar), x, FLOOR_Y + h / 2, z, {r: 0.03});
  // a cable tray along the lab's back wall, under the mezzanine edge
  W.box(5.0, 0.08, 0.25, steel, 4.0, FLOOR_Y + 3.0, HALL.minZ + 0.25); for (let k = 0; k < 3; k++) W.rod([1.8, FLOOR_Y + 3.02 + k * 0.025, HALL.minZ + 0.2 + k * 0.04], [6.2, FLOOR_Y + 3.02 + k * 0.025, HALL.minZ + 0.2 + k * 0.04], 0.018, m([0x2a2d33, 0xc8243e, 0xe8a03a][k]));

  // --- The stage, the curved screen, the podium --------------------------------------------------------------------
  { const sw = STAGE.x1 - STAGE.x0, sd = STAGE.z1 - STAGE.z0;
    W.box(sw, STAGE.h, sd, woodDark, (STAGE.x0 + STAGE.x1) / 2, FLOOR_Y + STAGE.h / 2, (STAGE.z0 + STAGE.z1) / 2, {r: 0.02});
    W.box(sw - 0.1, 0.03, sd - 0.1, m(0x4a4e56), (STAGE.x0 + STAGE.x1) / 2, FLOOR_Y + STAGE.h + 0.01, (STAGE.z0 + STAGE.z1) / 2);
    W.box(sw + 0.02, 0.06, 0.06, wood, (STAGE.x0 + STAGE.x1) / 2, FLOOR_Y + STAGE.h - 0.02, STAGE.z1, {r: 0.01});
    for (let k = 1; k <= 2; k++) { const h = STAGE.h * k / 3; W.box(0.32, h, 0.9, wood, STAGE.x1 + 0.16 + (2 - k) * 0.3, FLOOR_Y + h / 2, STAGE.z0 + 0.75, {r: 0.01}); } } // two steps at the stage's east end
  const SW = P.screen.w, SX = P.screen.x, SY = FLOOR_Y + 2.05, screenTex = canvasTexture(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1a26'); gr.addColorStop(1, '#122a36'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,180,220,.25)'; g.lineWidth = 2; for (const [x, y, ww, hh] of [[24, 30, 120, 90], [370, 40, 118, 70], [380, 140, 100, 70]]) g.strokeRect(x, y, ww, hh);
    g.fillStyle = '#5ce08a'; g.textAlign = 'center'; g.font = 'bold 52px sans-serif'; g.fillText('ARCHIVE', w / 2, 104); g.fillText('UNLOCKED', w / 2, 160);
    g.fillStyle = '#cfe4f4'; g.font = 'italic 18px sans-serif'; g.fillText('“The lock was never the difficult part.”', w / 2, 204);
    g.fillStyle = 'rgba(92,224,138,.6)'; g.fillRect(w / 2 - 60, 218, 120, 10); });
  { const geo = new THREE.CylinderGeometry(4.2, 4.2, 1.7, 40, 1, true, -SW / 8.4, SW / 4.2); // a gentle curve, concave toward the hall
    const s = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: screenTex, emissiveMap: screenTex, emissive: 0xffffff, emissiveIntensity: 0.95, side: THREE.BackSide}));
    s.position.set(SX, SY, HALL.minZ + 0.34 + 4.2); s.rotation.y = Math.PI; screenTex.wrapS = THREE.RepeatWrapping; screenTex.repeat.x = -1; root.add(s);
    W.box(SW + 0.3, 1.95, 0.12, dark, SX, SY, HALL.minZ + 0.15, {r: 0.04}); }
  for (const dx of [-1.2, 0, 1.2]) { const k = W.at(SX + dx, FLOOR_Y + 3.35, HALL.minZ + 0.6); k.box(0.12, 0.12, 0.2, dark, 0, 0, 0, {r: 0.03}); k.cyl(0.05, 0.05, 0.02, glow(0xfff4d8, 1.6), 0, -0.07, 0.04, {n: 10}); }
  point(0x9fe8c0, 1.4, 6, SX, FLOOR_Y + 2.0, HALL.minZ + 1.6); point(0xfff0d8, 1.6, 6, P.podium.x, FLOOR_Y + 2.6, P.podium.z + 0.4);
  { const k = W.at(P.podium.x, FLOOR_Y + STAGE.h, P.podium.z, 0.2); k.box(0.55, 1.05, 0.42, white, 0, 0.525, 0, {r: 0.04}); k.box(0.62, 0.05, 0.5, m(0xc8ccd4), 0, 1.07, -0.02, {r: 0.02, rx: -0.2});
    k.rod([0.12, 1.08, 0.05], [0.18, 1.32, 0.15], 0.008, dark); k.cyl(0.035, 0.03, 0.09, mat(0xcfe4f4, {transparent: true, opacity: 0.5}), -0.16, 1.14, 0.06, {n: 10}); }
  // the floor box under the screen: a steel plate, lid up, cables fanning out
  { const k = W.at(P.floorbox.x, FLOOR_Y, P.floorbox.z + 0.08); k.box(0.6, 0.04, 0.42, steel, 0, 0.02, 0, {r: 0.01}); k.box(0.6, 0.4, 0.03, steel, 0, 0.22, -0.2, {r: 0.01, rx: -0.25});
    Props.cableBundle(k, [-0.2, 0.04, 0.0], [-1.6, 0.03, -0.5], {n: 3}); Props.cableBundle(k, [0.2, 0.04, 0.0], [2.4, 0.03, -0.3], {n: 2}); }
  // the demonstration terminal and the presentation controller
  { const k = W.at(P.terminal.x, FLOOR_Y, P.terminal.z); Props.officeDesk(k, {w: 0.9, d: 0.6, pedestal: 'right', top: 0xd8dce2, body: 0x9aa3ad}); const top = k.at(0, 0.74, 0);
    Props.flatMonitor(top, {x: 0, z: -0.08, screen: 0x5ce08a, w: 0.5, h: 0.3}); Props.keyboard(top, {x: 0, z: 0.15, color: 0x2a2d33}); }
  Props.officeChair(W.at(P.terminal.x + 0.1, FLOOR_Y, P.terminal.z + 0.75, Math.PI));
  { const k = W.at(P.controller.x, FLOOR_Y, P.controller.z, Math.PI / 2); Props.officeDesk(k, {w: 0.8, d: 0.5, pedestal: 'left', top: 0xd8dce2, body: 0x9aa3ad}); const top = k.at(0, 0.74, 0);
    Props.flatMonitor(top, {x: -0.1, z: -0.06, screen: 0x9fd0ff, w: 0.36, h: 0.24}); top.box(0.3, 0.04, 0.18, dark, 0.2, 0.02, 0.08, {r: 0.01}); for (let i = 0; i < 6; i++) top.box(0.03, 0.012, 0.03, glow([0x5ce08a, 0xffb347, 0x9fd0ff][i % 3], 1.2), 0.1 + (i % 3) * 0.08, 0.05, 0.04 + Math.floor(i / 3) * 0.06);
    top.box(0.21, 0.003, 0.3, white, -0.25, 0.01, 0.1, {ry: 0.2}); }

  // --- Audience: chairs, badges, Tess's press table, the refreshments ------------------------------------------------
  const seat = m(C.seat), seatDark = m(0x6a6660), badge = m(0xf6f6f2), lanyard = m(0x2f5a9a);
  P.rows.forEach((z, ri) => P.seats.forEach((x, si) => { const k = W.at(x, FLOOR_Y, z, Math.PI);
    k.box(0.5, 0.08, 0.46, seat, 0, 0.45, 0, {r: 0.04}); k.box(0.5, 0.5, 0.07, seat, 0, 0.74, 0.21, {r: 0.04, rx: -0.12}); k.box(0.06, 0.45, 0.4, seatDark, -0.25, 0.22, 0); k.box(0.06, 0.45, 0.4, seatDark, 0.25, 0.22, 0);
    if ((ri * 4 + si) % 3 === 1) { k.box(0.08, 0.11, 0.01, badge, 0.05, 0.5, -0.05, {rx: -Math.PI / 2 + 0.1}); k.torus(0.07, 0.008, lanyard, 0.05, 0.5, 0.06, {rx: Math.PI / 2}); } }));
  { const T = P.press, k = W.at(T.x, FLOOR_Y, T.z); k.box(T.w, 0.05, T.d, m(0xe2e2dc), 0, 0.74, 0, {r: 0.02}); for (const dx of [-0.52, 0.52]) for (const dz of [-0.22, 0.22]) k.box(0.04, 0.72, 0.04, steel, dx, 0.36, dz);
    const top = k.at(0, 0.77, 0); top.box(0.18, 0.12, 0.1, dark, -0.3, 0.06, 0, {r: 0.02}); top.cyl(0.045, 0.045, 0.12, m(0x14161a), -0.3, 0.07, 0.1, {rx: Math.PI / 2, n: 14}); // Tess's camera
    Props.laptop(top, {x: 0.3, z: 0, ry: 0.2, screen: 0xcfe4f4}); }
  { const T = P.refresh, k = W.at(T.x, FLOOR_Y, T.z); k.box(T.w, 0.05, T.d, white, 0, 0.74, 0, {r: 0.02}); for (const dx of [-0.22, 0.22]) for (const dz of [-0.58, 0.58]) k.box(0.04, 0.72, 0.04, steel, dx, 0.36, dz);
    const gl = mat(0xdff0ff, {transparent: true, opacity: 0.45, roughness: 0.05}); for (let i = 0; i < 6; i++) { k.cyl(0.025, 0.02, 0.07, gl, -0.12 + (i % 2) * 0.2, 0.85, -0.45 + Math.floor(i / 2) * 0.18, {n: 8}); k.cyl(0.004, 0.004, 0.06, gl, -0.12 + (i % 2) * 0.2, 0.79, -0.45 + Math.floor(i / 2) * 0.18, {n: 4}); }
    k.cyl(0.14, 0.14, 0.015, white, 0.0, 0.78, 0.35, {n: 18}); for (let i = 0; i < 4; i++) k.torus(0.035, 0.016, m(0xc8884a), -0.05 + (i % 2) * 0.1, 0.8, 0.3 + Math.floor(i / 2) * 0.1, {rx: Math.PI / 2}); }
  for (const [x, z] of [[-4.8, -0.2], [-2.2, -1.6], [-4.2, 1.2]]) point(0xfff2e0, 1.3, 5.5, x, FLOOR_Y + 2.8, z);

  // --- The mezzanine (director's station) and its stairs ----------------------------------------------------------
  { const mw = MEZZ.x1 - MEZZ.x0, md = MEZZ.z1 - MEZZ.z0, mx = (MEZZ.x0 + MEZZ.x1) / 2, mz = (MEZZ.z0 + MEZZ.z1) / 2;
    W.box(mw, 0.14, md, m(0x8a9098), mx, FLOOR_Y + MEZZ.y, mz, {r: 0.02});
    for (let k = 0; k <= 6; k++) W.box(0.04, 0.9, 0.04, steel, MEZZ.x0 + 0.1 + k * (mw - 0.2) / 6, FLOOR_Y + MEZZ.y + 0.5, MEZZ.z1 - 0.05);
    W.box(mw, 0.05, 0.06, steel, mx, FLOOR_Y + MEZZ.y + 0.95, MEZZ.z1 - 0.05, {r: 0.02}); W.box(mw, 0.04, 0.05, steel, mx, FLOOR_Y + MEZZ.y + 0.5, MEZZ.z1 - 0.05);
    const k = W.at(0.2, FLOOR_Y + MEZZ.y + 0.07, -4.45); Props.officeDesk(k, {w: 1.6, d: 0.65, pedestal: 'right', top: 0xe2e4e8, body: 0x8a9098}); const top = k.at(0, 0.74, 0);
    Props.flatMonitor(top, {x: -0.4, z: -0.1, screen: 0x9fd0ff, w: 0.46, h: 0.28}); Props.flatMonitor(top, {x: 0.15, z: -0.1, screen: 0x7fe0c0, w: 0.46, h: 0.28}); Props.keyboard(top, {x: -0.1, z: 0.15, color: 0x2a2d33}); Props.paperStack(top, {x: 0.6, z: 0.1, n: 3});
    Props.officeChair(W.at(0.0, FLOOR_Y + MEZZ.y + 0.07, -3.7, Math.PI));
    Props.filingCabinet(W.at(-0.7, FLOOR_Y + MEZZ.y + 0.07, -4.6), {drawers: 3, color: 0x7f93ad});
    { const s = label('DIRECTOR', {w: 0.7, h: 0.14, bg: '#5f7390', fg: '#fff', size: 0.6, radius: 0.03}); s.position.set(mx, FLOOR_Y + MEZZ.y + 1.12, MEZZ.z1 - 0.02); root.add(s); } }
  { const n = 9, sx = (STAIRS.x0 + STAIRS.x1) / 2, sw = STAIRS.x1 - STAIRS.x0, len = STAIRS.z1 - STAIRS.z0;
    for (let i = 0; i < n; i++) { const h = MEZZ.y * (i + 1) / n, z = STAIRS.z1 - (i + 0.5) * len / n; W.box(sw, 0.05, len / n + 0.02, m(0x5a6068), sx, FLOOR_Y + h, z, {r: 0.01}); }
    // the landing at the top: joins the stairs to the mezzanine floor, railed on its open east side
    { const lw = STAIRS.x1 - MEZZ.x1, lx = (MEZZ.x1 + STAIRS.x1) / 2, ld = MEZZ.z1 - MEZZ.z0, lz = (MEZZ.z0 + MEZZ.z1) / 2, rx = STAIRS.x1 - 0.03;
      W.box(lw, 0.14, ld, m(0x8a9098), lx, FLOOR_Y + MEZZ.y, lz, {r: 0.02});
      fb(W, 0.06, MEZZ.y - 0.07, 0.06, steel, rx, FLOOR_Y + (MEZZ.y - 0.07) / 2, MEZZ.z1 - 0.05); // a leg under the open corner
      for (let k = 0; k <= 4; k++) fb(W, 0.04, 0.9, 0.04, steel, rx, FLOOR_Y + MEZZ.y + 0.5, MEZZ.z1 - 0.05 - k * (ld - 0.15) / 4);
      fb(W, 0.06, 0.05, ld, steel, rx, FLOOR_Y + MEZZ.y + 0.95, lz); fb(W, 0.05, 0.04, ld, steel, rx, FLOOR_Y + MEZZ.y + 0.5, lz); }
    for (const x of [STAIRS.x0, STAIRS.x1]) { W.rod([x, FLOOR_Y + 0.05, STAIRS.z1], [x, FLOOR_Y + MEZZ.y + 0.05, STAIRS.z0], 0.03, m(0x4a5058)); W.rod([x, FLOOR_Y + 0.95, STAIRS.z1], [x, FLOOR_Y + MEZZ.y + 0.95, STAIRS.z0], 0.022, steel); } }

  // --- Cabinet B, its keypad and sensor panel ----------------------------------------------------------------------
  const CB = P.cabinet, cab = W.at(CB.x, FLOOR_Y, CB.z, 0);
  cab.box(CB.w, 1.85, CB.d, m(0x1e2228), 0, 0.925, 0, {r: 0.03});
  cab.box(CB.w - 0.1, 1.7, 0.02, m(0x2a2f38), 0, 0.95, -CB.d / 2 + 0.06);
  for (let i = 0; i < 2; i++) { cab.box(CB.w - 0.16, 0.34, 0.3, m(C.foam), 0, 1.45 - i * 0.5, -0.05, {r: 0.03}); }
  cab.box(0.34, 0.2, 0.02, m(0x2a2030), 0, 1.47, 0.11); // the empty slot, a dark hollow in the foam
  cab.box(0.3, 0.18, 0.12, m(0x14161a), 0, 0.95, -0.04, {r: 0.02}); // the lower slot still holds something boring
  cab.cyl(0.015, 0.015, 0.08, steel, -0.2, 0.55, 0.05, {rx: Math.PI / 2, n: 6}); // the empty hook ("DX diagnostic (temp)")
  { const dg = group(root, CB.x + CB.w / 2, FLOOR_Y, CB.z + CB.d / 2, 1.9); live(dg, rbox(CB.w, 1.8, 0.03, 0.01), glass, -CB.w / 2, 0.93, 0); live(dg, rbox(CB.w, 0.05, 0.05, 0.01), steel, -CB.w / 2, 1.82, 0); live(dg, rbox(CB.w, 0.05, 0.05, 0.01), steel, -CB.w / 2, 0.04, 0); } // the glass door, hinged on the right, swung open
  { const cl = label('CABINET B', {w: 0.6, h: 0.12, bg: '#7f93ad', fg: '#fff', size: 0.6, radius: 0.03}); cl.position.set(CB.x, FLOOR_Y + 2.0, CB.z + CB.d / 2 + 0.01); root.add(cl); }
  { const k = W.at(P.keypad.x, FLOOR_Y + 1.35, P.keypad.z + 0.05); k.box(0.22, 0.32, 0.06, m(0x2a2d33), 0, 0, 0, {r: 0.02}); k.box(0.16, 0.08, 0.01, glow(0x5ce08a, 0.9), 0, 0.08, 0.035); for (let i = 0; i < 9; i++) k.box(0.035, 0.03, 0.01, m(0xc8ccd4), -0.05 + (i % 3) * 0.05, -0.02 - Math.floor(i / 3) * 0.04, 0.035); }
  { const k = W.at(P.sensor.x, FLOOR_Y + 1.35, P.sensor.z + 0.05); k.box(0.32, 0.38, 0.08, m(0xc8ccd4), 0, 0, 0, {r: 0.02}); k.box(0.24, 0.12, 0.01, m(0x14161a), 0, 0.08, 0.045); k.box(0.06, 0.04, 0.01, glow(C.amber, 1.6), -0.08, -0.08, 0.045); k.box(0.06, 0.04, 0.01, glow(C.green, 0.9), 0.04, -0.08, 0.045);
    k.rod([0.12, -0.18, 0.04], [0.16, -0.5, 0.06], 0.008, m(0xc8243e)); } // a dangling test lead
  Props.electricalBox(W.at(1.45, FLOOR_Y + 1.4, MEZZ.z1 + 0.12), {w: 0.3, h: 0.4});

  // --- The return dock, the lab desks, the rack, the repair bench -------------------------------------------------
  { const D = P.dock, k = W.at(D.x, FLOOR_Y, D.z, 0); Props.officeDesk(k, {w: D.w, d: D.d, pedestal: 'right', top: 0xe8eaee, body: 0x9aa3ad}); const top = k.at(0, 0.74, 0);
    top.box(0.36, 0.08, 0.22, m(0x2a2d33), -0.2, 0.04, 0, {r: 0.02}); top.box(0.18, 0.05, 0.12, m(0x16181d), -0.2, 0.1, 0, {r: 0.01}); top.box(0.025, 0.025, 0.01, glow(C.amber, 2.0), -0.13, 0.13, 0.03); // the docked cartridge, amber light on
    Props.flatMonitor(top, {x: 0.3, z: -0.1, screen: 0x9fd0ff}); top.cyl(0.04, 0.035, 0.09, white, 0.45, 0.045, 0.15, {n: 10}); }
  { const k = W.at(P.rack.x, FLOOR_Y, P.rack.z); k.box(0.7, 2.1, 0.7, m(0x1a1d22), 0, 1.05, 0, {r: 0.03}); for (let i = 0; i < 10; i++) { k.box(0.6, 0.12, 0.02, m(0x2a2f38), 0, 0.3 + i * 0.17, 0.36); for (let j = 0; j < 3; j++) k.box(0.02, 0.02, 0.01, glow([0x5ce08a, 0x9fd0ff, 0xffb347][(i + j) % 3], 1.6), -0.24 + j * 0.05, 0.3 + i * 0.17, 0.375); }
    const lb = label('RACK 2 · DEMO SERVER', {w: 0.62, h: 0.1, bg: '#2a2f38', fg: '#9fd0ff', size: 0.55, radius: 0.02}); lb.position.set(P.rack.x, FLOOR_Y + 2.2, P.rack.z + 0.37); root.add(lb); }
  { const S = P.station, k = W.at(S.x, FLOOR_Y, S.z, 0); Props.officeDesk(k, {w: S.w, d: S.d, pedestal: 'left', top: 0xe8eaee, body: 0x9aa3ad}); const top = k.at(0, 0.74, 0);
    Props.flatMonitor(top, {x: -0.3, z: -0.1, screen: 0x9fd0ff, w: 0.46, h: 0.28}); Props.flatMonitor(top, {x: 0.25, z: -0.1, screen: 0x7fe0c0, w: 0.46, h: 0.28}); Props.keyboard(top, {x: -0.05, z: 0.15, color: 0x2a2d33});
    top.box(0.08, 0.002, 0.08, m(0xffe46a), 0.55, 0.005, 0.15, {ry: 0.3}); }
  Props.officeChair(W.at(P.station.x - 0.1, FLOOR_Y, P.station.z + 0.8, Math.PI + 0.3));
  { const B = P.bench, k = W.at(B.x, FLOOR_Y, B.z, 0); Props.officeDesk(k, {w: B.w, d: B.d, pedestal: 'right', top: 0x6a8a9a, body: 0x8a9098}); const top = k.at(0, 0.74, 0);
    top.box(0.2, 0.12, 0.14, m(0xe8dcc0), -0.35, 0.06, 0.05, {r: 0.01}); top.box(0.2, 0.002, 0.14, m(0xf6f6f2), -0.35, 0.125, 0.05); // the opened sensor box
    top.box(0.21, 0.003, 0.28, white, 0.1, 0.005, 0.1, {ry: -0.2}); top.box(0.07, 0.14, 0.01, m(0x1f2433), 0.42, 0.07, -0.12, {rx: -0.3}); // ticket; phone propped up
    Props.deskLamp(top, {x: 0.45, z: -0.2, ry: -0.6, color: 0x5f7390}); top.rod([-0.1, 0.01, 0.15], [0.15, 0.01, 0.2], 0.012, m(0xc8243e)); // a screwdriver
    const peg = W.at(B.x, FLOOR_Y + 1.5, HALL.minZ + 0.13); peg.box(1.2, 0.7, 0.03, m(0xc8ccd4), 0, 0, 0, {r: 0.01}); for (let i = 0; i < 7; i++) peg.box(0.04, 0.16 + (i % 3) * 0.05, 0.03, m([0xc8243e, 0x2a2d33, 0xe8a03a][i % 3]), -0.45 + i * 0.15, -0.05, 0.03, {r: 0.01}); }
  Props.officeChair(W.at(P.bench.x - 0.2, FLOOR_Y, P.bench.z + 0.8, Math.PI - 0.4));
  for (const [x, z] of [[2.0, -1.0], [4.4, -2.0], [4.2, 1.0]]) Props.fluorescentLight(W.at(x, FLOOR_Y + 3.2, z), {len: 1.4});
  for (const [x, z] of [[1.2, -1.6], [4.4, -2.4], [4.2, 1.2]]) point(0xeef6ff, 1.5, 5.5, x, FLOOR_Y + 2.7, z);

  // --- The dispatch hatch, the trolley, the kiosk, the security desk ----------------------------------------------
  const HX = P.hatch.x - 0.12, HZ = P.hatch.z;
  { const k = W.at(HX, FLOOR_Y, HZ, -Math.PI / 2); k.box(1.0, 0.9, 0.1, m(0x8a9098), 0, 0.75, 0, {r: 0.02}); k.box(0.8, 0.66, 0.04, m(0x5a6068), 0, 0.72, 0.05, {r: 0.02}); k.box(0.5, 0.05, 0.05, steel, 0, 0.9, 0.08, {r: 0.02});
    k.box(0.96, 0.08, 0.02, m(0xffd46c), 0, 0.32, 0.06); for (let i = 0; i < 6; i++) k.box(0.08, 0.08, 0.021, m(0x1a1c22), -0.4 + i * 0.16, 0.32, 0.062, {rz: 0.8});
    k.box(0.06, 0.06, 0.03, glow(C.green, 1.4), 0.6, 0.85, 0.05); k.box(0.06, 0.06, 0.03, glow(C.red, 0.6), 0.6, 0.72, 0.05); }
  const hatchLamp = live(root, rbox(0.3, 0.12, 0.14, 0.03), glow(C.amber, 1.6).clone(), HX - 0.04, FLOOR_Y + 1.22, HZ); hatchLamp.rotation.y = -Math.PI / 2;
  const hatchLight = point(C.amber, 0.8, 3.5, HX - 0.6, FLOOR_Y + 1.3, HZ);
  { const s = label('SECURE DISPATCH', {w: 0.9, h: 0.13, bg: '#23272e', fg: '#ffd46c', size: 0.6, radius: 0.03}); s.position.set(HX - 0.06, FLOOR_Y + 1.12, HZ - 0.7); s.rotation.y = -Math.PI / 2; root.add(s); }
  { const k = W.at(P.trolley.x, FLOOR_Y, P.trolley.z, Math.PI / 2); Props.utilityCart(k, {color: 0xc8ccd4, bed: 0x5a6068}); k.box(0.4, 0.2, 0.3, m(0x1a1c22), 0.05, 0.98, 0, {r: 0.03}); k.box(0.25, 0.14, 0.2, m(0xb89a6a), -0.25, 0.95, 0.05, {r: 0.02}); }
  { const k = W.at(P.kiosk.x, FLOOR_Y, P.kiosk.z, -Math.PI / 2); k.box(0.5, 1.3, 0.3, m(0xc8ccd4), 0, 0.65, 0, {r: 0.04}); k.box(0.36, 0.26, 0.02, glow(0x9fd0ff, 0.8), 0, 1.1, 0.16, {rx: -0.2}); k.box(0.2, 0.02, 0.06, white, 0, 0.8, 0.17); }
  { const S = P.secdesk, k = W.at(S.x, FLOOR_Y, S.z, Math.PI); Props.officeDesk(k, {w: S.w, d: S.d, pedestal: 'left', top: 0xe8eaee, body: 0x7f93ad}); const top = k.at(0, 0.74, 0);
    Props.flatMonitor(top, {x: -0.2, z: -0.08, screen: 0xb0c8ff}); top.cyl(0.04, 0.035, 0.09, white, 0.4, 0.045, 0.1, {n: 10}); Props.paperStack(top, {x: 0.25, z: 0.12, n: 2}); }
  Props.fireExtinguisher(W.at(6.1, FLOOR_Y + 0.2, 1.7, -Math.PI / 2)); Props.trashBin(W.at(-0.4, FLOOR_Y, 2.1));
  // the doors (the hall's double door, the lab door), both standing open onto the forecourt
  for (const [x0, x1, ry] of [[DOORS.hall[0], DOORS.hall[1], 1.2], [DOORS.lab[0], DOORS.lab[1], -1.1]]) { const w = x1 - x0, dg = group(root, ry > 0 ? x0 : x1, FLOOR_Y, HALL.maxZ, ry); live(dg, rbox(w * 0.98, 2.3, 0.06, 0.02), glass, (ry > 0 ? 1 : -1) * w / 2, 1.15, 0); live(dg, rbox(0.06, 2.3, 0.08, 0.01), steel, (ry > 0 ? 1 : -1) * w, 1.15, 0); }
  // the glass partition's door, pulled open
  { const dg = group(root, GLASS_X, FLOOR_Y, DOORS.glass[0], 1.3); live(dg, rbox(0.04, 2.3, DOORS.glass[1] - DOORS.glass[0], 0.01), glass, 0, 1.15, (DOORS.glass[1] - DOORS.glass[0]) / 2); live(dg, rbox(0.06, 0.4, 0.05, 0.01), steel, 0.05, 1.05, DOORS.glass[1] - DOORS.glass[0] - 0.1); }

  // --- Roof, upper walls: always present; only the detective stepping inside lifts them ----------------------------
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0); roofG.userData.noClimb = true; // the roof is never a step, even while it stays on in the cat's view
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, F = HALL.maxZ, RX = HALL.maxX;
  const uWall = own(C.wall), uPillar = own(C.pillar);
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uWall, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, F, DOORS.hall[0], F); upWall(DOORS.hall[0], F, DOORS.hall[1], F, lintel); upWall(DOORS.hall[1], F, DOORS.lab[0], F); upWall(DOORS.lab[0], F, DOORS.lab[1], F, lintel); upWall(DOORS.lab[1], F, RX, F); upWall(RX, HALL.minZ, RX, F);
  for (const [x, z] of [[6.3, 0.2], [-6.3, 2.5], [6.3, 2.5]]) UW.box(0.42, upH, 0.42, uPillar, x, upH / 2, z, {r: 0.03});
  for (const x of [-5.0, -0.6, 4.6]) UW.box(1.6, 0.9, 0.04, own(0xffe6bc, {emissive: 0xffc980, emissiveIntensity: 0.7, roughness: 0.3}), x, upH - 1.1, F + 0.11, {r: 0.02}); // high windows, lit from inside
  { const fs = label('ASHGROVE LABS · RESEARCH', {w: 3.6, h: 0.3, bg: '#23272e', fg: '#e9e4da', size: 0.62, radius: 0.04}); fs.position.set(0.6, upH - 0.3, F + 0.13); upperG.add(fs); }

  // --- The research park around the lab (scenery only: the detective's walkable area is still the lot) ----------
  // A road in front; across it the campus car park, a gatehouse and the visitor pavilion; the data centre and the
  // deliveries building either side (split at the cutaway line like the lab, so stepping inside lowers them too);
  // a research tower and the city behind.
  {
    const lawn = m(0x3f5a3c), path = m(0x8f8a82), trim = m(0x2a2d36), roofTop = m(0x4e5260), tyre = m(0x16171c);
    const lit = glow(0xffd9a0, 0.9), cool = glow(0xbfe4ff, 0.55), unlit = mat(0x1c2230, {roughness: 0.25, metalness: 0.3});
    const KERB = LOT.maxZ + 0.3, S = HALL.wallH;
    W.box(120, 0.4, 120, m(0x232823), 0, -1.2, 0); // the ground beyond everything
    for (const s of [-1, 1]) W.box(19, 0.1, KERB - LOT.minZ + 0.3, lawn, s * (LOT.maxX + 0.3 + 9.5), -0.03, (KERB + LOT.minZ - 0.3) / 2, {r: 0.02}); // lawns either side
    W.box(52, 0.1, 22, lawn, 0, -0.03, LOT.minZ - 0.3 - 11, {r: 0.02}); // and behind
    const {RZ1} = street(W, {edge: KERB, pavement: 1.1, crossX: -0.5, grassBeyond: 0x3f5a3c, len: 56});
    const CZ = RZ1 + 1.9; // the campus frontage across the road
    const part = (w, y0, y1, d, mt, x, z) => { const a = Math.min(y1, S), b = Math.max(y0, S); // below the cutaway → W, above → UW
      if (a > y0) W.box(w, a - y0, d, mt, x, FLOOR_Y + (y0 + a) / 2, z, {r: 0.02});
      if (y1 > b) UW.box(w, y1 - b, d, mt, x, (b + y1) / 2 - S, z, {r: 0.02}); };
    const car = (x, z, ry, c) => { const g = W.at(x, 0, z, ry); g.box(1.9, 0.48, 0.9, m(c), 0, 0.4, 0, {r: 0.12}); g.box(1.0, 0.36, 0.8, unlit, -0.1, 0.8, 0, {r: 0.1}); for (const dx of [-0.6, 0.6]) for (const dz of [-0.42, 0.42]) g.cyl(0.17, 0.17, 0.1, tyre, dx, 0.17, dz, {n: 12, rx: Math.PI / 2}); };

    // left: the data centre, louvred, chillers humming on the roof
    { const x0 = -13.6, x1 = -7.4, cx = (x0 + x1) / 2, z0 = -5.0, z1 = 2.8, cz = (z0 + z1) / 2, d = z1 - z0, h = 3.3;
      part(x1 - x0, -0.1, h, d, m(0x6a7280), cx, cz); part(x1 - x0 + 0.14, h - 0.06, h + 0.06, d + 0.14, roofTop, cx, cz);
      for (const z of [-3.4, -1.2, 1.0]) part(1.3, h + 0.06, h + 0.75, 1.1, steel, -11.6, z);
      for (let k = 0; k < 6; k++) part(3.6, 0.5 + k * 0.32, 0.6 + k * 0.32, 0.06, trim, -11.2, z1 + 0.03); // louvres
      part(1.0, 0, 2.1, 0.05, m(0x22252e), -8.4, z1 + 0.03); part(0.16, 0.9, 1.06, 0.06, glow(C.red, 1.2), -7.8, z1 + 0.05);
      W.box(1.4, 0.05, KERB - z1, path, -8.4, 0.03, (KERB + z1) / 2, {r: 0.02});
      const s = label('ASHGROVE DATA CENTRE', {w: 2.6, h: 0.34, bg: '#23272e', fg: '#e9e4da', size: 0.56, radius: 0.05}); s.position.set(-11.2, FLOOR_Y + 0.5, 4.2); root.add(s); W.box(2.8, 0.62, 0.12, m(C.pillarDark), -11.2, FLOOR_Y + 0.31, 4.14, {r: 0.04}); }
    // right: deliveries (Building 2), a roller shutter half up and a van at the bay
    { const x0 = 7.4, x1 = 13.6, cx = (x0 + x1) / 2, z0 = -5.0, z1 = 2.8, cz = (z0 + z1) / 2, d = z1 - z0, h = 3.1;
      part(x1 - x0, -0.1, h, d, m(0xd8d2c6), cx, cz); part(x1 - x0 + 0.14, h - 0.06, h + 0.06, d + 0.14, roofTop, cx, cz);
      part(2.6, 0, 2.4, 0.05, m(0x1a1d24), 10.8, z1 + 0.02); part(2.6, 1.3, 2.4, 0.07, m(0x8a929c), 10.8, z1 + 0.04); // the bay, shutter half up
      part(3.2, 2.5, 2.62, 1.0, trim, 10.8, z1 + 0.5); // canopy over the bay
      part(1.4, 0.9, 1.9, 0.05, lit, 8.4, z1 + 0.03); part(x1 - x0 - 0.4, 2.7, 2.95, 0.06, m(C.pillar), cx, z1 + 0.04);
      W.box(3.4, 0.05, KERB - z1, mat(0x3a3d44, {roughness: 0.6}), 10.8, 0.03, (KERB + z1) / 2, {r: 0.02});
      { const g = W.at(10.8, 0, 4.05, Math.PI / 2); g.box(2.4, 1.3, 1.1, m(0xf2f0ea), 0.25, 0.85, 0, {r: 0.1}); g.box(0.9, 0.9, 1.06, m(0xf2f0ea), -1.3, 0.65, 0, {r: 0.12}); g.box(0.5, 0.42, 1.08, unlit, -1.45, 0.95, 0, {r: 0.06}); for (const dx of [-1.3, 0.9]) for (const dz of [-0.5, 0.5]) g.cyl(0.2, 0.2, 0.12, tyre, dx, 0.2, dz, {n: 12, rx: Math.PI / 2}); } }
    // behind: the research tower and a lower annexe, lit late
    { const x0 = -3.5, x1 = 4.5, z = -14, top = 9.5, front = z + 3.02;
      W.box(x1 - x0, top + 1, 6, m(0x5a6478), (x0 + x1) / 2, top / 2 - 0.5, z, {r: 0.1}); W.box(x1 - x0 + 0.2, 0.3, 6.2, roofTop, (x0 + x1) / 2, top + 0.1, z, {r: 0.04});
      let k = 0; for (let y = 4.4; y < top - 0.8; y += 1.5) for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.3) W.box(0.9, 0.9, 0.06, (k++ * 7) % 5 < 2 ? lit : unlit, x, y, front, {r: 0.02});
      W.box(9, 4.2, 6, m(0x6a7280), -10.5, 1.6, -12.5, {r: 0.06}); for (const x of [-13.5, -11.5, -9.5, -7.5]) W.box(1.2, 0.8, 0.06, x === -11.5 ? cool : unlit, x, 2.6, -9.47, {r: 0.02});
      W.box(8, 3.6, 6, m(0x5e6676), 12.5, 1.3, -11.5, {r: 0.06}); }
    // across the road: the car park, the gatehouse at the drive, the visitor pavilion
    { W.box(13, 0.06, 6.2, mat(0x3a3d44, {roughness: 0.6}), -9.0, -0.13, CZ + 3.1, {r: 0.02});
      for (let k = 0; k <= 6; k++) W.box(0.08, 0.01, 2.2, m(0xe8e4da), -14.4 + k * 1.8, -0.09, CZ + 1.4, {r: 0.003});
      car(-13.5, CZ + 1.4, Math.PI / 2, 0x8a2a2a); car(-9.9, CZ + 1.4, Math.PI / 2, 0x2f4a6a); car(-6.3, CZ + 1.4, Math.PI / 2, 0xd8d8d2);
      W.box(3.2, 0.06, 6.2, mat(0x3a3d44, {roughness: 0.6}), 0.6, -0.13, CZ + 3.1, {r: 0.02}); // the drive
      W.box(1.6, 2.3, 1.6, m(0xd8d2c6), -1.9, 1.05, CZ + 1.2, {r: 0.05}); W.box(1.8, 0.12, 1.8, roofTop, -1.9, 2.24, CZ + 1.2, {r: 0.03}); W.box(1.2, 0.8, 0.05, lit, -1.9, 1.35, CZ + 0.38, {r: 0.02}); // the gatehouse
      W.box(0.25, 0.9, 0.25, m(C.pillarDark), -0.9, 0.35, CZ + 0.6, {r: 0.03}); W.box(2.8, 0.08, 0.08, m(0xe8e4da), 0.55, 0.82, CZ + 0.6); for (let k = 0; k < 3; k++) W.box(0.4, 0.085, 0.085, glow(C.red, 0.6), -0.2 + k * 0.9, 0.82, CZ + 0.6); // the barrier, down
      const pz = CZ + 1.4; W.box(9.4, 2.8, 2.8, m(0x7f93ad), 7.2, 1.1, pz, {r: 0.05}); W.box(9.7, 0.16, 3.0, trim, 7.2, 2.56, pz, {r: 0.03}); // the visitor pavilion
      W.box(8.4, 1.5, 0.05, cool, 7.2, 1.15, pz - 1.42, {r: 0.02}); for (let k = 0; k <= 7; k++) W.box(0.07, 1.6, 0.08, trim, 3.0 + k * 1.2, 1.15, pz - 1.44);
      const s = label('ASHGROVE LABS · VISITOR CENTRE', {w: 4.2, h: 0.36, bg: '#23272e', fg: '#e9e4da', size: 0.56, radius: 0.05}); s.position.set(7.2, 2.15, pz - 1.48); s.rotation.y = Math.PI; root.add(s); }
    // the city: a skyline far off, softened by the fog
    [[-34, -24, 40, 11, 0x262c3c], [-15, -7, 46, 14, 0x2a3044], [8, 15, 44, 9, 0x262a3c], [22, 31, 40, 12, 0x2c3246], [-32, -22, -30, 10, 0x2a3142], [18, 28, -32, 13, 0x2c3344], [-48, -42, 4, 8, 0x262c3c], [42, 48, -2, 9, 0x2a3044]]
      .forEach(([x0, x1, z, top, c]) => W.box(x1 - x0, top + 1, 6, m(c), (x0 + x1) / 2, top / 2 - 0.5, z, {r: 0.1}));
    // street lamps on both kerbs (glowing heads; the forecourt light does the lighting), trees on the lawns
    const lampHead = glow(0xfff0c8, 1.6);
    for (const [x, z, s] of [[-4.6, KERB + 0.6, 1], [5.2, KERB + 0.6, -1], [-15.5, KERB + 0.6, 1], [16.5, KERB + 0.6, -1], [-4.0, RZ1 + 0.4, -1], [12.5, RZ1 + 0.4, -1], [-17, RZ1 + 0.4, -1]]) {
      W.cyl(0.06, 0.08, 4.0, trim, x, 2.0, z, {n: 10}); W.rod([x, 4.0, z], [x - 0.7 * s, 4.1, z], 0.04, trim); W.box(0.4, 0.12, 0.24, lampHead, x - 0.75 * s, 4.02, z, {r: 0.03}); }
    for (const [x, z, s] of [[-7.0, 4.3, 1.0], [7.0, 4.2, 0.95], [-15.0, 1.5, 1.2], [15.5, -1.0, 1.25], [-15.2, -4.0, 1.1], [-8.5, -7.4, 1.2], [8.0, -7.6, 1.15], [-1.5, -8.0, 1.0], [-11.0, RZ1 + 4.2, 1.2], [13.4, RZ1 + 3.4, 1.1], [16.2, RZ1 + 4.6, 1.2]]) {
      W.cyl(0.09, 0.13, 2.0, woodDark, x, 1.0, z, {n: 8}); canopy(W, x, 2.55, z, s, Math.round(x * 3 + z)); }
  }

  // --- Detail pass: atmosphere and finish ---------------------------------------------------------------------------
  // Solid-coloured parts merge into one mesh whatever their colour (kit.js Batch), so the dressing below costs
  // triangles, not draw calls; small parts use plain 12-triangle boxes. Light is faked where a real light would cost
  // every pixel on a phone: additive pools on the floor, faint beams on the stage, glowing coves and windows.
  {
    const ink = m(0x2a2d33), yellow = m(0xf2c64a), unlitGlass = mat(0x1c2230, {roughness: 0.25, metalness: 0.3}), cove = glow(0xdfeaff, 1.3), lampGlow = glow(0xfff0c8, 1.6), downlight = glow(0xfff4d8, 1.6), lit = glow(0xffd9a0, 0.9);
    // light pools: one radial gradient, two additive tints (warm hall and forecourt, cool lab)
    const poolTex = canvasTexture(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const poolMat = c => new THREE.MeshBasicMaterial({map: poolTex, color: c, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false});
    const warmPool = poolMat(0xffc890), coolPool = poolMat(0xb8d8ff), plane = cached('pool', () => new THREE.PlaneGeometry(1, 1));
    const pool = (mt, x, y, z, s) => W.add(plane, mt, x, y, z, {rx: -Math.PI / 2, sx: s, sy: s});
    for (const [x, z] of [[-4.8, -0.2], [-2.2, -1.6], [-4.2, 1.2]]) pool(warmPool, x, FLOOR_Y + 0.014, z, 3.4);
    pool(warmPool, P.podium.x, FLOOR_Y + STAGE.h + 0.035, P.podium.z + 0.3, 2.2);
    for (const [x, z] of [[1.2, -1.6], [4.4, -2.4], [4.2, 1.2]]) pool(coolPool, x, FLOOR_Y + 0.014, z, 3.4);
    pool(warmPool, -0.5, FLOOR_Y + 0.03, 3.7, 4.2); // the forecourt, under the light from the doors
    const KERB = LOT.maxZ + 0.3, RZ1 = KERB + 1.2 + 5.6;
    for (const [x, z, y] of [[-5.35, KERB + 0.6, 0.035], [5.95, KERB + 0.6, 0.035], [-3.25, RZ1 + 0.4, 0.035], [11.75, RZ1 + 0.4, 0.035]]) pool(warmPool, x, y, z, 3.0);

    // the stage: a lighting truss on the back wall, faint beams from its three fixtures, speakers, an LED edge
    { const tz = HALL.minZ + 0.6, ty = FLOOR_Y + 3.45, x0 = SX - 1.75, x1 = SX + 1.75;
      for (const y of [ty, ty - 0.24]) W.rod([x0, y, tz], [x1, y, tz], 0.025, ink);
      for (let i = 0; i < 10; i++) { const xa = x0 + i * (x1 - x0) / 10, xb = x0 + (i + 1) * (x1 - x0) / 10; W.rod([xa, ty, tz], [xb, ty - 0.24, tz], 0.012, ink); }
      for (const x of [x0, x1]) W.rod([x, ty, tz], [x, ty, HALL.minZ + 0.1], 0.02, ink);
      const beamTex = canvasTexture(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      const beam = new THREE.MeshBasicMaterial({map: beamTex, color: 0xfff0d0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
      const top = FLOOR_Y + 3.27, bot = FLOOR_Y + STAGE.h + 0.02, bh = top - bot, beamG = cached('beam', () => new THREE.CylinderGeometry(0.06, 0.62, 1, 18, 1, true));
      for (const dx of [-1.2, 0, 1.2]) W.add(beamG, beam, SX + dx, (top + bot) / 2, tz, {sy: bh});
      for (const x of [STAGE.x0 + 0.35, STAGE.x1 - 0.3]) { const k = W.at(x, FLOOR_Y + STAGE.h, HALL.minZ + 0.45); k.box(0.42, 0.95, 0.36, m(0x1c1e22), 0, 0.475, 0, {r: 0.03}); k.cyl(0.13, 0.13, 0.02, m(0x34373e), 0, 0.32, 0.19, {rx: Math.PI / 2, n: 18}); k.cyl(0.06, 0.06, 0.02, m(0x34373e), 0, 0.72, 0.19, {rx: Math.PI / 2, n: 14}); }
      fb(W, STAGE.x1 - STAGE.x0, 0.035, 0.02, cove, (STAGE.x0 + STAGE.x1) / 2, FLOOR_Y + STAGE.h - 0.07, STAGE.z1 + 0.012); }
    // LED coves along the top of the tall walls
    fb(W, HALL.maxX - HALL.minX - 0.3, 0.04, 0.05, cove, 0, FLOOR_Y + HALL.backWallH - 0.12, HALL.minZ + 0.13);
    fb(W, 0.05, 0.04, HALL.maxZ - HALL.minZ - 0.3, cove, HALL.minX + 0.13, FLOOR_Y + HALL.backWallH - 0.12, (HALL.minZ + HALL.maxZ) / 2);
    // the hall: a navy carpet under the seating, acoustic panels on the long wall, skirting
    { const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.4), new THREE.MeshStandardMaterial({roughness: 0.95, map: canvasTexture(64, 64, (g, w) => { g.fillStyle = '#26304a'; g.fillRect(0, 0, w, w); g.fillStyle = '#2e3a58'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, w, 3); }, [3, 4])}));
      carpet.rotation.x = -Math.PI / 2; carpet.position.set(-4.45, FLOOR_Y + 0.009, -0.75); carpet.receiveShadow = true; root.add(carpet); }
    [-3.95, -2.6, -1.3, 1.25].forEach((z, i) => { const k = W.at(HALL.minX + 0.13, FLOOR_Y + 2.25, z); k.box(0.05, 1.45, 1.0, m(i % 2 ? 0x2f5a5a : 0x2c3a5a), 0, 0, 0, {r: 0.02}); for (let j = 0; j < 4; j++) fb(k, 0.012, 1.3, 0.02, m(0x232c44), 0.03, 0, -0.36 + j * 0.24); });
    const skirt = m(0x3a3f48);
    fb(W, HALL.maxX - HALL.minX - 0.2, 0.1, 0.03, skirt, 0, FLOOR_Y + 0.05, HALL.minZ + 0.115);
    fb(W, 0.03, 0.1, HALL.maxZ - HALL.minZ - 0.2, skirt, HALL.minX + 0.115, FLOOR_Y + 0.05, (HALL.minZ + HALL.maxZ) / 2);
    fb(W, 0.03, 0.1, HALL.maxZ - HALL.minZ - 0.2, skirt, HALL.maxX - 0.115, FLOOR_Y + 0.05, (HALL.minZ + HALL.maxZ) / 2);
    for (const [a, b] of [[HALL.minX + 0.1, DOORS.hall[0]], [DOORS.hall[1], DOORS.lab[0]], [DOORS.lab[1], HALL.maxX - 0.1]]) fb(W, b - a, 0.1, 0.03, skirt, (a + b) / 2, FLOOR_Y + 0.05, HALL.maxZ - 0.115);
    // the glass partition: a frosted band at eye height, as glass walls in labs have
    { const frost = mat(0xf4f8ff, {transparent: true, opacity: 0.5, roughness: 0.4, depthWrite: false});
      for (const i of GLASS_WALLS) { const [x0, z0, x1, z1] = WALLS[i], len = Math.abs(z1 - z0), cz = (z0 + z1) / 2; fb(W, 0.05, 0.2, len, frost, x0, FLOOR_Y + 1.2, cz); fb(W, 0.05, 0.03, len, frost, x0, FLOOR_Y + 1.38, cz); } }
    // the lab: safety markings round the hatch, the dock and the rack; a whiteboard and a clock on the back wall
    const outline = (x0, x1, z0, z1, mt = yellow, t = 0.06) => { const y = FLOOR_Y + 0.011; fb(W, x1 - x0, 0.004, t, mt, (x0 + x1) / 2, y, z0); fb(W, x1 - x0, 0.004, t, mt, (x0 + x1) / 2, y, z1); fb(W, t, 0.004, z1 - z0, mt, x0, y, (z0 + z1) / 2); fb(W, t, 0.004, z1 - z0, mt, x1, y, (z0 + z1) / 2); };
    outline(5.35, 6.28, -2.35, -0.85); for (let i = 0; i < 7; i++) fb(W, 0.12, 0.004, 0.5, i % 2 ? ink : yellow, 5.5 + i * 0.12, FLOOR_Y + 0.012, -1.6, {ry: 0.6}); // keep-clear hatching at the hatch
    outline(P.dock.x - P.dock.w / 2 - 0.3, P.dock.x + P.dock.w / 2 + 0.3, P.dock.z - P.dock.d / 2 - 0.3, P.dock.z + P.dock.d / 2 + 0.35);
    outline(P.rack.x - 0.6, P.rack.x + 0.6, HALL.minZ + 0.1, P.rack.z + 0.75);
    { const k = W.at(P.station.x, FLOOR_Y + 2.05, HALL.minZ + 0.13); k.box(1.5, 0.85, 0.04, m(0xc8ccd4), 0, 0, 0, {r: 0.02}); fb(k, 1.42, 0.77, 0.01, m(0xf8f8f4), 0, 0, 0.022);
      const marker = [m(0x2f5a9a), m(0xc8243e), m(0x2f7f5a)];
      [[-0.5, 0.22, 0.42, 0], [-0.5, 0.08, 0.3, 0], [-0.1, -0.15, 0.5, 0.4], [0.35, 0.2, 0.3, 0], [0.35, 0.05, 0.22, 0], [0.25, -0.22, 0.36, -0.3]].forEach(([x, y, w, r], i) => fb(k, w, 0.018, 0.005, marker[i % 3], x, y, 0.03, {rz: r}));
      for (const [x, y] of [[-0.55, -0.2], [0.55, -0.12]]) k.cyl(0.07, 0.07, 0.006, marker[0], x, y, 0.03, {rx: Math.PI / 2, n: 14}); fb(k, 1.3, 0.04, 0.06, m(0x9aa3ad), 0, -0.45, 0.04); }
    Props.wallClock(W.at(1.95, FLOOR_Y + 2.45, HALL.minZ + 0.12));
    for (const x of [2.4, 5.0]) Props.ventGrille(W.at(x, FLOOR_Y + 3.3, HALL.minZ + 0.12), {w: 0.6, h: 0.3});

    // outside: lit ribbon windows along the front, canopies over both doors, bollards, hedges, the neighbours' walls
    for (const [a, b] of [[-6.1, -4.65], [-2.35, -1.25], [-0.75, 1.95], [4.15, 6.1]]) {
      const cx = (a + b) / 2, w = b - a, z = HALL.maxZ + 0.115; fb(W, w, 0.62, 0.012, lit, cx, FLOOR_Y + 0.78, z);
      fb(W, w + 0.06, 0.04, 0.06, steel, cx, FLOOR_Y + 1.11, z + 0.01); fb(W, w + 0.1, 0.05, 0.12, steel, cx, FLOOR_Y + 0.45, z + 0.03);
      for (let k = 1; k < Math.round(w / 0.7); k++) fb(W, 0.035, 0.62, 0.03, steel, a + k * w / Math.round(w / 0.7), FLOOR_Y + 0.78, z + 0.01); }
    for (const [a, b] of [DOORS.hall, DOORS.lab]) { const cx = (a + b) / 2, w = b - a + 0.8, y = lintel + 0.08, z = HALL.maxZ + 0.62;
      UW.box(w, 0.12, 1.05, m(0x5f7390), cx, y, z, {r: 0.03}); fb(UW, w + 0.02, 0.03, 1.07, m(0xd8d4cc), cx, y + 0.07, z);
      for (const dx of [-w / 2 + 0.15, w / 2 - 0.15]) UW.rod([cx + dx, y + 0.05, HALL.maxZ + 1.08], [cx + dx, y + 0.85, HALL.maxZ + 0.12], 0.015, steel);
      for (const dx of [-w / 4, w / 4]) UW.cyl(0.07, 0.07, 0.015, downlight, cx + dx, y - 0.065, z + 0.1, {n: 12}); }
    for (let x = -6.2; x <= 6.2; x += 1.55) { if (Math.abs(x + 0.5) < 1.6 || Math.abs(x + 4.6) < 0.5 || Math.abs(x - 5.2) < 0.5) continue;
      W.cyl(0.075, 0.085, 0.72, ink, x, 0.38, KERB + 0.28, {n: 10}); W.cyl(0.08, 0.08, 0.06, lampGlow, x, 0.62, KERB + 0.28, {n: 10}); }
    const hedge = m(0x2f5232), hedgeTop = m(0x3a6a3c);
    for (const s of [-1, 1]) { const x = s * 7.12; W.box(0.42, 0.55, 7.0, hedge, x, 0.3, -1.1, {r: 0.15}); for (let z = -4.3; z <= 2.1; z += 0.8) W.blob(0.26, hedgeTop, x, 0.58, z + (s > 0 ? 0.2 : 0), {detail: 1}); }
    for (const z of [-3.6, -1.6, 0.4, 2.2]) fb(W, 0.03, 3.2, 0.06, m(0x5a6270), -7.38, FLOOR_Y + 1.5, z); // the data centre's panel joints
    for (const x of [-12.6, -10.4, -8.2]) fb(W, 0.06, 3.2, 0.03, m(0x5a6270), x, FLOOR_Y + 1.5, 2.83);
    for (const z of [-3.6, -1.2, 1.2]) { fb(W, 0.04, 0.75, 1.2, unlitGlass, 13.62, FLOOR_Y + 0.95, z); fb(W, 0.06, 0.05, 1.3, steel, 13.63, FLOOR_Y + 0.55, z); } // Building 2's side windows
    // stars over the park (one draw call, unaffected by fog)
    { const n = 160, pos = new Float32Array(n * 3); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = 0.25 + rnd() * 1.1, r = 90; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      root.add(new THREE.Points(g, new THREE.PointsMaterial({color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75, depthWrite: false}))); }
  }
  UB.flush(upperG);
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25;
  const {fans: roofFans} = flatRoof(RW, {x0: HALL.minX - o, x1: HALL.maxX + o, z0: HALL.minZ - o, z1: HALL.maxZ + o, y0, own, wall: 0x7f93ad, coping: 0xd8d4cc, base: 0x8a8e96, units: [[3.8, -3.4], [-4.0, -3.6]], vents: [[-1.6, -4.0], [5.2, 1.0]], hatch: [-5.0, 0.8], posts: false, liveParent: roofG});
  RB.flush(roofG);
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh && !roofMats.includes(mm.material)) { mm.material.userData.baseOp = mm.material.transparent ? mm.material.opacity : 1; roofMats.push(mm.material); } });
  fadesAtRuntime(roofMats);
  const roof = {k: 0, last: null};
  function applyRoof() { const k = roof.k, e = k * k * (3 - 2 * k); roofG.visible = k < 0.999; roofG.position.y = e * 1.4; for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = (mm.userData.baseOp ?? 1) * (1 - e); mm.depthWrite = k < 0.5; } upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e); }
  point(0xffe0b0, 1.8, 6, -0.5, FLOOR_Y + 2.2, HALL.maxZ + 1.0); // light spilling onto the forecourt

  batch.flush(root);

  // --- People ---------------------------------------------------------------------------------------------------------
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); return {g, ...a}; };
  const cast = {
    gideon: useNpcModel(actor(LOOKS.gideonThorne, P.gideon.x, P.gideon.z, P.gideon.rotation), 'gideonThorne'),
    felix: useNpcModel(actor(LOOKS.felixPark, P.felix.x, P.felix.z, P.felix.rotation), 'felixPark'),
    tess: useNpcModel(actor(LOOKS.tessRowan, P.tess.x, P.tess.z, P.tess.rotation), 'tessRowan'),
  };
  // posed copies for the photo and the reveal: a cartridge or a grey pouch in the right hand
  const carry = (mesh, raise = false) => ({pose: raise ? (B => { const R = B.__root; turnBone(B.RightArm, -0.45, R); turnBone(B.RightForeArm, -1.05, R); }) : undefined, onReady: B => { if (!B.RightHand) return; queueMicrotask(() => { const R = B.__root; R.updateMatrixWorld(true); const h = R.worldToLocal(B.RightHand.getWorldPosition(new THREE.Vector3())), b = mesh(), ws = R.getWorldScale(new THREE.Vector3()).x || 1; b.scale.setScalar(S2 / ws); b.position.set(h.x, h.y - 0.08 / ws, h.z + 0.06 / ws); R.add(b); R.updateMatrixWorld(true); B.RightHand.attach(b); }); }});
  const cartridge = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(rbox(0.3, 0.09, 0.2, 0.015), m(0x16181d))); const l = new THREE.Mesh(rbox(0.04, 0.035, 0.02, 0.006), glow(C.amber, 2.6)); l.position.set(0.1, 0.045, 0.06); g.add(l); return g; };
  const pouch = () => new THREE.Mesh(rbox(0.3, 0.2, 0.12, 0.04), m(0x8a929e));
  const anika = (x, z, ry, opts, y = 0) => useNpcModel(actor(LOOKS.anikaSen, x, z, ry, y), 'anikaSen', opts);
  const gideon = (x, z, ry, opts, y = 0) => useNpcModel(actor(LOOKS.gideonThorne, x, z, ry, y), 'gideonThorne', opts);
  const stage = {
    photo: [anika(-0.75, -2.5, -0.5, carry(cartridge, true)), gideon(-2.3, -3.55, 0.25)], // Gideon presenting, by the demo terminal
    cabinet: [gideon(-0.45, -2.35, Math.PI), anika(P.podium.x, P.podium.z + 0.5, 0.2, undefined, STAGE.h)],
    hatch: [gideon(5.75, -1.6, Math.PI / 2, carry(pouch))],
    pullback: [anika(-0.75, -2.5, -0.5, carry(cartridge, true)), gideon(-2.3, -3.55, 0.25)],
    final: [anika(-2.3, 1.55, 2.4), useNpcModel(actor(LOOKS.tessRowan, -2.95, 1.9, 1.9), 'tessRowan'), useNpcModel(actor(LOOKS.gideonThorne, 5.5, -1.0, -1.6), 'gideonThorne'), useNpcModel(actor(LOOKS.felixPark, 4.9, -1.9, -0.6), 'felixPark')],
  };
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  // which of the live cast step aside for each still (the posed copies take their places)
  const realFor = {photo: ['gideon', 'tess'], cabinet: ['gideon', 'felix', 'tess'], hatch: ['gideon', 'felix', 'tess'], pullback: ['gideon'], final: ['gideon', 'felix', 'tess']}, lifted = ['cabinet', 'hatch', 'pullback', 'final'];
  let savedRoof = null;
  function setStage(key) {
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
    if (lifted.includes(key)) { if (savedRoof == null) savedRoof = roof.k; roof.k = 1; applyRoof(); }
    else if (savedRoof != null) { roof.k = savedRoof; savedRoof = null; applyRoof(); }
  }

  // --- Live: the hatch lamp, the collection chime ------------------------------------------------------------------
  let toastFn = null, found = null, chimed = false, held = false;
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
      const pulse = held ? 0.6 : chimed ? (Math.sin(t * 6) > 0 ? 2.6 : 0.4) : 1.2 + Math.sin(t * 2.2) * 0.5;
      hatchLamp.material.emissiveIntensity = pulse; hatchLight.intensity = held ? 0.3 : pulse * 0.55;
    }
    // two-thirds in, the secure collection is ready
    if (!chimed && found && toastFn && ctx.state === 'investigate' && found.size >= 7) {
      chimed = true;
      toastFn('A chime from the dispatch hatch: “Secure collection ready. Awaiting release authorisation.”');
      setTimeout(() => toastFn('Gideon: “That material is already classified as waste.” · Marlowe: “Nothing leaves that hatch until we’ve read the labels, Detective.”', 'chief'), 4200);
    }
  }
  function holdPouch() { held = true; hatchLamp.material.color.set(C.red); hatchLamp.material.emissive.set(C.red); }
  return {
    root, sun, update, setPhotoMoment, setStage, holdPouch,
    setToast(fn) { toastFn = fn; }, setFound(f) { found = f; }, silence() {},
    containers: {},
  };
}
