// The court speaker's practice recording, heard in the world: the same synthesised 4-second loop as the
// evidence card (ball ×3, HUSSS ×3, a scooter, a scrape), scheduled continuously. The world sets a level
// from the detective's distance; it falls silent when the game is paused (no level updates) and stops for
// good when the case is solved. Starts on the first user gesture (browsers require one for audio).
import {EVENTS, REP, voice} from './beats.js';

export function createCourtLoop() {
  let ctx = null, out = null, next = 0, timer = 0, level = 0, lastSet = 0, stopped = false;
  const ensure = () => {
    if (ctx || stopped) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    next = ctx.currentTime + 0.2;
    timer = setInterval(() => {
      if (!ctx) return;
      // pause → no level updates → fade out
      if (performance.now() - lastSet > 300) level = 0;
      out.gain.setTargetAtTime(level * 0.42, ctx.currentTime, 0.15);
      while (next < ctx.currentTime + 1.0) { for (const e of EVENTS) voice(ctx, out, e.k, next + e.t); next += REP; }
    }, 150);
  };
  const gesture = () => { ensure(); ctx?.resume?.(); };
  window.addEventListener('pointerdown', gesture, true); window.addEventListener('keydown', gesture, true);
  return {
    setLevel(v) { level = v; lastSet = performance.now(); },
    stop() {
      stopped = true; clearInterval(timer);
      window.removeEventListener('pointerdown', gesture, true); window.removeEventListener('keydown', gesture, true);
      if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, 0.2); const c = ctx; setTimeout(() => c.close().catch(() => {}), 800); ctx = null; }
    },
  };
}
