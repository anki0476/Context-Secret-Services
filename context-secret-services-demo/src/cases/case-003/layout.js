// Case 003 — While You Were Out Partying: the Eastgate community hall and its court, at dusk.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//                      back (z −4.95)
//   ┌────────────────────────┬───────────┬──────────────┐
//   │ COURT (fenced)  hoop   │ SERVICE   │ OFFICE       │
//   │                        │ BAY  roll │ desk  lamp   │
//   │  bench+duffel          │ trolley   door──────────│
//   │                        ├──open─────┤ HALL         │
//   │    cracked concrete    │ FOYER     │  tables stage│
//   │ phone+speaker bench    │ bench kit open   DJ      │
//   └──fence──gate─────ball──┴─door──────┴──────────────┘ z 2.4
//     street side: landing (Eli), bin, path, hedges           z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.2};
// The pavement and road out front: the detective can wander onto them.
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: 13.1};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;

export const HALL = {minX: -0.2, maxX: 6.6, minZ: -4.95, maxZ: 2.4, wallH: 1.25, backWallH: 3.4};
export const COURT = {minX: -6.4, maxX: -0.2, minZ: -4.6, maxZ: 2.4};
// [x0, z0, x1, z1] wall centre-lines, thickness 0.2.
export const WALLS = [
  [-0.2, -4.95, 6.6, -4.95],                 // back (tall)
  [-0.2, -4.95, -0.2, 2.4],                  // west, shared with the court (tall)
  [-0.2, 2.4, 0.1, 2.4], [1.7, 2.4, 6.6, 2.4],   // front, side entrance x 0.1..1.7
  [6.6, -4.95, 6.6, 2.4],                    // east
  [-0.2, -1.4, 0.4, -1.4], [2.4, -1.4, 2.8, -1.4], // bay | foyer, opening x 0.4..2.4
  [2.8, -4.95, 2.8, -4.3],                   // bay | office, door z −4.3..−2.6
  [2.8, -2.6, 2.8, -0.6], [2.8, 1.6, 2.8, 2.4],    // bay/foyer | hall, opening z −0.6..1.6
  [2.8, -2.0, 6.6, -2.0],                    // office | hall
];
// Court fence: back, left, and front with a gate at x −3.0..−1.2.
export const FENCE = [[-6.4, -4.6, -0.2, -4.6], [-6.4, -4.6, -6.4, 2.4], [-6.4, 2.4, -3.0, 2.4], [-1.2, 2.4, -0.2, 2.4]];

export const DETECTIVE_START = {x: 0.9, z: 3.85, rotation: Math.PI};

// Eli is the owner's sculpted basketball player (with the wrist brace), swapped in for the built-in hooper.
export const HOST_NPC = 'eli';

export const PLACES = {
  host:      {x: 1.85, z: 3.05, rotation: 0.5},     // Eli on the side-entrance landing
  hoop:      {x: -3.3, z: -4.35},
  courtBench:{x: -1.6, z: -3.95, w: 1.6},           // duffel bag and worn shoes
  phoneBench:{x: -4.6, z: 1.85, w: 1.7},            // tripod phone and speaker
  tripod:    {x: -5.75, z: 1.55},
  ball:      {x: -0.05, z: 2.72},                   // resting against the fence corner, pavement side
  estimate:  {x: -4.1, z: 2.5},                     // repair estimate on the fence, street side
  foyerBench:{x: 0.22, z: 0.35, d: 1.5},
  aidCabinet:{x: 0.0, z: 0.35},
  foyerBin:  {x: 2.45, z: -0.95},
  trolley:   {x: 1.15, z: -3.3},
  tables:    {x: 0.05, z: -3.0},                   // folded tables against the west wall
  roller:    {x: 1.3, z: -4.95},
  clipboard: {x: 2.68, z: -2.2},                   // on the bay wall beside the trolley
  spk1:      {x: 1.95, z: -4.5},
  desk:      {x: 4.7, z: -4.25},
  officeChair:{x: 4.7, z: -3.5},
  cork:      {x: 3.4, z: -4.85},
  refresh:   {x: 3.55, z: 1.85, w: 1.3},            // refreshments table (Nadia's phone)
  stage:     {x: 5.85, z: -0.4, w: 1.3, d: 2.8},
  dj:        {x: 5.85, z: 0.5},
  table1:    {x: 4.05, z: -1.05},
  banner:    {x: 3.95, z: -1.9},
  landingBin:{x: 2.75, z: 3.2},
  lamp1:     {x: -6.25, z: -4.45}, lamp2: {x: -6.25, z: 2.25},
  // the other three, waiting while departures are paused
  mara:      {x: 5.55, z: -2.9, rotation: -2.5},          // organizer, in her office
  leon:      {x: 6.05, z: 0.45, y: 0.46, rotation: -1.6},  // DJ, behind the booth onstage
  nadia:     {x: 4.3, z: 0.75, rotation: -2.2},            // volunteer, in the hall
  photoWall: {x: 5.75, z: -1.9},                           // screen on the office | hall wall, looping volunteer uploads
  wheels:    {x: 2.15, z: -2.75},
};

