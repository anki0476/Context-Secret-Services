// Case 008 environment: Second Spin Records on a wet night just after the rain, the evening before Lyra's launch. Warm shop light
// against a wet blue street; the café across the road that filmed the shop front; inside, the shop floor (record
// bins, counter, test bench, the window screen), the listening room at the back (speakers, sofa, the venue tablet,
// the empty presentation case), the back office (printer, service-camera monitor) and the service corridor with
// the collection cabinet. Roof lifts only when the detective is inside.
import * as THREE from 'three';
import {PLACES as P, WALLS, HALL, LOT, FLOOR_Y, DOOR_H, MIDZ, OFFICE_X, CORRIDOR_X, WINDOWS, STREET_PROPS as SP, KERB, RZ1 as LRZ1, CAFE_Z} from './layout.js';
import {mat, rbox, Batch, Ctx, live, group, label, canvasTexture, fadesAtRuntime, canopy} from '../../environment/kit.js';
import {street, flatRoof} from '../../environment/streetkit.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import * as Props from '../../environment/props.js';
import {useNpcModel} from '../../characters/npc-models.js';

const C = {
  brick: 0x6a3a30, brickDark: 0x4e2a24, plaster: 0xe6d6bc, plum: 0x5a2e52, plumDeep: 0x3e1f3a, wood: 0x8a5a3a, woodDark: 0x5a3a26,
  teal: 0x2f6b6a, steel: 0x8a93a3, dark: 0x22252e, amber: 0xffcf7a, red: 0xc8243e, cream: 0xf2e8da, concrete: 0x6a6e76,
};
const glow = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});

