// Case 004 — Round Seven (folder case-002): Palm Hollow, Unit 4. A cut-away single-storey bungalow.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//            back wall (z −4.95)
//   ┌──────────────┬──────────────────┬──────────────┐
//   │ KITCHEN      │ LIVING ROOM      │ BACK YARD    │
//   │ fridge sink  │      sofa        │  bed  palm   │
//   │   Dee        │   coffee table   │ back  pool   │
//   ├──door──┬─────┤                  door    jugs   │
//   │BATHROOM│ hall│   prop box       │       saw    │
//   └────────┴─────┴──front door──────┴───gate───────┘ z 0.6
//   │ DRIVEWAY: car (trunk faces the path)  path  mailbox  palm │  z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.45, maxZ: 4.2};
// The pavement and road out front: the detective can wander onto them.
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: 13.3};

// House shell and interior walls: [x0, z0, x1, z1] centre-lines (axis-aligned), thickness 0.2.
export const HOUSE = {minX: -6.6, maxX: 2.6, minZ: -4.95, maxZ: 0.6, wallH: 1.25, backWallH: 3.4};
export const WALLS = [
  // front wall with the front door gap (x 0.0..1.6)
  [-6.6, 0.6, 0.0, 0.6], [1.6, 0.6, 2.6, 0.6],
  // right wall with the back door gap (z −2.8..−1.2)
  [2.6, -4.95, 2.6, -2.8], [2.6, -1.2, 2.6, 0.6],
  // kitchen | living partition (open towards the front)
  [-2.0, -4.95, -2.0, -2.2],
  // bathroom: north wall with door to the kitchen (x −5.6..−4.2), east wall
  [-6.6, -1.4, -5.6, -1.4], [-4.2, -1.4, -3.8, -1.4], [-3.8, -1.4, -3.8, 0.6],
];
export const FENCE = [[2.6, 0.6, 4.0, 0.6], [5.6, 0.6, 6.6, 0.6]]; // yard fence with a gate

// Characters at true size against this house (cat about 1.66 m with ears, Dee about 1.56 m).
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;   // about 1.9 m

export const DETECTIVE_START = {x: 1.9, z: 3.0, rotation: Math.PI};

export const PLACES = {
  fridge:   {x: -5.95, z: -4.45},
  counter:  {x: -3.9, z: -4.5, w: 3.0, d: 0.9, h: 1.28},
  sink:     {x: -4.6, z: -4.5},
  toolbox:  {x: -5.25, z: -3.25},
  landlord: {x: -5.7, z: -2.2, rotation: 0.9},        // Mr Varga, the landlord, by his toolbox (he took the photo)
  host:     {x: -4.05, z: -1.98, rotation: 2.62},  // Dee, facing the sink (and the photo)
  sofa:     {x: 0.3, z: -4.35, w: 2.4, d: 0.9},
  coffee:   {x: 0.3, z: -2.4},
  propBox:  {x: -1.2, z: -0.4},
  tub:      {x: -5.05, z: 0.25},
  toilet:   {x: -6.25, z: -0.95},
  puddle:   {x: -5.25, z: -0.6},
  mop:      {x: -4.45, z: -0.6},
  bin:      {x: -6.05, z: -0.15},
  bed:      {x: 4.8, z: -3.4, w: 2.0, d: 1.05},
  tray:     {x: 3.25, z: -3.5},
  pool:     {x: 4.7, z: -1.05, r: 0.8},
  jugs:     {x: 6.05, z: -1.7},
  saw:      {x: 6.0, z: -0.15},
  car:      {x: -3.35, z: 2.75, len: 3.0, wid: 1.5, s: 1.45},   // authored at len×wid, drawn ×s; trunk at the +x end
  trunk:    {x: -0.45, z: 2.75},
  mailbox:  {x: 2.4, z: 4.05},
  palm:     {x: 5.85, z: 3.7},
};

const pad = 0.45;
const wallRects = [...WALLS, ...FENCE].map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.5],
    [PLACES.landlord.x, PLACES.landlord.z, 0.38],
    [PLACES.pool.x, PLACES.pool.z, PLACES.pool.r + pad],
    [PLACES.toilet.x, PLACES.toilet.z, 0.6],
    [PLACES.palm.x, PLACES.palm.z, 0.7],
  ],
  rectangles: [
    ...wallRects,
    [-6.6, -2.05, -5.4, -3.6],      // fridge + kitchen counter
    [-1.35, 1.95, -5.4, -3.45],     // sofa
    [-0.6, 1.2, -3.0, -1.8],        // coffee table
    [-1.95, -0.45, -1.15, 0.35],    // escape-room prop box
    [-6.4, -3.75, -0.15, 1.15],     // bathtub
    [3.35, 6.3, -4.45, -2.4],       // half-dug bed and soil mound
    [-5.95, -0.75, 1.25, 4.25],     // car (4.35 × 2.2 drawn)
  ],
};

export const CAMERAS = {
  // The landlord's phone shot from the counter: the finger on the floor, Dee over it, the red puddle behind.
  photo: {pos: [-2.55, 2.75, -4.3], target: [-4.9, 0.62, -1.6], fov: 38},
  home: {pos: [12.5, 13.2, 16.5], target: [0, 0.6, -0.4]},
  // Photo reveal pulls back to here: high over the front garden, looking into the cut-away house.
  reveal: {pos: [2.25, 3.25, -1.25]},  // pull back inside the house, under the roof, across every room
};

export const CLUE_TARGETS = {
  tag:       [PLACES.sink.x, 0.65, PLACES.sink.z + 0.25],
  chat:      [0.0, 1.0, -4.25],
  discharge: [PLACES.fridge.x, 2.1, PLACES.fridge.z + 0.45],
  dye:       [PLACES.bin.x, 0.6, PLACES.bin.z],
  seedlings: [PLACES.tray.x, 0.5, PLACES.tray.z],
};

export const CONTAINERS = ['sink-trap', 'prop-box'];

export const HOST_NPC = 'dee'; // Dee is the owner's sculpted model, swapped in for the built-in tenant
