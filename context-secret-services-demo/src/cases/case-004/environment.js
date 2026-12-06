// Case 004 environment: the Orpheum Picture House on premiere night, after the user's reference:
// lobby (marquee, posters, display, concession), the side corridor, the screening room (seats, curtained
// stage, handover table, staging stand, film lights, camera rig), the dressing room (bulb mirror, costume
// rack), the projection booth (window, projector, monitors) and the loading passage (roller door, dispatch
// desk, flight cases, LX-07). House style: a bright, saturated cut-away diorama; warm premiere light.
// The roof and full exterior walls stay on and lift only while the detective is inside.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PLACES as P, WALLS, HALL, LOT, FLOOR_Y, DOOR_H} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, contact, canopy, shrub, fadesAtRuntime} from '../../environment/kit.js';
import * as Props from '../../environment/props.js';
import {street, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, crowdModel, turnBone} from '../../characters/npc-models.js';

const C = {
  teal: 0x2f7f7a, tealDark: 0x225f5c, burgundy: 0x8f2f45, burgundyDark: 0x6e2234, brass: 0xe4b45c, cream: 0xfff3de, terrazzo: 0xf1e6d2,
  wood: 0xb4723f, woodDark: 0x7a4a2a, stucco: 0xf2dcc0, trim: 0xfff4e4, cut: 0x3b2a3a, utility: 0xcfd9d4, utilityLow: 0x6f9a8a,
  concrete: 0xd9cfc2, grass: 0x84c25a, grassDark: 0x6aa64a, soil: 0x6a4630, soilDark: 0x3e2a1f, asphalt: 0x3d3f62,
  dark: 0x2a2d3c, case: 0x2c3140, metal: 0xc4ccd4, white: 0xfbf8f2, gold: 0xffd46c, blue: 0x3a6bd5, red: 0xc8243e, coral: 0xe8805f,
  leaf1: 0x63b84b, leaf2: 0x3f9752,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildOrpheum(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-004-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const m = c => mat(c);
  const dark = m(C.dark), metal = mat(C.metal, {metalness: 0.5, roughness: 0.35}), wood = m(C.wood), woodDark = m(C.woodDark), white = m(C.white), brass = mat(C.brass, {metalness: 0.55, roughness: 0.35}), cut = m(C.cut);

  // --- Premiere evening, still bright ---------------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f5fb8'); gr.addColorStop(0.5, '#b98ad0'); gr.addColorStop(0.82, '#ffb48e'); gr.addColorStop(1, '#ffd7a2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xe2b2c4, 32, 80);
  root.add(new THREE.HemisphereLight(0xd8ccff, 0x9a7aa6, 1.05));
  const sun = new THREE.DirectionalLight(0xffc49a, 2.4); sun.position.set(-13, 11, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xa9b8ff, 0.5); rim.position.set(11, 6, -8); root.add(rim);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- Lot -------------------------------------------------------------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(C.soil), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(C.soilDark), 0, -1.45, lcz, {r: 0.1});
  for (let i = 0; i < 26; i++) { const side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (lw / 2 + 0.31) : (i * 1.7 % lw) - lw / 2; const z = side >= 2 ? (side === 2 ? 1 : -1) * (ld / 2 + 0.31) + lcz : (i * 1.3 % ld) - ld / 2 + lcz; W.blob(0.12 + (i % 3) * 0.05, m(i % 2 ? 0x8b8478 : 0xa59c8e), x, -0.4 - (i % 5) * 0.2, z, {sy: 0.6}); }
  W.box(lw + 0.6, 0.12, ld + 0.6, m(C.grass), 0, 0.02, lcz, {r: 0.06});
  W.box(lw + 0.4, 0.05, 2.1, m(C.concrete), 0, FLOOR_Y, 3.65, {r: 0.03});
  for (let x = -6.2; x < 6.4; x += 0.9) W.box(0.02, 0.055, 2.06, m(0xc9bfb2), x, FLOOR_Y + 0.003, 3.65);
  W.box(1.9, 0.1, 0.8, m(0xcfc4b6), P.exitStep.x, FLOOR_Y + 0.03, P.exitStep.z, {r: 0.03});
  street(W, {edge: LOT.maxZ + 0.3, pavement: 1.1, crossX: -3.4});
  for (let x = -18; x < 19; x += 3) W.box(1.4, 0.02, 0.15, m(C.gold), x, -0.34, LOT.maxZ + 4.4);
  // red carpet and rope stanchions at the entrance
  W.box(1.7, 0.012, 2.0, m(C.red), -3.75, FLOOR_Y + 0.06, 3.6, {r: 0.01});
  for (const x of [-4.75, -2.75]) for (let k = 0; k < 3; k++) { const z = 2.9 + k * 0.6; W.cyl(0.05, 0.08, 0.8, brass, x, FLOOR_Y + 0.4, z, {n: 10}); W.blob(0.06, brass, x, FLOOR_Y + 0.82, z, {detail: 1}); if (k < 2) W.rod([x, FLOOR_Y + 0.72, z], [x, FLOOR_Y + 0.66, z + 0.6], 0.025, m(C.burgundy)); }

  // --- Floors ------------------------------------------------------------------------------------
  const terrazzo = canvasTexture(256, 256, (g, w) => { g.fillStyle = '#f1e6d2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = ['#d9c9b0', '#c9a48a', '#9fb0b4', '#e8805f'][i % 4]; g.fillRect((i * 97) % w, (i * 53 + i * i) % w, 3, 3); } g.strokeStyle = '#c9b48a'; g.lineWidth = 3; g.strokeRect(0, 0, w, w); }, [4, 3]);
  const carpet = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#8f2f45'; g.fillRect(0, 0, w, w); g.fillStyle = '#a63b55'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 32 + 16, y * 32 + 16, 6, 0, Math.PI * 2); g.fill(); } }, [6, 5]);
  const plank = canvasTexture(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c88a52' : '#bd7f48'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#8e5a33'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); } }, [2, 2]);
  const conc = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#b3bfc0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(80,95,100,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, w - 2); }, [4, 3]);
  const floor = (tex, x0, x1, z0, z1, y = FLOOR_Y + 0.004) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.8})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, m(C.woodDark), 0, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(terrazzo, -6.4, -0.8, -2.2, 2.6); floor(carpet, -0.8, 1.0, -2.2, 2.6, FLOOR_Y + 0.005); floor(carpet, 1.0, 6.4, -2.2, 2.6, FLOOR_Y + 0.005);
  floor(conc, -6.4, 1.6, -4.95, -2.2, FLOOR_Y + 0.006); floor(plank, 1.6, 4.2, -4.95, -2.2, FLOOR_Y + 0.006); floor(conc, 4.2, 6.4, -4.95, -2.2, FLOOR_Y + 0.006);

  // --- Walls -------------------------------------------------------------------------------------
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  const wallIn = m(0xf4e6d0), stucco = m(C.stucco);
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = isTall(w) ? HALL.backWallH : HALL.wallH;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, isOuter(w) ? stucco : wallIn, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  // room colour: teal lobby with wood wainscot (west wall tall), utility passage, warm dressing room, booth
  const panel = (x, z, w, h, c, y0 = 0, ry = 0) => W.box(ry ? 0.04 : w, h, ry ? w : 0.04, m(c), x, FLOOR_Y + y0 + h / 2, z, {r: 0.01});
  panel(HALL.minX + 0.12, -0.0 + 0.2, 4.6, 3.3, C.teal, 0.05, 1); panel(HALL.minX + 0.13, 0.2, 4.6, 1.0, C.woodDark, 0.05, 1);
  panel(-3.6, HALL.minZ + 0.12, 5.4, 3.3, C.utility, 0.05); panel(-3.6, HALL.minZ + 0.125, 5.4, 1.0, C.utilityLow, 0.05);
  panel(HALL.minX + 0.12, -3.6, 2.6, 3.3, C.utility, 0.05, 1); panel(HALL.minX + 0.125, -3.6, 2.6, 1.0, C.utilityLow, 0.05, 1);
  panel(2.9, HALL.minZ + 0.12, 2.5, 3.3, 0xf2c9a0, 0.05); panel(5.3, HALL.minZ + 0.12, 2.1, 3.3, 0x3d3550, 0.05);
  panel(-1.8, -2.2 + 0.12, 1.4, 1.1, C.teal, 0.05);       // lobby side of the staff wall (low)
  // the corridor's burgundy walls (low) and a brass sconce
  panel(-0.68, 0.65, 1.7, 1.1, C.burgundy, 0.05, 1); panel(0.88, 0.45, 1.7, 1.1, C.burgundy, 0.05, 1);

  // --- Lobby -----------------------------------------------------------------------------------
  // posters: Robert in every role (all fictional films), brass frames
  const posterArt = [['THE AGENT', '#2f3a5c', '#ffd46c'], ['NIGHT WARDEN', '#24203a', '#b06cff'], ['THE BURGLAR', '#3b2a3a', '#e8805f'], ['ORBIT', '#2f7f7a', '#bfe9f2'], ['THE BARON', '#6e2234', '#ffd46c']];
  const poster = (k, x, y, z, ry, w = 0.62, h = 0.9) => { const [t, bg, fg] = posterArt[k % posterArt.length]; const g = group(root, x, y, z, ry); live(g, rbox(w + 0.08, h + 0.08, 0.04, 0.01), brass, 0, 0, -0.01); const l = label(`ROBERT VALE\n${t}`, {w, h, bg, fg, size: 0.36, radius: 0.02, family: '"Young Serif", Georgia, serif', weight: 400}); l.position.z = 0.015; g.add(l); };
  for (let k = 0; k < 4; k++) poster(k, HALL.minX + 0.16, FLOOR_Y + 2.15, -1.6 + k * 1.15, Math.PI / 2);
  poster(4, -4.6, FLOOR_Y + 2.15, -2.2 + 0.16, 0); poster(1, -3.4, FLOOR_Y + 2.15, -2.2 + 0.16, 0);
  for (let k = 0; k < 4; k++) W.box(0.1, 0.16, 0.1, glow(0xffe0a0, 1.6), HALL.minX + 0.17, FLOOR_Y + 2.7, -1.0 + k * 1.15, {r: 0.03}); // sconces
  point(0xffd09a, 4.5, 8, -3.6, FLOOR_Y + 2.6, 0.2);
  // the "TRUST NO ONE" poster by the corridor, and the accusatory clipping taped beside it
  const tno = label('TRUST NO ONE.\nESPECIALLY HIM.', {w: 0.7, h: 0.95, bg: '#1f1a24', fg: '#ffd46c', size: 0.42, radius: 0.02, family: '"Young Serif", Georgia, serif', weight: 400});
  tno.position.set(-0.92, FLOOR_Y + 0.95, -1.2); tno.rotation.y = -Math.PI / 2; root.add(tno);
  const clipping = label('ROBERT\nPLAYS\nEVERYONE?', {w: 0.32, h: 0.4, bg: '#f8efd2', fg: '#3a3340', size: 0.4, radius: 0.02}); clipping.position.set(-0.92, FLOOR_Y + 0.9, -0.62); clipping.rotation.set(0, -Math.PI / 2, 0.08); root.add(clipping);
  // the exhibition cabinet: fixed plinth, glass case, lock, empty velvet bust
  const D = P.display;
  W.box(0.8, 1.0, 0.8, m(C.woodDark), D.x, FLOOR_Y + 0.5, D.z, {r: 0.04}); W.box(0.86, 0.06, 0.86, brass, D.x, FLOOR_Y + 1.02, D.z, {r: 0.02});
  W.box(0.08, 0.14, 0.04, brass, D.x + 0.25, FLOOR_Y + 0.75, D.z + 0.42, {r: 0.01}); // lock
  W.cyl(0.12, 0.16, 0.36, m(C.burgundy), D.x, FLOOR_Y + 1.23, D.z, {n: 16}); W.blob(0.11, m(C.burgundy), D.x, FLOOR_Y + 1.45, D.z, {sy: 0.7});
  const glass = mat(0xd8f4ff, {transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false});
  W.box(0.74, 0.7, 0.74, glass, D.x, FLOOR_Y + 1.4, D.z, {r: 0.02});
  const report = label('ARCHIVE LOAN\nVesper Necklace\ncheck 18:20', {w: 0.3, h: 0.36, bg: '#fffaf0', fg: '#8f2f45', size: 0.4, radius: 0.03, family: '"Jost Variable", sans-serif', weight: 600});
  report.position.set(D.x, FLOOR_Y + 0.62, D.z + 0.415); root.add(report);
  point(0xfff0d0, 2.2, 3, D.x, FLOOR_Y + 2.3, D.z);
  // burgundy sofa, ticket table, concession counter with popcorn machine
  const S0 = P.sofa, so = W.at(S0.x, FLOOR_Y, S0.z, Math.PI / 2);
  Props.sofa(so, {w: 1.6, d: 0.7, color: C.burgundy, cushion: 0xa83a55, feet: 0x3a2618});
  const tk = W.at(P.ticket.x, FLOOR_Y, P.ticket.z); tk.box(1.0, 0.06, 0.5, m(C.burgundy), 0, 0.72, 0, {r: 0.02}); tk.box(1.04, 0.6, 0.02, m(C.burgundy), 0, 0.42, 0.25); for (const s of [-1, 1]) tk.rod([s * 0.42, 0, 0], [s * 0.42, 0.7, 0], 0.02, dark);
  const tsign = label('ADMISSION\nSUSPENDED', {w: 0.42, h: 0.24, bg: '#fff3de', fg: '#c8243e', size: 0.45, radius: 0.06}); tsign.position.set(P.ticket.x + 0.2, FLOOR_Y + 0.92, P.ticket.z); tsign.rotation.x = -0.3; root.add(tsign);
  const CC = P.concession, cc = W.at(CC.x, FLOOR_Y, CC.z);
  cc.box(CC.w, 0.95, 0.6, m(C.woodDark), 0, 0.48, 0, {r: 0.04}); cc.box(CC.w + 0.06, 0.06, 0.66, brass, 0, 0.98, 0, {r: 0.02}); cc.box(CC.w - 0.1, 0.5, 0.02, m(C.burgundy), 0, 0.5, 0.31);
  const pm = cc.at(-0.45, 1.01, -0.05); pm.box(0.42, 0.56, 0.36, m(C.red), 0, 0.28, 0, {r: 0.04}); pm.box(0.34, 0.34, 0.37, glow(0xfff0a0, 0.8), 0, 0.3, 0, {r: 0.02}); for (let k = 0; k < 6; k++) pm.blob(0.04, m(0xfff6dc), -0.1 + (k % 3) * 0.1, 0.18 + Math.floor(k / 3) * 0.06, 0.1, {detail: 1});
  for (let k = 0; k < 4; k++) cc.cyl(0.05, 0.04, 0.14, m(k % 2 ? C.red : C.white), 0.2 + k * 0.12, 1.08, 0.05, {n: 10});
  // the promo screen on the lobby's back wall (its picture is set once the world can render one)
  const PR = P.promo; W.box(1.3, 0.82, 0.08, dark, PR.x, FLOOR_Y + 2.05, PR.z + 0.14, {r: 0.04});
  const promoMat = new THREE.MeshBasicMaterial({color: 0x111111});
  const promo = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.68), promoMat); promo.position.set(PR.x, FLOOR_Y + 2.05, PR.z + 0.185); root.add(promo);

  // --- Corridor + side exit ---------------------------------------------------------------------
  W.box(0.1, 0.16, 0.1, glow(0xffe0a0, 1.6), -0.66, FLOOR_Y + 1.0, -1.4, {r: 0.03});
  for (const x of [-0.8, 1.0]) W.box(0.14, DOOR_H, 0.24, m(C.burgundyDark), x, FLOOR_Y + DOOR_H / 2, HALL.maxZ, {r: 0.02});
  W.cyl(0.2, 0.18, 0.55, m(0x6f7a8c), P.bin.x, FLOOR_Y + 0.28, P.bin.z, {n: 14}); W.cyl(0.21, 0.21, 0.05, m(0x5b6478), P.bin.x, FLOOR_Y + 0.57, P.bin.z, {n: 14});

  // --- Screening room -------------------------------------------------------------------------
  const seat = (x, z) => { const s = W.at(x, FLOOR_Y, z, Math.PI / 2); s.box(0.42, 0.12, 0.42, m(C.burgundy), 0, 0.4, 0, {r: 0.05}); s.box(0.42, 0.5, 0.1, m(C.burgundyDark), 0, 0.68, -0.2, {r: 0.04}); for (const k of [-1, 1]) s.box(0.06, 0.45, 0.4, dark, k * 0.23, 0.32, 0, {r: 0.02}); };
  for (const x of [2.2, 2.95, 3.7]) { for (let z = -1.7; z <= -0.3; z += 0.47) seat(x, z); for (let z = 1.05; z <= 2.0; z += 0.47) seat(x, z); }
  const ST = P.stage;
  W.box(ST.w, ST.h, ST.d, m(C.woodDark), ST.x, FLOOR_Y + ST.h / 2, ST.z, {r: 0.04}); W.box(ST.w + 0.04, 0.04, ST.d + 0.04, m(0xc88a52), ST.x, FLOOR_Y + ST.h + 0.02, ST.z, {r: 0.02});
  for (let k = 0; k < 3; k++) W.box(0.4, 0.13 * (k + 1), 0.6, m(C.woodDark), ST.x - ST.w / 2 - 0.2, FLOOR_Y + 0.065 * (k + 1), ST.z + ST.d / 2 + 0.2 - k * 0.0, {r: 0.02}); // steps
  for (let k = 0; k < 9; k++) W.box(0.1, 2.9, 0.42, m(k % 2 ? C.burgundy : C.burgundyDark), HALL.maxX - 0.15, FLOOR_Y + 1.6, ST.z - ST.d / 2 + 0.2 + k * 0.38, {r: 0.04}); // curtain folds
  W.box(0.14, 0.28, ST.d + 0.4, brass, HALL.maxX - 0.15, FLOOR_Y + 3.1, ST.z, {r: 0.03});
  point(0xff9ab0, 4, 6, ST.x - 0.6, FLOOR_Y + 2.6, ST.z);
  // the spy's handover table (white cloth)
  const TB = P.table, tb = W.at(TB.x, FLOOR_Y + ST.h, TB.z); tb.cyl(0.42, 0.46, 0.72, white, 0, 0.36, 0, {n: 20}); tb.cyl(0.03, 0.03, 0.12, metal, 0.12, 0.78, 0.1, {n: 8}); tb.cyl(0.05, 0.03, 0.1, mat(0xbfe9f2, {transparent: true, opacity: 0.6}), -0.12, 0.78, -0.08, {n: 10});
  // the staging stand: open glass top, curtain over a wheeled base
  const SS = P.stand, ss = W.at(SS.x, FLOOR_Y + ST.h, SS.z);
  ss.box(0.7, 0.85, 0.6, m(C.burgundy), 0, 0.5, 0, {r: 0.03}); for (const [x, z] of [[-0.28, -0.22], [0.28, -0.22], [-0.28, 0.22], [0.28, 0.22]]) ss.cyl(0.05, 0.05, 0.06, dark, x, 0.05, z, {rx: Math.PI / 2, n: 10});
  ss.box(0.62, 0.04, 0.54, m(C.woodDark), 0, 0.95, 0, {r: 0.02}); ss.cyl(0.1, 0.13, 0.28, m(C.burgundyDark), 0, 1.11, 0, {n: 14}); ss.box(0.56, 0.4, 0.04, glass, 0, 1.3, -0.25); ss.box(0.56, 0.4, 0.04, glass, 0.05, 1.3, 0.12, {ry: 1.2}); // lid swung open
  // film lights (LX-07B by the stage), camera rig with monitor, clapper on a stool
  const filmLight = (x, z, label$ = '') => { const f = W.at(x, FLOOR_Y, z); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; f.rod([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 0.9, 0], 0.02, dark); } f.rod([0, 0.9, 0], [0, 2.1, 0], 0.025, dark); f.box(0.36, 0.3, 0.3, dark, 0, 2.2, 0.05, {r: 0.04, rx: -0.4}); f.box(0.3, 0.24, 0.02, glow(0xfff2d0, 1.6), 0, 2.16, 0.21, {rx: -0.4}); if (label$) { const l = label(label$, {w: 0.24, h: 0.08, bg: '#ffd46c', fg: '#2c3140', size: 0.7, radius: 0.2}); l.position.set(x, FLOOR_Y + 2.38, z + 0.21); root.add(l); } };
  filmLight(P.lamp.x, P.lamp.z, 'LX-07B'); filmLight(4.75, 2.25);
  const TR = P.tripod, tr = W.at(TR.x, FLOOR_Y, TR.z, -0.9);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; tr.rod([Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [0, 1.25, 0], 0.02, dark); }
  tr.box(0.42, 0.28, 0.26, dark, 0, 1.4, 0, {r: 0.04}); tr.cyl(0.08, 0.1, 0.22, m(0x4a4f5c), 0, 1.42, 0.22, {rx: Math.PI / 2, n: 14}); tr.box(0.26, 0.18, 0.02, glow(0x9fb4ff, 0.9), 0.0, 1.66, -0.08, {rx: 0.3});
  const BD = P.board, bd = W.at(BD.x, FLOOR_Y, BD.z); bd.cyl(0.16, 0.16, 0.05, wood, 0, 0.62, 0, {n: 14}); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; bd.rod([Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14], [Math.cos(a) * 0.1, 0.6, Math.sin(a) * 0.1], 0.015, woodDark); } bd.box(0.32, 0.24, 0.03, dark, 0, 0.78, 0, {r: 0.01, rx: -0.5});
  const clap = label('VALE PROMO\nSC 3 TK 2', {w: 0.28, h: 0.2, bg: '#2a2d3c', fg: '#fff4e4', size: 0.42, radius: 0.04}); clap.position.set(BD.x, FLOOR_Y + 0.8, BD.z + 0.02); clap.rotation.x = -0.5; root.add(clap);
  point(0xffd0a0, 3.5, 7, 2.8, FLOOR_Y + 2.6, 0.2);

  // --- Dressing room -----------------------------------------------------------------------------
  const MI = P.mirror, mi = W.at(MI.x, FLOOR_Y, MI.z);
  mi.box(1.2, 0.08, 0.5, wood, 0, 0.76, 0.05, {r: 0.02}); for (const s of [-1, 1]) mi.box(0.08, 0.74, 0.46, woodDark, s * 0.55, 0.37, 0.05, {r: 0.02});
  mi.box(1.0, 0.8, 0.04, mat(0xdff4ff, {roughness: 0.05, metalness: 0.4}), 0, 1.4, -0.18); mi.box(1.12, 0.92, 0.03, wood, 0, 1.4, -0.2);
  const bulb = glow(0xfff0c0, 2.0); for (let k = 0; k < 7; k++) { mi.blob(0.045, bulb, -0.5 + k * (1 / 6), 1.88, -0.15, {detail: 1}); } for (let k = 0; k < 4; k++) for (const s of [-1, 1]) mi.blob(0.045, bulb, s * 0.55, 1.05 + k * 0.25, -0.15, {detail: 1});
  point(0xffe0b0, 3, 4, MI.x, FLOOR_Y + 1.8, MI.z + 0.6);
  const TY = P.tray; W.box(0.36, 0.04, 0.24, m(0x7d4fb8), TY.x, FLOOR_Y + 0.82, TY.z + 0.05, {r: 0.01});
  const replica = group(root, TY.x, FLOOR_Y + 0.85, TY.z + 0.05); live(replica, new THREE.TorusGeometry(0.07, 0.008, 6, 20, Math.PI), brass, 0, 0, 0, {rx: -Math.PI / 2}); live(replica, new THREE.SphereGeometry(0.018, 10, 8), mat(C.blue, {metalness: 0.3, roughness: 0.2}), 0, 0.005, 0.07);
  const RK = P.rack, rk = W.at(RK.x, FLOOR_Y, RK.z); rk.rod([-0.55, 0, 0], [-0.55, 1.75, 0], 0.025, metal); rk.rod([0.55, 0, 0], [0.55, 1.75, 0], 0.025, metal); rk.rod([-0.6, 1.75, 0], [0.6, 1.75, 0], 0.02, metal);
  const garment = (x, c, opts = {}) => { rk.box(0.34, 0.85, 0.12, m(c), x, 1.25, 0.05, {r: 0.06}); rk.box(0.36, 0.2, 0.14, m(c), x, 1.62, 0.05, {r: 0.06}); if (opts.tie) rk.box(0.05, 0.4, 0.02, m(opts.tie), x, 1.35, 0.12); if (opts.emblem) rk.torus(0.05, 0.012, m(opts.emblem), x, 1.4, 0.12); if (opts.long) rk.box(0.36, 0.5, 0.12, m(c), x, 0.65, 0.05, {r: 0.06}); };
  garment(-0.36, 0x5b6478, {tie: 0x2f3a5c}); garment(0.0, 0x2f2a48, {emblem: C.gold}); garment(0.36, 0x2a2730, {long: true});
  rk.blob(0.12, m(0x1f1d24), 0.36, 1.92, 0.05, {sy: 0.6});
  const CT = P.continuity; W.box(0.04, 0.46, 0.34, m(0xb98a55), CT.x, FLOOR_Y + 1.55, CT.z, {r: 0.01});
  const ct = label('CONTINUITY\nreplica back\n18:05', {w: 0.28, h: 0.36, bg: '#fffaf0', fg: '#2fa39c', size: 0.42, radius: 0.02, family: '"Jost Variable", sans-serif', weight: 600}); ct.position.set(CT.x - 0.025, FLOOR_Y + 1.53, CT.z); ct.rotation.y = -Math.PI / 2; root.add(ct);
  for (let k = 0; k < 3; k++) W.box(0.18, 0.22, 0.02, m([0x5b6478, 0x2f2a48, 0x2a2730][k]), 2.0 + k * 0.28, FLOOR_Y + 2.25, HALL.minZ + 0.15, {r: 0.005}); // continuity photos

  // --- Projection booth ---------------------------------------------------------------------------
  W.box(1.6, 0.8, 0.06, mat(0xbfe9f2, {transparent: true, opacity: 0.35, roughness: 0.05}), 5.3, FLOOR_Y + 1.7, -2.2, {r: 0.02}); // window above the low wall
  W.box(1.7, 0.1, 0.24, m(C.trim), 5.3, FLOOR_Y + 2.15, -2.2, {r: 0.02});
  const PJ = P.projector, pj = W.at(PJ.x, FLOOR_Y, PJ.z); pj.box(0.5, 0.9, 0.5, dark, 0, 0.45, 0, {r: 0.04}); pj.box(0.6, 0.4, 0.4, m(0x4a4f5c), 0, 1.1, 0, {r: 0.05}); for (const z of [-0.25, 0.25]) pj.cyl(0.26, 0.26, 0.06, metal, 0, 1.55, z * 0.0 + (z < 0 ? -0.2 : 0.2), {rx: Math.PI / 2, n: 24});
  const LT = P.laptop, lt = W.at(LT.x, FLOOR_Y, LT.z); Props.officeDesk(lt, {w: 1.0, d: 0.5, h: 0.78, pedestal: 'left'}); Props.laptop(lt.at(0, 0.78, 0.04), {screen: 0x8fa2ff, intensity: 1.0});
  const MO = P.monitor, mo = W.at(MO.x, FLOOR_Y, MO.z); mo.box(0.4, 1.3, 0.9, dark, 0, 0.65, 0, {r: 0.03}); for (let k = 0; k < 4; k++) mo.box(0.02, 0.24, 0.34, glow([0x7dffb0, 0x8fa2ff, 0xffd46c, 0x8fa2ff][k], 0.9), -0.21, 0.8 + Math.floor(k / 2) * 0.32, -0.18 + (k % 2) * 0.38);
  for (let k = 0; k < 3; k++) W.cyl(0.2, 0.2, 0.05, metal, 4.55 + k * 0.4, FLOOR_Y + 2.3, HALL.minZ + 0.2, {rx: Math.PI / 2, n: 20}); // reels on a shelf
  W.box(1.4, 0.05, 0.25, wood, 5.0, FLOOR_Y + 2.05, HALL.minZ + 0.18);
  point(0x9fb4ff, 2.5, 4, 5.4, FLOOR_Y + 2.3, -3.4);

  // --- Loading passage ---------------------------------------------------------------------------
  const RL = P.roller; W.box(1.9, 2.5, 0.08, m(0x8a96a8), RL.x, FLOOR_Y + 1.25, HALL.minZ + 0.13, {r: 0.02}); for (let k = 0; k < 11; k++) W.box(1.9, 0.03, 0.1, m(0x6f7a8c), RL.x, FLOOR_Y + 0.15 + k * 0.22, HALL.minZ + 0.15);
  W.box(2.1, 0.2, 0.18, dark, RL.x, FLOOR_Y + 2.6, HALL.minZ + 0.15, {r: 0.03});
  for (const x of [-4.4, -1.6]) W.box(1.3, 0.07, 0.07, glow(0xdff6ff, 2.0), x, FLOOR_Y + 3.0, HALL.minZ + 0.18, {r: 0.03});
  point(0xcbeaff, 3.5, 7, -3.0, FLOOR_Y + 2.7, -3.5);
  const DK = P.desk, dk = W.at(DK.x, FLOOR_Y, DK.z); Props.officeDesk(dk, {w: DK.w, d: DK.d, h: 0.79, pedestal: 'right'});
  for (let k = 0; k < 3; k++) dk.box(0.26, 0.02 + k * 0.02, 0.2, m(0xfff8ec), -0.35 + k * 0.32, 0.8 + k * 0.01, 0, {r: 0.005, ry: k * 0.2});
  dk.box(0.24, 0.32, 0.02, m(0xb98a55), 0.4, 0.82, 0.05, {rx: -1.35, r: 0.01});
  W.box(0.9, 0.6, 0.04, m(0xb98a55), -5.3, FLOOR_Y + 1.85, HALL.minZ + 0.14, {r: 0.02}); for (let k = 0; k < 5; k++) W.box(0.16, 0.2, 0.02, m([0xfff3de, 0xffd46c, 0x9fd3e6][k % 3]), -5.6 + (k % 3) * 0.3, FLOOR_Y + 1.75 + Math.floor(k / 3) * 0.24, HALL.minZ + 0.17);
  Props.officeChair(W.at(-5.3, FLOOR_Y, -3.55, 0.3 + Math.PI));
  const fcase = (x, z, ry, s = 1) => { const c = W.at(x, FLOOR_Y, z, ry, s); c.box(0.7, 0.55, 0.5, m(C.case), 0, 0.28, 0, {r: 0.05}); for (const sx of [-1, 1]) c.box(0.06, 0.55, 0.52, metal, sx * 0.33, 0.28, 0, {r: 0.02}); c.box(0.72, 0.05, 0.52, metal, 0, 0.52, 0, {r: 0.02}); };
  fcase(P.cases.x - 0.25, P.cases.z, 0.1); fcase(P.cases.x + 0.3, P.cases.z + 0.05, -0.1, 0.9); fcase(P.cases.x, P.cases.z, 0.05, 0.8); // a small stack
  for (const [x, z] of [[-1.7, -3.0], [0.2, -3.2]]) W.box(0.9, 0.05, 0.35, m(C.gold), x, FLOOR_Y + 0.025, z, {r: 0.02, ry: 0.2}); // cable ramps
  W.rod([-1.7, FLOOR_Y + 0.03, -3.0], [-3.0, FLOOR_Y + 0.03, -3.4], 0.02, dark); W.rod([0.2, FLOOR_Y + 0.03, -3.2], [1.0, FLOOR_Y + 0.03, -4.5], 0.02, dark);
  // LX-07 on its dolly (a container: catches, then the lid). Under the divider, the archive's loan container.
  const LX = P.lx07;
  const dolly = W.at(LX.x, FLOOR_Y, LX.z, 0.1); dolly.box(1.1, 0.08, 0.7, m(0x4a6b8c), 0, 0.14, 0, {r: 0.03}); for (const [x, z] of [[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]]) dolly.cyl(0.06, 0.06, 0.05, dark, x, 0.06, z, {rx: Math.PI / 2, n: 10});
  const caseG = group(root, LX.x, FLOOR_Y + 0.18, LX.z, 0.1);
  live(caseG, rbox(0.95, 0.5, 0.62, 0.05), m(C.case), 0, 0.25, 0); for (const sx of [-1, 1]) live(caseG, rbox(0.06, 0.5, 0.64, 0.02), metal, sx * 0.45, 0.25, 0);
  live(caseG, new THREE.BoxGeometry(0.85, 0.02, 0.52), m(0x4a4f5c), 0, 0.49, 0);
  live(caseG, rbox(0.46, 0.18, 0.32, 0.04), m(C.blue), 0, 0.42, 0);   // the archive's fitted loan container
  const necklace = group(caseG, 0, 0.52, 0); live(necklace, new THREE.TorusGeometry(0.09, 0.01, 6, 24, Math.PI), brass, 0, 0, 0, {rx: -Math.PI / 2}); live(necklace, new THREE.SphereGeometry(0.025, 12, 10), mat(C.blue, {metalness: 0.4, roughness: 0.15, emissive: 0x2a4a9a, emissiveIntensity: 0.4}), 0, 0.01, 0.09);
  const caseLid = group(caseG, 0, 0.5, -0.31);
  live(caseLid, rbox(0.97, 0.08, 0.64, 0.03), m(C.case), 0, 0.04, 0.31); live(caseLid, rbox(0.99, 0.03, 0.66, 0.01), metal, 0, 0.0, 0.31);
  const lxl = label('LX-07 · LAMP ×2', {w: 0.42, h: 0.1, bg: '#ffd46c', fg: '#2c3140', size: 0.62, radius: 0.2}); lxl.position.set(0, 0.08, 0.64); lxl.rotation.x = -0.05; caseLid.add(lxl);
  contact(root, LX.x, LX.z, 1.5, 1.0, 0.5);

  // --- Outside: neighbourhood, streetlights, greenery -------------------------------------------
  const lit = glow(0xffd28a, 1.0), coping = m(0xf3e3c8);
  const terrace = (x0, x1, z0, z1, top, c) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.18}); W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1});
    W.box(w - 0.5, 0.06, d - 0.5, m(0x9a95a8), cx, top + 0.17, cz, {r: 0.03});
    for (let i = 0; i < Math.max(1, Math.round(w * d / 22)); i++) { const px = x0 + 1.2 + ((i * 7.3) % Math.max(0.1, w - 2.4)), pz = z0 + 1.2 + ((i * 4.1) % Math.max(0.1, d - 2.4)); W.box(0.9, 0.55, 0.7, m(0xd7dde3), px, top + 0.45, pz, {r: 0.06}); W.cyl(0.22, 0.22, 0.04, m(0x6f7a8c), px, top + 0.74, pz, {n: 14}); }
    let k = 0; for (let y = base + 1.4; y < top - 0.6; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.7) { W.box(0.9, 1.0, 0.08, (k++ % 3) ? lit : mat(0x3b4a8f, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03}); W.box(1.1, 0.1, 0.22, coping, x, y - 0.58, z1 + 0.08, {r: 0.03}); shrub(W, x, y - 0.5, z1 + 0.2, 0.6, k); }
  };
  terrace(-19, -8, -9, 4.5, 2.4, 0xc9a4d8); terrace(8.2, 19, -9, 4.0, 1.6, 0xf2b7a0);
  [[-17, -10.5, 5.0, 0xa9b9de], [-10.5, -4, 6.6, 0xf0c9a8], [-4, 2.5, 5.4, 0x97c3c8], [2.5, 9, 6.9, 0xe6a7a5], [9, 16, 5.2, 0xb7aee2]].forEach(([x0, x1, top, c], k) => terrace(x0, x1, -20, -9.6 - (k % 2) * 1.0, top, c));
  W.box(60, 0.4, 40, m(C.grassDark), 0, -1.2, -6);
  for (const x of [-6.0, 5.6]) { W.cyl(0.05, 0.06, 4, dark, x, 2, LOT.maxZ + 1.3); W.box(0.5, 0.12, 0.25, glow(0xffe0a8, 1.6), x + 0.2, 4.0, LOT.maxZ + 1.3, {r: 0.04}); }
  W.box(4.86, 0.34, 0.5, m(C.burgundy), 3.73, FLOOR_Y + 0.17, 2.75, {r: 0.05}); W.box(4.94, 0.06, 0.58, m(C.trim), 3.73, FLOOR_Y + 0.36, 2.75, {r: 0.02}); W.box(4.74, 0.04, 0.38, m(0x5a3b28), 3.73, FLOOR_Y + 0.37, 2.75, {r: 0.01}); // planter trough
  for (let i = 0; i < 9; i++) shrub(W, 1.65 + i * 0.52, FLOOR_Y + 0.36, 2.75, 0.72, i + 40);
  for (let i = 0; i < 6; i++) shrub(W, -6.25 + (i % 3) * 0.3, FLOOR_Y + 0.25, 2.75 + Math.floor(i / 3) * 0.3, 0.8, i);
  for (const [x, z, s] of [[-7.1, 1.0, 1.3], [7.0, 1.5, 1.2], [-7.0, -3.5, 1.3]]) { W.cyl(0.12, 0.17, 1.4, woodDark, x, FLOOR_Y + 0.7, z); canopy(W, x, FLOOR_Y + 2.0, z, s, Math.round(x)); }

  // --- Roof, full-height exterior walls and the marquee ---------------------------------------------
  // Always present. Only the detective stepping inside lifts the roof and sinks the upper walls.
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, FZ = HALL.maxZ, RX = HALL.maxX;
  const uStucco = own(C.stucco), uTrim = own(C.trim), uBand = own(C.burgundy);
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uStucco, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, FZ, -4.6, FZ); upWall(-2.9, FZ, -0.8, FZ); upWall(1.0, FZ, RX, FZ); upWall(-4.6, FZ, -2.9, FZ, lintel); upWall(-0.8, FZ, 1.0, FZ, lintel); upWall(RX, HALL.minZ, RX, FZ);
  UW.box(HALL.maxX - HALL.minX + 0.26, 0.14, 0.26, uBand, 0, upH - 0.2, FZ, {r: 0.03}); UW.box(0.26, 0.14, HALL.maxZ - HALL.minZ + 0.26, uBand, RX, upH - 0.2, (HALL.maxZ + HALL.minZ) / 2, {r: 0.03});
  // framed posters on the facade
  for (const x of [-5.6, -1.9, 2.0, 4.2]) { UW.box(0.7, 1.0, 0.06, own(C.brass, {metalness: 0.5, roughness: 0.35}), x, 0.75, FZ + 0.12, {r: 0.02}); }
  UB.flush(upperG);
  for (const [k, x] of [[0, -5.6], [2, -1.9], [3, 2.0], [1, 4.2]]) { const [t, bg, fg] = posterArt[k]; const l = label(`ROBERT VALE\n${t}`, {w: 0.6, h: 0.9, bg, fg, size: 0.36, radius: 0.02, family: '"Young Serif", Georgia, serif', weight: 400}); l.position.set(x, 0.75, FZ + 0.16); upperG.add(l); }
  // the marquee over the entrance
  const marquee = group(upperG, -3.75, lintel + 0.35, FZ + 0.55);
  live(marquee, rbox(2.6, 0.7, 0.9, 0.06), own(0x2a2730), 0, 0, 0); live(marquee, rbox(2.7, 0.08, 0.95, 0.03), own(C.brass, {metalness: 0.5, roughness: 0.35}), 0, 0.38, 0);
  const mq1 = label('ORPHEUM', {w: 2.3, h: 0.36, bg: '#1f1a24', fg: '#ffd46c', size: 0.75, radius: 0.1, family: '"Young Serif", Georgia, serif', weight: 400, emissive: 0.9}); mq1.position.set(0, 0.12, 0.46); marquee.add(mq1);
  const mq2 = label('TONIGHT: ROBERT VALE', {w: 2.3, h: 0.22, bg: '#fff4e4', fg: '#3a3340', size: 0.7, radius: 0.1, emissive: 0.5}); mq2.position.set(0, -0.2, 0.46); marquee.add(mq2);
  // Chasing bulbs blink in a few phases, so each phase is one merged mesh with one material: a handful of draw
  // calls instead of one per bulb (on phones every draw costs CPU time).
  const bulbs = []; { const sets = [[], [], [], []]; for (let k = 0; k < 16; k++) sets[k % 4].push(new THREE.SphereGeometry(0.035, 8, 6).translate(-1.25 + k * (2.5 / 15), -0.38, 0.47));
    for (const set of sets) bulbs.push(live(marquee, mergeGeometries(set), new THREE.MeshStandardMaterial({color: 0xfff0c0, emissive: 0xffd28a, emissiveIntensity: 1.6}), 0, 0, 0)); }
  const marqueeLight = point(0xffd28a, 3, 5, -3.75, FLOOR_Y + DOOR_H + 0.2, FZ + 1.3);
  // flat roof
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25, x0 = HALL.minX - o, x1 = HALL.maxX + o, z0 = HALL.minZ - o, z1 = HALL.maxZ + o, rcx = (x0 + x1) / 2, rcz = (z0 + z1) / 2;
  let roofSignBulbs = [];
  const {fans: roofFans} = flatRoof(RW, {x0, x1, z0, z1, y0, own, wall: C.burgundy, coping: C.trim, band: C.brass ?? 0xe4b45c, units: [[-2.5, -3.6], [0.6, -3.8]], vents: [[-5.2, -3.9], [-0.8, 0.9]], hatch: [-4.6, -0.6], puddles: [[-3.0, 1.2, 0.45], [1.0, -1.4, 0.35], [5.4, -2.6, 0.3]], liveParent: roofG});
  // the rooftop sign: a brass-framed board on a steel truss, with a bulb border and warm lettering
  {
    const SX = 3.4, SY = y0 + 0.27, SZ = z1 - 0.35, steel = own(0x7d8796, {metalness: 0.5, roughness: 0.4}), brassR = own(0xe4b45c, {metalness: 0.55, roughness: 0.35}), sg = RW.at(SX, SY, SZ);
    for (const lx of [-1.5, -0.5, 0.5, 1.5]) { sg.rod([lx, 0, -0.35], [lx, 0.95, -0.05], 0.04, steel); sg.rod([lx, 0, 0.1], [lx, 0.95, -0.05], 0.04, steel); }
    sg.rod([-1.5, 0.45, -0.12], [1.5, 0.45, -0.12], 0.03, steel);
    sg.box(3.5, 1.25, 0.16, own(0x2a2730), 0, 1.55, 0, {r: 0.06});
    sg.box(3.62, 0.08, 0.2, brassR, 0, 2.2, 0, {r: 0.03}); sg.box(3.62, 0.08, 0.2, brassR, 0, 0.9, 0, {r: 0.03}); sg.box(0.08, 1.38, 0.2, brassR, -1.79, 1.55, 0, {r: 0.03}); sg.box(0.08, 1.38, 0.2, brassR, 1.79, 1.55, 0, {r: 0.03});
    sg.box(1.0, 0.3, 0.14, brassR, 0, 2.38, 0, {r: 0.08}); sg.box(0.6, 0.18, 0.14, brassR, 0, 2.6, 0, {r: 0.06});
    RB.flush(roofG);
    const rs = label('ORPHEUM\nPICTURE HOUSE', {w: 3.1, h: 1.0, bg: 'rgba(0,0,0,0)', fg: '#ffd46c', size: 0.62, radius: 0, family: '"Young Serif", Georgia, serif', weight: 400, emissive: 1.2, lineGap: 1.05}); rs.position.set(SX, SY + 1.55, SZ + 0.09); roofG.add(rs);
    roofSignBulbs = []; const sets = [[], [], []]; let nb = 0; // the bulb border, one merged mesh per blink phase
    const bulb = (x, y) => { sets[nb++ % 3].push(new THREE.SphereGeometry(0.04, 8, 6).translate(SX + x, SY + y, SZ + 0.13)); };
    for (let k = 0; k <= 16; k++) { bulb(-1.7 + k * 0.2125, 2.13); bulb(-1.7 + k * 0.2125, 0.97); }
    for (let k = 1; k < 5; k++) { bulb(-1.7, 0.97 + k * 0.232); bulb(1.7, 0.97 + k * 0.232); }
    for (const set of sets) { const b = new THREE.Mesh(mergeGeometries(set), own(0xfff0c0, {emissive: 0xffd28a, emissiveIntensity: 1.4})); roofG.add(b); roofSignBulbs.push(b); }
  }
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh) roofMats.push(mm.material); });
  fadesAtRuntime(roofMats); // its see-through shader is compiled while loading (kit.js)
  const roof = {k: 0, last: null};
  function applyRoof() {
    const k = roof.k, e = k * k * (3 - 2 * k);
    roofG.visible = k < 0.999; roofG.position.y = e * 1.4;
    for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = 1 - e; mm.depthWrite = k < 0.5; }
    upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e);
  }

  batch.flush(root);

  // --- People: the crew inside, the guests outside, and posed copies for the photos and reenactment ----
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o => { if (o.isMesh) o.castShadow = true; }); return {g, ...a}; };
  const cast = {
    celia: useNpcModel(actor(LOOKS.celia, P.celia.x, P.celia.z, P.celia.rotation), 'celia'), // the owner's sculpted coordinator
    attendant: useNpcModel(actor(LOOKS.attendant, P.attendant.x, P.attendant.z, P.attendant.rotation), 'attendant'), // the owner's sculpted bellhop
    mira: useNpcModel(actor(LOOKS.mira, P.mira.x, P.mira.z, P.mira.rotation), 'mira'), // the owner's sculpted costume supervisor
    owen: useNpcModel(actor(LOOKS.owen, P.owen.x, P.owen.z, P.owen.rotation), 'owen'), // the owner's sculpted projectionist
  };
  const guestLooks = [LOOKS.nadia, LOOKS.leon, LOOKS.mara, LOOKS.eli, LOOKS.nadia, LOOKS.leon, LOOKS.mara];
  const flashes = [];
  const guests = P.guests.map(([x, z, ry], i) => { const a = actor({...guestLooks[i], brace: false, jersey: false, sweatband: false, name: 'Guest'}, x, z, ry); const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(-1.3, 0, -0.1); r.arms.R.elbow.rotation.set(-0.9, 0, 0); const ph = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.01), new THREE.MeshStandardMaterial({color: 0x222222, emissive: 0xffffff, emissiveIntensity: 0})); r.arms.R.hand.add(ph); ph.position.set(0, -0.05, 0.06); flashes.push(ph); return a; });
  guests.forEach((a, i) => { if (i % 4 !== 0) useNpcModel(a, crowdModel(i)); }); // most of the crowd are sculpted models, mixed
  const stageY = ST.h;
  const pose = (a, fn) => { fn(a.object.userData.rig); return a; };
  const holdNecklace = (a, x = 0.0, y = -0.06, z = 0.06) => { const n = group(a.object.userData.rig.arms.L.hand, x, y, z); live(n, new THREE.TorusGeometry(0.09, 0.012, 6, 24, Math.PI * 1.2), brass, 0, -0.06, 0, {rz: Math.PI}); live(n, new THREE.SphereGeometry(0.03, 12, 10), mat(C.blue, {metalness: 0.4, roughness: 0.15}), 0, -0.15, 0); return a; };
  // The same poses on the sculpted skeletons (forward arm swing about the figure's own side axis).
  const modelPose = (arms, chest = 0) => B => { const R = B.__root; for (const [bone, a] of arms) turnBone(B[bone], a, R); if (chest) turnBone(B.Spine1 || B.Spine, chest, R); };
  const reachModel = {pose: modelPose([['LeftArm', -1.15], ['LeftForeArm', -0.35]])};
  const reach = r => { r.arms.L.shoulder.rotation.set(-1.15, 0.2, 0.15); r.arms.L.elbow.rotation.set(-0.35, 0, 0); };
  const stage = {
    // THE EXIT (newspaper main photo): the necklace going inside the burglar's coat, eyes off-frame
    thief: [useNpcModel(pose(holdNecklace(actor(LOOKS.robertThief, 5.3, 0.15, -1.85, stageY)), r => { r.arms.L.shoulder.rotation.set(-0.55, 0.6, 0.4); r.arms.L.elbow.rotation.set(-1.6, 0.4, 0); r.head.rotation.set(0.05, 0.6, 0); }), 'robertThief', {
      // the model is a still figure with its arms down: the necklace dangles from its left hand (measured from the mesh)
      onReady: (B, inst) => { const n = group(inst.object, 0.5, 1.24, 0.02); live(n, new THREE.TorusGeometry(0.09, 0.012, 6, 24, Math.PI * 1.2), brass, 0, -0.06, 0, {rz: Math.PI}); live(n, new THREE.SphereGeometry(0.03, 12, 10), mat(C.blue, {metalness: 0.4, roughness: 0.15}), 0, -0.15, 0); },
    })],
    // THE HANDOVER: the spy accepts the necklace across the table
    // (the owner's sculpted spy model, arms relaxed: the necklace stays in his left hand)
    spy: [useNpcModel(actor(LOOKS.robertSpy, 6.05, -1.15, -Math.PI / 2, stageY), 'robertSpy', {
      onReady: (B, inst) => { const n = group(inst.object, 0, 0, 0); live(n, new THREE.TorusGeometry(0.09, 0.012, 6, 24, Math.PI * 1.2), brass, 0, -0.06, 0, {rz: Math.PI}); live(n, new THREE.SphereGeometry(0.03, 12, 10), mat(C.blue, {metalness: 0.4, roughness: 0.15}), 0, -0.15, 0); B.__necklace = n; },
      pose: B => { const n = B.__necklace, h = B.LeftHand; if (n && h) { B.__root.updateMatrixWorld(true); n.position.copy(B.__root.worldToLocal(h.getWorldPosition(new THREE.Vector3()))); n.scale.setScalar(1 / (B.__root.getWorldScale(new THREE.Vector3()).y || 1)); } },
    })],
    // THE OPEN DISPLAY: the vigilante beside the open staging stand
    bat: [useNpcModel(actor(LOOKS.robertBat, 5.8, 1.0, -1.15, stageY), 'robertBat')], // the caped-hero model (built-in figure until it loads)
    pullback: [], display: [], celiaCabinet: [], celiaCase: [], celiaPoint: [], clipping: [], final: [],
  };
  stage.pullback.push(...stage.thief, useNpcModel(pose(actor(LOOKS.mira, 4.5, -0.05, 1.2), reach), 'mira', reachModel));
  const orig = group(root, D.x, FLOOR_Y + 1.32, D.z + 0.11); live(orig, new THREE.TorusGeometry(0.09, 0.012, 6, 24, Math.PI * 1.2), brass, 0, 0.0, 0, {rz: Math.PI}); live(orig, new THREE.SphereGeometry(0.03, 12, 10), mat(C.blue, {metalness: 0.4, roughness: 0.15, emissive: 0x2a4a9a, emissiveIntensity: 0.4}), 0, -0.09, 0);
  stage.display.push({g: orig});
  stage.celiaCabinet.push(useNpcModel(pose(actor(LOOKS.celia, D.x + 0.72, D.z + 0.1, -Math.PI / 2), reach), 'celia', reachModel));
  stage.celiaCase.push(useNpcModel(pose(actor(LOOKS.celia, LX.x + 0.85, LX.z + 0.25, -1.9), r => { for (const s of ['L', 'R']) { r.arms[s].shoulder.rotation.set(-0.9, 0, s === 'L' ? 0.2 : -0.2); r.arms[s].elbow.rotation.set(-0.7, 0, 0); } r.chest.rotation.x = 0.3; }), 'celia', {pose: modelPose([['LeftArm', -0.9], ['RightArm', -0.9], ['LeftForeArm', -0.7], ['RightForeArm', -0.7]], 0.3)}));
  stage.celiaPoint.push(useNpcModel(pose(actor(LOOKS.celia, PR.x + 1.2, PR.z + 1.4, -2.4), r => { r.arms.R.shoulder.rotation.set(-1.5, -0.2, -0.3); r.arms.R.elbow.rotation.set(-0.1, 0, 0); }), 'celia', {pose: modelPose([['RightArm', -1.5], ['RightForeArm', -0.1]])}), useNpcModel(actor(LOOKS.attendant, PR.x + 2.3, PR.z + 1.15, -2.0), 'attendant'));
  stage.clipping.push(useNpcModel(pose(actor(LOOKS.attendant, -1.55, -0.75, Math.PI / 2), reach), 'attendant', reachModel));
  const recovered = group(root, D.x, FLOOR_Y + 1.06, D.z); live(recovered, rbox(0.42, 0.16, 0.3, 0.04), m(C.blue), 0, 0.08, 0); stage.final.push({g: recovered});
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  const realFor = {celiaCabinet: ['celia'], celiaCase: ['celia'], celiaPoint: ['celia', 'attendant'], clipping: ['attendant'], pullback: ['mira']};
  let lidSaved = null, hideClipping = false;
  function setStage(key) {
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false; // hide all first (some actors appear in two shots)
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
    if (key === 'celiaCase') { lidSaved = caseLid.rotation.x; caseLid.rotation.x = 0; } else if (lidSaved != null) { caseLid.rotation.x = lidSaved; lidSaved = null; }
    clipping.visible = key === 'final' ? false : !hideClipping;
  }

  // --- Live bits: promo screen loop, phone flashes, marquee chase, radio chatter ----------------------
  let promoTex = null, toastFn = null, radioAt = 40, radioI = 0, silenced = false;
  const radio = ['Radio: “Dispatch to front: can collections resume?” — “Not yet. Hold everything.”', 'Radio: “Front doors: guests asking for an update.” — “Tell them a few more minutes.”', 'Radio: “Archive van is on standby for nineteen-fifteen.” — “Copy. Nothing leaves yet.”'];
  function setPromo(url) { new THREE.TextureLoader().load(url, tex => { tex.colorSpace = THREE.SRGBColorSpace; promoTex = tex; promoMat.map = tex; promoMat.color.set(0xffffff); promoMat.needsUpdate = true; }); }
  function setPhotoMoment(on) { setStage(on ? 'thief' : null); }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    if (!reduced) { for (const f of roofFans) f.rotation.y += dt * 9; roofSignBulbs.forEach((b, i) => { b.material.emissiveIntensity = ((Math.floor(t * 6) + i) % 3 === 0) ? 2.5 : 0.9; }); }
    const p = ctx.player, inside = p && p.x > HALL.minX && p.x < HALL.maxX && p.z > HALL.minZ && p.z < HALL.maxZ + 0.05;
    const k = reduced ? (inside ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (inside ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    for (const a of Object.values(cast)) a.motion.update(dt, 0, {reducedMotion: reduced, look: ctx.state === 'investigate' ? ctx.player : null});
    for (const a of guests) a.motion.update(dt, 0, {reducedMotion: reduced});
    for (const a of guests) { const r = a.object.userData.rig; r.arms.R.shoulder.rotation.set(-1.3, 0, -0.1); r.arms.R.elbow.rotation.set(-0.9, 0, 0); }
    if (!reduced) {
      flashes.forEach((f, i) => { f.material.emissiveIntensity = Math.sin(t * 1.7 + i * 2.3) > 0.985 ? 3 : 0; });
      bulbs.forEach((b, i) => { b.material.emissiveIntensity = ((Math.floor(t * 6) + i) % 4 === 0) ? 2.4 : 1.1; });
      // the promo loops: Robert accepts the necklace… and it cuts to black just before the exchange finishes
      if (promoTex) promoMat.color.setScalar((t % 6) < 4.6 ? 1 : 0.02);
      marqueeLight.intensity = 3 + Math.sin(t * 2) * 0.4;
    }
    if (ctx.state === 'investigate' && toastFn && !silenced) { radioAt -= dt; if (radioAt <= 0) { radioAt = 75; toastFn(radio[radioI++ % radio.length]); } }
  }
  return {
    root, sun, update, setPhotoMoment, setStage, setPromo,
    setToast(fn) { toastFn = fn; },
    silence() { silenced = true; hideClipping = true; clipping.visible = false; },
    containers: {lx07: {lid: caseLid, closed: 0, open: -1.85}},
  };
}
