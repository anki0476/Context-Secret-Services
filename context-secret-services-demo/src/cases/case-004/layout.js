// Case 004 — Cast as Everyone: the Orpheum Picture House on premiere night.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08. Follows the user's reference.
//
//                          back (z −4.95)
//   ┌──────────────────────────────────┬─────────────┬──────────┐
//   │ LOADING PASSAGE · dispatch desk  │ DRESSING    │ BOOTH    │
//   │ roller door · LX-07 · cases      │ mirror rack │ reels    │
//   ├──────staff door──────────────────┴──door───────┴─window───┤ z −2.2
//   │ LOBBY  display  concession │CORR.│ SCREENING ROOM    stage│
//   │ sofa  posters  promo screen│     │ seats · aisle · table  │
//   └──ticket───entrance──────────┴exit─┴────────────────────────┘ z 2.6
//     marquee "ORPHEUM · TONIGHT: ROBERT VALE" · guests waiting       z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.2};
// The pavement and road out front: the detective can wander onto them.
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: 13.1};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;

export const HALL = {minX: -6.4, maxX: 6.4, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.4};
export const WALLS = [
  [-6.4, -4.95, 6.4, -4.95],                                   // back (tall)
  [-6.4, -4.95, -6.4, 2.6],                                    // west (tall)
  [-6.4, 2.6, -4.6, 2.6], [-2.9, 2.6, -0.8, 2.6], [1.0, 2.6, 6.4, 2.6], // front: lobby entrance x −4.6..−2.9; corridor exit x −0.8..1.0
  [6.4, -4.95, 6.4, 2.6],                                      // east
  [-0.8, -2.2, -0.8, -0.2], [-0.8, 1.5, -0.8, 2.6],            // lobby | corridor, opening z −0.2..1.5
  [1.0, -2.2, 1.0, -0.4], [1.0, 1.3, 1.0, 2.6],                // corridor | screening room, opening z −0.4..1.3
  [-6.4, -2.2, -2.6, -2.2], [-0.9, -2.2, 2.0, -2.2], [3.7, -2.2, 6.4, -2.2], // back rooms: staff door x −2.6..−0.9, backstage door x 2.0..3.7
  [1.6, -4.95, 1.6, -4.3], [1.6, -2.6, 1.6, -2.2],             // passage | dressing, door z −4.3..−2.6
  [4.2, -4.95, 4.2, -4.0],                                     // dressing | booth, door z −4.0..−2.2
];

export const DETECTIVE_START = {x: -3.75, z: 3.7, rotation: Math.PI};

