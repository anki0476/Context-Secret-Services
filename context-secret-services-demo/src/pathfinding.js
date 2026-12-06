// Tap-to-walk route finding on the terrace.
// A* over a fine grid of standable cells (from movement.canStand), then
// string-pulled so the cat walks in smooth straight runs around furniture.
import {canStand, WALK_BOUNDS, streetBounds, layoutVersion} from './movement.js';

export const CELL = 0.2;
let B = WALK_BOUNDS, cols = 0, rows = 0, builtFor = -1, c0 = 0, r0 = 0;
// Cells are counted from the lot's own corner (c0, r0 extra cells reach out over the street), so a cell's world point
// is always WALK_BOUNDS.min + k * CELL for a whole k: exactly the points the lot has always been sampled at.
const toCell = (x, z) => [Math.round((x - B.minX) / CELL) + c0, Math.round((z - B.minZ) / CELL) + r0];
const toWorld = (c, r) => ({x: B.minX + (c - c0) * CELL, z: B.minZ + (r - r0) * CELL});
const inside = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows;

let grid;
function walkable() {
  if (grid && builtFor === layoutVersion()) return grid;
  // The grid covers the lot and, in cases with a walkable street, the street too, so a tap on the road from
  // inside the building still finds a route out of the door and across the pavement. It grows by whole cells
  // from the lot's corner: narrow doorways depend on the lot's sample points staying exactly where they were.
  builtFor = layoutVersion(); B = WALK_BOUNDS; const S = streetBounds(), n = d => Math.max(0, Math.ceil(d / CELL - 1e-9));
  c0 = S ? n(B.minX - S.minX) : 0; r0 = S ? n(B.minZ - S.minZ) : 0;
  const c1 = S ? n(S.maxX - B.maxX) : 0, r1 = S ? n(S.maxZ - B.maxZ) : 0;
  cols = Math.floor((B.maxX - B.minX) / CELL) + 1 + c0 + c1; rows = Math.floor((B.maxZ - B.minZ) / CELL) + 1 + r0 + r1;
  grid = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const p = toWorld(c, r); grid[r * cols + c] = canStand(p.x, p.z) ? 1 : 0; }
  return grid;
}
const open = (c, r) => inside(c, r) && walkable()[r * cols + c] === 1;

// Nearest standable point to a target (e.g. a tap on a table top).
export function nearestStandable(x, z, maxRadius = 2.5) {
  walkable();
  if (canStand(x, z)) return {x, z};
  const [c0, r0] = toCell(x, z);
  for (let rad = 1; rad * CELL <= maxRadius; rad++) {
    let best = null, bestD = Infinity;
    for (let dc = -rad; dc <= rad; dc++) for (let dr = -rad; dr <= rad; dr++) {
      if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad || !open(c0 + dc, r0 + dr)) continue;
      const p = toWorld(c0 + dc, r0 + dr), d = Math.hypot(p.x - x, p.z - z);
      if (d < bestD) { bestD = d; best = p; }
    }
    if (best) return best;
  }
  return null;
}

// Straight segment stays on standable ground (sampled finely).
export function clearLine(a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.08));
  for (let i = 0; i <= n; i++) { const t = i / n; if (!canStand(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false; }
  return true;
}

// Returns a list of waypoints from start to goal (excluding start), or null if unreachable.
export function findPath(start, goal) {
  walkable();
  const target = nearestStandable(goal.x, goal.z);
  if (!target) return null;
  if (clearLine(start, target)) return [target];
  const [sc, sr] = toCell(start.x, start.z), [gc, gr] = toCell(target.x, target.z);
  const sKey = sr * cols + sc, gKey = gr * cols + gc;
  const g = new Float32Array(cols * rows).fill(Infinity), came = new Int32Array(cols * rows).fill(-1), closed = new Uint8Array(cols * rows);
  const heap = []; // [f, key]
  const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const h = (c, r) => Math.hypot(c - gc, r - gr);
  g[sKey] = 0; push(h(sc, sr), sKey);
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  let found = false;
  while (heap.length) {
    const [, key] = pop(); if (closed[key]) continue; closed[key] = 1;
    if (key === gKey) { found = true; break; }
    const c = key % cols, r = (key - c) / cols;
    for (const [dc, dr, cost] of dirs) {
      const nc = c + dc, nr = r + dr; if (!open(nc, nr)) continue;
      if (dc && dr && (!open(c + dc, r) || !open(c, r + dr))) continue; // no corner cutting
      const nk = nr * cols + nc, ng = g[key] + cost;
      if (ng < g[nk]) { g[nk] = ng; came[nk] = key; push(ng + h(nc, nr), nk); }
    }
  }
  if (!found) return null;
  const cells = []; for (let k = gKey; k !== -1 && k !== sKey; k = came[k]) cells.push(k); cells.reverse();
  const raw = cells.map(k => toWorld(k % cols, (k - (k % cols)) / cols));
  raw[raw.length - 1] = target;
  // String-pull: keep only the waypoints needed to stay on clear lines.
  const path = []; let anchor = start, i = 0;
  while (i < raw.length) {
    let j = raw.length - 1;
    while (j > i && !clearLine(anchor, raw[j])) j--;
    path.push(raw[j]); anchor = raw[j]; i = j + 1;
  }
  return path;
}
