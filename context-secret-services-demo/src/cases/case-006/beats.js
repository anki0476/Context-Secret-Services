// Case 006 interactive evidence, mounted inside the evidence card.
import {sequences} from './artwork.js';
import {CAMERAS} from './layout.js';

const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

// Three recordings share one scrubber; the clue decides which sequence plays.
export function scrub(box, ctx, clue) {
  const seq = sequences[clue?.id] || sequences.rehearsal;
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${seq.times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = seq.frames[i]; img.alt = `${seq.times[i]}: ${seq.notes[i]}`; status.textContent = seq.notes[i]; box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}

// The eye test: the same grey insert under three lights.
export function eyes(box) {
  const lights = {warm: {bg: '#3a2a20', glow: '#ffd09a', iris: '#9aa0a8', ring: '#d8dbe0', note: 'Warm mirror light: the insert is plainly grey.'}, white: {bg: '#2b2f3a', glow: '#ffffff', iris: '#a3a9b2', ring: '#e4e7ec', note: 'Plain white light: still grey.'}, teal: {bg: '#10363a', glow: '#6fe8ff', iris: '#8fd0ff', ring: '#cfefff', note: 'The corridor’s teal gel: pale blue. The insert didn’t change; the light did. A colour comparison is not a name.'}};
  const art = k => { const L = lights[k]; return svg(320, 220, `<rect width="320" height="220" rx="16" fill="${L.bg}"/><circle cx="160" cy="100" r="80" fill="${L.glow}" opacity=".18"/><ellipse cx="160" cy="100" rx="62" ry="40" fill="${L.ring}"/><circle cx="160" cy="100" r="28" fill="${L.iris}"/><circle cx="160" cy="100" r="11" fill="#14141a"/><circle cx="150" cy="90" r="5" fill="#fff" opacity=".8"/><text x="160" y="196" text-anchor="middle" font-family="monospace" font-size="12" fill="#fff">grey eye insert · ${k} light</text>`); };
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt="A grey eye insert"><div class="beat-steps">${Object.keys(lights).map(k => `<button type="button" class="beat-step" data-l="${k}">${k === 'teal' ? 'Corridor teal' : k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const set = k => { img.src = art(k); status.textContent = lights[k].note; box.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === k)); };
  box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => set(b.dataset.l));
  set('warm');
  return () => {};
}

// The costumes vs the security frame (rendered live from the photo moment).
export function costumes(box, ctx) {
  let frame = '';
  try { frame = ctx.world?.renderView({pos: CAMERAS.photo.pos, target: [0.3, 1.45, -3.6], fov: 20, w: 360, h: 300, photo: true}) || ''; } catch {}
  const opts = {cal: 'Cal’s costume: a rigid metal shoulder plate. The figure in the frame has none.', jonah: 'Jonah’s costume: a stitched repair on the chest. Not in the frame.', frame: 'The frame: an uneven hem, a hood, and a silver fastener at the neck. Neither booked costume has those.'};
  box.innerHTML = `<div class="beat beat-compare"><div class="beat-pair"><figure><img class="beat-a" alt="The security frame, enlarged"><figcaption>The security frame</figcaption></figure><figure><img class="beat-b" alt="The booked costumes"><figcaption>The booked costumes</figcaption></figure></div>
    <div class="beat-steps"><button type="button" class="beat-step" data-c="cal">Cal’s</button><button type="button" class="beat-step" data-c="jonah">Jonah’s</button><button type="button" class="beat-step" data-c="frame">The frame</button></div><p class="beat-result" role="status">Compare each costume with the frame.</p></div>`;
  box.querySelector('.beat-a').src = frame || ctx.story?.artwork?.costumes || '';
  import('./artwork.js').then(m => { box.querySelector('.beat-b').src = m.evidenceArtwork.costumes; if (!frame) box.querySelector('.beat-a').src = m.evidenceArtwork.costumes; });
  const status = box.querySelector('.beat-result'), seen = new Set();
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { seen.add(b.dataset.c); b.classList.add('on'); status.textContent = opts[b.dataset.c] + (seen.size === 3 ? ' The figure wore a third costume.' : ''); });
  return () => {};
}

// The spare cloak: slide the fastener's outline into the torn collar until they line up.
export function cloak(box) {
  const draw = v => { const x = 40 + v * 1.6; return svg(320, 220, `<rect width="320" height="220" rx="16" fill="#efe7da"/><path d="M40 30h240l20 170H20z" fill="#2f6b3a"/>
    <path d="M190 30q12 22 0 44q-12 -22 0 -44" fill="#efe7da"/><path d="M20 200l40-22 40 22 40-28 40 28 40-22 40 22" fill="#efe7da"/>
    <g transform="translate(${x} 52)"><circle r="14" fill="none" stroke="#d7dde3" stroke-width="6"/><path d="M-4 -14q8 20 0 30" stroke="#2f6b3a" stroke-width="5" fill="none"/></g>
    <text x="160" y="214" text-anchor="middle" font-family="monospace" font-size="11" fill="#3a3340">${Math.abs(x - 190) < 6 ? 'aligned: the fastener was cut from this collar' : 'slide the fastener into the tear'}</text>`); };
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt="The spare cloak with a torn collar"><input class="beat-slider" type="range" min="0" max="100" value="10" aria-label="Move the fastener toward the tear"><p class="beat-result" role="status">The frame shows a silver fastener at the neck. The spare cloak has a fresh tear at its collar.</p></div>`;
  const img = box.querySelector('.beat-frame'), sl = box.querySelector('.beat-slider'), status = box.querySelector('.beat-result');
  const set = () => { const v = +sl.value; img.src = draw(v); if (Math.abs(40 + v * 1.6 - 190) < 6) status.textContent = 'A perfect fit, and the hem was hacked short on one side. Someone built a third costume from the cinema’s own spares.'; };
  sl.oninput = set; set();
  return () => {};
}
