// Case 001 — "The Comeback Cake": rooftop reception at Quay House.
// Single source of truth for where things stand. The 3D builder, the
// inspection list and the collision proxies all read from this file.
//
// Scale: the rigged characters are ~2.55 units tall, so 1 m ≈ 1.45 units.
// Floor top is y = 0.08 (characters stand at that height).
export const UNITS_PER_METRE = 1.45;
export const FLOOR_Y = 0.08;

// Walkable terrace interior (already inset for the detective's body).
export const WALK_BOUNDS = {minX: -5.95, maxX: 5.95, minZ: -4.2, maxZ: 4.15};
// Terrace slab outer extent (parapets sit on this edge).
export const TERRACE = {minX: -6.6, maxX: 6.6, minZ: -4.95, maxZ: 4.75};

export const DETECTIVE_START = {x: -3.6, z: 2.8, rotation: 2.3};

// The returning CEO is the owner's sculpted model (public/models/ceo.glb), swapped in for the procedural host.
export const HOST_MODEL = '/models/ceo.glb';
// His own colours (npc-recolor.js applyHostLook): black hair and a white jacket, so he resembles no one real.
export const HOST_LOOK = {hair: 0x1c1a1e, jacket: 0xf3f1ea};
// The sculpt has no skeleton: give him one, so he breathes, glances round and turns to the detective like the rest.
export const HOST_RIG = true;

export const PLACES = {
  dessertTable: {x: 0.2, z: -2.25, w: 3.05, d: 1.16, h: 1.13},
  cake:         {x: -0.05, z: -2.1},
  host:         {x: 1.0, z: -3.5, rotation: 0.05},
  cooler:       {x: -2.35, z: -2.3},             // cold storage, beside the dessert table
  drinksCart:   {x: -4.35, z: -3.6, w: 1.9, d: 0.8},
  phone:        {x: -3.9, z: -3.45},
  trolley:      {x: 2.95, z: -3.5},
  door:         {x: 4.75, z: -4.95},
  pastryBox:    {x: 5.15, z: -1.35},
  banner:       {x: -5.55, z: -0.4, rotation: 1.05},
  cocktailA:    {x: -2.7, z: 1.15},
  cocktailB:    {x: 2.95, z: 0.85},
};

export const SUPPLY_CRATES = [
  {id: 'supplies-napkins', name: 'Coral supply crate', x: -5.35, z: 2.55, color: 0xe98568, note: 'Folded napkins and spare tablecloths. Nothing here explains the photograph.'},
  {id: 'supplies-cups', name: 'Teal supply crate', x: 1.35, z: 3.65, color: 0x3fa5a0, note: 'Stacks of unused paper cups. No clue here.'},
  {id: 'supplies-ribbons', name: 'Honey supply crate', x: 5.3, z: 2.35, color: 0xdcab55, note: 'Spare ribbons and decoration rolls. No hidden note or useful evidence.'},
];

export const PLANTERS = [
  {x: -5.8, z: 3.95, size: 1.15},
  {x: 5.85, z: 3.95, size: 1.05},
  {x: 5.95, z: -3.95, size: 1.2},
  {x: -5.9, z: -1.95, size: 0.9},
];

// Hanging lanterns along the pavilion (x positions).
export const LANTERN_X = [-4.8, -2.4, 0, 2.4, 4.8].map(x => x + 0.2);

// Ground-plane collision proxies (padded for the detective's radius).
export const COLLIDERS = {
  circles: [
    [PLACES.host.x, PLACES.host.z, 0.5],
    [PLACES.cocktailA.x, PLACES.cocktailA.z, 0.72],
    [PLACES.cocktailB.x, PLACES.cocktailB.z, 0.72],
    ...PLANTERS.map(p => [p.x, p.z, 0.55 + p.size * 0.32]),
  ],
  rectangles: [
    // [left, right, back, front]
    [-1.75, 2.15, -3.25, -1.25],   // dessert table
    [-3.25, -1.45, -2.95, -1.65],  // cooler
    [-5.75, -2.95, -4.2, -2.85],   // drinks cart
    [2.15, 3.75, -4.2, -2.8],      // catering trolley
    [4.35, 5.95, -2.05, -0.65],    // pastry delivery box
    [-6.2, -4.85, -1.35, 0.55],    // welcome banner
    ...SUPPLY_CRATES.map(c => [c.x - 0.75, c.x + 0.75, c.z - 0.68, c.z + 0.68]),
  ],
};

// Cameras: the misleading newspaper photo, and the investigation overview.
export const CAMERAS = {
  photo: {pos: [0.55, 2.75, 1.25], target: [0.45, 1.72, -2.75], fov: 38},
  home:  {pos: [12.5, 13.2, 16.5], target: [0, 0.6, -0.2]},
};

// Clue ring / lens positions (world space).
export const CLUE_TARGETS = {
  receipt: [PLACES.trolley.x, 1.55, PLACES.trolley.z + 0.4],
  phone:   [PLACES.phone.x, 1.6, PLACES.phone.z],
  plaque:  [PLACES.pastryBox.x, 1.05, PLACES.pastryBox.z],
  crate:   [PLACES.cooler.x, 1.25, PLACES.cooler.z],
  banner:  [PLACES.banner.x, 3.3, PLACES.banner.z],
};

// Containers that need several taps to open (ids match objects.js).
export const CONTAINERS = ['storage', 'packing', ...SUPPLY_CRATES.map(c => c.id)];