const pad = 0.45;
const wallRects = [...WALLS, ...FENCE].map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = pad) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.45],
    [PLACES.hoop.x, PLACES.hoop.z, 0.4],
    [PLACES.tripod.x, PLACES.tripod.z, 0.35],
    [PLACES.landingBin.x, PLACES.landingBin.z, 0.35],
    [PLACES.lamp2.x, PLACES.lamp2.z, 0.3],
    [PLACES.mara.x, PLACES.mara.z, 0.4],
    [PLACES.nadia.x, PLACES.nadia.z, 0.38],
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.courtBench.x, PLACES.courtBench.z, 1.6, 0.45),
    box(PLACES.phoneBench.x, PLACES.phoneBench.z, 1.7, 0.45),
    box(PLACES.foyerBench.x, PLACES.foyerBench.z, 0.45, 1.5),
    box(PLACES.trolley.x, PLACES.trolley.z, 1.1, 0.7),
    box(PLACES.desk.x, PLACES.desk.z, 1.6, 0.75),
    // hall furniture uses a tighter margin so the room stays walkable
    box(PLACES.refresh.x, PLACES.refresh.z, 1.3, 0.55, 0.25),
    box(PLACES.stage.x, PLACES.stage.z, 1.3, 2.8, 0.25),
    box(PLACES.table1.x, PLACES.table1.z, 1.1, 0.6, 0.25),
  ],
};

export const CAMERAS = {
  // The phone shot from the pavement: Eli in front of the side entrance with a dark case,
  // the court fence and a basketball behind him, party light spilling from the doorway.
  photo: {pos: [4.3, 1.85, 6.0], target: [0.6, 1.25, 2.3], fov: 38},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.9, 0.6, -0.5]},
  reveal: {pos: [6.2, 4.8, 9.6]},
};

export const CLUE_TARGETS = {
  speaker:   [PLACES.phoneBench.x + 0.3, 0.85, PLACES.phoneBench.z],
  stream:    [PLACES.tripod.x, 1.5, PLACES.tripod.z],
  kit:       [PLACES.foyerBench.x, 0.75, PLACES.foyerBench.z - 0.3],
  treatment: [PLACES.aidCabinet.x + 0.25, 1.75, PLACES.aidCabinet.z + 0.1],
  photo:     [PLACES.refresh.x + 0.38, 0.95, PLACES.refresh.z],
  wheels:    [PLACES.wheels.x, 0.2, PLACES.wheels.z],
  case:      [PLACES.trolley.x, 1.05, PLACES.trolley.z],
  pickup:    [PLACES.clipboard.x - 0.05, 1.55, PLACES.clipboard.z],
  video:     [PLACES.photoWall.x, 2.0, PLACES.photoWall.z],
};

export const CONTAINERS = ['flight-case'];
