// Case 005 — The Gift Nobody Sent: the town hall's Secret Santa exchange, after the user's reference.
// One big, cosy room. Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//                         back (z −4.95): windows · cubby shelves
//   ┌ tree ──── window ── window ──── CUBBIES (numbered) ─┐
//   │ wrapping desk                   check-in desk        │
//   │ corkboard        TABLE (watch box, paper, parcel)    │
//   │ Santa's throne ·sack      camera     cocoa table     │
//   │ coat hooks · bench (tote)                            │
//   └ coat-check desk ─────── door ───────────────────────┘ z 2.6
//     snowy market stalls, guests, street lamps                    z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.2};
// The pavement and road out front: the detective can wander onto them.
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: 13.1};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;

export const HALL = {minX: -5.6, maxX: 4.6, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.4};
export const WALLS = [
  [-5.6, -4.95, 4.6, -4.95],                         // back (tall): windows, cubbies
  [-5.6, -4.95, -5.6, 2.6],                          // west (tall): wrapping desk, Santa, coat hooks
  [-5.6, 2.6, -0.85, 2.6], [0.85, 2.6, 4.6, 2.6],    // front, entrance x −0.85..0.85
  [4.6, -4.95, 4.6, 2.6],                            // east
];

export const DETECTIVE_START = {x: 0.0, z: 3.75, rotation: Math.PI};

export const PLACES = {
  // people
  host:      {x: 0.75, z: -2.45, rotation: -2.6},     // Adrian, hovering near the evidence
  hana:      {x: -2.95, z: -0.85, rotation: 0.6},      // the recipient
  santa:     {x: -4.95, z: -0.4, rotation: Math.PI / 2}, // Walt, the volunteer Santa, on his throne
  nora:      {x: 2.95, z: 0.55, rotation: -2.3},       // by the cocoa table
  coatcheck: {x: -3.95, z: 1.45, rotation: Math.PI},   // behind the coat-check desk
  guests:    [[1.95, -1.15, -2.2], [-2.2, 1.5, 0.4]], // background extras: at most 3 per case, with the one passer-by outside
  // furniture
  tree:      {x: -4.7, z: -4.0, r: 1.0},
  wrapDesk:  {x: -5.15, z: -2.55, w: 0.7, d: 1.5},
  bin:       {x: -4.45, z: -1.65},
  throne:    {x: -4.95, z: -0.4},
  sack:      {x: -4.35, z: 0.3},
  hooks:     {x: -5.45, z: 1.45},
  bench:     {x: -5.2, z: 2.05},
  coatDesk:  {x: -3.95, z: 2.0, w: 1.2},
  table:     {x: -1.5, z: -1.65, w: 1.8, d: 0.9},
  cubbies:   {x: 2.95, z: -4.7, w: 2.8},
  checkin:   {x: 2.9, z: -3.15, w: 1.6, d: 0.7},
  cocoa:     {x: 3.6, z: -0.65, w: 1.1, d: 0.6},
  camera:    {x: 1.35, z: 1.55},
  windows:   [-2.6, -0.6],
};

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = 0.3) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.tree.x, PLACES.tree.z, 1.15],
    [PLACES.host.x, PLACES.host.z, 0.4], [PLACES.hana.x, PLACES.hana.z, 0.4], [PLACES.nora.x, PLACES.nora.z, 0.38],
    [PLACES.throne.x, PLACES.throne.z, 0.6], [PLACES.sack.x, PLACES.sack.z, 0.35], [PLACES.bin.x, PLACES.bin.z, 0.28],
    [PLACES.camera.x, PLACES.camera.z, 0.32],
    ...PLACES.guests.map(([x, z]) => [x, z, 0.35]),
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.wrapDesk.x, PLACES.wrapDesk.z, PLACES.wrapDesk.w, PLACES.wrapDesk.d),
    box(PLACES.bench.x, PLACES.bench.z, 0.5, 1.0, 0.25),
    box(PLACES.coatDesk.x, PLACES.coatDesk.z, PLACES.coatDesk.w, 0.5, 0.25),
    box(PLACES.table.x, PLACES.table.z, PLACES.table.w, PLACES.table.d),
    box(PLACES.cubbies.x, PLACES.cubbies.z, PLACES.cubbies.w, 0.5, 0.25),
    box(PLACES.checkin.x, PLACES.checkin.z, PLACES.checkin.w, PLACES.checkin.d),
    box(PLACES.cocoa.x, PLACES.cocoa.z, PLACES.cocoa.w, PLACES.cocoa.d, 0.25),
  ],
};

export const CAMERAS = {
  // The photo: Hana seated with the open watch box, Santa beside her with a gloved hand still out, the
  // tree and a frosty window behind, the second parcel half-hidden behind the centrepiece.
  photo: {pos: [-0.1, 1.85, 0.45], target: [-2.1, 1.35, -2.4], fov: 42},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.6, 0.6, -0.8]},
  reveal: {pos: [1.4, 3.0, 1.6]},
};

export const CLUE_TARGETS = {
  watch:      [PLACES.table.x, 1.05, PLACES.table.z],
  card:       [PLACES.table.x - 0.3, 0.95, PLACES.table.z + 0.3],
  parcel:     [PLACES.table.x + 0.65, 1.05, PLACES.table.z - 0.15],
  paper:      [PLACES.table.x - 0.65, 1.0, PLACES.table.z + 0.1],
  checkin:    [PLACES.checkin.x, 1.05, PLACES.checkin.z],
  tote:       [PLACES.bench.x, 0.75, PLACES.bench.z],
  keys:       [PLACES.cocoa.x - 0.35, 1.0, PLACES.cocoa.z],
  valuation:  [PLACES.hooks.x + 0.15, 1.4, PLACES.hooks.z - 0.25],
  collection: [PLACES.camera.x, 1.5, PLACES.camera.z],
};

export const CONTAINERS = ['parcel'];

export const HOST_NPC = 'adrian'; // Adrian Voss is the owner's sculpted model, swapped in for the built-in figure
