import * as THREE from 'three';

// Stance foot travel / stance duration, scaled to the world model's size (the procedural cat's walk).
export const CALICO_WALK_SPEED = .32 / (.62 * .8) * 1.3;

// Clips are matched by name, so any rig works: "Walk"/"Walking", "Run"/"Running", "Idle", "Inspect".
const findClip = (gltf, re) => gltf.animations.find(a => re.test(a.name));

// Who standing characters look at: the detective while investigating (set by the world each frame), unless a
// caller passes its own options.look.
let sharedLook = null;
export function setLookTarget(v) { sharedLook = v || null; }

// Turn a bone about an axis given in the character root's frame (so it is the same motion on any rig, whatever
// each bone's local axes are). Uses last frame's world matrices: no matrix updates, so it is cheap per frame.
const _ax = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _rq = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function turn(bone, angle, x, y, z) {
  if (!bone?.parent || !angle) return;
  bone.parent.matrixWorld.decompose(_p, _pq, _s);
  _ax.set(x, y, z).applyQuaternion(_rq).applyQuaternion(_pq.invert()).normalize();
  bone.quaternion.premultiply(_q.setFromAxisAngle(_ax, angle));
}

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
  const root = gltf.scene;
  const head = bone('mixamorigHead', 'Head'), neck = bone('mixamorigNeck', 'Neck', 'neck'), spine = bone('mixamorigSpine1', 'mixamorigSpine', 'Spine', 'Spine01'), chest = bone('mixamorigSpine2', 'Spine2', 'Spine02');
  const armL = bone('mixamorigLeftArm', 'LeftArm'), armR = bone('mixamorigRightArm', 'RightArm');
  // Head, neck, spine and arms get small procedural offsets on top of the animation, so each frame must start
  // from the animation's own pose, not from last frame's offset one. The mixer can't be relied on for that: it
  // only writes a bone when the clip's value changes, so with a still pose (the standing Idle) it writes nothing
  // and the offsets piled up frame after frame (arms slowly swinging up past the head, 0.0.44 and earlier). So
  // the clean, offset-free pose is kept here: restored before the mixer runs, re-captured after it.
  const tweaked = [head, neck, spine, chest, armL, armR].filter(Boolean), clean = tweaked.map(b => ({q: b.quaternion.clone(), s: b.scale.clone()}));
  let amount = 0, runAmt = 0, gestureTime = 0, gesture = false, turnAmt = 0, elapsed = 0;
  // Idle life: each character gets its own rhythm, so a room of them never breathes in step.
  const seed = Math.random() * 100, breathRate = 1.5 + Math.random() * 0.5, swayRate = 0.35 + Math.random() * 0.2;
  let glanceYaw = 0, glancePitch = 0, glanceTimer = 1 + Math.random() * 3, yaw = 0, pitch = 0;
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  // Breathing, weight shift, a little arm sway, and the head: glances around, and turns to the detective when
  // she comes close and is in front. `still` is how much the character is standing (0 while walking).
  function life(dt, options, still) {
    const t = elapsed + seed;
    root.matrixWorld.decompose(_p, _rq, _s); // the root's turn, for the axes below
    const breath = Math.sin(t * breathRate), sway = Math.sin(t * swayRate);
    if (chest) { const b = breath * 0.016 * still; chest.scale.set(1 + b, 1 + b * 0.6, 1 + b); turn(chest, -breath * 0.012 * still, 1, 0, 0); }
    turn(spine, sway * 0.018 * still, 0, 0, 1);
    // Arms barely move: they settle a touch with each breath and drift on two slow, unrelated waves, so there is
    // no visible rhythm (about a centimetre at the hand), never a swing.
    const drift = s => (Math.sin(t * 0.31 + s) + Math.sin(t * 0.17 + s * 2.3)) * 0.006;
    turn(armL, (drift(0) + breath * 0.005) * still, 1, 0, 0);
    turn(armR, (drift(1.9) + breath * 0.005) * still, 1, 0, 0);
    // Glances: now and then an unhurried look to one side, or back to straight ahead.
    glanceTimer -= dt;
    if (glanceTimer <= 0) { const ahead = Math.random() < 0.45; glanceYaw = ahead ? 0 : (Math.random() - 0.5) * 0.7; glancePitch = ahead ? 0 : (Math.random() - 0.4) * 0.12; glanceTimer = 3.5 + Math.random() * 5; }
    let ty = glanceYaw, tp = glancePitch, want = 0;
    const target = options.look === false ? null : options.look || sharedLook;
    if (target && head) {
      head.getWorldPosition(v); w.copy(target);
      const d = Math.hypot(w.x - v.x, w.z - v.z);
      if (d > 0.3 && d < 5) {
        root.worldToLocal(w.setY(target.y + 0.45)); const hl = root.worldToLocal(v.clone());
        const a = Math.atan2(w.x - hl.x, w.z - hl.z);
        if (Math.abs(a) < 1.9) { want = 1; ty = Math.max(-1.05, Math.min(1.05, a)); tp = Math.max(-0.25, Math.min(0.5, Math.atan2(hl.y - w.y, Math.hypot(w.x - hl.x, w.z - hl.z)) * 0.8)); }
      }
    }
    yaw = THREE.MathUtils.damp(yaw, ty * still, want ? 3.0 : 1.6, dt); pitch = THREE.MathUtils.damp(pitch, tp * still, 3, dt);
    // The shoulders join in a little when they turn far.
    turn(chest, yaw * 0.15, 0, 1, 0);
    turn(neck, yaw * 0.35, 0, 1, 0); turn(neck, pitch * 0.4, 1, 0, 0);
    turn(head, yaw * 0.5 + turnAmt * 0.055, 0, 1, 0); turn(head, pitch * 0.6, 1, 0, 0);
  }
  return {
    walkSpeed,
    inspect() { if (gesture) return; gesture = true; gestureTime = 0; inspection?.reset().setEffectiveWeight(0).play(); },
    // For a held pose (sitting, carrying, reaching): breathing and the head only, on top of the pose the caller
    // has just set. The pose resets the bones each frame, so nothing piles up.
    layer(dt, options = {}) { if (options.reducedMotion) return; dt = Math.min(Math.max(dt, 0), .1); elapsed += dt; life(dt, options, 1); },
    reset() { amount = 0; runAmt = 0; gesture = false; gestureTime = 0; turnAmt = 0; inspection?.stop(); walk.time = 0; idle.time = 0; if (run) run.time = 0; },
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
      tweaked.forEach((b, i) => { b.quaternion.copy(clean[i].q); b.scale.copy(clean[i].s); });
      mixer.update(options.reducedMotion ? 0 : dt);
      tweaked.forEach((b, i) => { clean[i].q.copy(b.quaternion); clean[i].s.copy(b.scale); });
      if (options.reducedMotion) return;
      turnAmt = THREE.MathUtils.damp(turnAmt, THREE.MathUtils.clamp(options.turnRate || 0, -2, 2), 8, dt);
      const still = 1 - amount;
      life(dt, options, still);
      if (head && gesture && !inspection) turn(head, Math.sin(Math.min(1, gestureTime / 1.1) * Math.PI) * 0.35, 1, 0, 0);
      if (spine) { turn(spine, -turnAmt * .022 * amount, 0, 0, 1); if (gesture && !inspection) turn(spine, Math.sin(Math.min(1, gestureTime / 1.1) * Math.PI) * 0.18, 1, 0, 0); }
    }
  };
}