export const PLACES = {
  // people
  host:      {x: -1.95, z: 0.95, rotation: 0.7},        // Robert, in his premiere suit, in the lobby
  celia:     {x: -3.25, z: -0.15, rotation: 0.9},       // event coordinator, by the empty display
  attendant: {x: -2.3, z: -1.7, rotation: 0},           // behind the concession counter
  mira:      {x: 2.55, z: -3.15, rotation: -0.4},       // costume supervisor, in the dressing room
  owen:      {x: 5.5, z: -2.95, rotation: -2.6},        // projectionist, in the booth
  // lobby
  display:   {x: -4.4, z: -0.95},                       // the real exhibition cabinet (fixed base, lock)
  sofa:      {x: -5.75, z: 0.35},
  concession:{x: -2.3, z: -1.0, w: 1.7},
  ticket:    {x: -5.55, z: 1.85},
  promo:     {x: -5.1, z: -2.2},                        // promo screen on the lobby's back wall
  poster:    {x: -1.0, z: -1.2},                        // "TRUST NO ONE. ESPECIALLY HIM." by the corridor
  // screening room
  stage:     {x: 5.65, z: -0.3, w: 1.4, d: 3.4, h: 0.4},
  table:     {x: 5.7, z: -1.15},                        // the spy's handover table (white cloth)
  stand:     {x: 5.45, z: 0.65},                        // staging display stand (wheeled, curtain)
  tripod:    {x: 4.55, z: 1.95},                        // camera rig with its monitor
  lamp:      {x: 4.7, z: -1.95},                        // LX-07B, the lamp still mounted by the stage
  board:     {x: 4.75, z: 1.05},                        // continuity clapper board on a stool
  // dressing room
  mirror:    {x: 2.35, z: -4.75},
  tray:      {x: 2.05, z: -4.55},
  rack:      {x: 3.45, z: -4.55},
  continuity:{x: 4.08, z: -4.55},
  // booth
  projector: {x: 4.95, z: -2.6},
  laptop:    {x: 5.25, z: -4.6},
  monitor:   {x: 6.15, z: -3.7},
  // loading passage
  desk:      {x: -5.3, z: -4.35, w: 1.3, d: 0.6},
  lx07:      {x: -3.4, z: -3.9},
  roller:    {x: -0.2, z: -4.95},
  cases:     {x: 0.75, z: -4.45},
  // outside
  exitStep:  {x: 0.1, z: 2.95},
  bin:       {x: 1.55, z: 3.15},
  guests:    [[-5.7, 3.55, 2.6], [-5.05, 4.0, 3.0], [-1.95, 3.6, -2.7], [-1.35, 4.05, 3.3], [2.6, 3.7, 2.9], [3.45, 4.0, -2.6], [4.9, 3.6, 2.8]],
};

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = pad) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.42], [PLACES.celia.x, PLACES.celia.z, 0.4], [PLACES.mira.x, PLACES.mira.z, 0.38], [PLACES.owen.x, PLACES.owen.z, 0.36],
    [PLACES.tripod.x, PLACES.tripod.z, 0.32], [PLACES.bin.x, PLACES.bin.z, 0.3],
    ...PLACES.guests.map(([x, z]) => [x, z, 0.35]),
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.display.x, PLACES.display.z, 0.8, 0.8, 0.35),
    box(PLACES.sofa.x, PLACES.sofa.z, 0.7, 1.6, 0.3),
    box(PLACES.concession.x, PLACES.concession.z, 1.7, 0.6, 0.3),
    box(PLACES.ticket.x, PLACES.ticket.z, 1.0, 0.5, 0.3),
    box(PLACES.stage.x, PLACES.stage.z, 1.4, 3.4, 0.25),
    box(3.0, -1.0, 2.1, 1.6, 0.25),   // seats, south block
    box(3.0, 1.5, 2.1, 1.2, 0.25),    // seats, north block (centre aisle z ≈ 0.05..0.65)
    box(PLACES.mirror.x, PLACES.mirror.z, 1.2, 0.5, 0.3),
    box(PLACES.rack.x, PLACES.rack.z, 1.1, 0.5, 0.3),
    box(PLACES.laptop.x, PLACES.laptop.z, 1.0, 0.5, 0.3),
    box(PLACES.monitor.x, PLACES.monitor.z, 0.4, 0.9, 0.25),
    box(PLACES.desk.x, PLACES.desk.z, PLACES.desk.w, PLACES.desk.d, 0.3),
    box(PLACES.lx07.x, PLACES.lx07.z, 1.1, 0.7, 0.3),
    box(PLACES.cases.x, PLACES.cases.z, 1.0, 0.6, 0.3),
  ],
};

export const CAMERAS = {
  // THE EXIT: Robert in the burglar's coat on the little stage, the necklace going inside his coat.
  photo: {pos: [2.9, 2.45, 1.55], target: [5.3, 1.95, 0.15], fov: 40},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.4, 0.6, -0.6]},
  reveal: {pos: [1.9, 3.0, 2.0]},
  // The two smaller front-page photos (rendered from the same set): THE HANDOVER, THE OPEN DISPLAY.
  extras: [
    {stage: 'spy', pos: [3.55, 2.5, -0.3], target: [5.9, 2.0, -1.15], fov: 34},
    {stage: 'bat', pos: [3.3, 2.45, 2.25], target: [5.7, 2.0, 0.85], fov: 40},
  ],
  // The full production frame: the same shot, uncropped.
  full: {pos: [2.25, 2.6, 0.75], target: [5.3, 1.25, 0.1], fov: 58},
};

export const CLUE_TARGETS = {
  frame:      [PLACES.tripod.x, 1.6, PLACES.tripod.z],
  stands:     [PLACES.stand.x, 1.0, PLACES.stand.z],
  clasp:      [PLACES.tray.x, 1.0, PLACES.tray.z],
  continuity: [PLACES.continuity.x, 1.6, PLACES.continuity.z],
  schedule:   [PLACES.laptop.x, 1.0, PLACES.laptop.z],
  check:      [PLACES.display.x, 1.3, PLACES.display.z],
  dispatch:   [PLACES.desk.x, 1.0, PLACES.desk.z],
  rehearsal:  [PLACES.monitor.x, 1.4, PLACES.monitor.z],
  case:       [PLACES.lx07.x, 1.0, PLACES.lx07.z],
};

export const CONTAINERS = ['lx07'];

export const HOST_NPC = 'robertCasual'; // Robert as himself (the owner's model), swapped in for the built-in figure
