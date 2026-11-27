// Case 003 reveal: the same interval from three connected viewpoints, then back to the newspaper photo's
// exact position, the corrected headline and the closing exchange. Rendered as stills from the live
// diorama (with posed copies of the cast), with a slow push-in. No new facts: it confirms the reconstruction.
import story from './story.js';
import {PLACES as P, CAMERAS} from './layout.js';

const SHOTS = [
  {stage: 'court', pos: [-2.6, 2.5, -0.5], target: [-5.1, 1.05, 1.0], fov: 40, time: '21:09', text: 'Eli stops practicing and supports his wrist. He starts the recording.'},
  {stage: 'foyer', pos: [4.4, 2.3, 0.9], target: [0.8, 1.0, 0.1], fov: 40, time: '21:13', text: 'In the foyer, Nadia helps him. Outside, the sound continues.'},
  {stage: 'bay', pos: [0.9, 2.5, -1.35], target: [2.0, 0.9, -3.5], fov: 44, time: '21:16', text: 'Mara moves the concealed collection through the service bay.'},
  {photo: true, time: '21:14', text: 'And this is the moment the photograph caught: the medical kit, framed like a confession.'},
];

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const stills = SHOTS.map(s => ({...s, src: s.photo
    ? world.renderView({pos: CAMERAS.photo.pos, target: CAMERAS.photo.target, fov: 40, photo: true})
    : world.renderView({pos: s.pos, target: s.target, fov: s.fov, setup: on => world.env?.setStage?.(on ? s.stage : null)})}));
  const final = world.renderView({pos: [-2.6, 1.7, 4.9], target: [-4.0, 0.8, 2.6], fov: 38, setup: on => world.env?.setStage?.(on ? 'final' : null)});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const slides = [
      ...stills.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Correction</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}</div>`,
      `<figure class="epi-slide"><img alt="The recovered collection beside the court-repair estimate" src="${final}"><figcaption>The collection, recovered, beside the court-repair estimate. The recording has stopped. For the first time tonight, the court is genuinely quiet.</figcaption></figure>`,
    ];
    let i = 0;
    const show = () => {
      d.innerHTML = `<div class="epi-card">${slides[i]}<div class="epi-actions"><button class="kit-ghost epi-skip">Skip</button><span class="epi-dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span><button class="kit-pop epi-next">${i === slides.length - 1 ? 'See the case file' : 'Next'}</button></div></div>`;
      const img = d.querySelector('.epi-slide img');
      if (img && !reduced()) img.animate([{transform: 'scale(1.0)'}, {transform: 'scale(1.07)'}], {duration: 6000, fill: 'forwards', easing: 'ease-out'});
      d.querySelector('.epi-next').onclick = () => { if (++i >= slides.length) end(); else show(); };
      d.querySelector('.epi-skip').onclick = end;
    };
    const end = () => { d.close(); d.remove(); resolve(); };
    d.addEventListener('cancel', e => { e.preventDefault(); end(); });
    show(); d.showModal();
  });
}
