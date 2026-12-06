// Case 008 — My Audio Twin Has My Alibi: Second Spin Records on a rainy night, the evening before Lyra's launch.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08. (The script’s upstairs listening room is the// back room here; the café that filmed the shop front is across the street.)
//
//                                   back (z −4.95)
//   ┌ LISTENING ROOM ──────────────────────┬ BACK OFFICE ─────┬ SERVICE CORRIDOR ┐
//   │ speakers · sofa · venue tablet · desk│ printer · CCTV   door                │
//   │ Lyra                                door  monitor      │  service camera   │
//   ├──────────door────────────────────────┴──────────────────┤                   │ z −1.4
//   │ SHOP FLOOR: record bins · counter (work-order book,      staff  collection   │
//   │ laptop, Theo's phone) · test bench · window screen        door   cabinet      │
//   │ Wren                                  Victor                  receipt        │
//   └─window──────────── front door ───────────────────────────┴── service exit ──┘ z 2.6
//     wet pavement · awning · Theo (photo spot)                                       z 4.75
//     … the street, and the café across it
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.15};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;
export const HIDE_HOST_IN_PHOTO = false; // Theo is in the photograph

export const HALL = {minX: -6.4, maxX: 6.4, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.4};
export const MIDZ = -1.4, OFFICE_X = 1.0, CORRIDOR_X = 3.6;
export const WALLS = [
  [-6.4, -4.95, 6.4, -4.95],                                     // back (tall)
  [-6.4, -4.95, -6.4, 2.6],                                      // west (tall)
  [6.4, -4.95, 6.4, 2.6],                                        // east
  [-6.4, 2.6, -1.8, 2.6], [0.0, 2.6, 4.6, 2.6], [5.6, 2.6, 6.4, 2.6], // front: shop door x −1.8..0, service exit x 4.6..5.6
  [-6.4, MIDZ, -2.5, MIDZ], [-0.8, MIDZ, CORRIDOR_X, MIDZ],      // listening room | shop, door x −2.5..−0.8
  [OFFICE_X, -4.95, OFFICE_X, -3.6], [OFFICE_X, -1.9, OFFICE_X, MIDZ], // listening room | office, door z −3.6..−1.9
  [CORRIDOR_X, -4.95, CORRIDOR_X, -4.4], [CORRIDOR_X, -2.7, CORRIDOR_X, MIDZ], // office | corridor, door z −4.4..−2.7
  [CORRIDOR_X, MIDZ, CORRIDOR_X, -0.1], [CORRIDOR_X, 1.6, CORRIDOR_X, 2.6],    // shop | corridor, staff door z −0.1..1.6
];
// glass in the front wall: the shop window (with the screen) and the corridor's small street window
export const WINDOWS = [{x0: -5.9, x1: -2.1, z: 2.6, sill: 0.45, top: 2.35}, {x0: 3.8, x1: 4.45, z: 2.6, sill: 1.25, top: 2.25}];

export const DETECTIVE_START = {x: 1.6, z: 3.7, rotation: Math.PI};

export const PLACES = {
  host:     {x: -2.5, z: 3.3, rotation: 0.45},     // Theo under the awning, where the photo caught him
  mara:     {x: -4.75, z: -2.75, rotation: 0.9},    // Lyra, in the listening room
  adrian:   {x: 2.9, z: -0.6, rotation: -2.2},     // Victor Hale, her manager, by the staff door
  wren:     {x: -4.3, z: 0.05, rotation: 0.25},     // Wren, who owns the shop, behind the counter
  browser:  {x: 1.1, z: 1.4, rotation: 2.6},       // a regular flipping through the bins (background)
  // listening room
  tablet:   {x: -1.85, z: -4.45},                   // venue tablet on its charging stand
  sofa:     {x: -4.6, z: -4.3},
  ldesk:    {x: -0.2, z: -4.35},                    // listening-room desk: the empty presentation case
  speakers: [[-6.0, -4.55], [-2.9, -4.55]],
  // shop floor
  counter:  {x: -4.35, z: 0.9, w: 2.3, d: 0.62},    // work-order book, laptop, Theo's phone
  bench:    {x: -5.85, z: -0.55},                   // test bench: calibration sleeves, signal generator
  bins:     [[-0.2, 0.0], [1.2, -0.7], [2.4, 1.85]],
  screen:   {x: -4.5, z: 2.38},                     // the window screen: LYRA'S SESSION
  // back office
  printer:  {x: 1.75, z: -4.5},
  cctv:     {x: 3.0, z: -4.5},                      // service-camera monitor
  // service corridor
  cabinet:  {x: 6.05, z: 0.55},                     // collection cabinet (cabinet 3)
  receipt:  {x: 5.0, z: 2.05},                      // on the floor by the service exit
  cam:      {x: 6.25, z: -1.2},                     // the service camera, on the corridor wall
};

