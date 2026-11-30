// Case 006 reveal: the message, the assumption, the escort, the booth, the corridor frame, the locker; then the
// corrected headline and Marlowe's line. Stills from the live diorama plus one illustrated card.
import story from './story.js';
import {PLACES as P, CAMERAS} from './layout.js';
import {sceneArt} from './artwork.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const view = s => world.renderView({pos: s.pos, target: s.target, fov: s.fov || 44, photo: !!s.photo, hideHost: true, setup: s.stage ? (on => world.env?.setStage?.(on ? s.stage : null)) : undefined});
  const D = P.desk;
  const slides = [
    {src: view({pos: [-3.6, 2.0, 1.6], target: [-6.2, 1.8, -0.6], fov: 46}), time: 'All week', text: 'The fan night is built around one question: who is behind the mask? Everyone arrives with a preferred answer.'},
    {src: sceneArt.message, time: '18:20', text: '“Your surprise guest has arrived.” The sender never names anyone. Dana does.'},
    {src: view({pos: [-1.55, 1.9, -1.9], target: [-3.0, 1.25, 0.0], fov: 48, stage: 'escort'}), time: '18:42', text: 'A third costume, stitched together from the cinema’s spares, is escorted through the staff door during the places call.'},
    {src: view({pos: [0.4, 2.0, -3.2], target: [2.4, 1.15, -3.95], fov: 46, stage: 'take'}), time: '18:48', text: 'The archive comes out of its cabinet and into case AV-4.'},
    {src: view({...CAMERAS.photo, photo: true}), time: '18:50', text: 'The security camera’s frame: everyone will argue about the eyes. Nobody asks about the case.'},
    {src: view({pos: [-3.5, 2.15, -2.75], target: [-5.0, 1.05, -4.15], fov: 52, stage: 'locker'}), time: '18:53', text: 'Through the hatch, out of the mask. Leon locks the case in the transit locker, booked to leave with the equipment.'},
  ];
  const finale = view({pos: [-2.0, 1.9, 0.9], target: [-4.0, 1.1, -0.2], fov: 46, stage: 'final'});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const html = [
      ...slides.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}<p><i>A fictional fan-night mystery. Neither actor was present; nothing here says anything about the film.</i></p></div>`,
      `<figure class="epi-slide"><img alt="The recovered archive case on the ticket desk" src="${finale}"><figcaption>The archive is back on the ticket desk. Doors open in twenty minutes. Outside, the fans are still arguing about the eyes.</figcaption></figure>`,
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
