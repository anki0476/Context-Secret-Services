// Case 007 — The Man Who Came Back: the Municipal Water Quality Annex at night, after the user's reference.
// Same scale as every case: 1 m ≈ 1.45 units; floor top y = 0.08.
//
//                                   back (z −4.95)
//   ┌ SECURITY OFFICE ────────┬ OBSERVATION (glass) ┬ PUMP HALL ──────────────────┐
//   │ gate-log CRT  CCTV  map │ consoles  clipboard │ tanks · valves · control    │
//   │ guard                   door        Halden   door  panel (incident log)     │
//   ├──door──┬────────────────┴═══ glass ══════════┴─────────────────────────────┤ z −1.2
//   │RECOVERY│ CHAMBER ROOM: chamber · status console │ RECORDS (sealed section C)  │
//   │& RETURN door  platform (covered body) · Jaxon  door  shelves · desk · lamp   │
//   │ cot    │ grated walkway          Lucinda         C-2                           │
//   └─exit───┴────────intake door─────────────────────┴──────────────────────────┘ z 2.6
//     wet yard · utility cart · fence and gate · the canal beyond               z 4.75
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;
export const LOT = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};
export const WALK_BOUNDS = {minX: -6.05, maxX: 6.05, minZ: -4.4, maxZ: 4.15};
export const CHARACTER_SCALE = 0.88;
export const DOOR_H = 2.75;
export const HIDE_HOST_IN_PHOTO = false; // Jaxon is in Lucinda's photograph

export const HALL = {minX: -6.4, maxX: 6.4, minZ: -4.95, maxZ: 2.6, wallH: 1.25, backWallH: 3.4};
export const MIDZ = -1.2;
export const WALLS = [
  [-6.4, -4.95, 6.4, -4.95],                                   // back (tall)
  [-6.4, -4.95, -6.4, 2.6],                                    // west (tall)
  [-6.4, 2.6, -5.8, 2.6], [-4.1, 2.6, -1.9, 2.6], [-0.1, 2.6, 6.4, 2.6], // front: recovery exit x −5.8..−4.1, intake door x −1.9..−0.1
  [6.4, -4.95, 6.4, 2.6],                                      // east
  [-2.2, -4.95, -2.2, -3.9], [-2.2, -2.1, -2.2, -1.2],         // office | observation, door z −3.9..−2.1
  [1.4, -4.95, 1.4, -4.3], [1.4, -2.5, 1.4, -1.2],             // observation | pump hall, door z −4.3..−2.5
  [-6.4, -1.2, -5.6, -1.2], [-3.8, -1.2, 6.4, -1.2],           // back row | front row; office→recovery door x −5.6..−3.8; glass over the chamber room
  [-3.4, -1.2, -3.4, -0.4], [-3.4, 1.4, -3.4, 2.6],            // recovery | chamber, door z −0.4..1.4
  [2.6, -1.2, 2.6, 0.0], [2.6, 1.8, 2.6, 2.6],                 // chamber | records, door C-2 z 0..1.8
];
export const GLASS = {x0: -2.2, x1: 1.4, z: MIDZ};             // observation window over the chamber room

export const DETECTIVE_START = {x: -1.0, z: 3.75, rotation: Math.PI};

export const PLACES = {
  host:     {x: 0.95, z: -0.45, rotation: -0.95},      // Jaxon (returned), on the walkway behind the platform, torch in hand
  lucia:    {x: -2.55, z: 1.95, rotation: 2.4},       // she found the body this morning
  halden:   {x: 0.55, z: -3.75, rotation: 0.2},       // Dr Royce Halden, facility director, in the observation room
  nurse:    {x: -5.55, z: 1.5, rotation: -2.6},       // the night nurse, in Recovery and Return
  ortiz:    {x: -4.05, z: -3.2, rotation: -0.4},      // night guard, security office
  // chamber room
  chamber:  {x: -2.35, z: -0.35},                     // the duplication chamber
  console:  {x: -1.05, z: -0.6},                     // status console beside it
  platform: {x: 0.25, z: 0.55, w: 1.9, d: 0.8},       // recovery platform (covered body)
  // observation room
  obsDesk:  {x: -0.4, z: -1.65},                      // consoles along the glass
  clip:     {x: -1.75, z: -4.45},                     // the director's clipboard (incident report)
  // security office
  crt:      {x: -5.45, z: -4.45},                     // gate-log computer
  cctv:     {x: -3.0, z: -4.5},                       // corridor-camera monitor
  corkboard:{x: -6.3, z: -2.7},
  // pump hall
  panel:    {x: 2.35, z: -4.55},                      // water-system control panel (automatic incident log)
  tanks:    [[3.6, -4.1], [4.85, -4.1]],
  // records room (sealed section C)
  keypad:   {x: 2.38, z: -0.45},                      // door C-2 status panel (chamber side)
  desk:     {x: 4.6, z: -0.55},                       // records desk: lamp, papers, the recorder underneath
  shelf:    {x: 6.05, z: 0.75},                       // ledgers
  // recovery & return
  cot:      {x: -5.6, z: 0.1},
  lockers:  {x: -4.05, z: -0.75},
  // yard
  cart:     {x: 4.1, z: 3.65},
  gate:     {x: 5.6, z: 4.6},
};

