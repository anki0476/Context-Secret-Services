// Case 004 (The Last Safe) reveal: the diagnostic file, the cabinet at 20:52, the hatch, cue 14, the photo and the
// photo pulled back, the disposal booking; then the corrected headline and the last exchange.
import story from './story.js';
import {CAMERAS} from './layout.js';
import {sceneArt} from './artwork.js';

export function epilogue({world, reduced}) {
  const E = story.epilogue;
  const view = s => world.renderView({pos: s.pos, target: s.target, fov: s.fov || 46, photo: !!s.photo, hideHost: !s.photo && !s.keepHost, setup: s.stage ? (on => world.env?.setStage?.(on ? s.stage : null)) : undefined});
  const slides = [
    {src: sceneArt.diag, time: '19:05', text: 'From the director’s station, a diagnostic file is added to the AI’s demo package. Line 37 is a recovery password.'},
    {src: view({pos: [1.5, 2.5, -0.4], target: [-0.6, 1.0, -3.0], fov: 52, stage: 'cabinet'}), time: '20:52', text: 'While Anika does the sound check on stage, Gideon opens cabinet B with his own badge and PIN. The dossier comes out. A look-alike diagnostic cartridge goes in.'},
    {src: view({pos: [5.2, 2.2, -3.9], target: [6.3, 1.0, -1.5], fov: 54, stage: 'hatch'}), time: '20:56', text: 'The dossier, sealed in a grey pouch, goes into the dispatch hatch.'},
    {src: sceneArt.cue, time: '21:09', text: 'Cue 14 sends Anika to fetch “the demonstration cartridge” from cabinet B and dock it after the reveal.'},
    {src: view({...CAMERAS.photo, photo: true}), time: '21:17', text: 'ARCHIVE UNLOCKED, through an ordinary recovery login. Tess takes the photograph everyone shared.'},
    {src: view({pos: CAMERAS.reveal.pos, target: [-1.6, 1.0, -2.6], fov: 58, stage: 'pullback'}), time: '21:17', text: 'Pulled back: the screen runs on the demo server, the cabinet on its own controller, and the drive in Anika’s hand has an amber light. The photo supplied closeness. Gideon supplied the cause.'},
    {src: story.artwork.booking, time: '21:31', text: 'Ten minutes after the photo goes viral, the dossier’s pouch is booked as failed hardware for secure disposal.'},
  ];
  const finale = view({pos: [-1.75, 1.9, -0.5], target: [-2.6, 1.25, 1.7], stage: 'final'});
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog recon-epilogue'; d.setAttribute('aria-label', 'What really happened');
    document.body.append(d);
    const html = [
      ...slides.map(s => `<figure class="epi-slide"><img alt="${s.text}" src="${s.src}"><figcaption><b>${s.time}</b> ${s.text}</figcaption></figure>`),
      `<div class="epi-slide epi-paper"><span class="kit-stamp">Corrected edition</span><h2>${E.headline}</h2>${E.closing.map(([who, line]) => `<p><b>${who}:</b> “${line}”</p>`).join('')}<p><i>An original fictional mystery inspired by anxiety about AI and encryption. The “breakthrough” is part of the mystery, not a claim that real AI has broken modern encryption. Ashgrove Labs and everyone here are invented.</i></p></div>`,
      `<figure class="epi-slide"><img alt="Anika and Tess talking by the glass partition; Gideon and Felix by the dispatch hatch" src="${finale}"><figcaption>The acquisition is suspended pending review of the recovered dossier. Anika’s work will be judged on what it actually showed. Felix has to explain the bypass.</figcaption></figure>`,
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
