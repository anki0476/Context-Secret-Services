// Medical-kit inspection: the newspaper photo's crop of the case Eli carries, beside the hall's kit.
// Check each matching feature, then turn the kit over to find the marking the photo hid.
import {evidenceArtwork} from './artwork.js';
import {PLACES as P, CAMERAS} from './layout.js';

const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const UNDERSIDE = svg(320, 300, `<rect width="320" height="300" rx="22" fill="#eef1ee"/><rect x="50" y="80" width="220" height="140" rx="16" fill="#2c3340"/>
  <rect x="110" y="100" width="100" height="100" rx="12" fill="#c8243e"/><path d="M146 116h28v28h28v28h-28v28h-28v-28h-28v-28h28z" fill="#fff"/>
  <text x="160" y="252" text-anchor="middle" font-family="monospace" font-size="14" fill="#3a3340" font-weight="bold">HALL FIRST AID</text>`);
const FEATURES = [
  {id: 'handle', label: 'Handle', note: 'Both: a recessed handle on top. The donation container has a raised loop handle instead.'},
  {id: 'corner', label: 'Lower corner', note: 'Both: the bottom-left corner is dented in the same place.'},
  {id: 'strap', label: 'Strap', note: 'Both: a single fastening strap across the middle with a brass buckle.'},
];

export function compare(box, ctx) {
  // A close crop of the newspaper photo, rendered from the photographer's position.
  let crop = '';
  try { crop = ctx.world?.renderView({pos: CAMERAS.photo.pos, target: [P.host.x + 0.36, 0.55, P.host.z - 0.12], fov: 9, w: 420, h: 300, photo: true}) || ''; } catch {}
  box.innerHTML = `<div class="beat beat-compare">
    <div class="beat-pair"><figure><img class="beat-crop" alt="Close-up of the dark case in the newspaper photo"><figcaption>In the photo</figcaption></figure>
    <figure><img class="beat-kit" alt="The hall's first-aid kit"><figcaption class="beat-kit-cap">The hall’s kit</figcaption></figure></div>
    <div class="beat-steps beat-features">${FEATURES.map(f => `<button type="button" class="beat-step" data-f="${f.id}">${f.label}</button>`).join('')}</div>
    <button type="button" class="kit-pop beat-play beat-flip">↻ Turn it over</button>
    <p class="beat-result" role="status">Compare the three features, then turn the kit over.</p></div>`;
  const img = box.querySelector('.beat-kit'), status = box.querySelector('.beat-result'), checked = new Set();
  box.querySelector('.beat-crop').src = crop || evidenceArtwork.kit;
  img.src = evidenceArtwork.kit;
  box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = FEATURES.find(x => x.id === b.dataset.f); checked.add(f.id); b.classList.add('on'); status.textContent = f.note + (checked.size === 3 ? ' All three match.' : ''); });
  let flipped = false;
  box.querySelector('.beat-flip').onclick = () => {
    flipped = !flipped; img.animate([{transform: 'rotateY(0)'}, {transform: 'rotateY(90deg)'}, {transform: 'rotateY(0)'}], {duration: 420});
    setTimeout(() => { img.src = flipped ? UNDERSIDE : evidenceArtwork.kit; box.querySelector('.beat-kit-cap').textContent = flipped ? 'Underside' : 'The hall’s kit'; }, 210);
    if (flipped) status.textContent = 'A white cross on red, hidden against his leg in the photograph. It’s the hall’s medical kit.';
  };
  return () => {};
}
