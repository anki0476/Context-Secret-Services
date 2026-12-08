// Case 002 — The Last Safe: Ashgrove Labs on demonstration night, after the press have gone quiet.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//                                        back (z −4.95)
//   ┌ PRESENTATION HALL ─────────────────────┬ DIRECTOR'S MEZZANINE (raised) ┬ WORKING LAB ────────────────┐
//   │ stage · curved screen · podium   demo  │ control station up top        │ rack · workstation · repair  │
//   │ floor box under the screen    terminal │═ cabinet B · keypad · sensor ═│ stairs   bench   (Felix)      │
//   │ controller                             glass                                                         │
//   │ rows of chairs (visitor badges)        partition   return dock (Anika)                dispatch hatch  │
//   │                                        │                              Gideon         trolley         │
//   │ Tess's press table · refreshments      door                                          dispatch kiosk  │
//   └──────────── hall entrance ─────────────┴───────────────── lab entrance ─────────── security desk ────┘ z 2.6
//     the forecourt: planters, the lab sign                                                                z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
// The road in front (streetkit's street(): pavement from KERB, road RZ0..RZ1, far pavement, then the campus at CZ).
// The detective can walk all of it, kerb to the far pavement, between these x limits.
export const KERB = LOT.maxZ + 0.3, RZ0 = KERB + 1.1 + 0.1, RZ1 = RZ0 + 5.6, CZ = RZ1 + 1.9;
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: CZ - 0.45};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.15};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;
export const HIDE_HOST_IN_PHOTO = true; // the photo shows Anika at the cabinet (a posed copy); the real Anika waits by the dock

export const HALL = {minX: -6.4, maxX: 6.4, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.6};
export const GLASS_X = -1.0;                                   // the glass partition between hall and lab
export const MEZZ = {x0: GLASS_X, x1: 2.0, z0: -4.95, z1: -3.4, y: 1.75};
export const STAIRS = {x0: 2.05, x1: 2.65, z0: -3.4, z1: -1.5};
// Tap-to-walk over the stairs: the route finder only knows the floor, so a tap up top walks to the foot, climbs to the
// landing, then on. `upper` is the mezzanine and its landing; `flight` the stairs themselves.
export const STAIRWAYS = [{foot: {x: 2.35, z: -0.95}, top: {x: 2.35, z: -3.85}, upper: [GLASS_X + 0.1, 2.6, -4.85, -3.5], flight: [2.05, 2.65, -3.4, -1.5]}];
export const STAGE = {x0: -6.4, x1: -3.0, z0: -4.95, z1: -3.3, h: 0.32};
export const DOORS = {hall: [-4.4, -2.6], lab: [2.2, 3.9], glass: [0.2, 1.9]};
export const WALLS = [
  [-6.4, -4.95, 6.4, -4.95],                                              // back (tall)
  [-6.4, -4.95, -6.4, 2.6],                                               // west (tall)
  [6.4, -4.95, 6.4, 2.6],                                                 // east (the dispatch hatch is in it)
  [-6.4, 2.6, DOORS.hall[0], 2.6], [DOORS.hall[1], 2.6, DOORS.lab[0], 2.6], [DOORS.lab[1], 2.6, 6.4, 2.6], // front
  [GLASS_X, MEZZ.z1, GLASS_X, DOORS.glass[0]], [GLASS_X, DOORS.glass[1], GLASS_X, 2.6], // glass partition, door in it
  [GLASS_X, MEZZ.z1, MEZZ.x1, MEZZ.z1],                                   // under the mezzanine: a solid wall
];
export const GLASS_WALLS = [6, 7]; // indices in WALLS drawn as glass

export const DETECTIVE_START = {x: -0.5, z: 3.8, rotation: Math.PI};

