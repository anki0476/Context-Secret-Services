// Small per-copy differences so the same sculpted model never appears twice identically in a scene: height and
// build vary a little, and each copy may wear an accessory (beanie, scarf or backpack) fixed to its skeleton so
// it follows the walk. Colours are handled separately (npc-recolor.js); together they make each copy distinct.
import * as THREE from 'three';

const HEIGHT = [1.0, 0.94, 1.05, 0.97, 1.03, 0.92, 1.07];
const BUILD = [1.0, 1.06, 0.95, 1.1, 0.97, 1.03, 0.92];
const ACCESSORIES = ['none', 'beanie', 'scarf', 'backpack', 'scarf+beanie', 'none', 'backpack+scarf'];
const KNIT = [0xc8243e, 0x2f7f7a, 0xe8b84a, 0x5a4a8a, 0xe8805f, 0x34407a, 0x3f9752, 0xf2ede0];
// Models whose look already includes headwear or a scarf skip those accessories.
const SKIP = {youngMan2: ['beanie'], winterGirl: ['scarf'], santa: ['beanie', 'scarf', 'backpack']};

const mat = c => new THREE.MeshStandardMaterial({color: c, roughness: 0.85});

export function applyVariety(holder, key, seed) {
  const h = HEIGHT[seed % HEIGHT.length], b = BUILD[(seed * 3 + 1) % BUILD.length];
  holder.scale.set(b, h, b);
  holder.updateMatrixWorld(true);
  const bones = {}; holder.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o; });
  const want = ACCESSORIES[(seed * 5 + key.length) % ACCESSORIES.length].split('+').filter(a => a !== 'none' && !(SKIP[key] || []).includes(a));
  if (!want.length || !bones.Head) return;
  const colour = KNIT[(seed * 7 + 3) % KNIT.length], colour2 = KNIT[(seed * 11 + 5) % KNIT.length];
  const wp = o => o.getWorldPosition(new THREE.Vector3());
  const top = bones.HeadTop_End || bones.Head.children.find(c => c.isBone);
  const headH = top ? wp(top).distanceTo(wp(bones.Head)) : 0.35 * h; // head height in holder units
  // A group on a bone whose inner units are holder units, oriented so +Y runs along `up` (holder space).
  const onBone = (bone, at, up = new THREE.Vector3(0, 1, 0)) => {
    const g = new THREE.Group(); bone.add(g);
    const bs = bone.getWorldScale(new THREE.Vector3()).y || 1; g.scale.setScalar(1 / bs);
    g.position.copy(bone.worldToLocal(at.clone()));
    const bq = bone.getWorldQuaternion(new THREE.Quaternion()).invert();
    g.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up.clone().normalize()).premultiply(bq));
    return g;
  };
  const headPos = wp(bones.Head), topPos = top ? wp(top) : headPos.clone().add(new THREE.Vector3(0, headH, 0));
  const headUp = topPos.clone().sub(headPos).normalize();
  for (const a of want) {
    if (a === 'beanie') {
      const g = onBone(bones.Head, headPos.clone().lerp(topPos, 0.78), headUp), r = headH * 0.56;
      g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(colour)));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.16, 8, 20), mat(colour2)); rim.rotation.x = Math.PI / 2; rim.position.y = r * 0.12; g.add(rim);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 10, 8), mat(colour2)); pom.position.y = r * 1.02; g.add(pom);
    }
    if (a === 'scarf' && bones.Neck) {
      const neckPos = wp(bones.Neck), g = onBone(bones.Neck, neckPos.clone().lerp(headPos, 0.35), headPos.clone().sub(neckPos)), r = headH * 0.36;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.42, 8, 20), mat(colour)); ring.rotation.x = Math.PI / 2; g.add(ring);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(r * 0.55, r * 1.9, r * 0.25), mat(colour)); tail.position.set(r * 0.45, -r * 1.0, r * 0.9); tail.rotation.z = 0.15; g.add(tail);
      for (const y of [-0.6, -1.4]) { const st = new THREE.Mesh(new THREE.BoxGeometry(r * 0.57, r * 0.12, r * 0.27), mat(colour2)); st.position.set(r * 0.45, y * r, r * 0.9); g.add(st); }
    }
    if (a === 'backpack' && (bones.Spine2 || bones.Spine1)) {
      const sp = bones.Spine2 || bones.Spine1, spPos = wp(sp);
      const back = new THREE.Vector3(0, 0, -1); // holder space: characters face +Z
      const g = onBone(sp, spPos.clone().add(back.multiplyScalar(headH * 0.62)).add(new THREE.Vector3(0, -headH * 0.15, 0)));
      const s = headH;
      const pack = new THREE.Mesh(new THREE.BoxGeometry(s * 0.95, s * 1.15, s * 0.45), mat(colour)); g.add(pack);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(s * 0.7, s * 0.45, s * 0.12), mat(colour2)); pocket.position.set(0, -s * 0.2, -s * 0.27); g.add(pocket);
      for (const x of [-0.3, 0.3]) { const strap = new THREE.Mesh(new THREE.BoxGeometry(s * 0.12, s * 1.1, s * 0.08), mat(0x2a2d3c)); strap.position.set(x * s, 0.05 * s, s * 0.3); g.add(strap); }
    }
  }
  holder.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