// The street in front (drawn by streetkit's street(): near pavement from KERB, road RZ0..RZ1, far pavement, then the
// café and the shops opposite at CAFE_Z). The detective can walk all of it, kerb to café, between these x limits.
export const KERB = LOT.maxZ + 0.3, RZ0 = KERB + 1.1 + 0.1, RZ1 = RZ0 + 5.6, CAFE_Z = RZ1 + 1.9;
export const STREET_BOUNDS = {minX: -12, maxX: 12, minZ: 4.1, maxZ: CAFE_Z - 0.45};
// Street furniture, shared by the environment (drawing) and the colliders below (the pieces inside STREET_BOUNDS).
export const STREET_PROPS = {
  lamps: [[2.4, KERB + 0.6, 1], [-10.5, KERB + 0.6, 1], [12.5, KERB + 0.6, 1], [-2.8, RZ1 + 0.4, -1], [9.4, RZ1 + 0.4, -1], [-15.5, RZ1 + 0.4, -1]], // [x, z, arm side]
  trees: [[-8.3, KERB + 0.45, 1.15], [-16.5, KERB + 0.45, 1.25], [9.6, KERB + 0.45, 1.1], [17.0, KERB + 0.45, 1.2], [-12.0, RZ1 + 0.85, 1.2], [6.6, RZ1 + 0.85, 1.1], [14.6, RZ1 + 0.85, 1.25]], // [x, z, size]
  postbox: [-7.6, KERB + 0.3], rack: [7.85, KERB + 0.3], bench: [14.2, KERB + 0.4],
  shelter: [-8.0, RZ1 + 0.9], tables: [[-1.9, CAFE_Z - 0.6], [0.9, CAFE_Z - 0.6]],
};
const inStreet = ([x, z]) => x > STREET_BOUNDS.minX - 1 && x < STREET_BOUNDS.maxX + 1 && z > STREET_BOUNDS.minZ - 1 && z < STREET_BOUNDS.maxZ + 1;

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = 0.3) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.38], [PLACES.mara.x, PLACES.mara.z, 0.38], [PLACES.adrian.x, PLACES.adrian.z, 0.38], [PLACES.wren.x, PLACES.wren.z, 0.38], [PLACES.browser.x, PLACES.browser.z, 0.38],
    ...PLACES.speakers.map(([x, z]) => [x, z, 0.35]),
    // out on the street: lamp posts, tree trunks, the postbox, the café's pavement tables
    ...STREET_PROPS.lamps.filter(inStreet).map(([x, z]) => [x, z, 0.32]),
    ...STREET_PROPS.trees.filter(inStreet).map(([x, z]) => [x, z, 0.42]),
    [...STREET_PROPS.postbox, 0.5],
    ...STREET_PROPS.tables.map(([x, z]) => [x, z, 0.55]),
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.tablet.x, PLACES.tablet.z, 0.5, 0.4, 0.2),
    box(PLACES.sofa.x, PLACES.sofa.z, 2.0, 0.85, 0.2),
    box(PLACES.ldesk.x, PLACES.ldesk.z, 1.3, 0.65, 0.2),
    box(PLACES.counter.x, PLACES.counter.z, PLACES.counter.w, PLACES.counter.d, 0.25),
    box(PLACES.bench.x, PLACES.bench.z, 0.65, 1.3, 0.2),
    ...PLACES.bins.map(([x, z]) => box(x, z, 1.1, 0.6, 0.2)),
    box(PLACES.printer.x, PLACES.printer.z, 1.2, 0.6, 0.2), box(PLACES.cctv.x, PLACES.cctv.z, 0.9, 0.5, 0.2),
    box(PLACES.cabinet.x, PLACES.cabinet.z, 0.55, 1.5, 0.2),
    box(STREET_PROPS.rack[0], STREET_PROPS.rack[1], 1.0, 0.1, 0.3), // the bike rack's hoops
    box(STREET_PROPS.shelter[0], STREET_PROPS.shelter[1] - 0.05, 2.5, 0.9, 0.3), // the bus shelter
  ],
};

export const CAMERAS = {
  // The photograph, taken from across the street: Theo under the awning with the sleeve, glancing back; the window
  // screen reads LYRA'S SESSION; the shop door stands half open behind him.
  photo: {pos: [0.9, 1.75, 7.2], target: [-2.6, 1.45, 2.9], fov: 44},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.4, 0.6, -0.6]},
  reveal: {pos: [1.6, 4.6, 7.6]},
};

export const CLUE_TARGETS = {
  account:    [PLACES.tablet.x, 1.2, PLACES.tablet.z],
  invite:     [PLACES.counter.x - 0.85, 1.0, PLACES.counter.z],
  workorder:  [PLACES.counter.x + 0.15, 1.0, PLACES.counter.z],
  sync:       [PLACES.counter.x + 0.85, 1.1, PLACES.counter.z],
  sleeve:     [PLACES.bench.x, 1.0, PLACES.bench.z],
  emptycase:  [PLACES.ldesk.x, 1.0, PLACES.ldesk.z],
  receipt:    [PLACES.receipt.x, 0.2, PLACES.receipt.z],
  parcel:     [PLACES.cabinet.x - 0.3, 1.2, PLACES.cabinet.z],
  booking:    [PLACES.printer.x, 1.1, PLACES.printer.z],
  servicecam: [PLACES.cctv.x, 1.3, PLACES.cctv.z],
  recap:      [PLACES.mara.x + 0.55, 0.9, PLACES.mara.z + 0.4],
};

export const CONTAINERS = [];
