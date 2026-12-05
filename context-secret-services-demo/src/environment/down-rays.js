// Fast vertical raycasts for the cat's step-up climbing (world.surfaceAt), the way games keep a spatial index for
// their collision queries instead of testing every triangle.
//
// Why: the cat probes the surface under its next step with a straight-down ray whenever it walks into furniture,
// climbs, or crosses the street. A plain three.js raycast tests every triangle of every mesh the ray's bounding
// sphere check lets through, and the room's merged meshes hold thousands each: one probe cost ~16 ms on a phone,
// a whole frame, several times a second while the cat brushed along a table.
//
// Each sizeable static mesh gets a grid of its triangles over the ground plane (in its own space, built once at
// load, shared by meshes that share a geometry). A vertical ray then tests only the triangles in the one cell under
// it. Any other ray (a tap on the screen, a slanted camera ray) takes three.js's normal path, so results are
// identical, just found faster. Walls, which a vertical ray can't hit, aren't indexed at all.
import * as THREE from 'three';

const CELL = 0.5, MIN_TRIANGLES = 300;
const base = THREE.Mesh.prototype._computeIntersections, grids = new WeakMap(); // kept out of geometry.userData, which clone() copies
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), _w = new THREE.Vector3();

function buildGrid(geometry) {
  const pos = geometry.attributes.position, index = geometry.index, tris = Math.floor((index ? index.count : pos.count) / 3);
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const bb = geometry.boundingBox; let cell = CELL;
  while (Math.ceil((bb.max.x - bb.min.x) / cell) * Math.ceil((bb.max.z - bb.min.z) / cell) > 65536) cell *= 2;
  const nx = Math.max(1, Math.ceil((bb.max.x - bb.min.x) / cell)), nz = Math.max(1, Math.ceil((bb.max.z - bb.min.z) / cell));
  const at = i => (index ? index.getX(i) : i), clampX = v => Math.min(nx - 1, Math.max(0, v)), clampZ = v => Math.min(nz - 1, Math.max(0, v));
  const rect = new Int32Array(tris * 4).fill(-1), counts = new Uint32Array(nx * nz + 1);
  for (let t = 0; t < tris; t++) {
    const a = at(t * 3), b = at(t * 3 + 1), c = at(t * 3 + 2);
    const ax = pos.getX(a), az = pos.getZ(a), bx = pos.getX(b), bz = pos.getZ(b), cx = pos.getX(c), cz = pos.getZ(c);
    if (Math.abs((bz - az) * (cx - ax) - (bx - ax) * (cz - az)) < 1e-12) continue; // seen edge-on from above (a wall): a vertical ray can't hit it
    const x0 = clampX(Math.floor((Math.min(ax, bx, cx) - bb.min.x) / cell)), x1 = clampX(Math.floor((Math.max(ax, bx, cx) - bb.min.x) / cell));
    const z0 = clampZ(Math.floor((Math.min(az, bz, cz) - bb.min.z) / cell)), z1 = clampZ(Math.floor((Math.max(az, bz, cz) - bb.min.z) / cell));
    rect.set([x0, x1, z0, z1], t * 4);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) counts[z * nx + x + 1]++;
  }
  for (let i = 1; i < counts.length; i++) counts[i] += counts[i - 1];
  const offsets = counts, fill = offsets.slice(0, nx * nz), items = new Uint32Array(offsets[nx * nz]);
  for (let t = 0; t < tris; t++) {
    const x0 = rect[t * 4]; if (x0 < 0) continue;
    const x1 = rect[t * 4 + 1], z0 = rect[t * 4 + 2], z1 = rect[t * 4 + 3];
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) items[fill[z * nx + x]++] = t;
  }
  return {minX: bb.min.x, minZ: bb.min.z, cell, nx, nz, offsets, items};
}

// Mesh._computeIntersections, called by three.js's own Mesh.raycast after its bounding-sphere and bounding-box
// checks, with the ray already in the mesh's space.
function gridIntersections(raycaster, intersects, ray) {
  const grid = grids.get(this.geometry), d = ray.direction;
  if (!grid || Array.isArray(this.material) || Math.abs(d.x) > 1e-7 || Math.abs(d.z) > 1e-7) return base.call(this, raycaster, intersects, ray);
  const ix = Math.floor((ray.origin.x - grid.minX) / grid.cell), iz = Math.floor((ray.origin.z - grid.minZ) / grid.cell);
  if (ix < 0 || iz < 0 || ix >= grid.nx || iz >= grid.nz) return;
  const index = this.geometry.index, pos = this.geometry.attributes.position, side = this.material.side, cellI = iz * grid.nx + ix;
  for (let k = grid.offsets[cellI], end = grid.offsets[cellI + 1]; k < end; k++) {
    const t = grid.items[k], a = index ? index.getX(t * 3) : t * 3, b = index ? index.getX(t * 3 + 1) : t * 3 + 1, c = index ? index.getX(t * 3 + 2) : t * 3 + 2;
    _a.fromBufferAttribute(pos, a); _b.fromBufferAttribute(pos, b); _c.fromBufferAttribute(pos, c);
    const hit = side === THREE.BackSide ? ray.intersectTriangle(_c, _b, _a, true, _p) : ray.intersectTriangle(_a, _b, _c, side === THREE.FrontSide, _p);
    if (!hit) continue;
    _w.copy(_p).applyMatrix4(this.matrixWorld);
    const distance = raycaster.ray.origin.distanceTo(_w);
    if (distance < raycaster.near || distance > raycaster.far) continue;
    const face = {a, b, c, normal: new THREE.Vector3(), materialIndex: 0};
    THREE.Triangle.getNormal(_a, _b, _c, face.normal);
    intersects.push({distance, point: _w.clone(), object: this, face, faceIndex: t});
  }
}

// Index every sizeable static mesh under root (call once the scene is built and any level-of-detail swap is done).
export function indexDownRays(root) {
  let meshes = 0;
  root?.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.layers.mask === 0 || Array.isArray(o.material) || !o.geometry?.attributes.position) return;
    const g = o.geometry, tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (tris < MIN_TRIANGLES || Object.keys(g.morphAttributes).length || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return;
    if (!grids.has(g)) grids.set(g, buildGrid(g));
    o._computeIntersections = gridIntersections; meshes++;
  });
  return meshes;
}
