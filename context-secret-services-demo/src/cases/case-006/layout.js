// Case 006 — The Second Gloom: fan night at the Orpheum, after the user's reference.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//                                back (z −4.95)
//   ┌ LOADING BAY (outdoor) ┬ PROJECTION CORRIDOR ┬ BOOTH ──────┬ DRESSING ─┐
//   │ lockers  trolley      door   spill   cam     │ projector   │ mirror    │
//   │ transit locker        hatch  STAFF ONLY ─────┤ archive  AV │ rack  bust│
//   ├───────────────────────┴──staff door──────────┴──window─────┴─backstage─┤ z −2.4
//   │ LOBBY  fan-theory wall · ticket desk │CORR.│ SCREENING  seats   stage │
//   │ refreshments  manager                │     │ aisle · camera · screen  │
//   └──ticket──entrance──────────────────────┴exit─┴──────────────────────────┘ z 2.6
//     wet street · rope stanchions · fans waiting                          z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.2};
// The pavement and road out front: the detective can wander onto them.
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: 12.9};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;
export const HIDE_HOST_IN_PHOTO = true; // Leon is the masked figure; he can't also stand in the background

export const HALL = {minX: -6.4, maxX: 6.4, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.4};
export const BAY = {minX: -6.4, maxX: -2.4, minZ: -4.95, maxZ: -2.4};   // outdoor loading bay (no roof)
export const WALLS = [
  [-6.4, -4.95, 6.4, -4.95],                                    // back (tall; brick behind the bay)
  [-6.4, -4.95, -6.4, 2.6],                                     // west (tall)
  [-6.4, 2.6, -4.6, 2.6], [-2.9, 2.6, -0.8, 2.6], [1.0, 2.6, 6.4, 2.6], // front: entrance x −4.6..−2.9, side exit x −0.8..1.0
  [6.4, -4.95, 6.4, 2.6],                                       // east
  [-2.4, -4.95, -2.4, -4.5], [-2.4, -2.7, -2.4, -2.4],          // corridor | loading bay: service door z −4.5..−2.7 (hatch beside it)
  [-6.4, -2.4, -2.3, -2.4], [-0.7, -2.4, 4.6, -2.4], [6.2, -2.4, 6.4, -2.4], // lobby | bay, staff door x −2.3..−0.7, backstage door x 4.6..6.2
  [1.6, -4.95, 1.6, -4.4],                                      // corridor | booth, door z −4.4..−2.4 ("PROJECTION — STAFF ONLY")
  [4.2, -4.95, 4.2, -2.4],                                      // booth | dressing
  [-0.8, -2.4, -0.8, -0.2], [-0.8, 1.5, -0.8, 2.6],             // lobby | side corridor
  [1.0, -2.4, 1.0, -0.4], [1.0, 1.3, 1.0, 2.6],                 // side corridor | screening room
];

export const DETECTIVE_START = {x: -3.75, z: 3.7, rotation: Math.PI};

