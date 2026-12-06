// Case 003 environment: the Eastgate community hall and its court, at bright dusk.
// Follows the user's reference closely (enhanced, not copied): a fenced teal court on the left
// with a hoop, benches and a phone tripod; the service bay with a roller door, trolley and flight
// case; the foyer with the first-aid cabinet and bench; the organizer's office; and the party hall
// with bunting, fairy lights, a "KEEP OUR COURT OPEN" banner and a purple-lit stage.
// Still the house style: a chunky cut-away diorama on a soil base, saturated colour, greenery.
// The roof and full exterior walls stay on and lift only while the detective is inside.
import * as THREE from 'three';
import {PLACES as P, WALLS, FENCE, HALL, COURT, LOT, FLOOR_Y, DOOR_H} from './layout.js';
import {mat, rbox, cylG, blobG, Batch, Ctx, live, group, label, canvasTexture, contact, canopy, shrub, fadesAtRuntime} from '../../environment/kit.js';
import * as Props from '../../environment/props.js';
import {street, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel, turnBone} from '../../characters/npc-models.js';
import {createCourtLoop} from './court-audio.js';

const C = {
  courtTeal: 0x4fae9c, courtEdge: 0xd27a52, line: 0xfff1cf, fencePost: 0x5b6478,
  stucco: 0xf4dcb2, trim: 0xfff4e4, cut: 0x3b3150, band: 0x2fa39c, wallIn: 0xf6ead4, wainscot: 0x3f9e93, bayWall: 0xdfe7e4, bayLow: 0x5d9a86,
  concrete: 0xd9cfc2, bayFloor: 0xb3bfc0, grass: 0x84c25a, grassDark: 0x6aa64a, soil: 0x6a4630, soilDark: 0x3e2a1f, asphalt: 0x3d3f62,
  wood: 0xc68a55, woodDark: 0x8f5b37, metal: 0xc4ccd4, dark: 0x2a2d3c, case: 0x2c3140, white: 0xfbf8f2, cream: 0xfff3de,
  purple: 0xb06cff, amber: 0xffb45a, pink: 0xff7aa8, butter: 0xffd46c, coral: 0xe8805f, blue: 0x5a7fb0, red: 0xc8243e,
  leaf1: 0x63b84b, leaf2: 0x3f9752, leaf3: 0xa4d65d,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildHussParty(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-003-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const live$ = {floods: [], fairy: [], speaker: null};

  // --- Bright dusk ------------------------------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5b63c4'); gr.addColorStop(0.45, '#c98bc8'); gr.addColorStop(0.78, '#ffb69a'); gr.addColorStop(1, '#ffd9a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xeab7c6, 32, 80);
  root.add(new THREE.HemisphereLight(0xd2c6ff, 0x9a7aa6, 1.05));
  const sun = new THREE.DirectionalLight(0xffbe8a, 2.5); sun.position.set(-13, 11, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xa9b8ff, 0.55); rim.position.set(11, 6, -8); root.add(rim);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  const m = c => mat(c);
  const metal = mat(C.metal, {metalness: 0.5, roughness: 0.35}), dark = m(C.dark), wood = m(C.wood), woodDark = m(C.woodDark), white = m(C.white), cut = m(C.cut);

  // --- Lot: soil cross-section, lawn, pavement, street -----------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(C.soil), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(C.soilDark), 0, -1.45, lcz, {r: 0.1});
  for (let i = 0; i < 26; i++) { const side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (lw / 2 + 0.31) : (i * 1.7 % lw) - lw / 2; const z = side >= 2 ? (side === 2 ? 1 : -1) * (ld / 2 + 0.31) + lcz : (i * 1.3 % ld) - ld / 2 + lcz; W.blob(0.12 + (i % 3) * 0.05, m(i % 2 ? 0x8b8478 : 0xa59c8e), x, -0.4 - (i % 5) * 0.2, z, {sy: 0.6}); }
  W.box(lw + 0.6, 0.12, ld + 0.6, m(C.grass), 0, 0.02, lcz, {r: 0.06});
  W.box(lw + 0.4, 0.05, 2.0, m(C.concrete), 0, FLOOR_Y, 3.6, {r: 0.03});                         // pavement
  for (let x = -6.2; x < 6.4; x += 0.9) W.box(0.02, 0.055, 1.96, m(0xc9bfb2), x, FLOOR_Y + 0.003, 3.6);
  W.box(1.8, 0.1, 0.9, m(0xcfc4b6), 0.9, FLOOR_Y + 0.03, 2.85, {r: 0.03});                         // landing by the side entrance
  street(W, {edge: LOT.maxZ + 0.3, pavement: 1.1, crossX: -3.0});

  // --- The court -------------------------------------------------------------------------------
  const cw = COURT.maxX - COURT.minX, cd = COURT.maxZ - COURT.minZ, ccx = (COURT.minX + COURT.maxX) / 2, ccz = (COURT.minZ + COURT.maxZ) / 2;
  W.box(cw + 0.1, 0.1, cd + 0.1, m(C.courtEdge), ccx, FLOOR_Y - 0.02, ccz, {r: 0.03});
  const courtTex = canvasTexture(512, 576, (g, w, h) => {
    g.fillStyle = '#4fae9c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '20,60,60'},0.05)`; g.fillRect((i * 97) % w, (i * 53) % h, 18, 10); }
    g.strokeStyle = '#fff1cf'; g.lineWidth = 7; const s = w / 6.0;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeRect(w / 2 - 1.2 * s, 10, 2.4 * s, 2.4 * s);                       // the key
    g.beginPath(); g.arc(w / 2, 10 + 2.4 * s, 0.9 * s, 0, Math.PI); g.stroke();
    g.setLineDash([16, 14]); g.beginPath(); g.arc(w / 2, 10 + 2.4 * s, 0.9 * s, Math.PI, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(0.35 * s, 10); g.lineTo(0.35 * s, 1.4 * s); g.arc(w / 2, 0.55 * s, w / 2 - 0.35 * s, Math.PI - 0.38, 0.38, true); g.lineTo(w - 0.35 * s, 10); g.stroke();
    g.beginPath(); g.moveTo(10, h - 10); g.lineTo(w - 10, h - 10); g.stroke();
    g.beginPath(); g.arc(w / 2, h - 10, 0.9 * s, Math.PI, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(40,70,70,.7)'; g.lineWidth = 2.5;                      // cracks
    for (const [x, y, n] of [[0.62, 0.55, 7], [0.3, 0.72, 6], [0.78, 0.82, 5], [0.45, 0.4, 5]]) { g.beginPath(); let px = x * w, py = y * h; g.moveTo(px, py); for (let k = 0; k < n; k++) { px += Math.sin(k * 2.3 + x * 9) * 22 + 6; py += Math.cos(k * 1.7 + y * 7) * 16 + 4; g.lineTo(px, py); } g.stroke(); }
  });
  const courtFloor = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.3, cd - 0.3), new THREE.MeshStandardMaterial({map: courtTex, roughness: 0.85}));
  courtFloor.rotation.x = -Math.PI / 2; courtFloor.position.set(ccx, FLOOR_Y + 0.035, ccz); courtFloor.receiveShadow = true; root.add(courtFloor);
  // chain-link fence: posts, rails and a see-through mesh
  const linkTex = canvasTexture(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#9aa3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, w); g.moveTo(w, 0); g.lineTo(0, w); g.stroke(); }, [1, 1]);
  linkTex.wrapS = linkTex.wrapT = THREE.RepeatWrapping;
  const linkMat = new THREE.MeshStandardMaterial({map: linkTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3});
  const FH = 2.6, post = m(C.fencePost);
  for (const [x0, z0, x1, z1] of FENCE) {
    const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0);
    const geo = new THREE.PlaneGeometry(len, FH - 0.1); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.32, uv.getY(i) * (FH - 0.1) / 0.32);
    const mesh = new THREE.Mesh(geo, linkMat); mesh.position.set((x0 + x1) / 2, FLOOR_Y + FH / 2, (z0 + z1) / 2); if (!along) mesh.rotation.y = Math.PI / 2; root.add(mesh);
    for (let t = 0; t <= len + 0.01; t += len / Math.max(1, Math.round(len / 1.7))) W.cyl(0.05, 0.05, FH, post, along ? Math.min(x0, x1) + t : x0, FLOOR_Y + FH / 2, along ? z0 : Math.min(z0, z1) + t, {n: 8});
    for (const y of [FH - 0.04, 0.12]) W.rod([x0, FLOOR_Y + y, z0], [x1, FLOOR_Y + y, z1], 0.035, post);
  }
  // hoop (backboard, rim, threadbare net)
  const H = P.hoop;
  W.cyl(0.09, 0.11, 3.7, m(0x3f6b5a), H.x, FLOOR_Y + 1.85, H.z, {n: 12}); W.box(0.12, 0.12, 0.5, m(0x3f6b5a), H.x, FLOOR_Y + 3.55, H.z + 0.25);
  W.box(1.5, 1.0, 0.07, m(0xf6efe4), H.x, FLOOR_Y + 3.75, H.z + 0.5, {r: 0.04}); W.box(0.6, 0.42, 0.075, m(0xd27a52), H.x, FLOOR_Y + 3.55, H.z + 0.505, {r: 0.01});
  W.box(0.52, 0.34, 0.08, m(0xf6efe4), H.x, FLOOR_Y + 3.55, H.z + 0.51, {r: 0.01});
  W.torus(0.22, 0.02, m(C.coral), H.x, FLOOR_Y + 3.3, H.z + 0.78, {rx: Math.PI / 2});
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; W.rod([H.x + Math.cos(a) * 0.22, FLOOR_Y + 3.3, H.z + 0.78 + Math.sin(a) * 0.22], [H.x + Math.cos(a) * 0.12, FLOOR_Y + 2.95, H.z + 0.78 + Math.sin(a) * 0.12], 0.008, white); }
  // floodlights (amber) on two poles
  for (const L of [P.lamp1, P.lamp2]) {
    W.cyl(0.06, 0.08, 4.3, dark, L.x, FLOOR_Y + 2.15, L.z, {n: 10}); W.box(0.5, 0.18, 0.3, dark, L.x + 0.25, FLOOR_Y + 4.3, L.z, {r: 0.04, rz: -0.3});
    W.box(0.42, 0.06, 0.24, glow(0xffd7a0, 2.2), L.x + 0.27, FLOOR_Y + 4.2, L.z, {r: 0.02, rz: -0.3});
    live$.floods.push(point(C.amber, 7, 9, L.x + 1.4, FLOOR_Y + 3.6, L.z + (L.z < 0 ? 1 : -1)));
  }
  // benches: Eli's kit bag at the back; the phone tripod and speaker at the front
  const bench = (x, z, w, ry = 0) => { const b = W.at(x, FLOOR_Y, z, ry); b.box(w, 0.08, 0.4, wood, 0, 0.48, 0, {r: 0.03}); for (const s of [-1, 1]) b.box(0.08, 0.46, 0.36, dark, s * (w / 2 - 0.15), 0.23, 0, {r: 0.02}); return b; };
  const cb = bench(P.courtBench.x, P.courtBench.z, P.courtBench.w);
  cb.box(0.6, 0.32, 0.32, m(0x5b3f7a), -0.35, 0.68, 0, {r: 0.12}); cb.box(0.5, 0.06, 0.08, m(C.butter), -0.35, 0.86, 0.12, {r: 0.02});  // duffel bag
  for (const s of [-1, 1]) cb.box(0.13, 0.14, 0.32, white, 0.35 + s * 0.08, 0.6, 0.02, {r: 0.05}); // worn high-tops
  cb.cyl(0.05, 0.05, 0.24, m(0x7cc0d6), 0.65, 0.64, 0, {n: 10});
  const pb = bench(P.phoneBench.x, P.phoneBench.z, P.phoneBench.w);
  const spk = pb.at(0.3, 0.52, 0); spk.box(0.28, 0.36, 0.24, m(C.coral), 0, 0.18, 0, {r: 0.06}); spk.cyl(0.08, 0.08, 0.02, m(0x3b2a2a), 0, 0.22, 0.125, {rx: Math.PI / 2, n: 16});
  live$.speaker = live(root, new THREE.SphereGeometry(0.035, 10, 8), glow(0x7dffb0, 1.8), P.phoneBench.x + 0.3, FLOOR_Y + 0.98, P.phoneBench.z + 0.13);
  pb.box(0.32, 0.05, 0.2, m(0x7cc0d6), -0.4, 0.54, 0.02, {r: 0.02}); // towel
  const tp = W.at(P.tripod.x, FLOOR_Y, P.tripod.z, 0.6);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; tp.rod([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 1.15, 0], 0.018, dark); }
  tp.box(0.2, 0.36, 0.03, dark, 0, 1.35, 0, {r: 0.03}); tp.box(0.17, 0.31, 0.01, glow(0x8fa2ff, 0.9), 0, 1.35, 0.018);
  W.rod([P.tripod.x + 0.05, FLOOR_Y + 1.2, P.tripod.z], [P.phoneBench.x + 0.3, FLOOR_Y + 0.7, P.phoneBench.z - 0.1], 0.01, dark); // cable to speaker
  // the stationary ball, plus a spare by the bench
  const ballMat = mat(0xe07a2e, {roughness: 0.65});
  for (const [x, z] of [[P.ball.x, P.ball.z], [-1.15, -3.55]]) { W.add(new THREE.SphereGeometry(0.2, 18, 14), ballMat, x, FLOOR_Y + 0.2, z); for (const r of [0, Math.PI / 2]) W.add(new THREE.TorusGeometry(0.2, 0.008, 4, 24), dark, x, FLOOR_Y + 0.2, z, {ry: r}); }
  contact(root, P.ball.x, P.ball.z, 0.6, 0.6, 0.5);
  // repair estimate on the fence, street side
  const est = label('COURT REPAIR\n$8,400\nFUNDRAISER TONIGHT', {w: 1.0, h: 0.66, bg: '#fff3de', fg: '#6a4626', size: 0.48, radius: 0.06, border: '#e8805f'});
  est.position.set(P.estimate.x, FLOOR_Y + 1.35, COURT.maxZ + 0.04); root.add(est);
  // lush edges: hedges outside the court fence, a tree by the hoop
  for (let i = 0; i < 16; i++) shrub(W, LOT.minX + 0.05, FLOOR_Y + 0.25, -4.6 + i * 0.45, 1.05, i);
  for (let i = 0; i < 14; i++) shrub(W, -6.3 + i * 0.45, FLOOR_Y + 0.25, LOT.minZ + 0.05, 1.05, i + 3);
  for (const [x, z, s] of [[-6.2, -5.6, 1.4], [-7.1, 1.0, 1.3], [-7.0, 4.0, 1.2]]) { W.cyl(0.12, 0.17, 1.4, woodDark, x, FLOOR_Y + 0.7, z); canopy(W, x, FLOOR_Y + 2.0, z, s, Math.round(x)); }

  // --- The hall: floors ------------------------------------------------------------------------------
  const plankTex = canvasTexture(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c27e4c' : '#b87444'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#8e5a33'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); g.fillRect((i * 97) % w, i * w / 8, 2, w / 8); } }, [3, 3]);
  const officeTex = canvasTexture(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#d9a877' : '#d29f6d'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#a97b52'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); } }, [2, 2]);
  const bayTex = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#b3bfc0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(80,95,100,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, w - 2); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,80,90,.08)'; g.fillRect((i * 37) % w, (i * 61) % w, 6, 4); } }, [3, 3]);
  const floor = (tex, x0, x1, z0, z1, y = FLOOR_Y + 0.004) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.8})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, m(C.woodDark), (HALL.maxX + HALL.minX) / 2, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(bayTex, -0.2, 2.8, -4.95, -1.4); floor(plankTex, -0.2, 2.8, -1.4, 2.4, FLOOR_Y + 0.005);
  floor(officeTex, 2.8, 6.6, -4.95, -2.4, FLOOR_Y + 0.006); floor(plankTex, 2.8, 6.6, -2.4, 2.4, FLOOR_Y + 0.006);
  // wheel marks: office door → trolley (the stutter of one wobbly wheel)
  for (let i = 0; i < 9; i++) for (const off of [-0.2, 0.2]) { const d = W.at(2.6 - i * 0.17, FLOOR_Y + 0.012, -3.7 + i * 0.04 + off); d.box(0.13, 0.004, i % 3 === 0 && off > 0 ? 0.02 : 0.035, m(0x6d7678), 0, 0, 0, {r: 0.002}); }

  // --- Walls ------------------------------------------------------------------------------------
  const wallIn = m(C.wallIn), stucco = m(C.stucco), wains = m(C.wainscot);
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const h = isTall(w) ? HALL.backWallH : HALL.wallH;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, isOuter(w) ? stucco : wallIn, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  // wainscot on the tall walls (hall/office teal, bay green), skirting
  W.box(6.8, 1.0, 0.04, wains, 3.2, FLOOR_Y + 0.5, HALL.minZ + 0.12); W.box(2.95, 1.0, 0.045, m(C.bayLow), 1.3, FLOOR_Y + 0.5, HALL.minZ + 0.125);
  W.box(0.04, 1.0, 3.5, m(C.bayLow), HALL.minX + 0.12, FLOOR_Y + 0.5, -3.2); W.box(0.04, 1.0, 3.8, wains, HALL.minX + 0.12, FLOOR_Y + 0.5, 0.5);
  W.box(0.05, 0.08, 3.5, wood, HALL.minX + 0.13, FLOOR_Y + 1.02, -3.2);
  // court side of the west wall: painted mural stripe
  W.box(0.04, 0.5, 7.2, m(C.band), HALL.minX - 0.12, FLOOR_Y + 2.3, -1.3); W.box(0.04, 0.16, 7.2, m(C.coral), HALL.minX - 0.12, FLOOR_Y + 1.95, -1.3);

  // --- Service bay ----------------------------------------------------------------------------------
  const R = P.roller; // roller door (corrugated) on the back wall
  W.box(1.9, 2.5, 0.08, m(0x8a96a8), R.x, FLOOR_Y + 1.25, HALL.minZ + 0.13, {r: 0.02}); for (let k = 0; k < 11; k++) W.box(1.9, 0.03, 0.1, m(0x6f7a8c), R.x, FLOOR_Y + 0.15 + k * 0.22, HALL.minZ + 0.15);
  W.box(2.1, 0.2, 0.18, dark, R.x, FLOOR_Y + 2.6, HALL.minZ + 0.15, {r: 0.03});
  W.box(1.3, 0.07, 0.07, glow(0xdff6ff, 2.0), 1.3, FLOOR_Y + 3.0, HALL.minZ + 0.18, {r: 0.03}); // fluorescent tube
  point(0xcbeaff, 3.5, 6, 1.2, FLOOR_Y + 2.7, -3.2);
  const clip = W.at(P.clipboard.x, FLOOR_Y + 1.55, P.clipboard.z, -Math.PI / 2); clip.box(0.36, 0.48, 0.03, m(0xb98a55), 0, 0, 0, {r: 0.02}); clip.box(0.12, 0.05, 0.05, metal, 0, 0.23, 0.02, {r: 0.01});
  const sheet = label('RETURN LIST\nSPK-1 ✓ SPK-3 ✓\n+ SPK-2 separate', {w: 0.3, h: 0.38, bg: '#fffaf0', fg: '#3a6bd5', size: 0.42, radius: 0.02, family: '"Jost Variable", sans-serif', weight: 500});
  sheet.position.set(P.clipboard.x - 0.022, FLOOR_Y + 1.53, P.clipboard.z); sheet.rotation.y = -Math.PI / 2; root.add(sheet);
  // folded tables leaning on the west wall, a mop and bucket
  for (let k = 0; k < 3; k++) W.box(0.06, 1.25, 1.1, m(k % 2 ? 0xe9e1d2 : 0xdcd3c3), P.tables.x + k * 0.07, FLOOR_Y + 0.63, P.tables.z, {r: 0.03, rz: -0.12});
  W.cyl(0.16, 0.14, 0.28, m(C.butter), 0.15, FLOOR_Y + 0.14, -4.45, {n: 14}); W.rod([0.2, FLOOR_Y + 0.25, -4.45], [0.05, FLOOR_Y + 1.6, -4.7], 0.022, wood);
  // the empty SPK-1 case and a stack of crates
  const fc = (x, z, ry, s = 1) => { const c = W.at(x, FLOOR_Y, z, ry, s); c.box(0.7, 0.55, 0.5, m(C.case), 0, 0.28, 0, {r: 0.05}); for (const sx of [-1, 1]) c.box(0.06, 0.55, 0.52, metal, sx * 0.33, 0.28, 0, {r: 0.02}); c.box(0.72, 0.05, 0.52, metal, 0, 0.52, 0, {r: 0.02}); c.box(0.18, 0.05, 0.03, metal, 0, 0.35, 0.26, {r: 0.01}); return c; };
  fc(P.spk1.x, P.spk1.z, 0.15);
  const spk1l = label('SPK-1', {w: 0.3, h: 0.1, bg: '#ffd46c', fg: '#2c3140', size: 0.7, radius: 0.2}); spk1l.position.set(P.spk1.x + 0.04, FLOOR_Y + 0.36, P.spk1.z + 0.26); spk1l.rotation.y = 0.15; root.add(spk1l);
  // trolley with the heavy SPK-2 flight case (a container: latches, then the lid)
  const T = P.trolley, tr = W.at(T.x, FLOOR_Y, T.z, 0.12);
  tr.box(1.2, 0.08, 0.72, m(0x4a6b8c), 0, 0.22, 0, {r: 0.03}); tr.rod([-0.62, 0.22, -0.3], [-0.72, 1.05, -0.3], 0.025, metal); tr.rod([-0.62, 0.22, 0.3], [-0.72, 1.05, 0.3], 0.025, metal); tr.rod([-0.72, 1.05, -0.3], [-0.72, 1.05, 0.3], 0.03, dark);
  for (const [x, z] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) tr.cyl(0.09, 0.09, 0.06, dark, x, 0.09, z, {rx: Math.PI / 2, n: 12});
  const caseG = group(root, T.x, FLOOR_Y + 0.26, T.z, 0.12);
  live(caseG, rbox(0.95, 0.5, 0.62, 0.05), m(C.case), 0, 0.25, 0);
  for (const sx of [-1, 1]) live(caseG, rbox(0.06, 0.5, 0.64, 0.02), metal, sx * 0.45, 0.25, 0);
  const inside = live(caseG, new THREE.BoxGeometry(0.85, 0.02, 0.52), m(0x4a4f5c), 0, 0.49, 0);
  const box$ = live(caseG, rbox(0.5, 0.3, 0.36, 0.04), m(C.blue), 0, 0.36, 0); live(caseG, rbox(0.14, 0.1, 0.02, 0.01), m(C.butter), 0, 0.42, 0.185); // collection, seal 0417
  const seal = label('0417', {w: 0.13, h: 0.06, bg: '#ffd46c', fg: '#2c3140', size: 0.8, radius: 0.1}); seal.position.set(0, 0.42, 0.197); caseG.add(seal);
  inside.visible = true; box$.castShadow = false;
  const caseLid = group(caseG, 0, 0.5, -0.31);
  live(caseLid, rbox(0.97, 0.08, 0.64, 0.03), m(C.case), 0, 0.04, 0.31);
  live(caseLid, rbox(0.99, 0.03, 0.66, 0.01), metal, 0, 0.0, 0.31);
  const caseLabel = label('STAGE SPK-2', {w: 0.42, h: 0.1, bg: '#ffd46c', fg: '#2c3140', size: 0.62, radius: 0.2}); caseLabel.position.set(0, 0.08, 0.64); caseLabel.rotation.x = -0.05; caseLid.add(caseLabel);
  contact(root, T.x, T.z, 1.6, 1.1, 0.5);
  // --- Foyer ------------------------------------------------------------------------------------------
  const FB = P.foyerBench, fbb = W.at(FB.x, FLOOR_Y, FB.z, Math.PI / 2);
  fbb.box(FB.d, 0.08, 0.42, wood, 0, 0.48, 0, {r: 0.03}); for (const s of [-1, 1]) fbb.box(0.08, 0.46, 0.38, woodDark, s * (FB.d / 2 - 0.12), 0.23, 0, {r: 0.02});
  // first-aid cabinet, hanging open
  const AC = P.aidCabinet; W.box(0.14, 0.6, 0.5, white, AC.x + 0.1, FLOOR_Y + 1.75, AC.z + 0.05, {r: 0.04}); W.box(0.1, 0.06, 0.32, m(C.red), AC.x + 0.18, FLOOR_Y + 1.85, AC.z + 0.05); W.box(0.1, 0.24, 0.08, m(C.red), AC.x + 0.18, FLOOR_Y + 1.85, AC.z + 0.05);
  W.box(0.04, 0.58, 0.48, white, AC.x + 0.35, FLOOR_Y + 1.75, AC.z + 0.34, {ry: -1.1, r: 0.02});
  W.box(0.05, 0.6, 0.8, m(0xb98a55), HALL.minX + 0.13, FLOOR_Y + 1.85, 1.35, {r: 0.03}); // corkboard
  for (let k = 0; k < 5; k++) W.box(0.02, 0.16, 0.14, m([0xfff3de, 0xffd46c, 0x9fd3e6, 0xff9fcb, 0xfff3de][k]), HALL.minX + 0.16, FLOOR_Y + 1.7 + (k % 2) * 0.22, 1.08 + k * 0.13, {r: 0.005});
  W.cyl(0.15, 0.12, 0.38, m(0x7a8a6c), P.foyerBin.x, FLOOR_Y + 0.19, P.foyerBin.z, {n: 14});
  W.box(0.9, 0.012, 0.55, m(C.coral), 0.9, FLOOR_Y + 0.012, 1.8, {r: 0.02}); // door mat
  W.box(0.5, 0.1, 0.14, glow(0xffe6b8, 1.4), HALL.minX + 0.16, FLOOR_Y + 2.45, 0.35, {r: 0.03}); point(0xffd9a6, 2.5, 5, 0.9, FLOOR_Y + 2.4, 0.4);
  // the medical kit (on the bench in play; in Eli's hand in the photo) and the wrist-support wrapper, ice
  const kit = group(root, FB.x + 0.02, FLOOR_Y + 0.52, FB.z - 0.32, Math.PI / 2);
  live(kit, rbox(0.46, 0.3, 0.16, 0.04), m(C.case), 0, 0.15, 0); live(kit, rbox(0.47, 0.05, 0.17, 0.01), m(C.red), 0, 0.16, 0);
  live(kit, new THREE.TorusGeometry(0.06, 0.015, 6, 14, Math.PI), dark, 0, 0.31, 0);
  W.box(0.16, 0.01, 0.1, m(0x7cc0d6), FB.x + 0.05, FLOOR_Y + 0.53, FB.z + 0.25, {ry: 0.4}); W.blob(0.07, mat(0xdff4ff, {roughness: 0.2}), FB.x + 0.02, FLOOR_Y + 0.56, FB.z + 0.5, {sy: 0.5});
  // side-entrance door leaf (open inward), outside bin, a wall light over the door
  for (const [hx, s] of [[0.1, 1], [1.7, -1]]) { const dl = W.at(hx, FLOOR_Y, HALL.maxZ - 0.05, s * Math.PI / 2); dl.box(0.75, DOOR_H, 0.06, m(C.band), s * 0.38, DOOR_H / 2, 0, {r: 0.03}); dl.box(0.36, 0.7, 0.065, mat(0xbfe9f2, {transparent: true, opacity: 0.5}), s * 0.38, 1.9, 0); } // double doors folded back
  W.cyl(0.2, 0.18, 0.55, m(0x6f7a8c), P.landingBin.x, FLOOR_Y + 0.28, P.landingBin.z, {n: 14}); W.cyl(0.21, 0.21, 0.05, m(0x5b6478), P.landingBin.x, FLOOR_Y + 0.57, P.landingBin.z, {n: 14});

  // --- Office -----------------------------------------------------------------------------------------
  const D = P.desk, dk = W.at(D.x, FLOOR_Y, D.z);
  Props.officeDesk(dk, {w: 1.6, d: 0.75, h: 0.82, pedestal: 'right'});
  dk.box(0.5, 0.004, 0.36, m(0xe8cfa6), 0.25, 0.825, 0.05);                         // the bare patch where the collection sat
  for (let k = 0; k < 3; k++) dk.box(0.3, 0.04 + k * 0.03, 0.22, m(0xfff8ec), -0.5 + k * 0.05, 0.84 + k * 0.03, -0.1 + k * 0.02, {r: 0.01});
  dk.cyl(0.08, 0.1, 0.04, dark, -0.15, 0.84, -0.22, {n: 12}); dk.rod([-0.15, 0.86, -0.22], [-0.05, 1.2, -0.2], 0.015, dark); dk.cone(0.14, 0.16, glow(0xffd28a, 1.6), -0.02, 1.2, -0.18, {n: 14});
  point(0xffc070, 3.0, 5, D.x - 0.1, FLOOR_Y + 1.5, D.z + 0.2);
  Props.officeChair(W.at(P.officeChair.x, FLOOR_Y, P.officeChair.z, 0.3 + Math.PI));
  W.box(0.9, 0.7, 0.05, m(0xb98a55), P.cork.x, FLOOR_Y + 1.9, HALL.minZ + 0.13, {r: 0.03});
  for (let k = 0; k < 6; k++) W.box(0.18, 0.2, 0.02, m([0xfff3de, 0xff9fcb, 0xffd46c][k % 3]), P.cork.x - 0.3 + (k % 3) * 0.3, FLOOR_Y + 1.78 + Math.floor(k / 3) * 0.26, HALL.minZ + 0.165, {rz: (k - 2.5) * 0.06, r: 0.005});
  W.box(1.4, 1.0, 0.08, m(C.trim), 5.7, FLOOR_Y + 2.1, HALL.minZ + 0.12, {r: 0.03}); W.box(1.2, 0.8, 0.05, mat(0x9fd3e6, {roughness: 0.15}), 5.7, FLOOR_Y + 2.1, HALL.minZ + 0.15);
  for (let k = 0; k < 7; k++) W.box(1.2, 0.04, 0.03, m(C.trim), 5.7, FLOOR_Y + 1.78 + k * 0.11, HALL.minZ + 0.18); // blinds
  Props.filingCabinet(W.at(6.25, FLOOR_Y, -4.4), {drawers: 4, w: 0.55, d: 0.5, color: 0x7d8a99});
  for (let k = 0; k < 4; k++) W.box(0.12, 0.3, 0.22, m([C.coral, C.band, C.butter, C.blue][k]), 6.08 + k * 0.12, FLOOR_Y + 1.45, -4.4, {r: 0.01});

  // --- Party hall -----------------------------------------------------------------------------------
  const banner = label('KEEP OUR COURT OPEN.', {w: 2.2, h: 0.5, bg: '#f4f0ff', fg: '#3b3f8f', size: 0.55, radius: 0.08, border: '#5a7fb0', family: '"Young Serif", Georgia, serif', weight: 400});
  banner.position.set(P.banner.x, FLOOR_Y + 1.95, -2.0 + 0.12); root.add(banner); // on the office | hall wall (hall side)
  // bunting and fairy lights along the hall walls
  const flags = [C.coral, C.butter, C.band, C.pink, C.purple, 0x7cc0d6];
  const bunting = (a, b, n, sag = 0.25) => { for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] - Math.sin(t * Math.PI) * sag; if (i < n) W.add(new THREE.ConeGeometry(0.09, 0.2, 3), m(flags[i % flags.length]), x, y - 0.1, z, {rx: Math.PI}); live$.fairy.push([x, y + 0.02, z]); } W.rod(a, [ (a[0] + b[0]) / 2, a[1] - sag, (a[2] + b[2]) / 2], 0.008, dark); W.rod([(a[0] + b[0]) / 2, a[1] - sag, (a[2] + b[2]) / 2], b, 0.008, dark); };
  bunting([3.0, FLOOR_Y + 2.75, -1.85], [6.45, FLOOR_Y + 2.75, -1.85], 12, 0.2);
  bunting([3.0, FLOOR_Y + 2.6, -1.8], [6.4, FLOOR_Y + 2.6, 2.2], 14, 0.35);
  const fairyMat = glow(0xffe2a0, 2.2);
  for (const [x, y, z] of live$.fairy) W.add(new THREE.SphereGeometry(0.03, 6, 5), fairyMat, x, y, z);
  point(0xffc98a, 4.5, 8, 4.3, FLOOR_Y + 2.7, 0.2);
  // stage with purple lights, truss, mic, speakers, DJ booth
  const S = P.stage;
  W.box(S.w, 0.42, S.d, m(0x5b3f7a), S.x, FLOOR_Y + 0.21, S.z, {r: 0.05}); W.box(S.w + 0.04, 0.05, S.d + 0.04, m(0x8a5fb0), S.x, FLOOR_Y + 0.44, S.z, {r: 0.02});
  for (const z of [S.z - S.d / 2 + 0.15, S.z + S.d / 2 - 0.15]) W.cyl(0.05, 0.05, 2.7, metal, S.x - S.w / 2 + 0.1, FLOOR_Y + 1.8, z, {n: 8});
  W.box(0.12, 0.12, S.d, metal, S.x - S.w / 2 + 0.1, FLOOR_Y + 3.12, S.z, {r: 0.02});
  for (let k = 0; k < 4; k++) { const z = S.z - S.d / 2 + 0.5 + k * 0.75; W.cyl(0.08, 0.1, 0.22, dark, S.x - S.w / 2 + 0.12, FLOOR_Y + 2.95, z, {n: 10}); W.cyl(0.07, 0.07, 0.02, glow(C.purple, 2.6), S.x - S.w / 2 + 0.12, FLOOR_Y + 2.83, z, {n: 10}); }
  point(C.purple, 6, 6, S.x - 0.2, FLOOR_Y + 2.2, S.z);
  W.box(0.08, 2.6, S.d, mat(0x7d4fb8, {roughness: 0.9}), HALL.maxX - 0.15, FLOOR_Y + 1.55, S.z, {r: 0.02}); // backdrop curtain
  const mic = W.at(S.x - 0.2, FLOOR_Y + 0.44, S.z - 0.2); mic.cyl(0.12, 0.14, 0.03, dark, 0, 0.02, 0); mic.rod([0, 0, 0], [0, 1.2, 0], 0.015, dark); mic.blob(0.05, metal, 0, 1.25, 0.03);
  for (const z of [S.z - S.d / 2 + 0.35, S.z + 0.9]) { W.box(0.5, 0.8, 0.45, m(0x2a2d3c), S.x + 0.15, FLOOR_Y + 0.84, z, {r: 0.05}); W.cyl(0.14, 0.14, 0.02, m(0x4a4f5c), S.x - 0.11, FLOOR_Y + 0.92, z, {rz: Math.PI / 2, n: 16}); }
  const dj = W.at(P.dj.x - 0.25, FLOOR_Y + 0.44, P.dj.z + 0.3); dj.box(0.9, 0.62, 0.5, m(0x3b3150), 0, 0.31, 0, {r: 0.04}); dj.box(0.36, 0.02, 0.26, m(0x9aa3b8), -0.1, 0.64, 0, {r: 0.01}); dj.box(0.34, 0.22, 0.01, glow(0x8fa2ff, 0.9), -0.1, 0.76, -0.12, {rx: -0.3});
  // flight cases by the stage, tables, chairs, litter
  fc(5.0, 1.95, -0.2); fc(5.75, 1.95, 0.1, 0.9);
  const ftable = (x, z, ry) => { const t = W.at(x, FLOOR_Y, z, ry); t.box(1.1, 0.06, 0.6, white, 0, 0.72, 0, {r: 0.02}); for (const [a, b] of [[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]]) t.rod([a, 0, b], [a * 0.95, 0.7, b * 0.95], 0.018, dark); return t; };
  const t1 = ftable(P.table1.x, P.table1.z, 0.1); t1.cyl(0.14, 0.14, 0.1, m(0xfff3de), -0.2, 0.8, 0.05, {n: 16}); t1.cyl(0.12, 0.12, 0.08, m(C.pink), -0.2, 0.89, 0.05, {n: 16}); for (let k = 0; k < 3; k++) t1.cyl(0.035, 0.03, 0.1, m(k % 2 ? 0xff9fcb : 0x7cc0d6), 0.2 + k * 0.1, 0.8, -0.1 + k * 0.05, {n: 8});
  const chair = (x, z, ry) => Props.diningChair(W.at(x, FLOOR_Y, z, ry), {color: 0xb98a55});
  for (const [x, z, ry] of [[3.45, -1.15, 1.4], [4.7, -0.95, -1.6], [5.05, 1.55, 2.4], [6.2, 1.7, -2.6], [3.15, -1.7, 0.6]]) chair(x, z, ry);
  for (const [x, z, c] of [[3.9, -0.1, 0xfff3de], [5.0, -1.7, C.pink], [3.3, 1.0, 0x7cc0d6], [4.8, 0.2, 0xffd46c]]) W.box(0.12, 0.005, 0.09, m(c), x, FLOOR_Y + 0.012, z, {ry: x * 3});
  // refreshments table by the foyer opening: drinks, cups, Nadia's phone
  const RF = P.refresh, rt = W.at(RF.x, FLOOR_Y, RF.z); rt.box(RF.w, 0.06, 0.55, white, 0, 0.75, 0, {r: 0.02}); rt.box(RF.w + 0.04, 0.6, 0.02, m(C.coral), 0, 0.46, 0.28); for (const s of [-1, 1]) rt.rod([s * 0.58, 0, 0], [s * 0.58, 0.72, 0], 0.02, dark);
  rt.cyl(0.12, 0.12, 0.34, m(0xffb36b), -0.4, 0.95, -0.05, {n: 14}); for (let k = 0; k < 5; k++) rt.cyl(0.035, 0.03, 0.1, m(flags[k]), -0.1 + k * 0.08, 0.83, 0.12, {n: 8});
  rt.box(0.09, 0.012, 0.17, dark, 0.38, 0.79, 0.0, {ry: 0.4, r: 0.01}); rt.box(0.08, 0.004, 0.15, glow(0x9fb4ff, 0.8), 0.38, 0.797, 0.0, {ry: 0.4});
  const raffle = label('COURT FUND\nRAFFLE', {w: 0.32, h: 0.22, bg: '#ffd46c', fg: '#6a4626', size: 0.48, radius: 0.08}); raffle.position.set(RF.x, FLOOR_Y + 0.6, RF.z + 0.295); root.add(raffle);

  // fundraiser photo wall: a screen looping volunteer uploads (Nadia's 21:16 clip among them)
  const PW = P.photoWall;
  W.box(1.15, 0.75, 0.08, dark, PW.x, FLOOR_Y + 2.05, -2.0 + 0.14, {r: 0.04});
  const wall = label('PHOTO WALL\n▶ volunteer uploads', {w: 1.0, h: 0.6, bg: '#2b2735', fg: '#ffd46c', size: 0.5, radius: 0.04, emissive: 0.7});
  wall.position.set(PW.x, FLOOR_Y + 2.05, -2.0 + 0.185); root.add(wall);
  W.box(0.5, 0.06, 0.06, dark, PW.x, FLOOR_Y + 1.62, -2.0 + 0.16);
  // the first-aid log clipped inside the cabinet door, and the torn wrapper in the tray
  const log = label('FIRST-AID LOG\n21:13 Eli · wrist', {w: 0.3, h: 0.36, bg: '#fffaf0', fg: '#c8243e', size: 0.42, radius: 0.03, family: '"Jost Variable", sans-serif', weight: 600});
  log.position.set(P.aidCabinet.x + 0.36, FLOOR_Y + 1.72, P.aidCabinet.z + 0.36); log.rotation.y = -1.1 + Math.PI / 2; root.add(log);

  // --- Neighbourhood at dusk: terraced houses with lit windows, trees, streetlights ---------
  const lit = glow(0xffd28a, 1.0), coping = m(0xf3e3c8);
  const terrace = (x0, x1, z0, z1, top, c) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.18}); W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1});
    W.box(w - 0.5, 0.06, d - 0.5, m(0x9a95a8), cx, top + 0.17, cz, {r: 0.03}); // gravel roof deck
    for (let i = 0; i < Math.max(1, Math.round(w * d / 22)); i++) { const px = x0 + 1.2 + ((i * 7.3) % Math.max(0.1, w - 2.4)), pz = z0 + 1.2 + ((i * 4.1) % Math.max(0.1, d - 2.4)); if (i % 3 === 2) { W.cyl(0.45, 0.45, 0.9, m(0xc4ccd4), px, top + 0.65, pz, {n: 14}); W.cyl(0.48, 0.48, 0.06, m(0x8a96a8), px, top + 1.12, pz, {n: 14}); } else { W.box(0.9, 0.55, 0.7, m(0xd7dde3), px, top + 0.45, pz, {r: 0.06}); W.cyl(0.22, 0.22, 0.04, m(0x6f7a8c), px, top + 0.74, pz, {n: 14}); W.box(0.12, 0.35, 0.12, m(0x9aa3b8), px + 0.8, top + 0.35, pz - 0.4, {r: 0.02}); } } // rooftop units, vents, a water tank
    let k = 0; for (let y = base + 1.4; y < top - 0.6; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.7) { W.box(0.9, 1.0, 0.08, (k++ % 3) ? lit : mat(0x3b4a8f, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03}); W.box(1.1, 0.1, 0.22, coping, x, y - 0.58, z1 + 0.08, {r: 0.03}); shrub(W, x, y - 0.5, z1 + 0.2, 0.6, k); }
  };
  terrace(-19, -8, -9, 4.5, 2.4, 0xc9a4d8); terrace(8.2, 19, -9, 4.0, 1.6, 0xf2b7a0);
  [[-17, -10.5, 5.0, 0xa9b9de], [-10.5, -4, 6.6, 0xf0c9a8], [-4, 2.5, 5.4, 0x97c3c8], [2.5, 9, 6.9, 0xe6a7a5], [9, 16, 5.2, 0xb7aee2]].forEach(([x0, x1, top, c], k) => terrace(x0, x1, -20, -9.6 - (k % 2) * 1.0, top, c));
  W.box(60, 0.4, 40, m(C.grassDark), 0, -1.2, -6);
  for (const x of [-3.6, 4.6]) { W.cyl(0.05, 0.06, 4, dark, x, 2, LOT.maxZ + 1.3); W.box(0.5, 0.12, 0.25, glow(0xffe0a8, 1.6), x + 0.2, 4.0, LOT.maxZ + 1.3, {r: 0.04}); }
  point(0xffd9a0, 4, 7, 4.8, 3.6, LOT.maxZ + 1.0);
  // greenery along the hall front and east side, planters by the landing
  W.box(4.86, 0.34, 0.5, m(C.coral), 4.03, FLOOR_Y + 0.17, 2.72, {r: 0.05}); W.box(4.94, 0.06, 0.58, m(C.trim), 4.03, FLOOR_Y + 0.36, 2.72, {r: 0.02}); W.box(4.74, 0.04, 0.38, m(0x5a3b28), 4.03, FLOOR_Y + 0.37, 2.72, {r: 0.01}); // planter trough
  for (let i = 0; i < 9; i++) shrub(W, 1.95 + i * 0.52 + ((i * 37) % 7) * 0.02, FLOOR_Y + 0.36, 2.72, 0.72, i + 40);
  for (let i = 0; i < 8; i++) shrub(W, 6.75, FLOOR_Y + 0.12, -4.5 + i * 0.9, 0.85, i + 60);
  for (const [x, z] of [[2.95, 2.75], [5.9, 3.0]]) { W.cyl(0.2, 0.15, 0.34, m(C.coral), x, FLOOR_Y + 0.17, z); shrub(W, x, FLOOR_Y + 0.45, z, 0.8, Math.round(x * 10)); }
  for (const x of [-5.6, -1.6, 2.6, 5.6]) { W.cyl(0.32, 0.26, 0.42, m(C.coral), x, FLOOR_Y + 0.21, 4.35, {n: 18}); W.torus(0.31, 0.04, m(C.trim), x, FLOOR_Y + 0.42, 4.35, {rx: Math.PI / 2}); W.cyl(0.28, 0.28, 0.03, m(0x5a3b28), x, FLOOR_Y + 0.41, 4.35, {n: 16}); shrub(W, x, FLOOR_Y + 0.5, 4.35, 0.75, Math.round(x * 10)); }

  // --- Roof and full-height exterior walls -------------------------------------------------------
  // Always present. Only the detective stepping inside lifts the roof and sinks the upper walls.
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH;
  const uStucco = own(C.stucco), uTrim = own(C.trim), uGlass = own(0xffd9a0, {emissive: 0xffc070, emissiveIntensity: 0.55, roughness: 0.2}), uBand = own(C.band);
  const FZ = HALL.maxZ, RX = HALL.maxX;
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uStucco, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  upWall(HALL.minX, FZ, 0.1, FZ); upWall(1.7, FZ, RX, FZ); upWall(0.1, FZ, 1.7, FZ, lintel); upWall(RX, HALL.minZ, RX, FZ);
  UW.box(HALL.maxX - HALL.minX + 0.26, 0.14, 0.26, uBand, (HALL.maxX + HALL.minX) / 2, upH - 0.2, FZ, {r: 0.03});
  UW.box(0.26, 0.14, HALL.maxZ - HALL.minZ + 0.26, uBand, RX, upH - 0.2, (HALL.maxZ + HALL.minZ) / 2, {r: 0.03});
  const win = (x, z, w, side) => { const c = side ? UW.at(x, 0, z, Math.PI / 2) : UW.at(x, 0, z); c.box(w + 0.22, 1.0, 0.28, uTrim, 0, 0.95, 0, {r: 0.04}); c.box(w, 0.8, 0.3, uGlass, 0, 0.95, 0, {r: 0.02}); c.box(0.05, 0.8, 0.31, uTrim, 0, 0.95, 0); c.box(w + 0.3, 0.08, 0.4, uTrim, 0, 0.42, 0.04, {r: 0.02}); };
  win(2.45, FZ, 0.8); win(3.9, FZ, 1.2); win(5.5, FZ, 1.2); win(RX, -3.7, 1.2, true); win(RX, -0.6, 1.4, true); win(RX, 1.4, 0.8, true);
  const sign = label('EASTGATE COMMUNITY HALL', {w: 2.6, h: 0.36, bg: '#2fa39c', fg: '#fff4e4', size: 0.6, radius: 0.3}); sign.position.set(4.3, lintel + 0.45, FZ + 0.13); upperG.add(sign);
  UW.box(1.9, 0.08, 0.7, own(C.coral), 0.9, lintel + 0.18, FZ + 0.35, {rx: 0.2, r: 0.03}); // canopy over the side entrance
  UW.box(0.3, 0.12, 0.12, own(0xffe6b8, {emissive: 0xffd9a0, emissiveIntensity: 1.4}), 0.9, lintel + 0.04, FZ + 0.14, {r: 0.03});
  UB.flush(upperG);
  // flat roof: parapet, gravel, a skylight and a rooftop unit
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25, x0 = HALL.minX - o, x1 = HALL.maxX + o, z0 = HALL.minZ - o, z1 = HALL.maxZ + o, rcx = (x0 + x1) / 2, rcz = (z0 + z1) / 2;
  const {fans: roofFans} = flatRoof(RW, {x0, x1, z0, z1, y0, own, wall: C.stucco, coping: C.trim, band: C.band, units: [[1.2, -3.6], [-3.6, -3.4]], vents: [[-1.0, -3.9], [5.6, -3.8]], hatch: [-4.8, 0.6], puddles: [[-2.0, 0.4, 0.4], [2.4, 1.6, 0.32]], liveParent: roofG});
  RW.box(1.4, 0.35, 1.0, own(0x9fd3e6, {roughness: 0.15}), 4.4, y0 + 0.4, -0.2, {r: 0.08}); RW.box(1.5, 0.08, 1.1, own(C.trim), 4.4, y0 + 0.58, -0.2, {r: 0.03}); // skylight
  const ivy = [own(C.leaf1), own(C.leaf2), own(C.leaf3)];
  RB.flush(roofG);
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

  // --- The other three: Mara (office), Leon (onstage, behind the booth), Nadia (hall) -----------------
  const S2 = 0.88; // the same character scale as the detective and Eli (layout.CHARACTER_SCALE)
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o => { if (o.isMesh) o.castShadow = true; }); return {g, ...a}; };
  const cast = {
    mara: useNpcModel(actor(LOOKS.mara, P.mara.x, P.mara.z, P.mara.rotation), 'mara'), // the owner's sculpted organizer
    leon: useNpcModel(actor(LOOKS.leon, P.leon.x, P.leon.z, P.leon.rotation, P.leon.y), 'djLeon'), // the owner's sculpted DJ
    nadia: useNpcModel(actor(LOOKS.nadia, P.nadia.x, P.nadia.z, P.nadia.rotation), 'nadia'), // the owner's sculpted volunteer
  };
  for (const [x, z] of [[P.mara.x, P.mara.z], [P.nadia.x, P.nadia.z]]) contact(root, x, z, 0.9, 0.9, 0.4);
  // Reenactment stills: posed copies, shown only while a still is rendered.
  const pose = (a, fn) => { const r = a.object.userData.rig; fn(r); return a; };
  const stage = {
    court: [useNpcModel(pose(actor(LOOKS.eli, -5.15, 0.85, 2.3), r => { r.head.rotation.set(0.35, 0, 0); }), 'eli')],
    foyer: [useNpcModel(actor(LOOKS.eli, 0.85, 0.35, -1.45), 'eli'), useNpcModel(pose(actor(LOOKS.nadia, 1.05, -0.35, -0.6), r => { r.arms.L.shoulder.rotation.set(-1.0, 0.3, 0.2); r.arms.L.elbow.rotation.set(-0.6, 0, 0); r.arms.R.shoulder.rotation.set(-1.0, -0.3, -0.2); r.arms.R.elbow.rotation.set(-0.6, 0, 0); }), 'nadia', {pose: B => { const R = B.__root; turnBone(B.LeftArm, -1.0, R); turnBone(B.RightArm, -1.0, R); turnBone(B.LeftForeArm, -0.6, R); turnBone(B.RightForeArm, -0.6, R); }})],
    bay: [useNpcModel(pose(actor(LOOKS.mara, 2.35, -3.25, -1.45), r => { for (const s of ['L', 'R']) { r.arms[s].shoulder.rotation.set(-1.25, 0, s === 'L' ? 0.15 : -0.15); r.arms[s].elbow.rotation.set(-0.35, 0, 0); } r.chest.rotation.x = 0.18; }), 'mara', {pose: B => { const R = B.__root; turnBone(B.LeftArm, -1.25, R); turnBone(B.RightArm, -1.25, R); turnBone(B.LeftForeArm, -0.35, R); turnBone(B.RightForeArm, -0.35, R); turnBone(B.Spine1 || B.Spine, 0.18, R); }})], // both arms out, as in the built-in pose
    final: [],
  };
  const recovered = group(root, P.estimate.x + 0.55, FLOOR_Y, COURT.maxZ + 0.5, 0.2);
  live(recovered, rbox(0.5, 0.3, 0.36, 0.04), m(C.blue), 0, 0.15, 0); live(recovered, rbox(0.14, 0.1, 0.02, 0.01), m(C.butter), 0, 0.2, 0.185);
  stage.final.push({g: recovered});
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  const realFor = {foyer: ['nadia'], bay: ['mara']};
  let lidSaved = null;
  function setStage(key) {
    // in the reenactment the collection is still concealed: the case is shut
    if (key === 'bay') { lidSaved = caseLid.rotation.x; caseLid.rotation.x = 0; } else if (lidSaved != null) { caseLid.rotation.x = lidSaved; lidSaved = null; }
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = k === key;
    for (const [k, names] of Object.entries(realFor)) for (const n of names) if (k === key) cast[n].g.visible = false;
    if (!key) for (const n of Object.keys(cast)) cast[n].g.visible = true;
  }

  // --- The court recording, playing in the world (louder near the speaker) --------------------------
  const courtLoop = createCourtLoop();
  let toastFn = null, heardOnce = false, silenced = false;
  const speakerPos = new THREE.Vector3(P.phoneBench.x + 0.3, 0.9, P.phoneBench.z);

  // Photo moment: Eli holds the medical kit low by his leg on the landing.
  const kitHome = {p: kit.position.clone(), r: kit.rotation.y};
  function setPhotoMoment(on) {
    if (on) { kit.position.set(P.host.x + 0.36, FLOOR_Y + 0.42, P.host.z - 0.12); kit.rotation.set(0, P.host.rotation + Math.PI / 2, 0); }
    else { kit.position.copy(kitHome.p); kit.rotation.set(0, kitHome.r, 0); }
  }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    if (!reduced) for (const f of roofFans) f.rotation.y += dt * 9;
    for (const a of Object.values(cast)) a.motion.update(dt, 0, {reducedMotion: reduced, look: ctx.state === 'investigate' ? ctx.player : null});
    if (ctx.player && !silenced) {
      const d = Math.hypot(ctx.player.x - speakerPos.x, ctx.player.z - speakerPos.z);
      courtLoop.setLevel(ctx.state === 'investigate' ? Math.max(0, Math.min(1, 1.25 - d / 9)) : 0);
      if (!heardOnce && ctx.state === 'investigate' && d < 6.5) { heardOnce = true; setTimeout(() => toastFn?.('From the court: ball, ball, ball · HUSSS HUSSS HUSSS · a scooter · a scrape. Then again.'), 900); }
    }
    const p = ctx.player, inside = !ctx.pov && p && p.x > HALL.minX && p.x < HALL.maxX && p.z > HALL.minZ && p.z < HALL.maxZ + 0.05;
    const hide = !!inside; // constraint: only the detective entering lifts the roof
    const k = reduced ? (hide ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (hide ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    // The speaker's little "playing" light pulses with the loop: ball, ball, ball, HUSSS ×3.
    if (live$.speaker && !reduced && !silenced) { const ph = (t % 3.2) / 3.2; live$.speaker.material.emissiveIntensity = 0.8 + (Math.sin(ph * Math.PI * 12) > 0.3 ? 1.6 : 0); }
    if (!reduced) for (const [i, l] of live$.floods.entries()) l.intensity = 7 * (Math.sin(t * 17 + i * 3) > 0.985 ? 0.6 : 1);
  }
  return {
    root, sun, update, setPhotoMoment, setStage,
    setToast(fn) { toastFn = fn; },
    silence() { silenced = true; courtLoop.stop(); if (live$.speaker) live$.speaker.material.emissiveIntensity = 0.1; },
    containers: {'flight-case': {lid: caseLid, closed: 0, open: -1.85}},
  };
}
