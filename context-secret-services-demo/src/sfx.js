// Sound effects, synthesised with Web Audio: no files to load, nothing to license. Short, soft and tactile, in
// the cosy-indie spirit: wooden crates creak and thump, lockers clank, evidence chimes, buttons tick.
// The player can turn effects off (saved), and they're quiet by default so they never fight the music.
let ctx = null, out = null, enabled = localStorage.getItem('css:sfx') !== '0', volume = 0.55, lastClick = 0;

function ac() {
  if (!enabled) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = volume; out.connect(ctx.destination); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function tone(f, t, {type = 'sine', a = 0.005, d = 0.15, peak = 0.3, to = null, dest = out} = {}) {
  const c = ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
  env(g, t, a, peak, d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + d + 0.05);
}
function noise(t, {d = 0.1, peak = 0.3, type = 'bandpass', f = 1200, q = 1, to = null, a = 0.004} = {}) {
  const c = ctx, len = Math.ceil(c.sampleRate * (d + a + 0.05)), buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, t + a + d);
  const g = c.createGain(); env(g, t, a, peak, d); src.connect(fl); fl.connect(g); g.connect(out); src.start(t); src.stop(t + a + d + 0.05);
}
const play = fn => { const c = ac(); if (!c) return; try { fn(c.currentTime + 0.005); } catch {} };