export function buildShop(scene, renderer) {
  const root = new THREE.Group(); root.name = 'case-008-environment'; scene.add(root);
  const batch = new Batch(); const W = new Ctx(batch);
  const m = c => mat(c);
  const dark = m(C.dark), steel = mat(C.steel, {metalness: 0.5, roughness: 0.4}), wood = m(C.wood), woodDark = m(C.woodDark), cream = m(C.cream);

  // --- A wet night, warm windows ---------------------------------------------------------------------------
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  scene.background = canvasTexture(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1222'); gr.addColorStop(0.6, '#1a2238'); gr.addColorStop(1, '#2a3048'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x1a2034, 24, 64);
  root.add(new THREE.HemisphereLight(0x7a86b8, 0x1a1418, 0.95));
  const sun = new THREE.DirectionalLight(0xa8b8ff, 0.85); sun.position.set(-10, 15, 9); sun.castShadow = true; // overcast moonlight
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -13, near: 2, far: 60});
  sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; root.add(sun, sun.target);
  const point = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); root.add(l); return l; };

  // --- Lot, wet pavement, the street, the café across it ---------------------------------------------------------
  const lw = LOT.maxX - LOT.minX, ld = LOT.maxZ - LOT.minZ, lcz = (LOT.maxZ + LOT.minZ) / 2;
  W.box(lw + 0.6, 1.6, ld + 0.6, m(0x3a2c24), 0, -0.8, lcz, {r: 0.15});
  W.box(lw + 0.6, 0.12, ld + 0.6, m(0x3a3e48), 0, 0.02, lcz, {r: 0.06});
  const paveTex = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#4a4e5a'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(20,22,30,.7)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); } for (let i = 0; i < 140; i++) { g.fillStyle = 'rgba(140,160,200,.12)'; g.fillRect((i * 37) % w, (i * 53 + i * i) % w, 3, 2); } }, [8, 2]);
  W.box(lw + 0.4, 0.05, LOT.maxZ - HALL.maxZ, mat(0xffffff, {map: paveTex, roughness: 0.18, metalness: 0.4}), 0, FLOOR_Y, (LOT.maxZ + HALL.maxZ) / 2, {r: 0.02});
  const {RZ1} = street(W, {edge: KERB, pavement: 1.1, crossX: 3.2, grassBeyond: 0x34373f, len: 52});
  if (Math.abs(RZ1 - LRZ1) > 1e-6) console.warn('case-008: street geometry and layout.js disagree'); // colliders come from layout.js
  // Across the road everything stays low (one storey), so looking out from the shop, or turning the camera, shows the
  // street and the sky rather than a wall of building: the café that filmed the shop front, closed shops either
  // side of it, a bus shelter, trees; the city is a far-off skyline.
  const CZ = CAFE_Z;
  const lit = glow(0xffc878, 1.1), dim = glow(0xffb25a, 0.45), unlit = mat(0x1c2230, {roughness: 0.25, metalness: 0.3}), shutter = m(0x5c6068), trim = m(0x2a2d36);
  W.box(8.2, 3.3, 2.4, m(0x4a3a40), 0.3, 1.15, CZ + 1.2, {r: 0.05}); W.box(8.45, 0.18, 2.6, m(0x5a4a50), 0.3, 2.86, CZ + 1.2, {r: 0.03}); // the café
  const cafeWin = mat(0xffd9a0, {emissive: 0xffc070, emissiveIntensity: 0.9, roughness: 0.3});
  for (const x of [-1.9, 0.9]) { W.box(2.3, 1.5, 0.06, cafeWin, x, 1.15, CZ - 0.02, {r: 0.02}); W.box(2.4, 0.08, 0.1, woodDark, x, 0.38, CZ - 0.06); }
  W.box(1.0, 2.1, 0.06, m(0x2a1e1a), 3.3, 0.75, CZ - 0.02, {r: 0.02});
  { const cs = label('CORNER KETTLE · CAFÉ', {w: 3.2, h: 0.42, bg: '#2a1e1a', fg: '#ffd9a0', size: 0.62, radius: 0.06}); cs.position.set(-0.5, 2.3, CZ - 0.08); cs.rotation.y = Math.PI; root.add(cs); }
  point(0xffc070, 2.4, 7, -0.5, 1.6, CZ - 1.4);
  for (const [x, z] of SP.tables) { W.cyl(0.3, 0.3, 0.04, trim, x, 0.7, z, {n: 16}); W.rod([x, 0, z], [x, 0.7, z], 0.03, trim); } // pavement tables
  // closed shops either side of the café: one storey, shutters down, a light left on here and there
  [[-19.5, -12.2, 3.1, 0x3c3f4c, [lit, shutter]], [-11.9, -4.2, 2.8, 0x4c4038, [shutter, dim, unlit]], [4.8, 11.6, 3.2, 0x3a4250, [unlit, dim, shutter]], [11.9, 19.5, 2.9, 0x4a3c44, [shutter, lit]]].forEach(([x0, x1, h, c, wins]) => {
    const cx = (x0 + x1) / 2, w = x1 - x0; W.box(w, h + 0.5, 2.6, m(c), cx, (h - 0.5) / 2, CZ + 1.3, {r: 0.05}); W.box(w + 0.15, 0.16, 2.8, trim, cx, h + 0.02, CZ + 1.3, {r: 0.03});
    W.box(w - 0.3, 0.32, 0.05, trim, cx, h - 0.42, CZ - 0.02, {r: 0.02}); // fascia board
    const n = wins.length, step = (w - 0.6) / n; wins.forEach((wm, i) => W.box(step - 0.35, 1.45, 0.05, wm, x0 + 0.3 + step * (i + 0.5), 1.05, CZ - 0.03, {r: 0.02}));
  });
  // a bus shelter on the far pavement, its advert panel lit
  { const [x, z] = SP.shelter, gl = mat(0xbfd8f0, {transparent: true, opacity: 0.18, roughness: 0.05});
    for (const dx of [-1.15, 1.15]) W.rod([x + dx, 0, z + 0.45], [x + dx, 2.3, z + 0.45], 0.035, trim);
    W.box(2.5, 0.08, 1.1, trim, x, 2.32, z + 0.1, {r: 0.02}); W.box(2.3, 1.7, 0.03, gl, x, 1.2, z + 0.5);
    W.box(0.05, 1.6, 0.9, glow(0xbfe4ff, 0.7), x - 1.15, 1.15, z + 0.05, {r: 0.01}); W.box(1.6, 0.06, 0.32, m(0x6a6e76), x + 0.2, 0.5, z + 0.32, {r: 0.02}); }
  // the city: a skyline far down the road, softened by the fog, with gaps of sky between the towers
  [[-34, -24, 46, 11, 0x262c3c], [-15, -7, 52, 14, 0x2a3044], [6, 13, 48, 9, 0x262a3c], [22, 31, 44, 12, 0x2c3246], [-30, -22, -30, 10, 0x2a3142], [18, 27, -32, 12, 0x2c3344], [-46, -40, 4, 8, 0x262c3c], [40, 46, -2, 9, 0x2a3044]].forEach(([x0, x1, z, top, c], j) => {
    const w = x1 - x0, cx = (x0 + x1) / 2, front = z > 0 ? z - 3.02 : z + 3.02; W.box(w, top + 1, 6, m(c), cx, top / 2 - 0.5, z, {r: 0.1});
    if (Math.abs(z) < 20) return; let k = j; for (let y = 3; y < top - 1; y += 1.8) for (let x = x0 + 1; x < x1 - 0.6; x += 1.6) if ((k++ * 7) % 5 < 2) W.box(0.8, 1.0, 0.06, lit, x, y, front, {r: 0.02});
  });
  W.box(110, 0.4, 110, m(0x1c2024), 0, -1.2, 0);
  // the near side's pavement carries on past the shop and its neighbours
  for (const s of [-1, 1]) W.box(19, 0.1, LOT.maxZ + 0.3 + 9.4, m(0x3e424c), s * (LOT.maxX + 0.3 + 9.5), -0.03, (LOT.maxZ + 0.3 - 9.4) / 2, {r: 0.02});
  // street lamps along both kerbs (only the one by the shop throws light; the rest are glowing heads)
  const lampHead = glow(0xfff0c8, 1.6);
  for (const [x, z, s] of SP.lamps) { W.cyl(0.06, 0.08, 4.0, trim, x, 2.0, z, {n: 10}); W.rod([x, 4.0, z], [x - 0.7 * s, 4.1, z], 0.04, trim); W.box(0.4, 0.12, 0.24, lampHead, x - 0.75 * s, 4.02, z, {r: 0.03}); }
  const streetLamp = point(0xfff0c8, 3.0, 9, SP.lamps[0][0] - 0.75, 3.8, SP.lamps[0][1]);
  // street trees in their pits, both pavements
  for (const [x, z, s] of SP.trees) { W.box(0.8, 0.04, 0.8, m(0x2a2620), x, 0.03, z); W.cyl(0.09, 0.13, 2.0, woodDark, x, 1.0, z, {n: 8}); canopy(W, x, 2.55, z, s, Math.round(x)); }
  // near-pavement clutter: a postbox, a bike rack by the alley, a bench
  { const [x, z] = SP.postbox; W.cyl(0.22, 0.22, 1.1, glow(0xa8202c, 0.05), x, 0.55, z, {n: 16}); W.cyl(0.25, 0.25, 0.08, m(0x14151d), x, 1.12, z, {n: 16}); }
  for (let k = -1; k <= 1; k++) W.torus(0.32, 0.025, steel, SP.rack[0] + k * 0.45, 0.22, SP.rack[1], {ry: Math.PI / 2}); // hoops, half sunk in the pavement
  { const b = W.at(SP.bench[0], 0, SP.bench[1], Math.PI); b.box(1.6, 0.06, 0.45, wood, 0, 0.45, 0, {r: 0.02}); b.box(1.6, 0.4, 0.05, wood, 0, 0.7, 0.2, {r: 0.02}); for (const dx of [-0.7, 0.7]) b.box(0.06, 0.45, 0.45, trim, dx, 0.22, 0); }

  // --- Floors -----------------------------------------------------------------------------------------------------
  const check = canvasTexture(128, 128, (g, w) => { const n = 4; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? '#1e1c22' : '#e8e0d0'; g.fillRect(x * w / n, y * w / n, w / n, w / n); } }, [8, 5]);
  const boards = canvasTexture(128, 128, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7a4e32' : '#8a5a3a'; g.fillRect(0, i * w / 8, w, w / 8); g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(((i * 53) % w), i * w / 8, 2, w / 8); } }, [4, 3]);
  const lino = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#8a8478'; g.fillRect(0, 0, w, w); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(60,50,40,.18)'; g.fillRect((i * 41) % w, (i * 29 + i * i) % w, 4, 3); } }, [3, 3]);
  const conc = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#6a7078'; g.fillRect(0, 0, w, w); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(30,34,40,.25)'; g.fillRect((i * 37) % w, (i * 53) % w, 3, 2); } }, [2, 5]);
  const floor = (tex, x0, x1, z0, z1, o = {}) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, ...o})); f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, FLOOR_Y + 0.005, (z0 + z1) / 2); f.receiveShadow = true; root.add(f); };
  W.box(HALL.maxX - HALL.minX, 0.1, HALL.maxZ - HALL.minZ, m(0x2a2d36), 0, FLOOR_Y - 0.05, (HALL.maxZ + HALL.minZ) / 2, {r: 0.02});
  floor(boards, HALL.minX, OFFICE_X, HALL.minZ, MIDZ); floor(lino, OFFICE_X, CORRIDOR_X, HALL.minZ, MIDZ); floor(conc, CORRIDOR_X, HALL.maxX, HALL.minZ, HALL.maxZ);
  floor(check, HALL.minX, CORRIDOR_X, MIDZ, HALL.maxZ, {roughness: 0.35});
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.8), new THREE.MeshStandardMaterial({color: 0x6a2e4a, roughness: 0.9})); rug.rotation.x = -Math.PI / 2; rug.position.set(-4.4, FLOOR_Y + 0.01, -3.3); root.add(rug); }

  // --- Walls: exposed brick on the shell, plum and plaster inside, glass in the shop window --------------------
  const isOuter = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.maxZ) || (x0 === x1 && x0 === HALL.maxX);
  const isTall = ([x0, z0, x1, z1]) => (z0 === z1 && z0 === HALL.minZ) || (x0 === x1 && x0 === HALL.minX);
  const brickTex = canvasTexture(128, 128, (g, w) => { g.fillStyle = '#3a2420'; g.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ['#7a4436', '#6a3a30', '#84503e'][(r * 3 + c) % 3]; g.fillRect(c * 32 + (r % 2 ? 16 : 0) - 16 + 2, r * 16 + 2, 28, 12); } }, [6, 2]);
  const brick = mat(0xffffff, {map: brickTex, roughness: 0.85});
  const cut = m(0x1a1c22), plaster = m(C.plaster);
  const win = WINDOWS[0];
  for (const w of WALLS) {
    const [x0, z0, x1, z1] = w, along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = isTall(w) ? HALL.backWallH : HALL.wallH;
    const mt = isOuter(w) || isTall(w) ? brick : plaster;
    if (along && z0 === HALL.maxZ && x0 <= win.x0 && x1 >= win.x1) { // the shop-window wall: brick piers, a low sill, then glass
      const solid = (a, b, hh = h, y0 = 0) => W.box(b - a, hh, 0.2, brick, (a + b) / 2, FLOOR_Y + y0 + hh / 2, z0, {r: 0.02});
      solid(x0, win.x0); solid(win.x1, x1); solid(win.x0, win.x1, win.sill);
      W.box(win.x1 - win.x0 + 0.1, 0.06, 0.3, woodDark, (win.x0 + win.x1) / 2, FLOOR_Y + win.sill + 0.03, z0, {r: 0.01});
      continue;
    }
    W.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, mt, cx, FLOOR_Y + h / 2, cz, {r: 0.02});
    W.box(along ? len + 0.22 : 0.22, 0.05, along ? 0.22 : len + 0.22, cut, cx, FLOOR_Y + h + 0.025, cz, {r: 0.01});
  }
  const panel = (x, z, w, h, c, y0 = 0, side = false) => W.box(side ? 0.04 : w, h, side ? w : 0.04, m(c), x, FLOOR_Y + y0 + h / 2, z, {r: 0.01});
  panel(-2.7, HALL.minZ + 0.12, 7.2, 3.3, C.plum, 0.05); panel(-2.7, HALL.minZ + 0.13, 7.2, 0.9, C.plumDeep, 0.05); // listening room: plum walls
  panel(HALL.minX + 0.12, -3.2, 3.5, 3.3, C.plum, 0.05, true);
  panel(2.3, HALL.minZ + 0.12, 2.5, 3.3, 0xc8c0b0, 0.05); // office: plain plaster
  panel(HALL.minX + 0.12, 0.6, 3.8, 0.9, C.woodDark, 0.05, true); // shop: wood dado on the brick
  // the window glass, both windows (the small corridor one sits above the low wall line, in the upper shell)
  const glass = mat(0xbfd8f0, {transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2});
  const WG = win.x1 - win.x0, WX = (win.x0 + win.x1) / 2;
  W.box(WG, HALL.wallH - win.sill, 0.04, glass, WX, FLOOR_Y + (HALL.wallH + win.sill) / 2, HALL.maxZ);
  // acoustic panels in the listening room
  for (let k = 0; k < 4; k++) W.box(0.7, 0.9, 0.06, m(k % 2 ? 0x3a3a44 : 0x4a3a50), -5.4 + k * 1.2, FLOOR_Y + 2.1, HALL.minZ + 0.17, {r: 0.04});

  // --- Shop floor: record bins, the counter, the test bench, posters, the window screen, promo speakers ------------
  const sleeveCols = [0xc8243e, 0xffd46c, 0x2f6b6a, 0xe8805f, 0x34407a, 0xf2e8da, 0x7d4fb8, 0x3f9752, 0x1e1c22];
  P.bins.forEach(([x, z], bi) => { const k = W.at(x, FLOOR_Y, z, bi === 1 ? 0 : bi * 0.4);
    k.box(1.1, 0.75, 0.6, woodDark, 0, 0.375, 0, {r: 0.03}); k.box(1.0, 0.05, 0.5, m(0x2a1a14), 0, 0.73, 0);
    if (bi === 1) { k.box(0.5, 0.08, 0.4, m(0x2a2a30), 0, 0.8, 0, {r: 0.02}); k.cyl(0.17, 0.17, 0.012, m(0x111114), -0.04, 0.85, 0, {n: 24}); k.cyl(0.05, 0.05, 0.014, m(0xc8243e), -0.04, 0.856, 0, {n: 12}); k.rod([0.18, 0.86, -0.12], [0.06, 0.87, 0.06], 0.008, steel); k.torus(0.08, 0.025, m(0x1a1a1d), 0.35, 0.88, 0.1, {rx: Math.PI / 2}); return; } // the listening station
    for (let i = 0; i < 16; i++) k.box(0.31, 0.31, 0.012, m(sleeveCols[(i * 5 + bi * 3) % sleeveCols.length]), -0.24 + (i % 2) * 0.48, 0.88, -0.2 + Math.floor(i / 2) * 0.055, {rx: -0.3});
    k.box(0.02, 0.2, 0.5, cream, 0, 0.85, 0); });
  { const div = label('LOCAL ARTISTS', {w: 0.5, h: 0.1, bg: '#ffd46c', fg: '#2a1e1a', size: 0.6, radius: 0.04}); div.position.set(P.bins[0][0], FLOOR_Y + 1.1, P.bins[0][1]); div.rotation.y = 0; root.add(div); }
  const CT = P.counter; { const k = W.at(CT.x, FLOOR_Y, CT.z);
    k.box(CT.w, 0.95, CT.d, woodDark, 0, 0.475, 0, {r: 0.03}); k.box(CT.w + 0.08, 0.05, CT.d + 0.08, wood, 0, 0.97, 0, {r: 0.02});
    for (let i = 0; i < 5; i++) k.box(0.31, 0.31, 0.012, m(sleeveCols[(i * 2) % 9]), -0.9 + i * 0.4, 0.55, CT.d / 2 + 0.01); // sleeves on the front
    const top = k.at(0, 1.0, 0);
    top.box(0.08, 0.16, 0.012, m(0x1f2433), -0.85, 0.005, 0, {r: 0.01, rx: -Math.PI / 2}); top.box(0.07, 0.14, 0.004, glow(0xf6efe2, 0.7), -0.85, 0.012, 0, {rx: -Math.PI / 2}); // Theo's phone
    top.box(0.42, 0.05, 0.3, m(0x2a3a8a), 0.15, 0.025, 0, {r: 0.01, ry: 0.15}); top.box(0.4, 0.008, 0.28, m(0xeef0f8), 0.15, 0.055, 0, {ry: 0.15}); // work-order book, open
    Props.laptop(top, {x: 0.85, z: 0, ry: -0.3, screen: 0xffd9a0}); top.box(0.2, 0.1, 0.18, m(0x2a2a30), -0.4, 0.05, -0.15, {r: 0.02}); } // till
  Props.wallClock(W.at(CT.x, FLOOR_Y + 2.3, HALL.minZ + 0.14));
  const BE = P.bench; { const k = W.at(BE.x, FLOOR_Y, BE.z, Math.PI / 2); Props.officeDesk(k, {w: 1.3, d: 0.6, pedestal: 'left', top: 0x6a6e76, body: 0x4a4e56}); const top = k.at(0, 0.74, 0);
    top.box(0.36, 0.14, 0.26, m(0x3a3f4a), -0.35, 0.07, -0.08, {r: 0.02}); top.box(0.2, 0.06, 0.005, glow(0x7dffb0, 1.1), -0.35, 0.1, 0.051); // signal generator
    for (let i = 0; i < 6; i++) top.box(0.31, 0.012, 0.31, m(0xefe4cc), 0.25, 0.006 + i * 0.013, 0.02, {ry: i * 0.06}); // the stack of handwritten sleeves
    Props.cableBundle(top, [-0.5, 0.05, 0.1], [-0.1, 0.0, 0.2], {n: 3}); top.cyl(0.05, 0.05, 0.2, m(0x2a2a30), 0.55, 0.1, -0.15, {n: 10}); }
  const SC = P.screen; { const scTex = canvasTexture(256, 128, (g, w, h) => { g.fillStyle = '#5a2e52'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd9a0'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('LYRA’S SESSION', w / 2, 58); g.font = '20px sans-serif'; g.fillStyle = '#f6dff0'; g.fillText('♪ launch week · now playing', w / 2, 96); });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({map: scTex, emissiveMap: scTex, emissive: 0xffffff, emissiveIntensity: 0.9})); s.position.set(SC.x, FLOOR_Y + 1.55, SC.z); root.add(s); // faces the street
    W.box(1.28, 0.68, 0.05, dark, SC.x, FLOOR_Y + 1.55, SC.z - 0.04, {r: 0.02}); W.rod([SC.x, FLOOR_Y + 1.89, SC.z - 0.04], [SC.x, FLOOR_Y + 2.7, SC.z - 0.04], 0.012, steel); }
  for (const x of [-5.6, -1.85]) { W.box(0.32, 0.5, 0.28, m(0x1a1a1d), x, FLOOR_Y + 2.25, HALL.maxZ - 0.3, {r: 0.04}); W.cyl(0.09, 0.09, 0.02, m(0x3a3a40), x, FLOOR_Y + 2.2, HALL.maxZ - 0.15, {rx: Math.PI / 2, n: 14}); } // promo speakers, SPK 1 and SPK 2
  for (const [x, txt, bg] of [[-4.6, 'AFTER\nTHE RAIN\nlaunch tonight', '#5a2e52'], [-2.9, 'VINYL\nSWAP\nSUNDAYS', '#2f6b6a']]) { const p = label(txt, {w: 0.62, h: 0.82, bg, fg: '#ffd9a0', size: 0.4, radius: 0.03, lineGap: 1.1}); p.position.set(x, FLOOR_Y + 1.9, MIDZ + 0.13); root.add(p); }
  { const p = label('SECOND\nSPIN', {w: 0.6, h: 0.5, bg: '#c8243e', fg: '#fff3de', size: 0.5, radius: 0.04, lineGap: 1.0}); p.position.set(HALL.minX + 0.16, FLOOR_Y + 2.0, 1.6); p.rotation.y = Math.PI / 2; root.add(p); }
  // the front door, standing half open, and the shutter half down above it
  { const dg = group(root, -1.8, FLOOR_Y, HALL.maxZ, -0.75); live(dg, rbox(1.7, 2.3, 0.06, 0.02), m(0x2a1e1a), 0.85, 1.15, 0); live(dg, rbox(1.2, 1.3, 0.04, 0.02), glass, 0.85, 1.45, 0.02); live(dg, rbox(0.04, 0.3, 0.06, 0.015), steel, 1.55, 1.1, 0.05);
    for (let k = 0; k < 8; k++) W.box(1.9, 0.07, 0.06, m(k % 2 ? 0x6a6a70 : 0x7a7a80), -0.9, FLOOR_Y + DOOR_H - 0.05 - k * 0.075, HALL.maxZ + 0.16); W.box(2.0, 0.24, 0.3, m(0x4a4a50), -0.9, FLOOR_Y + DOOR_H + 0.08, HALL.maxZ + 0.18, {r: 0.03}); }
  Props.fireExtinguisher(W.at(CORRIDOR_X - 0.25, FLOOR_Y + 0.2, -1.1, -Math.PI / 2)); Props.trashBin(W.at(0.4, FLOOR_Y, 2.15));
  for (const [x, z] of [[-4.2, 0.2], [-0.8, -0.3], [1.9, 1.4]]) point(0xffc888, 1.7, 5, x, FLOOR_Y + 2.6, z);

  // --- Listening room: speakers, sofa, folding chairs, the venue tablet, the desk with the empty case -------------
  P.speakers.forEach(([x, z]) => { const k = W.at(x, FLOOR_Y, z, 0.25 * Math.sign(-4.4 - x)); k.cyl(0.04, 0.12, 0.7, dark, 0, 0.35, 0, {n: 10}); k.box(0.42, 0.75, 0.38, m(0x1a1a1d), 0, 1.08, 0, {r: 0.04}); k.cyl(0.13, 0.13, 0.02, m(0x3a3a40), 0, 0.98, 0.2, {rx: Math.PI / 2, n: 16}); k.cyl(0.05, 0.05, 0.02, m(0x3a3a40), 0, 1.3, 0.2, {rx: Math.PI / 2, n: 12}); });
  Props.sofa(W.at(P.sofa.x, FLOOR_Y, P.sofa.z), {w: 2.0, d: 0.85, color: 0x6a2e4a, feet: 0x2a1a14});
  for (let i = 0; i < 6; i++) W.box(0.45, 0.04, 0.45, m(0x2a2a30), -6.0, FLOOR_Y + 0.05 + i * 0.05, -2.0, {r: 0.01}); // stacked folding chairs
  const TB = P.tablet; { const k = W.at(TB.x, FLOOR_Y, TB.z); k.box(0.5, 0.8, 0.4, woodDark, 0, 0.4, 0, {r: 0.03}); k.box(0.12, 0.08, 0.1, dark, 0, 0.84, 0, {r: 0.02}); k.box(0.32, 0.22, 0.02, dark, 0, 0.98, 0.02, {r: 0.02, rx: -0.25});
    const tTex = canvasTexture(128, 96, (g, w, h) => { g.fillStyle = '#8a3f78'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 13px sans-serif'; g.fillText('LYRA QUINN', w / 2, 34); g.font = '11px sans-serif'; g.fillText('launch week session', w / 2, 56); g.fillStyle = '#ffd9a0'; g.fillText('▶ venue speakers', w / 2, 78); });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), new THREE.MeshStandardMaterial({map: tTex, emissiveMap: tTex, emissive: 0xffffff, emissiveIntensity: 1.0})); const tg = group(root, TB.x, FLOOR_Y + 0.98, TB.z + 0.035, 0); tg.rotation.x = -0.25; tg.add(sc); }
  const LD = P.ldesk; { const k = W.at(LD.x, FLOOR_Y, LD.z, 0); Props.officeDesk(k, {w: 1.3, d: 0.65, pedestal: 'right', top: 0x3a2a22, body: 0x2a1e18}); const top = k.at(0, 0.74, 0);
    top.box(0.5, 0.06, 0.34, m(0x141418), 0, 0.03, 0, {r: 0.02}); top.box(0.46, 0.02, 0.3, m(0x3a3a44), 0, 0.065, 0); top.box(0.2, 0.025, 0.14, m(0x1c1c22), -0.08, 0.07, 0); top.box(0.09, 0.025, 0.04, m(0x1c1c22), 0.14, 0.07, 0.05); // the open, empty case
    const lid = top.at(0, 0.06, -0.17); lid.box(0.5, 0.34, 0.03, m(0x141418), 0, 0.17, 0, {r: 0.02});
    Props.deskLamp(top, {x: 0.45, z: -0.15, ry: 0.6, color: 0xc8243e}); Props.paperStack(top, {x: -0.42, z: 0.1, n: 3}); }
  Props.wallLight(W.at(-2.7, FLOOR_Y + 3.0, HALL.minZ + 0.12), {len: 1.6, color: 0xffb0d8});
  point(0xff9ad0, 1.8, 5.5, -3.4, FLOOR_Y + 2.4, -3.2); point(0xffc888, 1.4, 4, -0.3, FLOOR_Y + 1.8, -3.0);

  // --- Back office: the printer, the service-camera monitor, files ------------------------------------------------
  const PR = P.printer; { const k = W.at(PR.x, FLOOR_Y, PR.z); Props.officeDesk(k, {w: 1.2, d: 0.6, pedestal: 'left'}); const top = k.at(0, 0.74, 0);
    top.box(0.5, 0.26, 0.4, m(0xd8d4cc), 0.1, 0.13, -0.02, {r: 0.03}); top.box(0.36, 0.02, 0.2, m(0xfffdf6), 0.1, 0.27, 0.12, {rx: 0.2}); top.box(0.04, 0.02, 0.02, glow(0x7dffb0, 1.6), 0.3, 0.2, 0.18); Props.paperStack(top, {x: -0.4, z: 0.05, n: 3}); }
  const CV = P.cctv; { const k = W.at(CV.x, FLOOR_Y, CV.z); Props.officeDesk(k, {w: 0.9, d: 0.5, pedestal: 'right'}); const top = k.at(0, 0.74, 0); Props.flatMonitor(top, {x: 0, z: -0.05, screen: 0x9fb4ff, w: 0.5, h: 0.32}); Props.keyboard(top, {x: 0, z: 0.15}); }
  Props.officeChair(W.at(CV.x - 0.2, FLOOR_Y, CV.z + 0.8, Math.PI + 0.2));
  Props.filingCabinet(W.at(OFFICE_X + 0.35, FLOOR_Y, -2.2, Math.PI / 2), {drawers: 3});
  Props.corkboard(W.at(2.3, FLOOR_Y + 1.85, MIDZ - 0.12, Math.PI), {w: 1.0, h: 0.7});
  Props.wallLight(W.at(2.3, FLOOR_Y + 3.0, HALL.minZ + 0.12), {len: 1.0, color: 0xe8f0ff}); point(0xdfe8ff, 1.6, 4.5, 2.3, FLOOR_Y + 2.4, -3.2);

  // --- Service corridor: the collection cabinet, the camera, the exit, the receipt -----------------------------------
  const CB = P.cabinet, cab = W.at(CB.x, FLOOR_Y, CB.z, -Math.PI / 2);
  cab.box(1.5, 1.9, 0.55, m(0x4a5262), 0, 0.95, 0, {r: 0.03});
  for (let i = 0; i < 4; i++) { const y = 0.3 + i * 0.42; cab.box(1.36, 0.36, 0.02, m(0x5a6474), 0, y, 0.28, {r: 0.01}); cab.box(0.12, 0.05, 0.02, m(0xc4ccd4), 0.55, y, 0.3, {r: 0.01}); }
  cab.box(0.3, 0.2, 0.03, m(0x1a1c22), -0.5, 1.75, 0.29, {r: 0.01}); cab.box(0.26, 0.14, 0.01, glow(0x7dffb0, 0.9), -0.5, 1.75, 0.305);
  { const cl = label('COLLECTION · 1  2  3  4', {w: 1.3, h: 0.14, bg: '#ffd46c', fg: '#1a1c22', size: 0.6, radius: 0.04}); cl.position.set(CB.x - 0.29, FLOOR_Y + 2.05, CB.z); cl.rotation.y = -Math.PI / 2; root.add(cl); }
  const cab3 = live(root, rbox(0.12, 0.08, 0.03, 0.01), glow(C.amber, 2.0), CB.x - 0.3, FLOOR_Y + 0.3 + 2 * 0.42 + 0.1, CB.z - 0.45); cab3.rotation.y = -Math.PI / 2; // cabinet 3's light
  const CM = P.cam; { const k = W.at(CM.x - 0.05, FLOOR_Y + 2.5, CM.z, -Math.PI / 2 - 0.5); k.box(0.12, 0.1, 0.26, m(0xd7dde3), 0, 0, 0.1, {r: 0.03}); k.cyl(0.035, 0.035, 0.02, m(0x111114), 0, 0, 0.24, {rx: Math.PI / 2, n: 10}); k.blob(0.012, glow(C.red, 2), 0.04, 0.04, 0.2, {detail: 0}); }
  W.box(0.6, 0.004, 0.32, m(0xfffdf6), P.receipt.x, FLOOR_Y + 0.012, P.receipt.z, {ry: 0.5}); // the receipt
  { const sh = W.at(4.1, FLOOR_Y, -1.0, Math.PI / 2); sh.box(1.2, 0.04, 0.4, steel, 0, 0.6, 0); sh.box(1.2, 0.04, 0.4, steel, 0, 1.2, 0); for (const x of [-0.58, 0.58]) sh.box(0.04, 1.3, 0.4, steel, x, 0.65, 0); for (let i = 0; i < 3; i++) sh.box(0.26, 0.14, 0.2, m(0x5a6470), -0.35 + i * 0.35, 0.69, 0, {r: 0.03}); sh.box(0.5, 0.3, 0.35, m(0x8a6a4a), 0.2, 1.37, 0, {r: 0.02}); } // pouches and boxes
  { const ex = W.at(5.1, FLOOR_Y, HALL.maxZ - 0.05); ex.box(1.0, 2.3, 0.08, m(0x5a6470), 0, 1.15, 0, {r: 0.02}); ex.box(0.6, 0.06, 0.08, steel, 0, 1.05, 0.06, {r: 0.02}); const ext = label('SERVICE EXIT', {w: 0.6, h: 0.14, bg: '#2f7f5a', fg: '#fff', size: 0.6, radius: 0.04}); ext.position.set(5.1, FLOOR_Y + 2.45, HALL.maxZ - 0.11); ext.rotation.y = Math.PI; root.add(ext); W.box(0.2, 0.06, 0.1, m(0x8a6a4a), 5.55, FLOOR_Y + 0.03, HALL.maxZ - 0.2, {r: 0.01}); }
  Props.wallLight(W.at(5.0, FLOOR_Y + 3.0, HALL.minZ + 0.12), {len: 1.0, color: 0xe8fff8}); point(0xe8f8ff, 1.6, 5, 5.0, FLOOR_Y + 2.5, -0.8);

  // --- Roof, upper walls, the shopfront: always present; only the detective stepping inside lifts them ------------
  const own = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, ...o});
  const upperG = group(root, 0, FLOOR_Y + HALL.wallH, 0), roofG = group(root, 0, 0, 0);
  const UB = new Batch(), UW = new Ctx(UB), RB = new Batch(), RW = new Ctx(RB);
  const upH = HALL.backWallH - HALL.wallH, lintel = DOOR_H - HALL.wallH, F = HALL.maxZ, RX = HALL.maxX;
  const uBrick = own(0xffffff, {map: brickTex}), uGlass = own(0xbfd8f0, {transparent: true, opacity: 0.2, roughness: 0.05});
  const upWall = (x0, z0, x1, z1, y0 = 0, mt = uBrick) => { const along = z0 === z1, len = Math.abs(along ? x1 - x0 : z1 - z0), h = upH - y0; UW.box(along ? len + 0.2 : 0.2, h, along ? 0.2 : len + 0.2, mt, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, {r: 0.02}); };
  const winTop = win.top - HALL.wallH;
  upWall(HALL.minX, F, win.x0, F); upWall(win.x0, F, win.x1, F, winTop); upWall(win.x1, F, -1.8, F); UW.box(win.x1 - win.x0, winTop, 0.04, uGlass, WX, winTop / 2, F);
  upWall(-1.8, F, 0.0, F, lintel); upWall(0.0, F, 3.8, F); upWall(3.8, F, 4.45, F, 2.25 - HALL.wallH); upWall(4.45, F, 4.6, F); upWall(4.6, F, 5.6, F, lintel); upWall(5.6, F, RX, F); upWall(RX, HALL.minZ, RX, F);
  UW.box(0.65, 1.0, 0.04, uGlass, 4.125, 0.5, F); // the corridor's small window (the café saw a figure cross it)
  // the shopfront: a painted fascia, an awning over the window and door, a hanging sign
  const fascia = label('SECOND SPIN RECORDS', {w: 4.4, h: 0.3, bg: '#2a1e1a', fg: '#ffcf7a', size: 0.66, radius: 0.04}); fascia.position.set(-3.1, upH - 0.17, F + 0.13); upperG.add(fascia);
  const awnTex = canvasTexture(128, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2e8da' : '#8a2a3a'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  { const aw = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.1), own(0xffffff, {map: awnTex, side: THREE.DoubleSide})); aw.position.set(-3.1, (DOOR_H + 0.1) - HALL.wallH, F + 0.5); aw.rotation.x = -Math.PI / 2 + 0.42; upperG.add(aw);
    for (let i = 0; i < 12; i++) UW.box(0.55, 0.12, 0.01, own(i % 2 ? 0xf2e8da : 0x8a2a3a), -6.1 + i * 0.55, (DOOR_H + 0.1) - HALL.wallH - 0.27, F + 1.0); } // scalloped valance
  UW.rod([1.2, upH - 0.5, F + 0.12], [1.2, upH - 0.5, F + 0.6], 0.02, own(0x2a2d36)); UW.cyl(0.26, 0.26, 0.03, own(0x151518), 1.2, upH - 0.82, F + 0.5, {rz: Math.PI / 2, n: 28}); UW.cyl(0.09, 0.09, 0.034, own(0xc8243e), 1.2, upH - 0.82, F + 0.5, {rz: Math.PI / 2, n: 18}); // hanging record sign
  UW.rod([-6.3, upH - 0.15, F + 0.14], [6.3, upH - 0.15, F + 0.14], 0.03, own(0x4a4e56)); // gutter
  // --- The neighbours: a launderette on the left, a bike shop past the service alley on the right, and lower shops
  // beyond them. The two next door are split at the cutaway line like the shop itself: below it they stay, above
  // it they sit in upperG, so stepping inside lowers them too and they never hide the interior.
  const S = HALL.wallH;
  const part = (w, y0, y1, d, mt, x, z) => { const a = Math.min(y1, S), b = Math.max(y0, S);
    if (a > y0) W.box(w, a - y0, d, mt, x, FLOOR_Y + (y0 + a) / 2, z, {r: 0.02});
    if (y1 > b) UW.box(w, y1 - b, d, mt, x, (b + y1) / 2 - S, z, {r: 0.02}); };
  const fz = F + 0.03, launder = glow(0x86b4dc, 0.2), roofTop = m(0x4e5260);
  { const x0 = -12.9, x1 = -6.95, cx = (x0 + x1) / 2, h = 3.2; // the launderette, one strip light left on (lower than the shop)
    part(x1 - x0, -0.1, h, 7.6, m(0x5a5650), cx, F - 3.8); part(x1 - x0 + 0.14, h - 0.06, h + 0.06, 7.75, roofTop, cx, F - 3.8); part(1.0, h + 0.06, h + 0.5, 0.7, steel, -10.6, F - 4.2);
    part(3.4, 0.35, 2.05, 0.05, launder, -10.1, fz); part(3.55, 0.25, 0.35, 0.1, trim, -10.1, fz + 0.02);
    part(0.9, 0, 2.1, 0.05, m(0x22252e), -7.75, fz); part(x1 - x0 - 0.4, 2.2, 2.62, 0.06, m(C.teal), cx, fz); part(x1 - x0 - 0.9, 2.36, 2.46, 0.07, cream, cx, fz); }
  { const x0 = 8.7, x1 = 14.6, cx = (x0 + x1) / 2, h = 3.4; // the bike shop, shutter half down (no taller than the shop)
    part(x1 - x0, -0.1, h, 7.6, brick, cx, F - 3.8); part(x1 - x0 + 0.14, h - 0.06, h + 0.06, 7.75, roofTop, cx, F - 3.8); part(0.5, h + 0.06, h + 0.7, 0.5, steel, 12.8, F - 5.0);
    part(3.2, 0.35, 2.1, 0.05, unlit, 10.6, fz); part(3.2, 1.2, 2.1, 0.06, shutter, 10.6, fz + 0.01); part(1.0, 0, 2.15, 0.05, m(0x2a2d36), 13.4, fz);
    part(x1 - x0 - 0.4, 2.3, 2.75, 0.06, m(C.plumDeep), cx, fz); }
  for (const [x0, x1, h, c, wm] of [[-20.5, -13.1, 3.1, 0x4a4450, shutter], [14.8, 21.5, 2.9, 0x3e4450, dim]]) { // lower shops beyond
    const cx = (x0 + x1) / 2, z = F - 0.4; W.box(x1 - x0, h + 0.1, 6.8, m(c), cx, FLOOR_Y + (h - 0.1) / 2, z - 3.4, {r: 0.04}); W.box(x1 - x0 + 0.14, 0.14, 6.95, roofTop, cx, FLOOR_Y + h, z - 3.4, {r: 0.03});
    W.box(x1 - x0 - 1.4, 1.75, 0.05, wm, cx, FLOOR_Y + 1.05, z + 0.03, {r: 0.02}); W.box(x1 - x0 - 0.5, 0.34, 0.06, trim, cx, FLOOR_Y + h - 0.45, z + 0.03, {r: 0.02}); }
  for (const z of [-2.6, -1.8]) { W.box(0.62, 0.95, 0.7, m(0x3e5a4a), 7.85, FLOOR_Y + 0.48, z, {r: 0.04}); W.box(0.66, 0.06, 0.74, m(0x2e4438), 7.85, FLOOR_Y + 0.98, z, {r: 0.02}); } // bins down the service alley
  UB.flush(upperG);
  const y0 = FLOOR_Y + HALL.backWallH, o = 0.25;
  const {fans: roofFans} = flatRoof(RW, {x0: HALL.minX - o, x1: HALL.maxX + o, z0: HALL.minZ - o, z1: HALL.maxZ + o, y0, own, wall: 0x4e2a24, coping: 0x6a6e76, base: 0x3a3f4a, units: [[3.8, -3.4]], vents: [[-1.6, -4.0], [5.2, 1.0]], hatch: [-5.0, 0.8], puddles: [[-2.6, 0.4, 0.5], [1.2, 1.4, 0.45], [4.4, -1.8, 0.35]], posts: false, liveParent: roofG});
  RB.flush(roofG);
  const roofMats = []; roofG.traverse(mm => { if (mm.isMesh && !roofMats.includes(mm.material)) { mm.material.userData.baseOp = mm.material.transparent ? mm.material.opacity : 1; roofMats.push(mm.material); } });
  fadesAtRuntime(roofMats);
  const roof = {k: 0, last: null};
  function applyRoof() { const k = roof.k, e = k * k * (3 - 2 * k); roofG.visible = k < 0.999; roofG.position.y = e * 1.4; for (const mm of roofMats) { const tr = k > 0.001; if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true; } mm.opacity = (mm.userData.baseOp ?? 1) * (1 - e); mm.depthWrite = k < 0.5; } upperG.visible = k < 0.999; upperG.scale.y = Math.max(0.001, 1 - e); }
  // warm light spilling from the window onto the wet pavement, and the drip line under the awning
  point(0xffc070, 2.6, 6, -3.8, FLOOR_Y + 1.6, HALL.maxZ + 0.8);

  batch.flush(root);

  // --- People ---------------------------------------------------------------------------------------------------------
  const S2 = 0.88;
  const actor = (look, x, z, ry, y = 0) => { const a = createTownsperson(look); const g = group(root, x, FLOOR_Y - 0.08 + y, z, ry); g.scale.setScalar(S2); g.add(a.object); a.object.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; }); return {g, ...a}; };
  const cast = {
    mara: useNpcModel(actor(LOOKS.maraVale, P.mara.x, P.mara.z, P.mara.rotation), 'singer'),
    adrian: useNpcModel(actor(LOOKS.adrianCole, P.adrian.x, P.adrian.z, P.adrian.rotation), 'manager'),
    wren: useNpcModel(actor(LOOKS.wren, P.wren.x, P.wren.z, P.wren.rotation), 'winterGirl'),              // stand-in until the owner's model
    browser: useNpcModel(actor(LOOKS.browser, P.browser.x, P.browser.z, P.browser.rotation), 'youngMan2'), // the one background extra
  };
  // posed copies for the reveal: a small box, a cable pouch, a sleeve in the right hand
  const carry = mesh => ({onReady: B => { if (!B.RightHand) return; queueMicrotask(() => { const R = B.__root; R.updateMatrixWorld(true); const h = R.worldToLocal(B.RightHand.getWorldPosition(new THREE.Vector3())), b = mesh(), ws = R.getWorldScale(new THREE.Vector3()).x || 1; b.scale.setScalar(S2 / ws); b.position.set(h.x, h.y - 0.1 / ws, h.z + 0.06 / ws); R.add(b); R.updateMatrixWorld(true); B.RightHand.attach(b); }); }});
  const box = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(rbox(0.34, 0.22, 0.26, 0.03), m(0x141418))); const s = new THREE.Mesh(rbox(0.345, 0.04, 0.265, 0.01), glow(0xffd9a0, 0.6)); g.add(s); return g; }; // the presentation case's drive box, gold label band
  const pouch = () => new THREE.Mesh(rbox(0.42, 0.26, 0.18, 0.05), m(0xa8b0bc)); // the grey cable pouch
  const stage = {
    photo: [], pullback: [],
    test: [useNpcModel(actor(LOOKS.eliBrandt, -1.7, 1.3, 2.0), 'audioTwin')],
    pause: [useNpcModel(actor(LOOKS.adrianCole, -0.1, -3.55, 0.9), 'manager', carry(box)), useNpcModel(actor(LOOKS.eliBrandt, -1.9, 1.95, 0.1), 'audioTwin')],
    pack: [useNpcModel(actor(LOOKS.adrianCole, 5.1, 0.9, Math.PI / 2 + 0.55), 'manager', carry(pouch))],
    final: [useNpcModel(actor(LOOKS.maraVale, -3.3, 3.45, 0.9), 'singer'), useNpcModel(actor(LOOKS.wren, 5.15, 0.5, Math.PI / 2), 'winterGirl')],
  };
  for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
  // the night before: only Theo and Victor were in the building; the reveal's interior stills lift the roof
  const night = ['mara', 'wren', 'browser'];
  const realFor = {photo: ['wren', 'browser'], test: night, pause: ['adrian', ...night], pack: ['adrian', ...night], pullback: night, final: ['mara', 'wren', 'browser']}, lifted = ['test', 'pause', 'pack', 'pullback'];
  let savedRoof = null;
  function setStage(key) {
    for (const k of Object.keys(stage)) for (const a of stage[k]) a.g.visible = false;
    for (const a of stage[key] || []) a.g.visible = true;
    for (const n of Object.keys(cast)) cast[n].g.visible = !(realFor[key] || []).includes(n);
    if (lifted.includes(key)) { if (savedRoof == null) savedRoof = roof.k; roof.k = 1; applyRoof(); }
    else if (savedRoof != null) { roof.k = savedRoof; savedRoof = null; applyRoof(); }
  }

  // --- Live: the cabinet light, the courier ---------------------------------------------------------------------
  let toastFn = null, found = null, courierSent = false, flagged = false;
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
      streetLamp.intensity = 2.9 + Math.sin(t * 13) * 0.08;
      cab3.material.emissiveIntensity = flagged ? 2.0 : (courierSent ? (Math.sin(t * 6) > 0 ? 2.4 : 0.3) : 1.6);
    }
    // two-thirds in, the courier is on the way for parcel CX-27
    if (!courierSent && found && toastFn && ctx.state === 'investigate' && found.size >= 6) {
      courierSent = true;
      toastFn('The collection cabinet chimes: “Courier arriving. Parcel ready for release.”');
      setTimeout(() => toastFn('Victor: “That’s just replacement cables. I can handle it.” · Marlowe: “Nothing leaves that cabinet until we’ve looked at it, Detective.”', 'chief'), 4200);
    }
  }
  function flagParcel() { flagged = true; cab3.material.color.set(C.red); cab3.material.emissive.set(C.red); }
  return {
    root, sun, update, setPhotoMoment, setStage, flagParcel,
    setToast(fn) { toastFn = fn; }, setFound(f) { found = f; }, silence() {},
    containers: {},
  };
}
