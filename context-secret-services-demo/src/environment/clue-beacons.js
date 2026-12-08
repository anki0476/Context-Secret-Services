// Detective-lens reveal: warm, soft, indie "beacons" at unfiled clues.
// Each beacon is a ground glow, two expanding ripples, a gentle light shaft
// and sparkle motes drifting upward. Everything fades in and out inside the
// lens window, so it orients the player without becoming a permanent marker.
import * as THREE from 'three';
// Each beacon is sized to mark one clue: clues often sit close together (four on one table), so a big glow would
// light up neighbours, including ones already filed.
const SIZE = 0.42, FLOOR_Y = 0.08; // FLOOR_Y: the walk marker's floor height

const HAS_DOM = typeof document !== 'undefined';
function tex(size, paint) {
  if (!HAS_DOM) return null;
  const c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowTex = () => tex(128, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,236,180,1)'); r.addColorStop(0.35, 'rgba(255,205,120,0.55)'); r.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
const dotTex = () => tex(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.3, 'rgba(255,225,160,0.7)'); r.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
const shaftTex = () => {
  const t = tex(64, (g, s) => { const r = g.createLinearGradient(0, s, 0, 0); r.addColorStop(0, 'rgba(255,226,160,0.85)'); r.addColorStop(0.5, 'rgba(255,214,150,0.25)'); r.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  return t;
};

export function createClueBeacons(scene, targets, duration = 1000) {
  const glowMap = glowTex(), dotMap = dotTex(), shaftMap = shaftTex();
  const add = {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending};
  const beacons = [];
  for (const [id, p] of Object.entries(targets)) {
    const g = new THREE.Group(); g.position.set(p.x, p.y + 0.02, p.z); g.scale.setScalar(SIZE); g.visible = false; g.userData.clue = id; scene.add(g);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({...add, map: glowMap, color: 0xffd79a}));
    glow.rotation.x = -Math.PI / 2; glow.renderOrder = 40; g.add(glow);
    const ripples = [0, 1].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({...add, color: 0xffe2a8, side: THREE.DoubleSide}));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = 41; g.add(m); return m;
    });
    const shaftGeo = new THREE.CylinderGeometry(0.42, 0.62, 3.2, 32, 1, true); shaftGeo.translate(0, 1.6, 0);
    const shaft = new THREE.Mesh(shaftGeo, new THREE.MeshBasicMaterial({...add, map: shaftMap, color: 0xffe0a8, side: THREE.DoubleSide, depthTest: false}));
    shaft.renderOrder = 42; g.add(shaft);
    const N = 26, pos = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.5; seeds.push({a, r, y: Math.random(), s: 0.5 + Math.random() * 0.8}); }
    const motesGeo = new THREE.BufferGeometry(); motesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(motesGeo, new THREE.PointsMaterial({...add, map: dotMap, size: 0.09, color: 0xfff0c8, depthTest: false}));
    motes.renderOrder = 43; motes.frustumCulled = false; g.add(motes);
    beacons.push({g, glow, ripples, shaft, motes, pos, seeds, filed: false});
  }
  let start = -Infinity;
  const ease = t => t * t * (3 - 2 * t);
  return {
    reveal(found, now = performance.now()) { start = now; beacons.forEach(b => { b.filed = found.has(b.g.userData.clue); }); },
    hide() { start = -Infinity; beacons.forEach(b => { b.g.visible = false; }); },
    update(now, enabled = true) {
      const t = (now - start) / duration;
      const live = enabled && t >= 0 && t < 1;
      const env = live ? ease(Math.min(1, t / 0.18)) * ease(Math.min(1, (1 - t) / 0.35)) : 0;
      for (const b of beacons) {
        b.g.visible = live && !b.filed;
        if (!b.g.visible) continue;
        b.glow.material.opacity = 0.9 * env; b.glow.scale.setScalar(0.85 + 0.15 * ease(Math.min(1, t * 2)));
        b.ripples.forEach((r, i) => { const k = ((t * 1.6) + i * 0.5) % 1; r.scale.setScalar(0.25 + k * 1.2); r.material.opacity = (1 - k) * 0.75 * env; });
        b.shaft.material.opacity = 0.55 * env; b.shaft.scale.set(1, 0.6 + 0.4 * ease(Math.min(1, t * 2.5)), 1);
        for (let i = 0; i < b.seeds.length; i++) {
          const s = b.seeds[i], y = ((s.y + t * 0.9 * s.s) % 1);
          b.pos[i * 3] = Math.cos(s.a + t * 1.5) * s.r; b.pos[i * 3 + 1] = 0.15 + y * 2.6; b.pos[i * 3 + 2] = Math.sin(s.a + t * 1.5) * s.r;
        }
        b.motes.geometry.attributes.position.needsUpdate = true; b.motes.material.opacity = env;
      }
    },
  };
}

// Tap-to-walk destination marker: a soft ring with a bobbing diamond.
export function createWalkMarker(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const add = {transparent: true, depthWrite: false};
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.32, 48), new THREE.MeshBasicMaterial({...add, color: 0xfff3d6, side: THREE.DoubleSide}));
  ring.rotation.x = -Math.PI / 2; ring.position.y = FLOOR_Y + 0.015; g.add(ring);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.34, 48), new THREE.MeshBasicMaterial({...add, color: 0xffd46c, side: THREE.DoubleSide}));
  pulse.rotation.x = -Math.PI / 2; pulse.position.y = FLOOR_Y + 0.016; g.add(pulse);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), new THREE.MeshStandardMaterial({color: 0xff7b66, emissive: 0xff7b66, emissiveIntensity: 0.35, roughness: 0.4}));
  gem.scale.y = 1.5; g.add(gem);
  let since = 0, fading = -1;
  return {
    show(x, z, y = 0) { g.position.set(x, y, z); g.visible = true; since = performance.now(); fading = -1; ring.material.opacity = 0.9; gem.material.opacity = 1; },
    arrive() { if (g.visible && fading < 0) fading = performance.now(); },
    hide() { g.visible = false; },
    update(now) {
      if (!g.visible) return;
      const t = (now - since) / 1000;
      gem.position.y = FLOOR_Y + 0.32 + Math.sin(t * 4) * 0.05; gem.rotation.y = t * 2;
      const k = (t * 1.2) % 1; pulse.scale.setScalar(1 + k * 1.6); pulse.material.opacity = (1 - k) * 0.8;
      if (fading > 0) { const f = Math.min(1, (now - fading) / 350); g.scale.setScalar(1 - f * 0.6); ring.material.opacity = 0.9 * (1 - f); if (f >= 1) g.visible = false; }
      else g.scale.setScalar(Math.min(1, t * 6));
    },
  };
}
