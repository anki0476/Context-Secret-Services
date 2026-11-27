// Case 004 reveal: the promotion plays as intended, the view pulls back to the set, the original sits in
// its real display, Celia packs and moves it, the old photos publish, and her line, "Look. He's holding it.",
// lands differently. Then the corrected front page and the final exchange. Stills from the live diorama.
import story from './story.js';
import {PLACES as P, CAMERAS} from './layout.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue, ex = CAMERAS.extras;
  const view = (spec) => world.renderView({pos: spec.pos, target: spec.target, fov: spec.fov || 40, photo: !!spec.photo, setup: spec.stage ? (on => world.env?.setStage?.(on ? spec.stage : null)) : undefined});
  const shots = [
    {...ex[0], time: '17:48', text: 'The promotion, as intended. Robert the spy receives the necklace…'},
    {pos: CAMERAS.photo.pos, target: CAMERAS.photo.target, fov: CAMERAS.photo.fov, photo: true, time: '17:40', text: '…Robert the thief takes it…'},
    {...ex[1], time: '17:56', text: '…and Robert the vigilante enters the frame.'},
    {pos: CAMERAS.full.pos, target: CAMERAS.full.target, fov: CAMERAS.full.fov, stage: 'pullback', time: '18:05', text: 'Pull back: film lights, the staging stand, and Mira collecting the replica. The performances end.'},
    {pos: [P.display.x + 1.5, 1.7, P.display.z + 1.7], target: [P.display.x, 1.2, P.display.z], fov: 38, stage: 'display', time: '18:20', text: 'Across the building, the original sits in its real display.'},
    {pos: [P.display.x + 0.25, 1.75, P.display.z + 2.0], target: [P.display.x + 0.4, 1.3, P.display.z], fov: 46, stage: 'celiaCabinet', time: '18:32', text: 'Celia opens the cabinet with her key. Unremarkable, until you know where it’s going.'},
    {pos: [P.lx07.x - 0.9, 2.1, P.lx07.z + 1.55], target: [P.lx07.x + 0.45, 0.85, P.lx07.z], fov: 46, stage: 'celiaCase', time: '18:35', text: 'Through the service passage, into lighting case LX-07.'},
    {pos: [P.promo.x - 0.35, 1.8, P.promo.z + 2.95], target: [P.promo.x + 0.8, 1.7, P.promo.z + 0.9], fov: 52, stage: 'celiaPoint', time: '18:50', text: '“Look. He’s holding it.” The line hasn’t changed. Its purpose has.'},
  ];
  const stills = shots.map(s => ({...s, src: view(s)}));
  const front = view({pos: CAMERAS.full.pos, target: CAMERAS.full.target, fov: CAMERAS.full.fov, photo: true});
  const after = view({pos: [-1.45, 1.7, 0.65], target: [-1.0, 1.1, -0.95], fov: 50, stage: 'clipping'});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const slides = [
      ...stills.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2><p><i>${E.sub}</i></p><img alt="The full production photograph" src="${front}" style="width:70%;margin:10px auto 6px;display:block;border-radius:10px;border:2px solid #8b6440"></div>`,
      `<div class="epi-slide epi-paper">${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}</div>`,
      `<figure class="epi-slide"><img alt="A staff member removes the accusatory clipping beside Robert's poster" src="${after}"><figcaption>A staff member takes down the clipping beside Robert’s poster. Outside, people are still looking at the earlier photographs. Solving it doesn’t instantly correct everyone’s feed.</figcaption></figure>`,
    ];
    let i = 0;
    const show = () => {
      d.innerHTML = `<div class="epi-card">${slides[i]}<div class="epi-actions"><button class="kit-ghost epi-skip">Skip</button><span class="epi-dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span><button class="kit-pop epi-next">${i === slides.length - 1 ? 'See the case file' : 'Next'}</button></div></div>`;
      const img = d.querySelector('figure.epi-slide img');
      if (img && !reduced()) img.animate([{transform: 'scale(1.0)'}, {transform: 'scale(1.07)'}], {duration: 6000, fill: 'forwards', easing: 'ease-out'});
      d.querySelector('.epi-next').onclick = () => { if (++i >= slides.length) end(); else show(); };
      d.querySelector('.epi-skip').onclick = end;
    };
    const end = () => { d.close(); d.remove(); resolve(); };
    d.addEventListener('cancel', e => { e.preventDefault(); end(); });
    show(); d.showModal();
  });
}
