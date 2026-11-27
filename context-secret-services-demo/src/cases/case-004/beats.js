// Case 004 interactive evidence, mounted inside the evidence card. Images are rendered live from the
// diorama (the same set the newspaper photos came from), so what you compare is the real scene.
import {CAMERAS, PLACES as P} from './layout.js';
import {rehearsalFrames, rehearsalNotes, evidenceArtwork} from './artwork.js';

const pair = (a, b, ca, cb) => `<div class="beat-pair"><figure><img class="beat-a" alt="${ca}"><figcaption>${ca}</figcaption></figure><figure><img class="beat-b" alt="${cb}"><figcaption>${cb}</figcaption></figure></div>`;

// 1. The newspaper crop next to the uncropped production frame.
export function frame(box, ctx) {
  const w = ctx.world;
  let crop = evidenceArtwork.frame, full = evidenceArtwork.frame;
  try {
    crop = w.renderView({pos: CAMERAS.photo.pos, target: CAMERAS.photo.target, fov: CAMERAS.photo.fov, w: 420, h: 300, photo: true});
    full = w.renderView({pos: CAMERAS.full.pos, target: CAMERAS.full.target, fov: CAMERAS.full.fov, w: 420, h: 300, photo: true});
  } catch {}
  box.innerHTML = `<div class="beat beat-compare">${pair(crop, full, 'In the newspaper', 'The full frame')}
    <div class="beat-steps"><button type="button" class="beat-step" data-s="light">Lighting stand</button><button type="button" class="beat-step" data-s="rig">Camera rig</button><button type="button" class="beat-step" data-s="board">Continuity board</button></div>
    <p class="beat-result" role="status">Find what the crop left out.</p></div>`;
  box.querySelector('.beat-a').src = crop; box.querySelector('.beat-b').src = full;
  const notes = {light: 'A film light on a stand, just outside the crop.', rig: 'The camera rig itself, at the edge of the frame.', board: 'The clapper: “VALE PROMO · SC 3 · TK 2.” A staged scene, shot as take two.'};
  const seen = new Set(), status = box.querySelector('.beat-result');
  box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { seen.add(b.dataset.s); b.classList.add('on'); status.textContent = notes[b.dataset.s] + (seen.size === 3 ? ' It was a performance. Which necklace, though?' : ''); });
  return () => {};
}

// 2. The pictured "open display" vs the real exhibition cabinet.
export function stands(box, ctx) {
  const w = ctx.world, cam = CAMERAS.extras[1];
  let photo = evidenceArtwork.stands, real = evidenceArtwork.stands, cab = evidenceArtwork.stands;
  try {
    photo = w.renderView({pos: cam.pos, target: cam.target, fov: cam.fov, w: 420, h: 300, setup: on => w.env?.setStage?.(on ? cam.stage : null)});
    real = w.renderView({pos: [P.stand.x - 1.7, 1.2, P.stand.z + 1.3], target: [P.stand.x, 0.6, P.stand.z], fov: 42, w: 420, h: 300});
    cab = w.renderView({pos: [P.display.x + 1.4, 1.6, P.display.z + 1.6], target: [P.display.x, 0.9, P.display.z], fov: 42, w: 420, h: 300});
  } catch {}
  box.innerHTML = `<div class="beat beat-compare">${pair(photo, real, 'The open display (photo)', 'This stand, from the side')}
    <div class="beat-steps"><button type="button" class="beat-step on" data-v="stand">Staging stand</button><button type="button" class="beat-step" data-v="cabinet">Exhibition cabinet</button></div>
    <p class="beat-result" role="status">From the photo’s angle it could be anything. From the side: casters under a curtain, no lock.</p></div>`;
  box.querySelector('.beat-a').src = photo; box.querySelector('.beat-b').src = real;
  const status = box.querySelector('.beat-result'), cap = box.querySelectorAll('figcaption')[1];
  box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    box.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b));
    const c = b.dataset.v === 'cabinet';
    box.querySelector('.beat-b').src = c ? cab : real; cap.textContent = c ? 'The exhibition cabinet' : 'This stand, from the side';
    status.textContent = c ? 'The real cabinet: a fixed wooden plinth and an archive lock. Not what the photo shows.' : 'From the photo’s angle it could be anything. From the side: casters under a curtain, no lock.';
  });
  return () => {};
}

// 3. Owen's rehearsal recording, three moments.
export function scrub(box) {
  const times = ['18:33:10', '18:35:02', '18:35:40'];
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = rehearsalFrames[i]; img.alt = `Rehearsal recording at ${times[i]}: ${rehearsalNotes[i]}`; status.textContent = rehearsalNotes[i]; box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}