export const sfx = {
  get enabled() { return enabled; },
  setEnabled(on) { enabled = !!on; try { localStorage.setItem('css:sfx', on ? '1' : '0'); } catch {} if (on) sfx.click(); },
  // UI: a soft wooden tick (rate-limited so a burst of buttons doesn't rattle)
  click() { const now = performance.now(); if (now - lastClick < 40) return; lastClick = now; play(t => { tone(1750, t, {type: 'triangle', d: 0.03, peak: 0.08}); noise(t, {d: 0.015, peak: 0.05, f: 4000, q: 2}); }); },
  tab() { play(t => tone(1300, t, {type: 'triangle', d: 0.04, peak: 0.07, to: 1500})); },
  // a person talks / a toast arrives: two soft woodblock taps (not a rising sine, which sounds like a phone assistant)
  blip(chief = false) { play(t => { const f = chief ? 520 : 760; for (const [dt, k] of [[0, 1], [0.075, 0.84]]) { tone(f * k, t + dt, {type: 'sine', d: 0.05, peak: 0.07}); tone(f * k * 2.76, t + dt, {type: 'sine', d: 0.02, peak: 0.02}); } }); },
  // looking closely at something ordinary
  inspect() { play(t => noise(t, {d: 0.12, peak: 0.08, f: 900, to: 2200, q: 0.8})); },
  // finding a piece of evidence: an evidence card flicked out, then a woody marimba "plunk-plink-plunk"
  // (minor, falling then resolving), with a faint brush of a magnifier glint. Deliberately not a rising chime.
  pickup() {
    play(t => {
      noise(t, {d: 0.09, peak: 0.1, f: 2200, to: 5200, q: 0.7}); // card snapped out of a sleeve
      const mar = (f, at, p) => { tone(f, at, {type: 'sine', a: 0.002, d: 0.28, peak: p}); tone(f * 4, at, {type: 'sine', a: 0.001, d: 0.05, peak: p * 0.35}); tone(f * 10, at, {type: 'sine', a: 0.001, d: 0.015, peak: p * 0.12}); };
      mar(587, t + 0.07, 0.16); mar(440, t + 0.17, 0.14); mar(523, t + 0.27, 0.15); // D5, A4, C5
      tone(196, t + 0.07, {type: 'triangle', d: 0.35, peak: 0.06}); // a low pluck underneath for weight
      noise(t + 0.3, {d: 0.18, peak: 0.025, f: 7500, q: 2}); // glint
    });
  },
  // filing it: paper swish, then the folder stamp
  file() { play(t => { noise(t, {d: 0.18, peak: 0.12, f: 1500, to: 5000, q: 0.7}); tone(140, t + 0.2, {type: 'sine', d: 0.12, peak: 0.25, to: 70}); noise(t + 0.2, {d: 0.05, peak: 0.12, type: 'lowpass', f: 900}); }); },
  // a stubborn container gets a knock or a tug
  knock(material = 'wood') { play(t => material === 'metal' ? (tone(420, t, {type: 'square', d: 0.06, peak: 0.05}), tone(1130, t, {d: 0.12, peak: 0.05}), noise(t, {d: 0.04, peak: 0.08, f: 2500, q: 3})) : material === 'paper' ? noise(t, {d: 0.1, peak: 0.1, f: 3000, to: 1500, q: 1}) : (tone(180, t, {d: 0.08, peak: 0.25, to: 110}), noise(t, {d: 0.05, peak: 0.1, type: 'lowpass', f: 700}))); },
  // it gives: a wooden creak and thump, a metal latch-and-clank, or paper tearing open
  open(material = 'wood') {
    play(t => {
      if (material === 'metal') { for (const dt of [0, 0.07]) noise(t + dt, {d: 0.025, peak: 0.12, f: 3500, q: 4}); for (const [f, p] of [[310, 0.09], [655, 0.07], [1180, 0.05], [1730, 0.03]]) tone(f, t + 0.16, {d: 0.5, peak: p}); noise(t + 0.16, {d: 0.15, peak: 0.08, f: 1800, q: 1}); }
      else if (material === 'paper') { noise(t, {d: 0.35, peak: 0.14, f: 2500, to: 6000, q: 0.6}); tone(1568, t + 0.3, {type: 'triangle', d: 0.25, peak: 0.08}); }
      else { tone(95, t, {type: 'sawtooth', a: 0.05, d: 0.35, peak: 0.05, to: 140}); noise(t, {d: 0.35, peak: 0.05, f: 700, to: 1200, q: 6}); tone(120, t + 0.38, {d: 0.15, peak: 0.3, to: 60}); noise(t + 0.38, {d: 0.08, peak: 0.12, type: 'lowpass', f: 600}); }
    });
  },
  // stepping in or out of a building: door creak and a soft latch
  door(inward = true) { play(t => { noise(t, {d: 0.45, peak: 0.04, f: inward ? 600 : 800, to: inward ? 1100 : 500, q: 9}); tone(inward ? 230 : 260, t, {type: 'sawtooth', a: 0.04, d: 0.35, peak: 0.02, to: inward ? 300 : 200}); tone(160, t + 0.42, {d: 0.08, peak: 0.12, to: 90}); noise(t + 0.42, {d: 0.03, peak: 0.08, f: 2600, q: 3}); }); },
  // the camera
  shutter() { play(t => { noise(t, {d: 0.03, peak: 0.18, f: 3000, q: 1.5}); noise(t + 0.07, {d: 0.05, peak: 0.12, f: 1800, q: 1.5}); tone(2400, t + 0.07, {type: 'square', d: 0.02, peak: 0.02}); }); },
  // a theory that doesn't hold up
  wrong() { play(t => { tone(220, t, {type: 'triangle', d: 0.16, peak: 0.12}); tone(165, t + 0.14, {type: 'triangle', d: 0.25, peak: 0.12}); }); },
  // case closed
  solve() { play(t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.09, {type: 'triangle', d: 0.45, peak: 0.12}))); },
};

// Which sound a container makes, from its id.
export const materialOf = id => /locker|case|lx07|spk|trap|cabinet|safe|box-metal/i.test(id) ? 'metal' : /parcel|gift|envelope|letter/i.test(id) ? 'paper' : 'wood';

// Every button, tab and chip in the interface gets a soft tick (opt out with data-sfx="none").
export function installUiSounds() {
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button, [role="tab"], .kit-chip, summary, input[type="range"]');
    if (!b || b.closest('[data-sfx="none"]') || b.disabled) return;
    if (b.getAttribute('role') === 'tab') sfx.tab(); else sfx.click();
  }, true);
}
