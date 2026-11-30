// Case 005 reveal: burglary → valuation → Nora finds the watch → the anonymous return → Santa collects both
// parcels → the public unwrapping → the photograph. Off-site moments are illustrated cards; the hall moments
// are stills from the live diorama. Then the corrected headline, Marlowe's line, and a warmer last image.
import story from './story.js';
import {PLACES as P, CAMERAS} from './layout.js';
import {sceneArt} from './artwork.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const view = s => world.renderView({pos: s.pos, target: s.target, fov: s.fov || 42, photo: !!s.photo, setup: s.stage ? (on => world.env?.setStage?.(on ? s.stage : null)) : undefined});
  const cub = [P.cubbies.x + 0.9, 1.0, P.cubbies.z + 0.3];
  const slides = [
    {src: sceneArt.burglary, time: '7 Nov', text: 'Adrian uses a scheduled boiler repair to enter Unit 3B. The watch goes with him.'},
    {src: sceneArt.valuation, time: '10 Nov', text: 'He has it valued. The jeweller photographs the engraving and writes down his name.'},
    {src: sceneArt.drawer, time: 'Last week', text: 'Nora finds it in his drawer. The engraving matches Hana’s post.'},
    {src: view({pos: [2.1, 1.9, -2.3], target: [3.95, 1.0, -4.4], fov: 46, stage: 'noraCubby'}), time: '18:04', text: 'She slips it into cubby 14 in a cut-up shop bag, then turns away when her brother walks in.'},
    {src: view({pos: [2.1, 1.9, -2.3], target: [3.95, 1.1, -4.2], fov: 46, stage: 'santaCollect'}), time: '18:20', text: 'Santa collects both parcels from cubby 14. That’s the job.'},
    {src: view({...CAMERAS.photo, photo: true}), time: '18:31', text: 'The host picks Hana for a public unwrapping. The photo catches the final handover and erases everything before it.'},
  ];
  const finale = view({pos: [-1.9, 1.8, -0.6], target: [-3.2, 1.25, -2.8], fov: 44, stage: 'final'});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const html = [
      ...slides.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}</div>`,
      `<figure class="epi-slide"><img alt="Hana with her watch, Nora beside her by the tree" src="${finale}"><figcaption>Hana has her watch back. Nora stands beside her, shaking but relieved. The braver gift at the exchange was the one with no name on it.</figcaption></figure>`,
    ];
    let i = 0;
    const show = () => {
      d.innerHTML = `<div class="epi-card">${html[i]}<div class="epi-actions"><button class="kit-ghost epi-skip">Skip</button><span class="epi-dots">${html.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span><button class="kit-pop epi-next">${i === html.length - 1 ? 'See the case file' : 'Next'}</button></div></div>`;
      const img = d.querySelector('figure.epi-slide img');
      if (img && !reduced()) img.animate([{transform: 'scale(1.0)'}, {transform: 'scale(1.07)'}], {duration: 6000, fill: 'forwards', easing: 'ease-out'});
      d.querySelector('.epi-next').onclick = () => { if (++i >= html.length) end(); else show(); };
      d.querySelector('.epi-skip').onclick = end;
    };
    const end = () => { d.close(); d.remove(); resolve(); };
    d.addEventListener('cancel', e => { e.preventDefault(); end(); });
    show(); d.showModal();
  });
}
