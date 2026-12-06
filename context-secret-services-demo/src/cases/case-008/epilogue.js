// Case 008 reveal: the speaker test, the nine seconds, the parcel, the photo pulled back to show what it left out,
// the recaps the morning after, the work order; then the corrected headline and the last exchange.
import story from './story.js';
import {CAMERAS} from './layout.js';
import {sceneArt} from './artwork.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const view = s => world.renderView({pos: s.pos, target: s.target, fov: s.fov || 46, photo: !!s.photo, hideHost: !s.photo && !s.keepHost, setup: s.stage ? (on => world.env?.setStage?.(on ? s.stage : null)) : undefined});
  const slides = [
    {src: view({pos: [0.8, 3.0, -0.6], target: [-2.0, 1.0, 1.4], fov: 52, stage: 'test'}), time: '23:20', text: 'Theo arrives for job LQ-0412 and tests the shop-floor speakers, where the work order told him to stay. The venue tablet, signed in to Lyra’s account since Monday, plays her playlist.'},
    {src: view({pos: [2.4, 2.5, -0.4], target: [-0.4, 1.0, -3.9], fov: 52, stage: 'pause'}), time: '23:42', text: 'The music stops for nine seconds. Out front, Theo logs the dropout. In the listening room, Victor lifts the drive out of its case.'},
    {src: view({pos: [3.9, 2.9, -1.7], target: [5.5, 0.9, 0.8], fov: 56, stage: 'pack'}), time: '23:49', text: 'In the service corridor, the drive goes into a cable pouch and into cabinet 3, booked from the management login as “replacement audio cables” for Northline.'},
    {src: view({...CAMERAS.photo, photo: true}), time: '23:58', text: 'The photograph everyone shared: Theo under the awning with a sleeve in Lyra’s handwriting.'},
    {src: view({pos: CAMERAS.reveal.pos, target: [-2.4, 0.9, 0.6], fov: 58, keepHost: true, stage: 'pullback'}), time: '23:58', text: 'Pulled back: the sleeve came from the test bench, the window screen just mirrors the tablet, and behind the door is the corridor where the parcel was waiting.'},
    {src: sceneArt.recaps, time: '08:15', text: 'Next morning the recaps arrive: audio twins, a 97% match. The coincidence came after the theft, not before it. A recap shows taste. It doesn’t show where anyone was, or who they are.'},
    {src: sceneArt.notice, time: 'On file', text: 'The work order that put Theo in the shop, issued from the manager’s login in Lyra’s name.'},
  ];
  const finale = view({pos: [0.2, 1.9, 6.4], target: [-2.8, 1.3, 3.3], stage: 'final', keepHost: true});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const html = [
      ...slides.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}<p><i>An original fictional mystery inspired by the “audio twin” listening-recap trend. The music app is unnamed, and every recap, playback record and person here is invented.</i></p></div>`,
      `<figure class="epi-slide"><img alt="Lyra and Theo under the awning, the rain easing" src="${finale}"><figcaption>The courier left empty-handed. The launch went ahead that night, a few hours late. Two strangers with the same B-side are still arguing about it.</figcaption></figure>`,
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
