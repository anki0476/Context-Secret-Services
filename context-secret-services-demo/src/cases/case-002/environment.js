// Case 002 environment: Palm Hollow, Unit 4.
// Strictly in the team's indie references, the same language as Case 001: a bright,
// saturated cut-away diorama in warm daylight; chunky bevelled forms; dense, overgrown
// greenery; cosy clutter; chunky pastel neighbours with roof gardens. The grim notes live
// in the story props (the hole, the puddle, the trunk), not in the art direction.
import * as THREE from 'three';
import {PLACES as P, WALLS, FENCE, HOUSE, LOT, FLOOR_Y, DOOR_H} from './layout.js';
import {mat, glassMat, rbox, cylG, blobG, coneG, latheG, M, Batch, Ctx, live, group, label, canvasTexture, contact, canopy, shrub} from '../../environment/kit.js';

// Vice palette (the case's trend look), worn in bright daylight: Sunset Pink, Vice Cyan,
// Neon Purple, Miami Peach, Ocean Night. Greens and soil stay natural, like every diorama.
const V = {pink: 0xff5ca8, cyan: 0x00f0ff, purple: 0xbc6cff, peach: 0xffb86b, night: 0x0b0f2b};
const C = {
  stucco: 0xff9fcb, stuccoShade: 0xf07db5, trim: 0xfff6f0, wallCut: 0x1b1d46, wallIn: 0xffeedd, wallInB: 0xdcfbff,
  plank: 0xc99a6b, plankDark: 0xa97b52, tileA: 0xfff3dd, tileB: 0x5fe2ea, bathTile: 0xf4f7f8,
  grass: 0x8cbf5c, grassDark: 0x6fa34b, soil: 0x6a4630, soilDark: 0x3e2a1f, concrete: 0xeadfd6, asphalt: 0x363b6c,
  mint: 0x8eeef6, teal: 0x00c9dc, tealDark: 0x0b7d93, coral: V.pink, butter: V.peach, pink: 0xff8cc8,
  wood: 0xc68a55, woodDark: 0x8f5b37, metal: 0xc4ccd4, dark: 0x1c1f45, cream: 0xfff3de, white: 0xfbf8f2,
  red: 0xc81e3d, carBody: V.purple, carTrim: V.night, water: 0x4ff0fb, leaf1: 0x63b84b, leaf2: 0x3f9752,
};
const neon = (c, i = 1.6) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.4});

function tiled(w, h, paint, rep) { return canvasTexture(w, h, paint, rep); }