export const PLACES = {
  host:      {x: 3.5, z: -3.45, rotation: -2.0},           // Leon, the AV technician, "helping" in the booth
  dana:      {x: -3.15, z: 0.35, rotation: 0.9},           // the organizer, at the ticket desk
  manager:   {x: -5.55, z: 1.75, rotation: 0.6},           // the cinema manager, by the entrance
  cal:       {x: 5.35, z: -0.75, rotation: -1.7, y: 0.4},   // performer A (shoulder plates), onstage
  jonah:     {x: 5.4, z: 0.75, rotation: -1.5, y: 0.4},    // performer B (stitched repair), at the mic
  // lobby
  desk:      {x: -4.2, z: 0.55},                           // round ticket desk: laptop, CCTV monitor
  theory:    {x: -6.25, z: -0.6},                          // "WHO'S BEHIND THE MASK?" wall
  snacks:    {x: -1.85, z: 1.75, w: 1.4},
  ropes:     {x: -3.75, z: 3.1},
  // screening room
  stage:     {x: 5.65, z: 0.1, w: 1.4, d: 2.6, h: 0.4},
  tripod:    {x: 4.55, z: 1.95},                           // rehearsal camera
  // corridor
  spill:     {x: 0.9, z: -3.5},                            // cleaning powder by the booth door
  hatch:     {x: -2.3, z: -2.75},                          // the service hatch beside the bay door
  secCam:    {x: -1.95, z: -4.8},
  mop:       {x: -0.6, z: -4.55},
  // booth
  projector: {x: 2.9, z: -2.75},
  archive:   {x: 2.05, z: -4.6},                           // archive cabinet (empty slot)
  av:        {x: 3.75, z: -4.6},                           // AV cupboard
  // dressing
  mirror:    {x: 5.25, z: -4.7},
  rack:      {x: 6.05, z: -3.7},
  bust:      {x: 4.7, z: -4.35},
  // loading bay
  locker:    {x: -5.55, z: -4.45},                         // transit locker (a container)
  lockers:   {x: -4.4, z: -4.6},
  trolley:   {x: -4.9, z: -3.0},
  loadCam:   {x: -6.2, z: -3.2},
  fans:      [[-5.75, 3.6, 2.6], [-1.9, 3.65, -2.6], [2.6, 3.7, 2.9]], // background extras: at most 3 per case
};

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = 0.3) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.38], [PLACES.dana.x, PLACES.dana.z, 0.38], [PLACES.manager.x, PLACES.manager.z, 0.38],
    [PLACES.desk.x, PLACES.desk.z, 0.75], [PLACES.tripod.x, PLACES.tripod.z, 0.32], [PLACES.bust.x, PLACES.bust.z, 0.3],
    ...PLACES.fans.map(([x, z]) => [x, z, 0.35]),
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.snacks.x, PLACES.snacks.z, PLACES.snacks.w, 0.55, 0.25),
    box(PLACES.stage.x, PLACES.stage.z, 1.4, 2.6, 0.25),
    box(3.0, -1.1, 2.1, 1.5, 0.25), box(3.0, 1.5, 2.1, 1.2, 0.25),   // seats (aisle z ≈ 0..0.6)
    box(PLACES.projector.x, PLACES.projector.z, 0.6, 0.5, 0.25),
    box(PLACES.archive.x, PLACES.archive.z, 0.8, 0.5, 0.25), box(PLACES.av.x, PLACES.av.z, 0.8, 0.5, 0.25),
    box(PLACES.mirror.x, PLACES.mirror.z, 1.0, 0.5, 0.25), box(PLACES.rack.x, PLACES.rack.z, 0.5, 1.1, 0.25),
    box(PLACES.locker.x, PLACES.locker.z, 0.9, 0.6, 0.25), box(PLACES.lockers.x, PLACES.lockers.z, 1.0, 0.5, 0.25),
    box(PLACES.trolley.x, PLACES.trolley.z, 0.9, 0.6, 0.25),
  ],
};

export const CAMERAS = {
  // The security camera's frame: the masked figure leaving down the corridor with a silver case, the door
  // marked PROJECTION — STAFF ONLY open behind them, eye slits pale blue under the corridor lights.
  photo: {pos: [-2.05, 2.85, -3.0], target: [0.7, 1.25, -3.7], fov: 48},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.4, 0.6, -0.6]},
  reveal: {pos: [-1.2, 3.0, -2.7]},
};

export const CLUE_TARGETS = {
  rehearsal: [PLACES.tripod.x, 1.6, PLACES.tripod.z],
  foyer:     [PLACES.desk.x - 0.35, 1.4, PLACES.desk.z - 0.2],
  messages:  [PLACES.desk.x + 0.35, 1.1, PLACES.desk.z + 0.1],
  eyes:      [PLACES.bust.x, 1.5, PLACES.bust.z],
  costumes:  [PLACES.rack.x - 0.2, 1.4, PLACES.rack.z - 0.35],
  cloak:     [PLACES.rack.x - 0.2, 1.2, PLACES.rack.z + 0.4],
  avcase:    [PLACES.av.x, 1.2, PLACES.av.z],
  route:     [PLACES.hatch.x, 1.2, PLACES.hatch.z],
  locker:    [PLACES.locker.x, 1.0, PLACES.locker.z],
  loadcam:   [PLACES.loadCam.x, 2.0, PLACES.loadCam.z],
};

export const CONTAINERS = ['locker'];

export const HOST_NPC = 'leonTech'; // Leon Mercer is the owner's sculpted model, swapped in for the built-in figure
