// Photo-frame reveal: start inside the exact newspaper photograph, then pull
// back to show the whole room with the photo's crop drawn as a frame. Filed
// evidence that sat outside the frame gets a "not in the photo" tag.
import {icons} from './icons.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
function inside(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }

export function createReveal({root, world, clues, reduced, onClose}) {
  const box = el('div', 'kit-reveal', `
    <svg class="kit-reveal-svg" aria-hidden="true"><path class="kit-reveal-dim" fill-rule="evenodd"/><polygon class="kit-reveal-frame"/><polygon class="kit-reveal-frame-ink"/></svg>
    <span class="kit-reveal-tab">The photograph</span>
    <div class="kit-reveal-chips"></div>
    <div class="kit-reveal-panel"><p class="kit-reveal-line"></p>
      <label class="kit-reveal-scrub"><span>The photo</span><input type="range" min="0" max="100" value="0" aria-label="Pull back from the photograph"><span>The whole room</span></label>
      <button class="kit-pop small kit-reveal-back"><span class="kit-ico">${icons.scene}</span> Back to the scene</button></div>`);
  box.hidden = true; root.append(box);
  const q = s => box.querySelector(s), slider = q('input');
  let found = new Set(), active = false, auto = null;
  const chipEls = new Map();
  slider.oninput = () => { cancelAnimationFrame(auto); world.setReveal(slider.value / 100); };
  q('.kit-reveal-back').onclick = () => onClose();
  function line(t) { q('.kit-reveal-line').textContent = t < 0.12 ? 'This is the photograph everyone saw.' : t < 0.6 ? 'Step back. The frame is only part of the room…' : 'Everything outside the frame is what the internet never saw.'; }
  function animateTo(target, ms) {
    const start = performance.now(), from = slider.value / 100;
    const step = now => { const k = Math.min(1, (now - start) / ms), e = k * k * (3 - 2 * k); const v = from + (target - from) * e; slider.value = String(v * 100); world.setReveal(v); if (k < 1) auto = requestAnimationFrame(step); };
    auto = requestAnimationFrame(step);
  }
  return {
    open(foundSet) {
      found = foundSet; active = true; box.hidden = false; slider.value = '0'; world.setReveal(0);
      box.classList.remove('shown'); requestAnimationFrame(() => box.classList.add('shown'));
      // Let the camera settle into the photo pose, hold a beat, then pull back.
      setTimeout(() => { if (!active) return; if (reduced()) { slider.value = '70'; world.setReveal(0.7); } else animateTo(0.72, 1900); }, reduced() ? 50 : 1700);
    },
    close() { active = false; cancelAnimationFrame(auto); box.hidden = true; },
    get active() { return active; },
    resized() { if (active) world.setReveal(slider.value / 100); },
    update() {
      if (!active) return;
      const t = world.revealT, quad = world.frameQuad(), W = innerWidth, H = innerHeight;
      const pts = quad.map(p => `${p.x},${p.y}`).join(' ');
      q('.kit-reveal-dim').setAttribute('d', `M0 0H${W}V${H}H0Z M${quad.map(p => `${p.x} ${p.y}`).join(' L')}Z`);
      q('.kit-reveal-dim').style.opacity = String(Math.min(1, t * 2.2));
      q('.kit-reveal-frame').setAttribute('points', pts); q('.kit-reveal-frame-ink').setAttribute('points', pts);
      box.style.setProperty('--frame', String(Math.min(1, t * 3)));
      const tl = quad[0]; q('.kit-reveal-tab').style.transform = `translate(${tl.x}px,${tl.y}px)`;
      line(t);
      const chips = q('.kit-reveal-chips'), seen = new Set();
      if (t > 0.35) for (const c of clues) {
        if (!found.has(c.id)) continue;
        const p = world.projectTarget(c.id); if (!p.visible || inside(p, quad)) continue;
        seen.add(c.id);
        let chip = chipEls.get(c.id);
        if (!chip) { chip = el('span', 'kit-reveal-chip', `<small>Not in the photo</small>${c.short}`); chipEls.set(c.id, chip); chips.append(chip); }
        chip.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-120%)`;
      }
      for (const [id, chip] of chipEls) if (!seen.has(id)) { chip.remove(); chipEls.delete(id); }
    },
  };
}