export function buildRentDay(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-002-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const live$ = {porch: null, porchT: 0};

  // --- Daylight --------------------------------------------------------------
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#62cdf2'); gr.addColorStop(0.55, '#b4ecf6'); gr.addColorStop(1, '#ffe0ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0xf2e4f2, 34, 78);
  root.add(new THREE.HemisphereLight(0xdaf6ff, 0xc39cf0, 0.95));
  const sun = new THREE.DirectionalLight(0xffefd6, 3.1); sun.position.set(-11, 16, 10); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xffd9c2, 0.45); rim.position.set(10, 4, -6); root.add(rim);

  const m = c => mat(c);
  const stucco = m(C.stucco), trim = m(C.trim), cut = m(C.wallCut), wallIn = m(C.wallIn), wood = m(C.wood), woodDark = m(C.woodDark), metal = mat(C.metal, {metalness: 0.5, roughness: 0.35}), dark = m(C.dark), white = m(C.white), cream = m(C.cream);

  // --- Lot: soil cross-section, lawn, driveway, path, street ----------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcx = 0, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(C.soil), lcx, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.62, 0.35, ld + 0.62, m(C.soilDark), lcx, -1.45, lcz, {r: 0.1});
  for (let i = 0; i < 26; i++) { const a = i * 2.39, side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (lw / 2 + 0.31) : (i * 1.7 % lw) - lw / 2; const z = side >= 2 ? (side === 2 ? 1 : -1) * (ld / 2 + 0.31) + lcz : (i * 1.3 % ld) - ld / 2 + lcz; W.blob(0.12 + (i % 3) * 0.05, m(0x9b8677), x, -0.6 - (i % 5) * 0.18, z, {sy: 0.7}); }
  W.box(lw + 0.6, 0.12, ld + 0.6, m(C.grass), lcx, 0.02, lcz, {r: 0.06});
  // driveway, path, back patio
  W.box(4.6, 0.04, 4.0, m(C.concrete), -4.3, FLOOR_Y + 0.0, 2.75, {r: 0.03});
  for (let z = 1.0; z < 4.6; z += 0.7) W.box(1.1, 0.04, 0.55, m(0xffd2e6), 0.8, FLOOR_Y + 0.005, z, {r: 0.04});
  W.box(1.4, 0.04, 1.6, m(C.concrete), 3.4, FLOOR_Y, -2.0, {r: 0.03});
  // street beyond the front edge
  W.box(40, 0.3, 1.2, m(C.concrete), 0, -0.15, LOT.maxZ + 0.95, {r: 0.05});
  W.box(40, 0.2, 6, m(C.asphalt), 0, -0.45, LOT.maxZ + 4.5);
  for (let x = -18; x < 19; x += 3) W.box(1.4, 0.02, 0.15, m(V.peach), x, -0.34, LOT.maxZ + 4.5);

  // --- House: floors --------------------------------------------------------------------
  const plankTex = tiled(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c99a6b' : '#c08f60'; g.fillRect(0, i * w / 8, w, w / 8 - 2); g.fillStyle = '#9c7048'; g.fillRect(0, (i + 1) * w / 8 - 2, w, 2); g.fillRect((i * 97) % w, i * w / 8, 2, w / 8); } }, [3, 3]);
  const checkTex = tiled(128, 128, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#5fe2ea' : '#fff3dd'; g.fillRect(x * w / 4, y * w / 4, w / 4, w / 4); } }, [5, 4]);
  const hexTex = tiled(128, 128, (g, w) => { g.fillStyle = '#f4f7f8'; g.fillRect(0, 0, w, w); g.strokeStyle = '#cfd8dc'; g.lineWidth = 2; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const cx = x * 28 + (y % 2) * 14, cy = y * 24; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13); } g.closePath(); g.stroke(); } }, [3, 2]);
  const floor = (tex, x0, x1, z0, z1, y = FLOOR_Y + 0.004) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.8})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); return f; };
  W.box(HOUSE.maxX - HOUSE.minX, 0.1, HOUSE.maxZ - HOUSE.minZ, m(C.plankDark), (HOUSE.maxX + HOUSE.minX) / 2, FLOOR_Y - 0.05, (HOUSE.maxZ + HOUSE.minZ) / 2, {r: 0.02});
  floor(plankTex, -2.0, 2.6, -4.95, 0.6);
  floor(plankTex, -3.8, -2.0, -1.4, 0.6, FLOOR_Y + 0.005);
  floor(checkTex, -6.6, -2.0, -4.95, -1.4, FLOOR_Y + 0.006);
  floor(hexTex, -6.6, -3.8, -1.4, 0.6, FLOOR_Y + 0.006);

  // --- Walls (cut-away: low walls show their cut top, the back + left walls stand tall) ---
  const wallBox = (x0, z0, x1, z1, h, outer = false) => {
    const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, along = x1 !== x0;
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, outer ? stucco : wallIn, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.04, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.02, cz, {r: 0.01});
  };
  for (const [x0, z0, x1, z1] of WALLS) wallBox(x0, z0, x1, z1, HOUSE.wallH, x0 === x1 ? x0 === HOUSE.maxX : z0 === HOUSE.maxZ);
  // tall back wall with windows, and tall left wall
  W.box(HOUSE.maxX - HOUSE.minX + 0.2, HOUSE.backWallH, 0.2, wallIn, (HOUSE.maxX + HOUSE.minX) / 2, FLOOR_Y + HOUSE.backWallH / 2, HOUSE.minZ, {r: 0.02});
  W.box(HOUSE.maxX - HOUSE.minX + 0.3, 0.1, 0.3, cut, (HOUSE.maxX + HOUSE.minX) / 2, FLOOR_Y + HOUSE.backWallH + 0.05, HOUSE.minZ);
  W.box(0.2, HOUSE.backWallH, HOUSE.maxZ - HOUSE.minZ, m(C.wallInB), HOUSE.minX, FLOOR_Y + HOUSE.backWallH / 2, (HOUSE.maxZ + HOUSE.minZ) / 2, {r: 0.02});
  W.box(0.3, 0.1, HOUSE.maxZ - HOUSE.minZ + 0.2, cut, HOUSE.minX, FLOOR_Y + HOUSE.backWallH + 0.05, (HOUSE.maxZ + HOUSE.minZ) / 2);
  // skirting
  W.box(HOUSE.maxX - HOUSE.minX, 0.12, 0.05, m(0xe7d6bd), (HOUSE.maxX + HOUSE.minX) / 2, FLOOR_Y + 0.06, HOUSE.minZ + 0.12);
  // windows in the back wall: kitchen (over the sink) and living room, with golden light
  const glow = mat(0x8ff6ff, {roughness: 0.15, metalness: 0.1});
  for (const [x, w] of [[P.sink.x, 1.6], [0.3, 2.2]]) {
    W.box(w + 0.24, 1.24, 0.12, trim, x, FLOOR_Y + 2.2, HOUSE.minZ + 0.11, {r: 0.04});
    W.box(w, 1.0, 0.05, glow, x, FLOOR_Y + 2.2, HOUSE.minZ + 0.14);
    for (let k = 0; k < 6; k++) W.box(w, 0.04, 0.03, trim, x, FLOOR_Y + 1.78 + k * 0.17, HOUSE.minZ + 0.17); // blinds
  }
  // the house exterior skin on the front/right (pastel stucco), the porch and its light
  W.box(0.6, 0.12, 1.2, m(0xe9dfcf), 0.8, FLOOR_Y + 0.02, 1.05, {r: 0.03});
  W.box(HOUSE.maxX - HOUSE.minX + 0.22, 0.1, 0.24, mat(V.cyan), (HOUSE.maxX + HOUSE.minX) / 2, FLOOR_Y + 0.05, HOUSE.maxZ + 0.02, {r: 0.02}); // deco base band
  live$.porch = live(root, blobG(0.08, 2), mat(0xfff0c0, {emissive: 0xffd27a, emissiveIntensity: 1.2}), 1.85, FLOOR_Y + 1.15, 0.72);
  const porchLight = new THREE.PointLight(0xffc477, 0.5, 3.5, 2); porchLight.position.set(1.85, FLOOR_Y + 1.1, 0.95); root.add(porchLight); live$.porchLight = porchLight;
  // doors: front door (swung in), back door (open), bathroom door (ajar)
  const door = (x, z, ry, w = 1.3, color = C.teal) => { const g = W.at(x, FLOOR_Y, z, ry); g.box(w, DOOR_H, 0.07, mat(color), w / 2, DOOR_H / 2, 0, {r: 0.03}); g.blob(0.045, mat(0xe4b45c, {metalness: 0.6, roughness: 0.3}), w - 0.12, 1.3, 0.06, {detail: 1}); };
  door(0.05, 0.62, -1.2, 1.4, C.teal); door(2.62, -2.75, -2.0, 1.4, V.purple);
  for (const x of [-5.6, -4.2]) W.box(0.12, DOOR_H, 0.26, m(0xf2e6d3), x, FLOOR_Y + DOOR_H / 2, -1.4, {r: 0.03}); // bathroom door frame
  W.box(1.52, 0.14, 0.26, m(0xf2e6d3), -4.9, FLOOR_Y + DOOR_H, -1.4, {r: 0.03});

  // --- Kitchen --------------------------------------------------------------------------
  const K = P.counter;
  W.box(K.w, K.h - 0.08, K.d, mat(C.mint), K.x, FLOOR_Y + (K.h - 0.08) / 2, K.z, {r: 0.04});
  W.box(K.w + 0.06, 0.08, K.d + 0.06, m(0xf4ede0), K.x, FLOOR_Y + K.h - 0.04, K.z, {r: 0.02});
  for (let i = 0; i < 5; i++) { const x = K.x - K.w / 2 + 0.3 + i * 0.6; if (Math.abs(x - P.sink.x) < 0.45) continue; W.box(0.52, K.h - 0.3, 0.03, mat(0xc2f8fc), x, FLOOR_Y + (K.h - 0.3) / 2 + 0.06, K.z + K.d / 2 + 0.01, {r: 0.02}); W.box(0.18, 0.03, 0.03, metal, x, FLOOR_Y + K.h - 0.32, K.z + K.d / 2 + 0.04, {r: 0.01}); }
  // sink cabinet (doors open), basin, faucet
  W.box(0.82, 1.0, 0.04, mat(0x2a3540), P.sink.x, FLOOR_Y + 0.55, K.z - 0.3); // dark cabinet interior back
  for (const s of [-1, 1]) W.box(0.4, 1.0, 0.03, mat(0xc2f8fc), P.sink.x + s * 0.62, FLOOR_Y + 0.56, K.z + K.d / 2 + 0.2, {ry: s * 0.9, r: 0.02});
  W.box(0.8, 0.14, 0.55, metal, P.sink.x, FLOOR_Y + K.h - 0.12, K.z, {r: 0.04});
  W.cyl(0.03, 0.03, 0.35, metal, P.sink.x, FLOOR_Y + K.h + 0.15, K.z - 0.32); W.rod([P.sink.x, FLOOR_Y + K.h + 0.32, K.z - 0.32], [P.sink.x, FLOOR_Y + K.h + 0.3, K.z - 0.08], 0.025, metal);
  // drain pipe down into the cabinet, then the trap (a live part: unscrewed in play)
  W.cyl(0.05, 0.05, 0.5, metal, P.sink.x, FLOOR_Y + K.h - 0.45, K.z);
  const trapPivot = group(root, P.sink.x, FLOOR_Y + K.h - 0.7, K.z);
  const trapLid = group(trapPivot, 0, 0, 0);
  const trapCurve = new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.22, 0.02], [0.08, -0.32, 0.1], [0.2, -0.24, 0.12], [0.24, -0.04, 0.0]].map(p => new THREE.Vector3(...p)));
  live(trapLid, new THREE.TubeGeometry(trapCurve, 24, 0.055, 12), metal);
  live(trapLid, cylG(0.07, 0.07, 0.07, 16), mat(0xd7dde3, {metalness: 0.6, roughness: 0.3}), 0, -0.02, 0);
  W.rod([P.sink.x + 0.24, FLOOR_Y + K.h - 0.74, K.z], [P.sink.x + 0.24, FLOOR_Y + K.h - 0.74, K.z - 0.42], 0.05, metal); // to the wall
  // catch bucket under the trap; the finger lies in it once the trap is off
  W.cyl(0.18, 0.15, 0.24, mat(V.purple), P.sink.x + 0.05, FLOOR_Y + 0.12, K.z + 0.08);
  const finger = live(root, new THREE.CapsuleGeometry(0.028, 0.12, 6, 10), mat(0xc8b8a8, {roughness: 0.55}), P.sink.x + 0.06, FLOOR_Y + 0.27, K.z + 0.1, {rz: 1.3, rx: 0.3});
  // photo moment: the open pipe with the finger poking out (shown in the newspaper photo & reveal)
  const photo = group(root, 0, 0, 0); photo.visible = false;
  const pf = group(photo, P.host.x - 0.2, FLOOR_Y + 0.07, P.host.z - 0.62, 0.7); pf.scale.setScalar(1.7);  // the finger on the floor, mid-panic (newspaper-sized)
  live(pf, new THREE.CapsuleGeometry(0.04, 0.17, 6, 12), mat(0xc8b8a8, {roughness: 0.5}), 0, 0, 0, {rz: Math.PI / 2});
  live(pf, new THREE.SphereGeometry(0.03, 10, 8), mat(0xefe3d6), 0.12, 0.012, 0, {s: [1, 0.6, 1.1]}); // nail
  for (const x of [-0.03, 0.04]) live(pf, new THREE.TorusGeometry(0.041, 0.004, 4, 16), mat(0xa89585), x, 0, 0, {ry: Math.PI / 2});
  const splash = live(photo, new THREE.CircleGeometry(0.32, 24), mat(0x9fc9d6, {transparent: true, opacity: 0.55, roughness: 0.05}), P.host.x - 0.2, FLOOR_Y + 0.009, P.host.z - 0.62, {rx: -Math.PI / 2, s: [1.3, 0.8, 1]}); splash.castShadow = false;
  live(photo, new THREE.TorusGeometry(0.055, 0.012, 8, 20), mat(0x8a9aa8, {metalness: 0.5}), P.sink.x, FLOOR_Y + K.h - 0.7, K.z, {rx: Math.PI / 2});
  live(photo, cylG(0.09, 0.09, 0.012, 20), mat(0x5c7d8a, {transparent: true, opacity: 0.55, roughness: 0.1}), P.sink.x + 0.05, FLOOR_Y + 0.245, K.z + 0.08);
  // upper cabinets, fridge with the discharge note, toolbox, kitchen clutter
  for (let i = 0; i < 3; i++) W.box(0.8, 0.75, 0.42, mat(C.mint), K.x - 1.0 + i * 1.0 + (i === 0 ? -0.4 : 0.4), FLOOR_Y + 2.95, HOUSE.minZ + 0.32, {r: 0.04});
  const F = P.fridge;
  W.box(0.85, 2.55, 0.8, mat(0xffc58a), F.x, FLOOR_Y + 1.275, F.z, {r: 0.14});
  W.box(0.86, 0.04, 0.82, mat(0xe8964f), F.x, FLOOR_Y + 1.7, F.z); W.box(0.05, 0.5, 0.06, metal, F.x + 0.33, FLOOR_Y + 2.1, F.z + 0.42, {r: 0.02}); W.box(0.05, 0.6, 0.06, metal, F.x + 0.33, FLOOR_Y + 1.15, F.z + 0.42, {r: 0.02});
  const note = label('DISCHARGE\nDistal radius fx (L)\nCast 6 wks · no lifting', {w: 0.42, h: 0.5, bg: '#ffffff', fg: '#3d4a55', size: 0.5, radius: 0.04, family: '"Jost Variable", sans-serif', weight: 500});
  note.position.set(F.x - 0.08, FLOOR_Y + 2.08, F.z + 0.405); note.rotation.z = 0.04; root.add(note);
  W.box(0.09, 0.11, 0.03, mat(C.butter), F.x - 0.08, FLOOR_Y + 2.34, F.z + 0.42, {r: 0.02}); // pineapple magnet
  for (const [dx, dy, c] of [[0.2, 2.3, C.coral], [-0.22, 1.45, V.cyan], [0.12, 1.3, V.purple]]) W.box(0.18, 0.22, 0.02, mat(c), F.x + dx, FLOOR_Y + dy, F.z + 0.41, {rz: dx, r: 0.01});
  const tb = W.at(P.toolbox.x, FLOOR_Y, P.toolbox.z, 0.4);
  tb.box(0.55, 0.26, 0.28, mat(0xd8433a), 0, 0.13, 0, {r: 0.04}); tb.rod([-0.2, 0.32, 0], [0.2, 0.32, 0], 0.02, dark); tb.box(0.4, 0.04, 0.08, metal, 0.05, 0.02, 0.3, {ry: 0.6, r: 0.01});
  W.box(0.3, 0.2, 0.22, m(0xf4ede0), K.x + 0.9, FLOOR_Y + K.h + 0.1, K.z - 0.1, {r: 0.04}); // kettle-ish
  W.cyl(0.18, 0.15, 0.09, wood, K.x + 0.2, FLOOR_Y + K.h + 0.045, K.z + 0.05); for (let i = 0; i < 3; i++) W.blob(0.06, mat([V.peach, V.pink, 0x9bd16b][i]), K.x + 0.12 + i * 0.08, FLOOR_Y + K.h + 0.12, K.z + 0.05, {detail: 1});
  const card = label('Heal fast!\n— Mia, Jo, Sam 🔒', {w: 0.32, h: 0.24, bg: '#fff3c9', fg: '#7a3a26', size: 0.5, radius: 0.06}); card.position.set(K.x + 0.6, FLOOR_Y + K.h + 0.13, K.z + 0.2); card.rotation.set(-0.3, 0.2, 0); root.add(card);
  contact(root, P.toolbox.x, P.toolbox.z, 0.9, 0.6, 0.45);

  // --- Bathroom ------------------------------------------------------------------------------
  const tub = W.at(P.tub.x, FLOOR_Y, P.tub.z);
  tub.box(2.2, 0.62, 0.72, white, 0, 0.31, 0, {r: 0.18}); tub.box(2.0, 0.1, 0.52, m(0xdbe8ee), 0, 0.6, 0, {r: 0.08});
  tub.rod([-1.1, 2.1, -0.36], [1.1, 2.1, -0.36], 0.02, metal); tub.box(1.2, 1.5, 0.03, mat(0xd9b3ff), -0.4, 1.3, -0.36, {r: 0.02});
  const toilet = W.at(P.toilet.x, FLOOR_Y, P.toilet.z, Math.PI / 2);
  toilet.box(0.42, 0.42, 0.52, white, 0, 0.21, 0, {r: 0.14}); toilet.box(0.46, 0.5, 0.18, white, 0, 0.55, -0.3, {r: 0.06});
  W.box(0.6, 0.1, 0.42, white, -6.3, FLOOR_Y + 0.95, -0.15, {r: 0.05}); W.box(0.04, 0.6, 0.5, mat(0xbfe0ea, {roughness: 0.1, metalness: 0.4}), HOUSE.minX + 0.12, FLOOR_Y + 1.6, -0.15);
  // the cherry-red puddle and the mop that gave up
  const puddleMat = mat(C.red, {roughness: 0.12, metalness: 0.05});
  const pud = group(root, P.puddle.x, FLOOR_Y + 0.008, P.puddle.z);
  [[0, 0, 0.42, 0.3], [0.32, 0.12, 0.2, 0.14], [-0.3, -0.08, 0.22, 0.16], [0.08, 0.28, 0.14, 0.1], [0.5, -0.15, 0.08, 0.07]].forEach(([x, z, rx, rz]) => { const d = live(pud, new THREE.CircleGeometry(1, 28), puddleMat, x, 0, z, {rx: -Math.PI / 2, s: [rx, rz, 1]}); d.castShadow = false; });
  for (let i = 0; i < 4; i++) { const d = live(pud, new THREE.CircleGeometry(0.03 + i * 0.008, 12), puddleMat, -0.7 - i * 0.18, 0.001, 0.25 + i * 0.12, {rx: -Math.PI / 2}); d.castShadow = false; } // drips toward the door
  const mop = W.at(P.mop.x, FLOOR_Y, P.mop.z, 0.3);
  mop.cyl(0.2, 0.17, 0.32, mat(0xf2c94c), 0, 0.16, 0); mop.cyl(0.18, 0.18, 0.02, mat(0x9c2238, {roughness: 0.2}), 0, 0.3, 0);
  mop.rod([0.05, 0.25, 0.05], [0.35, 1.6, -0.2], 0.025, wood); for (let i = 0; i < 7; i++) mop.blob(0.05, mat(i % 2 ? 0xd95a6e : 0xb8324b), 0.05 + Math.cos(i) * 0.06, 0.28, 0.05 + Math.sin(i) * 0.06, {detail: 1});
  const bin = W.at(P.bin.x, FLOOR_Y, P.bin.z); bin.cyl(0.16, 0.13, 0.4, mat(0xd8d2c8), 0, 0.2, 0); bin.box(0.18, 0.24, 0.08, mat(0xc81e3d), 0.02, 0.44, 0, {rz: 0.4, r: 0.02});
  const dyeLabel = label('CHERRY BOMB', {w: 0.16, h: 0.06, bg: '#c81e3d', fg: '#fff3de', size: 0.7, radius: 0.1}); dyeLabel.position.set(P.bin.x + 0.02, FLOOR_Y + 0.44, P.bin.z + 0.045); dyeLabel.rotation.z = 0.4; root.add(dyeLabel);
  W.box(0.7, 0.02, 0.45, mat(0x5ff0f8), -4.6, FLOOR_Y + 0.012, -1.0, {r: 0.04}); // bath mat

  // --- Living room -----------------------------------------------------------------------------
  const S = P.sofa, sofa = W.at(S.x, FLOOR_Y, S.z);
  sofa.box(S.w, 0.42, S.d, mat(0x9d5ee6), 0, 0.29, 0, {r: 0.12}); sofa.box(S.w, 0.62, 0.26, mat(0x8a4bd6), 0, 0.68, -0.32, {r: 0.12});
  for (const s of [-1, 1]) sofa.box(0.24, 0.52, S.d, mat(0x8a4bd6), s * (S.w / 2 - 0.1), 0.45, 0, {r: 0.1});
  sofa.box(0.95, 0.14, 0.62, mat(0xb27cf2), -0.5, 0.56, 0.05, {r: 0.07, rz: 0.06}); sofa.box(0.95, 0.12, 0.62, mat(0xb27cf2), 0.5, 0.55, 0.05, {r: 0.07});
  sofa.box(0.07, 0.015, 0.14, dark, -0.4, 0.5, 0.33, {ry: 0.4, r: 0.01}); // phone peeking out under the cushion
  sofa.box(0.4, 0.3, 0.12, mat(V.cyan), 0.85, 0.75, -0.12, {rz: -0.2, r: 0.08});
  const ct = W.at(P.coffee.x, FLOOR_Y, P.coffee.z); ct.box(1.2, 0.08, 0.6, wood, 0, 0.55, 0, {r: 0.03}); for (const [x, z] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) ct.cyl(0.03, 0.03, 0.52, woodDark, x, 0.26, z, {n: 8});
  ct.cyl(0.04, 0.04, 0.1, mat(0xffffff), -0.3, 0.64, 0.05, {n: 10}); ct.box(0.18, 0.03, 0.06, dark, 0.15, 0.6, -0.05, {r: 0.01});
  W.box(3.2, 0.015, 2.0, mat(V.peach), 0.3, FLOOR_Y + 0.006, -3.0, {r: 0.04}); // rug
  W.box(0.5, 2.0, 0.35, wood, 2.15, FLOOR_Y + 1.0, -4.55, {r: 0.04}); for (let k = 0; k < 4; k++) W.box(0.46, 0.04, 0.32, woodDark, 2.15, FLOOR_Y + 0.4 + k * 0.45, -4.52); for (let k = 0; k < 9; k++) W.box(0.06, 0.32, 0.22, mat([V.pink, V.cyan, V.peach, V.purple][k % 4]), 1.98 + (k % 5) * 0.08, FLOOR_Y + 0.6 + Math.floor(k / 5) * 0.45, -4.5);
  const poster = label('LOCKED IN\nTHE BUTCHER’S\nBASEMENT', {w: 0.7, h: 0.95, bg: '#0b0f2b', fg: '#ff5ca8', size: 0.55, family: '"Young Serif", Georgia, serif', weight: 400, radius: 0.04}); poster.position.set(0.3, FLOOR_Y + 2.7, HOUSE.minZ + 0.12); root.add(poster);
  // escape-room prop box (a container: lid opens)
  const PB = group(root, P.propBox.x, FLOOR_Y, P.propBox.z, 0.2);
  live(PB, rbox(1.0, 0.6, 0.7, 0.03), mat(0xc9995e), 0, 0.3, 0);
  const pbLabel = label('BUTCHER’S BASEMENT · PROPS', {w: 0.8, h: 0.14, bg: 'rgba(0,0,0,0)', fg: '#5a1f1f', size: 0.7, family: '"Jost Variable", sans-serif', weight: 600}); pbLabel.position.set(0, 0.36, 0.352); PB.add(pbLabel);
  live(PB, rbox(0.3, 0.06, 0.12, 0.01), mat(0xb8324b), -0.2, 0.62, 0.0, {ry: 0.7}); live(PB, new THREE.CapsuleGeometry(0.05, 0.25, 6, 10), mat(0xd9c2b0), 0.2, 0.64, 0.05, {rz: 1.5}); // props peeking
  const pbLid = group(PB, 0, 0.6, -0.35); live(pbLid, rbox(1.04, 0.05, 0.72, 0.02), mat(0xb98a55), 0, 0.02, 0.36);
  contact(root, P.propBox.x, P.propBox.z, 1.5, 1.2, 0.45);
  // floor lamp and plant
  W.cyl(0.18, 0.2, 0.05, dark, 1.9, FLOOR_Y + 0.03, -3.4); W.cyl(0.02, 0.02, 1.7, dark, 1.9, FLOOR_Y + 0.85, -3.4); W.cone(0.25, 0.3, mat(0xffd8ec, {emissive: V.pink, emissiveIntensity: 0.35}), 1.9, FLOOR_Y + 1.75, -3.4, {n: 16});

  // --- Back yard -------------------------------------------------------------------------------
  const B = P.bed;
  W.box(B.w + 0.2, 0.06, B.d + 0.2, m(C.soil), B.x, FLOOR_Y + 0.0, B.z, {r: 0.04});
  W.box(B.w, 0.06, B.d, m(0x2a1c14), B.x, FLOOR_Y + 0.012, B.z, {r: 0.02}); // the dark "grave"
  for (let i = 0; i < 6; i++) W.blob(0.32 - i * 0.03, m(i % 2 ? C.soil : 0x7a5238), B.x + 1.35 + (i % 3) * 0.18, FLOOR_Y + 0.12 + Math.floor(i / 3) * 0.15, B.z + 0.25 - (i % 2) * 0.35, {sy: 0.55});
  const shovel = W.at(B.x + 1.3, FLOOR_Y + 0.35, B.z + 0.05, 0.4); shovel.rod([0, 0, 0], [0.1, 1.2, 0.05], 0.025, wood); shovel.box(0.22, 0.3, 0.03, metal, -0.02, -0.12, 0, {r: 0.02}); shovel.box(0.18, 0.04, 0.04, dark, 0.1, 1.22, 0.05, {r: 0.01});
  const tray = W.at(P.tray.x, FLOOR_Y, P.tray.z, 0.2); tray.box(0.6, 0.08, 0.4, dark, 0, 0.04, 0, {r: 0.02});
  for (let i = 0; i < 8; i++) { tray.blob(0.05, mat(i % 3 ? 0x7fbf5a : 0x9a9a52), -0.21 + (i % 4) * 0.14, 0.13, -0.09 + Math.floor(i / 4) * 0.18, {detail: 1, sy: 0.6}); }
  const sketch = label('RAISED BED\n2 m × 1 m · 40 cm\ntomatoes · peppers', {w: 0.36, h: 0.26, bg: '#fffaf0', fg: '#5a405e', size: 0.5, radius: 0.03, family: '"Jost Variable", sans-serif', weight: 500}); sketch.position.set(P.tray.x + 0.42, FLOOR_Y + 0.02, P.tray.z + 0.1); sketch.rotation.set(-Math.PI / 2, 0, 0.3); root.add(sketch);
  W.box(1.4, 0.18, 0.6, m(0xe2d8c6), 3.2, FLOOR_Y + 0.09, -2.0, {r: 0.03}); // back step
  // plunge pool going green
  const pool = W.at(P.pool.x, FLOOR_Y, P.pool.z); pool.cyl(P.pool.r + 0.12, P.pool.r + 0.15, 0.3, m(0xfff4f8), 0, 0.12, 0, {n: 28}); pool.cyl(P.pool.r, P.pool.r, 0.02, mat(C.water, {roughness: 0.12, metalness: 0.1}), 0, 0.26, 0, {n: 28});
  for (let i = 0; i < 5; i++) pool.blob(0.05, m(0x7a8f3a), Math.cos(i * 1.3) * 0.5, 0.28, Math.sin(i * 1.3) * 0.45, {sy: 0.3, detail: 1});
  // pool shock jugs and the saw box
  for (let i = 0; i < 3; i++) { const j = W.at(P.jugs.x - 0.15 + i * 0.22, FLOOR_Y, P.jugs.z + (i % 2) * 0.12); j.box(0.2, 0.36, 0.16, white, 0, 0.18, 0, {r: 0.05}); j.cyl(0.04, 0.04, 0.06, mat(V.cyan), 0.05, 0.39, 0); j.box(0.16, 0.12, 0.005, mat(0xffd46c), 0, 0.2, 0.082); }
  const saw = W.at(P.saw.x, FLOOR_Y, P.saw.z, -0.3); saw.box(0.7, 0.32, 0.45, mat(0xff9b45), 0, 0.16, 0, {r: 0.03}); saw.box(0.3, 0.2, 0.005, m(0xfff6e0), 0.1, 0.33, 0, {rx: -Math.PI / 2});
  // fence around the yard
  const fence = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0; for (let t = 0; t <= len; t += 0.28) W.box(0.16, 1.1, 0.06, m(0xfff4f0), along ? x0 + t : x0, FLOOR_Y + 0.55, along ? z0 : z0 + t, {r: 0.02, ry: along ? 0 : Math.PI / 2}); W.box(along ? len : 0.05, 0.08, along ? 0.05 : len, m(0xff9fcb), (x0 + x1) / 2, FLOOR_Y + 0.85, (z0 + z1) / 2); };
  for (const [x0, z0, x1, z1] of FENCE) fence(x0, z0, x1, z1);
  fence(LOT.maxX - 0.05, -4.9, LOT.maxX - 0.05, 0.6); fence(2.7, LOT.minZ + 0.05, LOT.maxX, LOT.minZ + 0.05);
  // palms
  const palm = (x, z, h, s = 1) => { const p = W.at(x, FLOOR_Y, z); for (let i = 0; i < 8; i++) p.cyl(0.13 * s - i * 0.006, 0.14 * s - i * 0.006, h / 8, m(i % 2 ? 0xb08a5e : 0x9c7a50), Math.sin(i * 0.3) * 0.12, h / 16 + i * h / 8, 0, {n: 10}); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; p.box(1.4 * s, 0.05, 0.32 * s, m(k % 2 ? C.leaf1 : C.leaf2), Math.cos(a) * 0.62 * s + 0.12, h - 0.1 - Math.abs(Math.sin(k)) * 0.1, Math.sin(a) * 0.62 * s, {ry: -a, rz: -0.35, r: 0.02}); } };
  palm(6.15, -4.45, 4.6, 1.2); palm(P.palm.x, P.palm.z, 4.1, 1.1);
  // grass tufts and hedges
  for (let i = 0; i < 18; i++) shrub(W, -6.2 + (i * 0.71) % 12.4, FLOOR_Y + 0.12, 4.5 - (i % 3) * 0.05, 0.6, i);

  // --- Driveway: the car with its trunk open --------------------------------------------------------
  const Cr = P.car, car = W.at(Cr.x, FLOOR_Y, Cr.z, 0, Cr.s);
  car.box(Cr.len, 0.55, Cr.wid, mat(C.carBody, {roughness: 0.4}), 0, 0.5, 0, {r: 0.18});
  car.box(Cr.len * 0.55, 0.5, Cr.wid - 0.12, mat(C.carBody, {roughness: 0.4}), -0.25, 0.98, 0, {r: 0.16});
  car.box(Cr.len * 0.5, 0.36, Cr.wid - 0.1, mat(0x8ff6ff, {roughness: 0.1, metalness: 0.2}), -0.25, 1.0, 0, {r: 0.1});
  for (const [x, z] of [[-1.0, 0.72], [1.0, 0.72], [-1.0, -0.72], [1.0, -0.72]]) { car.cyl(0.3, 0.3, 0.22, m(V.night), x, 0.3, z, {rx: Math.PI / 2, n: 18}); car.cyl(0.14, 0.14, 0.235, m(V.cyan), x, 0.3, z, {rx: Math.PI / 2, n: 14}); }
  car.box(0.08, 0.14, Cr.wid - 0.2, mat(0xfff0b0, {emissive: 0xffd27a, emissiveIntensity: 0.2}), -Cr.len / 2, 0.55, 0, {r: 0.03});
  car.box(0.08, 0.12, Cr.wid - 0.3, mat(0xd8433a), Cr.len / 2, 0.62, 0, {r: 0.03});
  for (const s of [-1, 1]) car.box(Cr.len - 0.3, 0.06, 0.02, mat(V.pink), 0, 0.62, s * (Cr.wid / 2 + 0.005)); // side stripe
  // trunk contents: props with "return to store" stickers
  // trunk: folded tarp, duct tape and a shovel still caked in soil
  car.box(0.42, 0.16, 0.62, mat(0x3a6fb5, {roughness: 0.6}), Cr.len / 2 - 0.42, 0.86, -0.05, {r: 0.05}); car.box(0.42, 0.04, 0.6, mat(0x2f5c99), Cr.len / 2 - 0.42, 0.95, -0.05, {r: 0.02, rz: 0.05});
  car.cyl(0.07, 0.07, 0.06, mat(0xb0b8c0), Cr.len / 2 - 0.25, 0.83, 0.42, {rx: Math.PI / 2}); car.cyl(0.035, 0.035, 0.065, mat(0x6b6f78), Cr.len / 2 - 0.25, 0.83, 0.42, {rx: Math.PI / 2});
  car.rod([Cr.len / 2 - 0.7, 1.0, 0.45], [Cr.len / 2 - 0.05, 0.98, -0.5], 0.022, wood); car.box(0.2, 0.03, 0.26, metal, Cr.len / 2 - 0.02, 0.97, -0.6, {ry: 0.9, r: 0.02});
  for (let i = 0; i < 5; i++) car.blob(0.05 + (i % 2) * 0.02, m(i % 2 ? C.soil : 0x7a5238), Cr.len / 2 - 0.02 + Math.sin(i) * 0.08, 1.0, -0.6 + Math.cos(i * 2) * 0.08, {sy: 0.5, detail: 1});
  const trunkLid = car.at(Cr.len / 2 - 0.05, 0.78, 0); trunkLid.box(0.06, 0.6, Cr.wid - 0.1, mat(C.carBody, {roughness: 0.4}), 0.15, 0.32, 0, {rz: -0.5, r: 0.03});
  const sticker = label('LOCKED IN · RETURN TO STORE', {w: 0.5, h: 0.08, bg: '#ffd46c', fg: '#5a1f1f', size: 0.7, radius: 0.2}); sticker.position.set(Cr.x + (Cr.len / 2 - 0.55) * Cr.s, FLOOR_Y + 0.98 * Cr.s, Cr.z + 0.36 * Cr.s); sticker.scale.setScalar(Cr.s); root.add(sticker);
  contact(root, Cr.x, Cr.z, (Cr.len + 0.4) * Cr.s, (Cr.wid + 0.4) * Cr.s, 0.55);
  // mailbox, flamingo, street sign
  const mb = W.at(P.mailbox.x, FLOOR_Y, P.mailbox.z); mb.cyl(0.04, 0.04, 1.0, woodDark, 0, 0.5, 0, {n: 8}); mb.box(0.4, 0.28, 0.24, mat(V.cyan), 0, 1.05, 0, {r: 0.1}); mb.box(0.03, 0.16, 0.08, mat(C.coral), 0.22, 1.12, 0.02);
  const fl = W.at(-1.2, FLOOR_Y, 4.1); fl.rod([0, 0, 0], [0, 0.5, 0], 0.012, dark); fl.blob(0.16, mat(C.pink), 0, 0.62, 0, {sy: 0.75, sx: 1.3}); fl.rod([0.12, 0.66, 0], [0.18, 0.95, 0], 0.025, mat(C.pink)); fl.blob(0.06, mat(C.pink), 0.2, 0.98, 0, {detail: 1});
  const sign = label('PALM HOLLOW', {w: 1.0, h: 0.24, bg: '#0b0f2b', fg: '#ff5ca8', size: 0.6, radius: 0.15}); sign.position.set(4.2, FLOOR_Y + 2.1, LOT.maxZ + 0.6); root.add(sign); W.cyl(0.03, 0.03, 2.1, metal, 4.2, FLOOR_Y + 1.05, LOT.maxZ + 0.6);
  for (const y of [-0.15, 0.15]) W.rod([3.66, FLOOR_Y + 2.1 + y, LOT.maxZ + 0.58], [4.74, FLOOR_Y + 2.1 + y, LOT.maxZ + 0.58], 0.016, neon(V.cyan)); // neon frame
  const unit = label('4', {w: 0.22, h: 0.22, bg: '#fff4e6', fg: '#6a4626', size: 0.8, radius: 0.5, family: '"Young Serif", Georgia, serif', weight: 400}); unit.position.set(1.95, FLOOR_Y + 1.0, 0.72); root.add(unit);

  // --- Neighbourhood: chunky pastel houses with roof gardens, lush trees, a streetlight ---
  const coping = m(0xfff4ea);
  const hood = (x0, x1, z0, z1, top, c) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, base = -1.0, h = top - base;
    W.box(w, h, d, m(c), cx, base + h / 2, cz, {r: 0.18});
    W.box(w + 0.3, 0.3, d + 0.3, coping, cx, top, cz, {r: 0.1});
    W.box(w - 0.6, 0.22, d - 0.6, m(C.grass), cx, top + 0.22, cz, {r: 0.12});
    for (let i = 0; i < Math.round(w * d / 10); i++) { const px = x0 + 0.8 + ((i * 7.3) % (w - 1.6)), pz = z0 + 0.8 + ((i * 4.1) % (d - 1.6)); if (i % 3) shrub(W, px, top + 0.45, pz, 1.3, i); else { W.cyl(0.1, 0.14, 1.1, woodDark, px, top + 0.85, pz); canopy(W, px, top + 1.8, pz, 1.05, i); } }
    for (let y = base + 1.2; y < top - 0.6; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.7) { W.box(0.9, 1.0, 0.08, mat(0x3a4a96, {roughness: 0.3}), x, y, z1 + 0.03, {r: 0.03}); W.box(1.1, 0.1, 0.22, coping, x, y - 0.58, z1 + 0.08, {r: 0.03}); W.box(1.0, 0.24, 0.3, mat(C.coral), x, y - 0.75, z1 + 0.2, {r: 0.05}); shrub(W, x - 0.25, y - 0.55, z1 + 0.2, 0.7, i0++); shrub(W, x + 0.25, y - 0.57, z1 + 0.2, 0.65, i0++); }
    for (let i = 0; i < Math.round(w / 1.1); i++) { const px = x0 + 0.5 + i * 1.1; for (let k = 0; k < 2 + (i % 3); k++) W.blob(0.3, m(k % 2 ? C.leaf2 : C.leaf1), px + (k % 2) * 0.2, top - 0.25 - k * 0.4, z1 + 0.05, {sy: 0.8, sz: 0.6}); }
  };
  let i0 = 0;
  hood(-19, -8.2, -9, 4.5, 1.6, 0xd4b4ff); hood(8.2, 19, -9, 4.0, 0.9, 0xffc48c);
  [[-17, -10.5, 4.6, 0x9eeff6], [-10.5, -4, 6.4, 0xffb3d6], [-4, 2.5, 5.2, 0xc9a4ff], [2.5, 9, 6.8, 0xffcd94], [9, 16, 5.0, 0x8fe6f0]].forEach(([x0, x1, top, c], k) => hood(x0, x1, -20, -9.6 - (k % 2) * 1.0, top, c));
  W.box(60, 0.4, 40, m(C.grassDark), 0, -1.2, -6);
  // lush lot edge: dense hedges and trees, flower beds by the house
  for (let i = 0; i < 40; i++) { const t = i / 40; const x = LOT.minX - 0.15 + t * (LOT.maxX - LOT.minX + 0.3); shrub(W, x, FLOOR_Y + 0.25, LOT.minZ - 0.2, 1.1, i); }
  for (let i = 0; i < 26; i++) { const z = LOT.minZ + i * (LOT.maxZ - LOT.minZ) / 26; shrub(W, LOT.minX - 0.2, FLOOR_Y + 0.25, z, 1.05, i + 3); }
  for (const [x, z, s] of [[-6.2, -5.6, 1.4], [2.0, -5.7, 1.2], [6.9, 2.0, 1.25], [-7.1, 4.0, 1.3]]) { W.cyl(0.12, 0.17, 1.4, woodDark, x, FLOOR_Y + 0.7, z); canopy(W, x, FLOOR_Y + 2.0, z, s, Math.round(x)); }
  const flowers = [V.pink, V.peach, V.purple, 0xff8cc8, 0xffffff];
  for (let i = 0; i < 14; i++) { const x = -6.3 + i * 0.45; if (x > -0.1 && x < 1.7) continue; W.blob(0.2, m(i % 2 ? C.leaf1 : C.leaf2), x, FLOOR_Y + 0.18, 0.95, {sy: 0.7}); for (let k = 0; k < 3; k++) W.blob(0.05, m(flowers[(i + k) % 5]), x - 0.1 + k * 0.1, FLOOR_Y + 0.34, 0.9 + (k % 2) * 0.1, {detail: 1}); }
  for (let i = 0; i < 9; i++) { const z = -4.6 + i * 0.6; W.blob(0.24, m(i % 2 ? C.leaf1 : C.leaf2), 6.35, FLOOR_Y + 0.22, z, {sy: 0.75}); for (let k = 0; k < 2; k++) W.blob(0.05, m(flowers[(i + k + 2) % 5]), 6.25 + k * 0.12, FLOOR_Y + 0.42, z + 0.05, {detail: 1}); }
  // vines spilling over the tall back and left walls (overgrown, like the references)
  for (let i = 0; i < 16; i++) { const x = HOUSE.minX + 0.4 + i * 0.58; for (let k = 0; k < 1 + (i % 3); k++) W.blob(0.2, m(k % 2 ? C.leaf2 : C.leaf1), x, FLOOR_Y + HOUSE.backWallH - k * 0.32, HOUSE.minZ - 0.12, {sz: 0.6}); W.blob(0.22, m(C.leaf1), x, FLOOR_Y + HOUSE.backWallH + 0.12, HOUSE.minZ, {sy: 0.6}); }
  for (let i = 0; i < 9; i++) { const z = HOUSE.minZ + 0.4 + i * 0.6; W.blob(0.22, m(i % 2 ? C.leaf1 : C.leaf3 || C.leaf1), HOUSE.minX, FLOOR_Y + HOUSE.backWallH + 0.1, z, {sy: 0.6}); }
  // potted plants on the porch and patio
  for (const [x, z] of [[0.2, 1.25], [1.4, 1.25], [2.9, -1.4], [3.9, -2.6]]) { W.cyl(0.18, 0.14, 0.3, m([V.peach, V.pink, V.cyan, V.purple][Math.abs(Math.round(x * 3)) % 4]), x, FLOOR_Y + 0.15, z); shrub(W, x, FLOOR_Y + 0.42, z, 0.75, Math.round(x * 10)); }
  // streetlight
  W.cyl(0.05, 0.06, 4, m(V.night), -2.5, 2, LOT.maxZ + 1.4); W.box(0.5, 0.12, 0.25, mat(0xfff0c0, {emissive: 0xffd27a, emissiveIntensity: 0.4}), -2.3, 4.0, LOT.maxZ + 1.4, {r: 0.04});


  // --- Roof and full-height exterior walls ----------------------------------------------------------
  // Always present. Only the detective stepping inside the house lifts the roof and sinks the upper walls
  // (never pausing, the photo, the reveal, snapshots or the opening).
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HOUSE.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HOUSE.backWallH - HOUSE.wallH, lintel = DOOR_H - HOUSE.wallH;
  const uStucco = own(C.stucco), uTrim = own(C.trim), uGlass = own(0x8ff6ff, {roughness: 0.15, metalness: 0.1}), uBand = own(V.cyan), uBox = own(V.pink);
  const upWall = (x0, z0, x1, z1, y0 = 0) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0;
    UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, uStucco, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  const FZ = HOUSE.maxZ, RX = HOUSE.maxX;
  upWall(HOUSE.minX, FZ, 0.0, FZ); upWall(1.6, FZ, RX, FZ); upWall(0.0, FZ, 1.6, FZ, lintel);          // front, with the door lintel
  upWall(RX, HOUSE.minZ, RX, -2.8); upWall(RX, -1.2, RX, FZ); upWall(RX, -2.8, RX, -1.2, lintel);      // side, over the back door
  UW.box(HOUSE.maxX - HOUSE.minX + 0.26, 0.12, 0.26, uBand, (HOUSE.maxX + HOUSE.minX) / 2, upH - 0.16, FZ, {r: 0.03}); // deco band
  UW.box(0.26, 0.12, HOUSE.maxZ - HOUSE.minZ + 0.26, uBand, RX, upH - 0.16, (HOUSE.maxZ + HOUSE.minZ) / 2, {r: 0.03});
  const win = (x, z, w, side) => { const c = side ? UW.at(x, 0, z, Math.PI / 2) : UW.at(x, 0, z);
    c.box(w + 0.22, 1.12, 0.28, uTrim, 0, 1.0, 0, {r: 0.04}); c.box(w, 0.9, 0.3, uGlass, 0, 1.0, 0, {r: 0.02});
    c.box(0.05, 0.9, 0.31, uTrim, 0, 1.0, 0); c.box(w + 0.3, 0.08, 0.4, uTrim, 0, 0.42, 0.04, {r: 0.02});
    c.box(w * 0.9, 0.2, 0.26, uBox, 0, 0.3, side ? 0.22 : 0.24, {r: 0.04}); };
  win(-5.2, FZ, 0.9); win(-2.9, FZ, 0.9); win(-1.0, FZ, 1.4); win(RX, -3.9, 1.3, true); win(RX, -0.3, 0.9, true);
  for (const [x, z] of [[-5.2, FZ + 0.26], [-2.9, FZ + 0.26], [-1.0, FZ + 0.26], [RX + 0.25, -3.9], [RX + 0.25, -0.3]]) shrub(UW, x, 0.42, z, 0.55, Math.round(x * 7 + z));
  // porch awning with its neon trim: part of the wall, so it sinks away with it
  UW.box(1.9, 0.08, 0.9, mat(C.coral), 0.8, lintel + 0.2, 1.0, {rx: 0.25, r: 0.03});
  UW.rod([-0.12, lintel + 0.09, 1.43], [1.72, lintel + 0.09, 1.43], 0.022, neon(V.cyan));
  UB.flush(upperG);
  // Hip roof: terracotta-peach barrel tiles, white fascia, a neon-cyan drip edge, a chimney and some ivy.
  const o = 0.42, y0 = FLOOR_Y + HOUSE.backWallH + 0.06, rh = 2.0;
  const x0 = HOUSE.minX - o, x1 = HOUSE.maxX + o, z0 = HOUSE.minZ - o, z1 = HOUSE.maxZ + o, zc = (z0 + z1) / 2, inset = (z1 - z0) / 2;
  const qA = [x0, y0, z0], qB = [x1, y0, z0], qC = [x1, y0, z1], qD = [x0, y0, z1], R1 = [x0 + inset, y0 + rh, zc], R2 = [x1 - inset, y0 + rh, zc];
  const pos = [], uv = [];
  const tri = (a, b, c, ux) => { for (const v of [a, b, c]) { pos.push(...v); uv.push((ux ? v[0] : v[2]) * 0.9, v[1] * 2.6); } };
  tri(qD, qC, R2, true); tri(qD, R2, R1, true); tri(qB, qA, R1, true); tri(qB, R1, R2, true); tri(qA, qD, R1, false); tri(qC, qB, R2, false);
  const roofGeo = new THREE.BufferGeometry(); roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); roofGeo.computeVertexNormals();
  const tileTex = canvasTexture(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb37a'); gr.addColorStop(0.62, '#f79a62'); gr.addColorStop(1, '#d9744a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x < w; x += 16) g.fillRect(x + 3, 0, 4, h * 0.6); }, [1, 1]);
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  const roofMesh = new THREE.Mesh(roofGeo, own(0xffffff, {map: tileTex, roughness: 0.7})); roofMesh.castShadow = true; roofMesh.receiveShadow = true; roofG.add(roofMesh);
  const soffit = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), own(C.trim)); soffit.rotation.x = Math.PI / 2; soffit.position.set((x0 + x1) / 2, y0 - 0.001, zc); roofG.add(soffit);
  const fascia = own(C.trim), drip = own(V.cyan, {emissive: V.cyan, emissiveIntensity: 0.5});
  RW.box(x1 - x0 + 0.1, 0.2, 0.1, fascia, (x0 + x1) / 2, y0 - 0.06, z1, {r: 0.03}); RW.box(x1 - x0 + 0.1, 0.2, 0.1, fascia, (x0 + x1) / 2, y0 - 0.06, z0, {r: 0.03});
  RW.box(0.1, 0.2, z1 - z0 + 0.1, fascia, x0, y0 - 0.06, zc, {r: 0.03}); RW.box(0.1, 0.2, z1 - z0 + 0.1, fascia, x1, y0 - 0.06, zc, {r: 0.03});
  RW.box(x1 - x0 + 0.14, 0.05, 0.05, drip, (x0 + x1) / 2, y0 - 0.17, z1 + 0.05, {r: 0.02}); RW.box(0.05, 0.05, z1 - z0 + 0.14, drip, x1 + 0.05, y0 - 0.17, zc, {r: 0.02});
  RW.box(x1 - x0 - 2 * inset + 0.2, 0.12, 0.2, own(0xd9744a), (x0 + x1) / 2, y0 + rh + 0.02, zc, {r: 0.05}); // ridge cap
  const chim = own(C.stucco); RW.box(0.6, 1.5, 0.6, chim, -4.7, y0 + rh - 0.2, -3.3, {r: 0.05}); RW.box(0.72, 0.12, 0.72, fascia, -4.7, y0 + rh + 0.6, -3.3, {r: 0.03});
  const ivy = [own(C.leaf1), own(C.leaf2), own(0xa4d65d)];
  for (let i = 0; i < 18; i++) { const t = i / 17, x = x0 + 0.3 + t * (x1 - x0 - 0.6); if (i % 3 === 1) continue; RW.blob(0.2 + (i % 2) * 0.06, ivy[i % 3], x, y0 + 0.06, z1 - 0.05, {sy: 0.7, detail: 1}); if (i % 4 === 0) RW.blob(0.17, ivy[(i + 1) % 3], x + 0.1, y0 - 0.25, z1 + 0.06, {sy: 1.2, sz: 0.6, detail: 1}); }
  for (let i = 0; i < 6; i++) RW.blob(0.2, ivy[i % 3], x1 - 0.05, y0 + 0.05, z0 + 0.6 + i * 1.0, {sy: 0.7, detail: 1});
  for (let i = 0; i < 4; i++) RW.blob(0.16, ivy[i % 3], -4.7 + Math.cos(i * 1.7) * 0.32, y0 + rh - 0.6 + i * 0.25, -3.3 + 0.32, {sz: 0.6, detail: 1});
  RB.flush(roofG);
  const roofMats = []; roofG.traverse(m => { if (m.isMesh) { roofMats.push(m.material); m.material.userData.noCast = false; } });
  const roof = {k: 0, last: null, photo: false, cut: false};
  function applyRoof() {
    const k = roof.k, e = k * k * (3 - 2 * k);
    roofG.visible = k < 0.999; roofG.position.y = e * 1.4;
    for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = 1 - e; mm.depthWrite = k < 0.5; }
    upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e);
  }
  function setCutaway() {} // the roof never hides for cameras, only for the detective

  batch.flush(root);

  function setPhotoMoment(on) { photo.visible = on; trapLid.visible = !on; finger.visible = !on;  }
  function update(t, reduced, ctx = {}) {
    const dt = roof.last == null ? 0 : Math.min(0.1, t - roof.last); roof.last = t;
    const p = ctx.player, inside = p && p.x > HOUSE.minX && p.x < HOUSE.maxX && p.z > HOUSE.minZ && p.z < HOUSE.maxZ + 0.05;
    // Constraint: the roof is always on, and lifts only while the detective is inside the house.
    const hide = !!inside;
    const k = reduced ? (hide ? 1 : 0) : THREE.MathUtils.clamp(roof.k + (hide ? 1 : -1) * dt * 2.6, 0, 1);
    if (k !== roof.k) { roof.k = k; applyRoof(); }
    if (live$.porch && !reduced) { const flicker = (Math.sin(t * 13) > 0.97 || Math.sin(t * 7.3) > 0.985) ? 0.25 : 1; live$.porch.material.emissiveIntensity = 1.2 * flicker; live$.porchLight.intensity = 0.5 * flicker; }
  }
  return {
    root, sun, update, setPhotoMoment, setCutaway,
    containers: {
      'sink-trap': {lid: trapLid, closed: 0, open: 1.5},
      'prop-box': {lid: pbLid, closed: 0, open: -1.9},
    },
  };
}
