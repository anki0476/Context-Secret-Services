// Load-time level of detail for the procedural content (built-in townsfolk, live props, signs), on phone tiers.
// Games ship lower-detail meshes for small screens; ours are generated, so instead of hand-made LODs every
// parametric shape is rebuilt from its own parameters with fewer segments (a townsperson's head sphere: 3,456
// triangles on desktop, ~1,250 on phones, which is still smooth at that size). Shared geometries stay shared.
// Tiny parts (buttons, eyes, bulbs) stop casting shadows there too: under a pixel on a phone, a draw call each.
import * as THREE from 'three';
import {QUALITY} from './device-tier.js';

const k = QUALITY.curve;
const n = (v, min) => Math.max(min, Math.round(v * k));
function simpler(g) {
  const p = g.parameters; if (!p) return null;
  switch (g.type) {
    case 'SphereGeometry': return p.widthSegments > 8 || p.heightSegments > 6 ? new THREE.SphereGeometry(p.radius, n(p.widthSegments, 8), n(p.heightSegments, 6), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength) : null;
    case 'CylinderGeometry': return p.radialSegments > 8 ? new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, n(p.radialSegments, 8), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength) : null;
    case 'ConeGeometry': return p.radialSegments > 8 ? new THREE.ConeGeometry(p.radius, p.height, n(p.radialSegments, 8), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength) : null;
    case 'TorusGeometry': return p.tubularSegments > 12 || p.radialSegments > 6 ? new THREE.TorusGeometry(p.radius, p.tube, n(p.radialSegments, 4), n(p.tubularSegments, 10), p.arc) : null;
    case 'CapsuleGeometry': return p.radialSegments > 8 ? new THREE.CapsuleGeometry(p.radius, p.length ?? p.height, n(p.capSegments, 2), n(p.radialSegments, 8)) : null;
    case 'LatheGeometry': return p.segments > 10 ? new THREE.LatheGeometry(p.points, n(p.segments, 10), p.phiStart, p.phiLength) : null;
    case 'TubeGeometry': return p.tubularSegments > 12 ? new THREE.TubeGeometry(p.path, n(p.tubularSegments, 10), p.radius, n(p.radialSegments, 5), p.closed) : null;
    default: return null;
  }
}
const scale = new THREE.Vector3();
export function applyLod(root) {
  if (k >= 1 || !root) return;
  root.updateMatrixWorld(true);
  const swapped = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.keepDetail) return;
    if (!swapped.has(o.geometry)) swapped.set(o.geometry, simpler(o.geometry));
    const g = swapped.get(o.geometry); if (g) o.geometry = g;
    if (o.castShadow) {
      const s = o.geometry; if (!s.boundingSphere) s.computeBoundingSphere();
      if (s.boundingSphere.radius * o.getWorldScale(scale).x < 0.06) o.castShadow = false;
    }
  });
}
