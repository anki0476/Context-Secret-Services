import * as THREE from 'three';

// Stance foot travel / stance duration, scaled to the world model's size (the procedural cat's walk).
export const CALICO_WALK_SPEED = .32 / (.62 * .8) * 1.3;

// Clips are matched by name, so any rig works: "Walk"/"Walking", "Run"/"Running", "Idle", "Inspect".
const findClip = (gltf, re) => gltf.animations.find(a => re.test(a.name));

// A neutral standing pose from a walk cycle: the average of every key in each track (quaternions are
// sign-aligned and normalised).
// Legs are left out: an averaged stride bends the knees, so standing legs fall back to the model's own straight
// rest pose (the mixer blends unkeyed weight back to the bind pose).
const LEG = /((UpLeg|Leg|Foot|ToeBase|Toe_End)\.(quaternion|position)|Hips\.position)$/i;
function standingClip(clip) {
  const tracks = clip.tracks.filter(t => !LEG.test(t.name)).map(track => {
    const size = track.getValueSize(), n = track.times.length, out = new Float32Array(size), v = track.values;
    const quat = track instanceof THREE.QuaternionKeyframeTrack;
    for (let k = 0; k < n; k++) {
      let sign = 1;
      if (quat && k) { let dot = 0; for (let c = 0; c < 4; c++) dot += v[c] * v[k * 4 + c]; sign = dot < 0 ? -1 : 1; }
      for (let c = 0; c < size; c++) out[c] += sign * v[k * size + c] / n;
    }
    if (quat) { const l = Math.hypot(out[0], out[1], out[2], out[3]) || 1; for (let c = 0; c < 4; c++) out[c] /= l; }
    const t = track.clone(); t.times = new Float32Array([0]); t.values = out; return t;
  });
  return new THREE.AnimationClip('Standing', 1, tracks);
}

// How fast (world units per second) a clip's feet travel at time scale 1: sample the foot against the hips
// across the cycle; during stance (about 60% of the cycle) the foot sweeps back the full stride.
function naturalSpeed(root, mixer, clip) {
  const foot = root.getObjectByName('mixamorigLeftFoot') || root.getObjectByName('LeftFoot') || root.getObjectByProperty('isBone', true);
  const hips = root.getObjectByName('mixamorigHips') || root.getObjectByName('Hips');
  if (!foot || !hips) return null;
  const a = mixer.clipAction(clip).play(); a.setEffectiveWeight(1);
  const p = new THREE.Vector3(), h = new THREE.Vector3(), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 24; i++) { a.time = clip.duration * i / 24; mixer.update(0); root.updateMatrixWorld(true); foot.getWorldPosition(p); hips.getWorldPosition(h); const z = p.sub(h).dot(fwd); lo = Math.min(lo, z); hi = Math.max(hi, z); }
  a.stop(); a.time = 0;
  const stride = hi - lo; return stride > 1e-4 ? stride / (0.6 * clip.duration) : null;
}