const pad = 0.45;
const wallRects = WALLS.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.1 - pad, Math.max(x0, x1) + 0.1 + pad, Math.min(z0, z1) - 0.1 - pad, Math.max(z0, z1) + 0.1 + pad]);
const box = (x, z, w, d, p = 0.3) => [x - w / 2 - p, x + w / 2 + p, z - d / 2 - p, z + d / 2 + p];
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.38], [PLACES.lucia.x, PLACES.lucia.z, 0.38], [PLACES.halden.x, PLACES.halden.z, 0.38], [PLACES.ortiz.x, PLACES.ortiz.z, 0.38], [PLACES.nurse.x, PLACES.nurse.z, 0.38],
    [PLACES.chamber.x, PLACES.chamber.z, 0.75],
    ...PLACES.tanks.map(([x, z]) => [x, z, 0.6]),
  ],
  rectangles: [
    ...wallRects,
    box(PLACES.console.x, PLACES.console.z, 0.6, 0.45, 0.2),
    box(PLACES.platform.x, PLACES.platform.z, PLACES.platform.w, PLACES.platform.d, 0.25),
    box(PLACES.obsDesk.x, PLACES.obsDesk.z, 2.6, 0.5, 0.2),
    box(PLACES.crt.x, PLACES.crt.z, 1.4, 0.6, 0.25), box(PLACES.cctv.x, PLACES.cctv.z, 0.8, 0.5, 0.2),
    box(PLACES.panel.x, PLACES.panel.z, 0.9, 0.4, 0.2),
    box(PLACES.desk.x, PLACES.desk.z, 1.3, 0.65, 0.25), box(PLACES.shelf.x, PLACES.shelf.z, 0.45, 1.5, 0.2),
    box(PLACES.cot.x, PLACES.cot.z, 0.75, 1.7, 0.2), box(PLACES.lockers.x, PLACES.lockers.z, 1.2, 0.45, 0.2),
    box(PLACES.cart.x, PLACES.cart.z, 1.6, 0.95, 0.25),
  ],
};

export const CAMERAS = {
  // Lucinda's photograph: Jaxon on the walkway with his torch, looking down at the covered body; the chamber open
  // behind; the console reads SUBJECT RETURNED, its second line hidden behind the open chamber door.
  photo: {pos: [1.9, 2.0, 2.3], target: [-0.15, 0.95, -0.4], fov: 50},
  home: {pos: [11.6, 13.2, 16.9], target: [-0.4, 0.6, -0.6]},
  reveal: {pos: [2.6, 3.0, 2.8]},
};

export const CLUE_TARGETS = {
  status:     [PLACES.console.x, 1.4, PLACES.console.z],
  sync:       [PLACES.obsDesk.x, 1.3, PLACES.obsDesk.z],
  report:     [PLACES.clip.x, 1.2, PLACES.clip.z],
  gatelog:    [PLACES.crt.x + 0.25, 1.3, PLACES.crt.z],
  corridorcam:[PLACES.cctv.x, 1.4, PLACES.cctv.z],
  incident:   [PLACES.panel.x, 1.4, PLACES.panel.z],
  doorlog:    [PLACES.keypad.x, 1.4, PLACES.keypad.z],
  recorder:   [PLACES.desk.x - 0.3, 0.5, PLACES.desk.z],
  ledger:     [PLACES.shelf.x, 1.4, PLACES.shelf.z],
  phones:     [PLACES.platform.x + 0.6, 0.9, PLACES.platform.z + 0.3],
};

export const CONTAINERS = [];
