// Case 007 interactive evidence, mounted inside the evidence card.
//  slide  – drag the open chamber door aside to read the console's second line
//  sync   – two recordings with disagreeing clocks: pick the frame in each where the same horn sounds
//  tape   – wind a damaged tape past the crumpled section
//  pair   – match the message Jaxon received with the right entry in the study handset's outbox
//  scrub  – step through the corridor camera
import {syncSeq, tapeSeq, sequences} from './artwork.js';

const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const tx = (x, y, s, v, fill = '#9fe8c8', extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" fill="${fill}" ${extra}>${v}</text>`;

export function slide(box) {
  const draw = v => { const x = 40 + v * 2.6; return svg(320, 220, `<rect width="320" height="220" rx="14" fill="#10161c"/><rect x="30" y="30" width="260" height="150" rx="8" fill="#13262a" stroke="#2f7f7a" stroke-width="2"/>
    ${tx(160, 62, 11, 'CHAMBER 1 · CYCLE COMPLETE')}${tx(160, 98, 13, '23:41 SUBJECT RETURNED', '#9fe8c8', 'font-weight="bold"')}${tx(160, 134, 13, '23:41 SOURCE SUBJECT RETAINED', '#ffb0b0', 'font-weight="bold"')}
    <g transform="translate(${x} 0)"><rect x="0" y="110" width="250" height="90" rx="10" fill="#bff4ff" opacity=".85"/><rect x="0" y="110" width="250" height="90" rx="10" fill="none" stroke="#e8f4f0" stroke-width="3"/>${tx(125, 160, 10, 'chamber door', '#2a3a40')}</g>
    ${tx(160, 212, 10, v > 80 ? 'the second line: a second subject' : 'slide the door out of the way', '#dfe8e6')}`); };
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt="The chamber console, half hidden by the open chamber door"><input class="beat-slider" type="range" min="0" max="100" value="0" aria-label="Slide the chamber door aside"><p class="beat-result" role="status">In the photo, the open chamber door covers the bottom of the screen.</p></div>`;
  const img = box.querySelector('.beat-frame'), sl = box.querySelector('.beat-slider'), status = box.querySelector('.beat-result');
  const set = () => { const v = +sl.value; img.src = draw(v); img.alt = v > 80 ? 'The console: SUBJECT RETURNED, and below it SOURCE SUBJECT RETAINED' : img.alt; if (v > 80) status.textContent = 'RETURNED and RETAINED, both at 23:41. Two words, two subjects.'; };
  sl.oninput = set; set();
  return () => {};
}

export function sync(box) {
  let a = 0, b = 0;
  const row = (k, seq, label) => `<div class="beat-sync-row"><span class="beat-tag">${label}</span><div class="beat-steps">${seq.frames.map((_, i) => `<button type="button" class="beat-step" data-r="${k}" data-i="${i}">${i + 1}</button>`).join('')}</div></div>`;
  box.innerHTML = `<div class="beat beat-sync"><div class="beat-pair"><figure><img class="beat-a" alt=""><figcaption>Yard camera</figcaption></figure><figure><img class="beat-b" alt=""><figcaption>Chamber-room camera</figcaption></figure></div>
    ${row('a', syncSeq.a, 'Yard')}${row('b', syncSeq.b, 'Chamber')}<p class="beat-result" role="status">The clocks disagree by nine minutes. Don’t trust them. Find a moment both cameras share.</p></div>`;
  const imA = box.querySelector('.beat-a'), imB = box.querySelector('.beat-b'), status = box.querySelector('.beat-result');
  const show = () => {
    imA.src = syncSeq.a.frames[a]; imA.alt = syncSeq.a.notes[a]; imB.src = syncSeq.b.frames[b]; imB.alt = syncSeq.b.notes[b];
    box.querySelectorAll('[data-r]').forEach(el => el.classList.toggle('on', +el.dataset.i === (el.dataset.r === 'a' ? a : b)));
    if (a === 2 && b === 2) { status.textContent = 'Aligned on the horn. At the same second: Jaxon in his own clothes, walking to the transport, and Jaxon in scrubs, sitting up on the platform. Both alive.'; status.classList.add('beat-match'); }
    else { status.classList.remove('beat-match'); status.textContent = `Yard: ${syncSeq.a.notes[a]} · Chamber: ${syncSeq.b.notes[b]}`; }
  };
  box.querySelectorAll('[data-r]').forEach(el => el.onclick = () => { if (el.dataset.r === 'a') a = +el.dataset.i; else b = +el.dataset.i; show(); });
  show();
  return () => {};
}

export function tape(box) {
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><input class="beat-slider" type="range" min="0" max="3" step="1" value="0" aria-label="Wind the tape"><div class="beat-steps">${tapeSeq.marks.map((m, i) => `<span class="beat-step-label" data-i="${i}">${m}</span>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), sl = box.querySelector('.beat-slider'), status = box.querySelector('.beat-result');
  const set = () => { const i = +sl.value; img.src = tapeSeq.frames[i]; img.alt = tapeSeq.notes[i]; status.textContent = tapeSeq.notes[i]; status.classList.toggle('beat-match', i >= 2); };
  sl.oninput = set; set();
  return () => {};
}

export function pair(box) {
  const options = [
    {id: 'x1', text: '23:31 · “Running late, sorry” → Lucinda', ok: false, note: 'Sent before the chamber, to Lucinda. Not the message Jaxon received.'},
    {id: 'x2', text: '00:07 · scheduled 07:00 → Jaxon (own number): “If you’re reading this at home, go back…”', ok: true, note: 'A match: composed at 00:07, after the transport left at 23:52. The Jaxon who came home could not have written it.'},
    {id: 'x3', text: '00:09 · draft, never sent → 999: “locked in section”', ok: false, note: 'An unsent draft. Not the message Jaxon received, but it says a lot.'},
  ];
  box.innerHTML = `<div class="beat beat-compare"><div class="beat-pair"><figure><img class="beat-a" alt="Jaxon's phone: a message received at 07:00"><figcaption>Jaxon’s phone · received 07:00</figcaption></figure><figure class="beat-outbox"><figcaption>Study device 07 · outbox</figcaption>${options.map(o => `<button type="button" class="beat-step beat-wide" data-o="${o.id}">${o.text}</button>`).join('')}</figure></div><p class="beat-result" role="status">Which outbox entry is the message Jaxon received?</p></div>`;
  box.querySelector('.beat-a').src = svg(200, 300, `<rect width="200" height="300" rx="22" fill="#1f2433"/><rect x="12" y="28" width="176" height="244" rx="12" fill="#f6efe2"/>${tx(100, 52, 11, 'Messages · 07:00', '#3a3340', 'font-weight="bold"')}<rect x="22" y="70" width="156" height="110" rx="12" fill="#fff"/>${['If you’re reading this', 'at home, go back.', 'Someone is still', 'down there. — J'].map((l, i) => tx(100, 98 + i * 20, 11, l, '#3a3340')).join('')}${tx(100, 210, 10, 'from: unknown device', '#8a6a4a')}`);
  const status = box.querySelector('.beat-result');
  box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = options.find(x => x.id === b.dataset.o); box.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === b)); status.textContent = o.note; status.classList.toggle('beat-match', o.ok); });
  return () => {};
}

export function scrub(box, ctx, clue) {
  const seq = sequences[clue?.id] || sequences.corridorcam;
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${seq.times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = seq.frames[i]; img.alt = `${seq.times[i]}: ${seq.notes[i]}`; status.textContent = seq.notes[i]; box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}
