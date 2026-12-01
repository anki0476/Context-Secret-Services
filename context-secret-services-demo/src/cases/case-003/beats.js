// Case 003 interactive evidence beats, mounted inside the evidence card.
//  audio: play the court speaker's practice recording (the real "HUSS HUSS HUSS" clip, the rest synthesised) and compare two
//         repetitions side by side. Every sound has a visual and text equivalent.
//  scrub: step through Nadia's 9-second volunteer video in three large frames.
import {scrubFrames} from './artwork.js';
import {holdMusic} from '../../soundtrack.js';

export const EVENTS = [ // one repetition, seconds from its start
  {t: 0.0, k: 'ball', label: 'Ball'}, {t: 0.45, k: 'ball', label: 'Ball'}, {t: 0.9, k: 'ball', label: 'Ball'},
  {t: 1.4, k: 'huss', label: 'HUSSS'}, {t: 1.65, k: 'huss', label: 'HUSSS'}, {t: 1.85, k: 'huss', label: 'HUSSS'},
  {t: 2.85, k: 'scooter', label: 'Scooter'}, {t: 3.55, k: 'scrape', label: 'Scrape'},
];
export const REP = 4.0;

export function voice(ctx, out, k, at) {
  const g = ctx.createGain(); g.connect(out);
  if (k === 'ball') { // low thump off concrete
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(48, at + 0.18);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.9, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
    o.connect(g); o.start(at); o.stop(at + 0.3); return;
  }
  const len = k === 'scooter' ? 0.75 : k === 'scrape' ? 0.22 : 0.38;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(); n.buffer = buf;
  const f = ctx.createBiquadFilter();
  if (k === 'huss') { f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.9; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.55, at + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, at + len); }
  else if (k === 'scrape') { f.type = 'highpass'; f.frequency.value = 3800; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.35, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + len); }
  else { // scooter: a buzzing pass, louder in the middle, pitch dropping (doppler)
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(210, at); o.frequency.linearRampToValueAtTime(160, at + len);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, at); og.gain.linearRampToValueAtTime(0.12, at + len / 2); og.gain.linearRampToValueAtTime(0.0001, at + len);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; o.connect(lp); lp.connect(og); og.connect(out); o.start(at); o.stop(at + len + 0.05);
    f.type = 'lowpass'; f.frequency.value = 600; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.2, at + len / 2); g.gain.linearRampToValueAtTime(0.0001, at + len);
  }
  n.connect(f); f.connect(g); n.start(at); n.stop(at + len);
}

// The real HUSS HUSS HUSS recording, decoded once and reused; the synth voice is the fallback.
let hussData = null;
const hussBytes = () => (hussData ||= fetch('/audio/huss-huss-huss.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
async function hussBuffer(ctx) { const b = await hussBytes(); if (!b) return null; try { return await ctx.decodeAudioData(b.slice(0)); } catch { return null; } }

const row = (rep) => `<div class="beat-row"><span class="beat-tag">Rep ${rep}</span><div class="beat-track">${EVENTS.map((e, i) => `<i class="beat-pip beat-${e.k}" data-i="${i}" style="left:${(e.t / REP) * 100}%" title="${e.label}"></i>`).join('')}<b class="beat-head"></b></div></div>`;

export function audio(box) {
  hussBytes(); // start fetching the clip as soon as the clue opens
  box.innerHTML = `<div class="beat beat-audio">
    <button class="kit-pop beat-play" type="button">▶ Play the speaker</button>
    ${row(1)}${row(2)}
    <p class="beat-legend"><i class="beat-pip beat-ball"></i>ball <i class="beat-pip beat-huss"></i>HUSSS <i class="beat-pip beat-scooter"></i>scooter <i class="beat-pip beat-scrape"></i>scrape</p>
    <p class="beat-caption" aria-live="off"><span class="sr-only">Captions: </span><b class="beat-cc">[captions appear here]</b></p>
    <p class="beat-result" role="status">Two repetitions of the same 4-second clip. Compare them.</p></div>`;
  const btn = box.querySelector('.beat-play'), heads = box.querySelectorAll('.beat-head'), status = box.querySelector('.beat-result');
  let ctx = null, raf = 0, start = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; heads.forEach(h => h.style.opacity = 0); box.querySelectorAll('.beat-pip.on').forEach(p => p.classList.remove('on')); ctx?.close().catch(() => {}); ctx = null; holdMusic(false); btn.textContent = '▶ Play again'; btn.disabled = false; };
  btn.onclick = () => {
    if (ctx) return;
    holdMusic(true);
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    btn.disabled = true; btn.textContent = 'Playing…';
    const t0 = (ctx?.currentTime ?? 0) + 0.1;
    start = performance.now() + 100;
    if (ctx) {
      const out = ctx.createGain(); out.gain.value = 0.7; out.connect(ctx.destination); const c = ctx;
      hussBuffer(c).then(buf => {
        if (ctx !== c) return;
        const lag = Math.max(0, (performance.now() - start) / 1000), t1 = c.currentTime + 0.02 - lag; // keep the sounds in step with the playhead
        const firstHuss = EVENTS.find(e => e.k === 'huss').t;
        for (let r = 0; r < 2; r++) {
          for (const e of EVENTS) { if (e.k === 'huss' && buf) continue; const at = t1 + r * REP + e.t; if (at >= c.currentTime) voice(c, out, e.k, at); }
          if (buf) { const at = t1 + r * REP + firstHuss - 0.03; if (at >= c.currentTime - 0.05) { const src = c.createBufferSource(); src.buffer = buf; const g = c.createGain(); g.gain.value = 1.3; src.connect(g); g.connect(out); src.start(Math.max(at, c.currentTime), 0.12, 0.7); } }
        }
      });
    }
    const tick = () => {
      const s = (performance.now() - start) / 1000;
      if (s >= REP * 2) { stop(); status.textContent = 'Match: the same scooter and the same scrape, at the same moments, in both repetitions. It’s a loop.'; status.classList.add('beat-match'); return; }
      const rep = s < 0 ? 0 : Math.floor(s / REP), local = s - rep * REP;
      heads.forEach((h, i) => { h.style.opacity = i === rep ? 1 : 0.15; h.style.left = `${Math.max(0, local / REP) * 100}%`; });
      box.querySelectorAll('.beat-row').forEach((r, ri) => r.querySelectorAll('.beat-pip').forEach(p => { const e = EVENTS[+p.dataset.i]; p.classList.toggle('on', ri === rep && local >= e.t && local < e.t + 0.3); }));
      { const cur = EVENTS.filter(e => local >= e.t && local < e.t + 0.35).map(e => e.label); const cc = box.querySelector('.beat-cc'); const txt = cur.length ? `[${cur.join(' · ')}] · Rep ${rep + 1}` : `[…] · Rep ${rep + 1}`; if (cc && cc.textContent !== txt) cc.textContent = txt; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  return stop;
}

export function scrub(box) {
  const times = ['21:15:02', '21:16:04', '21:17:01'];
  const notes = ['Eli on the foyer bench, wrist out. The office door behind is shut.', 'Nadia straps his wrist. Behind them, Mara wheels the trolley out of the office.', 'The trolley, and Mara, disappear into the service bay. Outside: ball, ball, HUSSS…'];
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = scrubFrames[i]; img.alt = `Volunteer video at ${times[i]}: ${notes[i]}`; status.textContent = notes[i]; box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}