export function characterAnimation(gltf) {
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const clip = findClip(gltf, /^walk/i) || gltf.animations.find(a => !/run|idle|inspect/i.test(a.name)) || gltf.animations[0];
  if (!clip) return {update() {}, inspect() {}, reset() {}};
  const runClip = findClip(gltf, /^run/i);
  const idleClip = findClip(gltf, /^idle/i);
  const walkSpeed = naturalSpeed(gltf.scene, mixer, clip) || CALICO_WALK_SPEED;
  const runSpeed = runClip ? (naturalSpeed(gltf.scene, mixer, runClip) || walkSpeed * 2) : walkSpeed * 2;
  const idle = mixer.clipAction(idleClip || standingClip(clip)).play();
  const walk = mixer.clipAction(clip).play(); walk.setEffectiveWeight(0);
  const run = runClip ? mixer.clipAction(runClip).play() : null; run?.setEffectiveWeight(0);
  const inspectClip = findClip(gltf, /^inspect/i);
  const inspection = inspectClip ? mixer.clipAction(inspectClip).setLoop(THREE.LoopOnce, 1) : null;
  if (inspection) inspection.clampWhenFinished = true;
  const bone = (...names) => names.map(n => gltf.scene.getObjectByName(n)).find(Boolean);
  const head = bone('mixamorigHead', 'Head'), neck = bone('mixamorigNeck', 'Neck'), spine = bone('mixamorigSpine1', 'mixamorigSpine', 'Spine'), chest = bone('mixamorigSpine2', 'Spine2');
  // Head, neck and spine get small procedural offsets on top of the animation. Some clips don't key these bones,
  // so each frame starts from the rest pose; otherwise the offsets would pile up and the head would spin.
  const tweaked = [head, neck, spine, chest].filter(Boolean), rest = tweaked.map(b => ({q: b.quaternion.clone(), s: b.scale.clone()}));
  let amount = 0, runAmt = 0, gestureTime = 0, gesture = false, turn = 0, elapsed = 0, lookAt = 0, lookTimer = 3, look = 0;
  mixer.update(0);
  return {
    walkSpeed,
    inspect() { if (gesture) return; gesture = true; gestureTime = 0; inspection?.reset().setEffectiveWeight(0).play(); },
    reset() { amount = 0; runAmt = 0; gesture = false; gestureTime = 0; turn = 0; inspection?.stop(); walk.time = 0; idle.time = 0; if (run) run.time = 0; },
    update(dt, speed = 0, options = {}) {
      dt = Math.min(Math.max(dt, 0), .1); elapsed += dt;
      const actualSpeed = options.worldSpeed ?? speed * walkSpeed;
      amount = THREE.MathUtils.damp(amount, THREE.MathUtils.clamp(actualSpeed / (walkSpeed * 0.35), 0, 1), 14, dt);
      runAmt = run ? THREE.MathUtils.damp(runAmt, THREE.MathUtils.clamp((actualSpeed - walkSpeed * 1.25) / (walkSpeed * 0.6), 0, 1), 8, dt) : 0;
      let gestureWeight = 0;
      if (gesture && inspection) { gestureTime += dt; const duration = inspectClip.duration;
        gestureWeight = Math.min(1, gestureTime / .14, Math.max(0, (duration - gestureTime) / .18));
        if (gestureTime >= duration) { gesture = false; inspection.stop(); }
      } else if (gesture) { gestureTime += dt; if (gestureTime > 1.1) gesture = false; }
      const moving = amount * (1 - gestureWeight);
      idle.setEffectiveWeight((1 - amount) * (1 - gestureWeight)); walk.setEffectiveWeight(moving * (1 - runAmt)); run?.setEffectiveWeight(moving * runAmt);
      walk.setEffectiveTimeScale(actualSpeed > .015 ? actualSpeed / walkSpeed : 0);
      run?.setEffectiveTimeScale(actualSpeed > .015 ? actualSpeed / runSpeed : 0);
      if (inspection && gesture) inspection.setEffectiveWeight(gestureWeight);
      tweaked.forEach((b, i) => { b.quaternion.copy(rest[i].q); b.scale.copy(rest[i].s); });
      mixer.update(options.reducedMotion ? 0 : dt);
      if (options.reducedMotion) return;
      turn = THREE.MathUtils.damp(turn, THREE.MathUtils.clamp(options.turnRate || 0, -2, 2), 8, dt);
      const still = 1 - amount;
      // Standing: breathe, glance around now and then, and lean into an inspection when there's no clip for it.
      lookTimer -= dt; if (lookTimer <= 0) { lookAt = (Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * 0.7); lookTimer = 2.5 + Math.random() * 3; }
      look = THREE.MathUtils.damp(look, lookAt * still, 2.5, dt); // a gentle glance, settling back, never a spin
      if (chest) { const b = Math.sin(elapsed * 1.8) * 0.018 * still; chest.scale.set(1 + b, 1 + b * 0.6, 1 + b); }
      if (neck) neck.rotation.y += look * 0.35;
      if (head) { head.rotation.y += look * 0.45 + turn * .055; if (gesture && !inspection) head.rotation.x += Math.sin(Math.min(1, gestureTime / 1.1) * Math.PI) * 0.35; }
      if (spine) { spine.rotation.z -= turn * .022 * amount; if (gesture && !inspection) spine.rotation.x += Math.sin(Math.min(1, gestureTime / 1.1) * Math.PI) * 0.18; }
    }
  };
}