export const PLACES = {
  host:      {x: 1.55, z: -0.5, rotation: -1.9},    // Anika, by the return dock, waiting to be believed
  gideon:    {x: 4.75, z: -1.25, rotation: -1.2},   // the director, near the dispatch hatch
  felix:      {x: 3.55, z: -3.05, rotation: 0.35},   // the security engineer, by his bench
  tess:      {x: -4.55, z: 1.95, rotation: 0.7},    // the journalist, at the press table
  // presentation hall
  screen:    {x: -4.7, w: 3.1},                     // the curved screen on the back wall
  podium:    {x: -3.85, z: -3.95},
  floorbox:  {x: -4.7, z: -3.1},                    // the floor box under the screen: every cable in the hall
  terminal:  {x: -2.2, z: -4.35},                   // the demonstration terminal (the AI's action history)
  controller:{x: -5.75, z: -2.7},                   // presentation controller + the taped run sheet
  rows:      [-1.8, -0.75, 0.3],                     // chair rows (z); seats at x −5.3 … −3.5
  seats:     [-5.3, -4.7, -4.1, -3.5],
  press:     {x: -5.6, z: 1.75, w: 1.2, d: 0.55},   // Tess's press table: camera, laptop
  refresh:   {x: -2.05, z: 1.0, w: 0.55, d: 1.3},   // empty champagne glasses, along the glass
  // lab
  cabinet:   {x: -0.45, z: -3.05, w: 0.85, d: 0.55},// security cabinet B, glass-fronted, open
  keypad:    {x: 0.35, z: -3.32},                   // its access controller
  sensor:    {x: 0.95, z: -3.32},                   // its sensor panel
  dock:      {x: 0.4, z: -0.9, w: 1.2, d: 0.6},     // the return dock on a lab desk
  rack:      {x: 3.0, z: -4.5},
  station:   {x: 4.25, z: -4.45, w: 1.4, d: 0.6},   // lab workstation
  bench:     {x: 5.65, z: -4.45, w: 1.2, d: 0.6},   // Felix's repair bench
  hatch:     {x: 6.4, z: -1.6},                     // the dispatch hatch, in the east wall
  trolley:   {x: 5.7, z: -0.35},
  kiosk:     {x: 6.25, z: 0.6},                     // the dispatch terminal
  secdesk:   {x: 5.0, z: 1.75, w: 1.4, d: 0.6},     // security desk
};

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = 0.3) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    ...['host', 'gideon', 'felix', 'tess'].map(k => [PLACES[k].x, PLACES[k].z, 0.38]),
    [-5.9, 3.9, 0.45], [5.9, 3.9, 0.45],             // forecourt planters
    // out on the street (drawn in environment.js): lamp posts, the lawn trees by the pavement, the kerbside bollards
    [-4.6, KERB + 0.6, 0.3], [5.2, KERB + 0.6, 0.3], [-4.0, RZ1 + 0.4, 0.3], [12.5, RZ1 + 0.4, 0.3],
    [-7.0, 4.3, 0.42], [7.0, 4.2, 0.42],
    ...[-6.2, -3.1, 1.55, 3.1, 4.65, 6.2].map(x => [x, KERB + 0.28, 0.25]),
  ],
  rectangles: [
    ...wallRects,
    [STAGE.x0, STAGE.x1 + 0.3, STAGE.z0, STAGE.z1 + 0.3],                       // the stage
    [MEZZ.x0, STAIRS.x1 + 0.3, MEZZ.z0, MEZZ.z1],                               // under the mezzanine and its landing (covers every edge, so the cat can't step off)
    [STAIRS.x0 - 0.3, STAIRS.x1 + 0.3, STAIRS.z0 - 0.3, STAIRS.z1 + 0.3],        // the stairs
    box(PLACES.terminal.x, PLACES.terminal.z, 0.9, 0.6),
    box(PLACES.controller.x, PLACES.controller.z, 0.8, 0.5, 0.2),
    ...PLACES.rows.map(z => [-5.7, -3.2, z - 0.38, z + 0.38]),                 // chair rows
    box(PLACES.press.x, PLACES.press.z, PLACES.press.w, PLACES.press.d, 0.2),
    box(PLACES.refresh.x, PLACES.refresh.z, PLACES.refresh.w, PLACES.refresh.d, 0.2),
    box(PLACES.cabinet.x, PLACES.cabinet.z, PLACES.cabinet.w, PLACES.cabinet.d, 0.2),
    box(PLACES.dock.x, PLACES.dock.z, PLACES.dock.w, PLACES.dock.d, 0.2),
    box(PLACES.rack.x, PLACES.rack.z, 0.7, 0.7, 0.2),
    box(PLACES.station.x, PLACES.station.z, PLACES.station.w, PLACES.station.d, 0.2),
    box(PLACES.bench.x, PLACES.bench.z, PLACES.bench.w, PLACES.bench.d, 0.2),
    box(PLACES.trolley.x, PLACES.trolley.z, 0.8, 0.5, 0.2),
    box(PLACES.secdesk.x, PLACES.secdesk.z, PLACES.secdesk.w, PLACES.secdesk.d, 0.2),
    [-1.7, 1.7, 3.9, 4.6],                                                       // the ASHGROVE LABS sign at the forecourt's edge
    [-12.9, -9.5, 3.85, 4.5],                                                    // the data centre's sign
    [10.0, 11.6, 2.4, 6.1],                                                      // the van at Building 2's bay
  ],
};

export const CAMERAS = {
  // The photograph, from the audience: Anika at the open cabinet behind the glass, the drive in her hand; on the
  // big screen behind and to the left, ARCHIVE UNLOCKED.
  photo: {pos: [-2.65, 1.7, 2.3], target: [-2.6, 1.4, -2.7], fov: 38},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.4, 0.6, -0.6]},
  reveal: {pos: [-2.6, 5.2, 5.4]},
};

export const CLUE_TARGETS = {
  route:      [PLACES.floorbox.x, 0.4, PLACES.floorbox.z],
  actions:    [PLACES.terminal.x, 1.1, PLACES.terminal.z + 0.2],
  cue:        [PLACES.controller.x, 1.1, PLACES.controller.z],
  burst:      [PLACES.press.x - 0.3, 1.0, PLACES.press.z],
  reflection: [PLACES.press.x + 0.3, 1.0, PLACES.press.z],
  cabinet:    [PLACES.cabinet.x, 1.3, PLACES.cabinet.z + 0.3],
  cablog:     [PLACES.keypad.x, 1.4, PLACES.keypad.z + 0.1],
  bypass:     [PLACES.sensor.x, 1.4, PLACES.sensor.z + 0.1],
  dock:       [PLACES.dock.x, 1.0, PLACES.dock.z],
  ticket:     [PLACES.bench.x, 1.0, PLACES.bench.z],
  pouch:      [PLACES.hatch.x - 0.3, 1.2, PLACES.hatch.z],
  booking:    [PLACES.kiosk.x - 0.15, 1.4, PLACES.kiosk.z],
};

export const CONTAINERS = [];
