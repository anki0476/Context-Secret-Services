// Case 007 reveal: two Jaxons after the chamber, one sent home, the records, the held door, the cancelled
// retrieval; then the corrected headline and the last exchange. Stills from the live diorama plus two cards.
import story from './story.js';
import {CAMERAS} from './layout.js';
import {sceneArt} from './artwork.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const view = s => world.renderView({pos: s.pos, target: s.target, fov: s.fov || 46, photo: !!s.photo, hideHost: !s.photo, setup: s.stage ? (on => world.env?.setStage?.(on ? s.stage : null)) : undefined});
  const slides = [
    {src: view({pos: [2.1, 2.3, 2.25], target: [-2.6, 1.1, 0.35], fov: 52, stage: 'copy'}), time: '23:41', text: 'The chamber opens. Two Jaxons: one wakes in Recovery and Return, the other is still on the platform. The console writes it down: returned, and retained.'},
    {src: view({pos: [1.2, 2.0, 2.8], target: [-3.2, 1.0, 3.4], stage: 'escort'}), time: '23:52', text: 'One Jaxon, in his own clothes and holding his belongings bag, is put in the transport and driven through the gate.'},
    {src: view({pos: [4.2, 2.1, 2.2], target: [5.0, 1.0, 0.0], stage: 'records'}), time: '00:03', text: 'The other, in scrubs, finds the records room and the ledger: five people before him, all “retained”. He talks into a recorder, then writes home.'},
    {src: view({pos: [-1.6, 2.4, -2.4], target: [0.6, 1.3, -1.4], stage: 'hold'}), time: '00:14', text: 'A chlorine alarm in section C. He asks to be let out. At console 1, Dr Halden presses HOLD, and walks away.'},
    {src: view({...CAMERAS.photo, photo: true}), time: '08:10', text: 'Lucinda’s photograph. Everyone read it as a replacement standing over his victim. It was a man finding the person who tried to warn him.'},
    {src: sceneArt.retrieval, time: 'Now', text: 'The facility’s last request: collect the “returned subject”. Cancelled. He is a witness, not a property of the study.'},
    {src: sceneArt.form, time: 'On file', text: 'The study’s own service form, recovered from the clipboard.'},
  ];
  const finale = view({pos: [-0.5, 1.9, 4.4], target: [-2.6, 1.1, 3.1], stage: 'final'});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const html = [
      ...slides.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}<p><i>An original science-fiction case inspired by a fan theory about a popular open-world game. Its events and explanation are invented, not claims about the game.</i></p></div>`,
      `<figure class="epi-slide"><img alt="Jaxon and Lucinda outside the annex at dawn" src="${finale}"><figcaption>Outside, the canal is getting light. Jaxon has a witness statement to give, and someone to remember.</figcaption></figure>`,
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
