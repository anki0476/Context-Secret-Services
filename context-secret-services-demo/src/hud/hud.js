// In-game HUD — the "field kit". Paper pebbles with brown ink outlines and
// pop depth, a world-anchored name tag, a manila case-file folder, a tools
// tray of index cards, paper-slip toasts and the lens sweep.
import {icons} from './icons.js';
import './hud.css';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const coarse = () => matchMedia('(pointer: coarse)').matches;

export function createHud({root, reducedMotion, caseNumber = 1}) {
  // ---- Top-right pebbles --------------------------------------------------
  const top = document.querySelector('.top-actions');
  top.innerHTML = '';
  const pebble = (id, icon, label, wide = false) => {
    const b = el('button', 'kit-pebble' + (wide ? ' wide' : ''), `<span class="kit-ico">${icon}</span>${wide ? `<span class="kit-label">${label}</span>` : ''}`);
    b.id = id; b.setAttribute('aria-label', label); b.title = label; top.append(b); return b;
  };
  const pov = pebble('pov-toggle', icons.catEye, 'Cat view', true);
  const photo = pebble('photo-return', icons.photo, 'Photo', true);
  const help = pebble('help', icons.help, 'Chief Marlowe’s briefing');
  const pause = pebble('pause', icons.pause, 'Pause');
  function setPOV(active, switching) {
    pov.querySelector('.kit-ico').innerHTML = active ? icons.overhead : icons.catEye;
    pov.querySelector('.kit-label').textContent = active ? 'Overhead' : 'Cat view';
    pov.setAttribute('aria-pressed', String(active)); pov.disabled = switching; photo.disabled = switching;
  }
  function setPhoto(on) {
    photo.querySelector('.kit-ico').innerHTML = on ? icons.scene : icons.photo;
    photo.querySelector('.kit-label').textContent = on ? 'Back to scene' : 'Photo';
    photo.setAttribute('aria-pressed', String(on));
  }

  // ---- World-anchored name tag ------------------------------------------------
  const tag = el('div', 'kit-tag', `<div class="kit-tag-card"><button class="kit-tag-cycle prev" aria-label="Previous nearby object">${icons.arrowLeft}</button><span class="kit-tag-name"></span><button class="kit-tag-cycle next" aria-label="Next nearby object">${icons.arrowRight}</button></div><div class="kit-pips" aria-hidden="true"></div><button class="kit-pop kit-inspect"><span>Inspect</span><kbd>E</kbd></button>`);
  tag.hidden = true; root.append(tag);
  const pipBox = tag.querySelector('.kit-pips');
  const sr = document.createElement('div'); sr.className = 'sr-only'; sr.setAttribute('aria-live', 'polite'); document.body.append(sr); let lastNear = '';
  const prompt = {
    el: tag,
    onInspect: null, onCycle: null,
    place(name, x, y, cycle) { if (name !== lastNear) { lastNear = name; sr.textContent = `Nearby: ${name}. Press E to inspect${cycle ? ', Q or R for the next thing nearby' : ''}.`; } tag.hidden = false; tag.querySelector('.kit-tag-name').textContent = name; tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; tag.classList.toggle('can-cycle', cycle); },
    hide() { tag.hidden = true; lastNear = ''; },
    pips(progress, total) {
      if (!progress) { pipBox.hidden = true; return; }
      pipBox.hidden = false;
      if (pipBox.children.length !== total) pipBox.innerHTML = '<i></i>'.repeat(total);
      [...pipBox.children].forEach((p, i) => p.classList.toggle('on', i < progress.clicks));
      tag.querySelector('.kit-inspect span').textContent = progress.clicks ? 'Pry open' : 'Inspect';
    },
    resetLabel() { tag.querySelector('.kit-inspect span').textContent = 'Inspect'; },
    busy(v) { tag.querySelector('.kit-inspect').disabled = v; },
    bump() { if (!reducedMotion()) tag.querySelector('.kit-tag-card').animate([{transform: 'none'}, {transform: 'rotate(-3deg) scale(1.04)'}, {transform: 'rotate(2deg)'}, {transform: 'none'}], {duration: 260}); },
  };
  tag.querySelector('.kit-inspect').onclick = () => prompt.onInspect?.();
  tag.querySelector('.prev').onclick = () => prompt.onCycle?.(-1);
  tag.querySelector('.next').onclick = () => prompt.onCycle?.(1);

  // ---- Bottom-right: case-file folder, tools, connect ------------------------
  const dock = el('div', 'kit-dock'); root.append(dock);
  const connect = el('button', 'kit-pop kit-connect', `<span class="kit-ico">${icons.link}</span><span>Connect the clues</span>`); connect.hidden = true;
  const toolsBtn = el('button', 'kit-tools-btn', `<span class="kit-ico">${icons.tools}</span><span class="kit-tools-label">Tools</span><kbd>T</kbd>`); toolsBtn.setAttribute('aria-haspopup', 'true'); toolsBtn.setAttribute('aria-expanded', 'false');
  const folder = el('button', 'kit-folder', `<span class="kit-folder-tab">CASE ${String(caseNumber).padStart(3, "0")}</span><span class="kit-folder-body"><span class="kit-folder-paper"></span><span class="kit-folder-front"><b class="kit-folder-count">0<small>/5</small></b><span class="kit-folder-label">Case file</span><span class="kit-folder-dots"><i></i><i></i><i></i><i></i><i></i></span></span></span>`);
  folder.setAttribute('aria-label', 'Open case file');
  dock.append(connect, toolsBtn, folder);
  const folderUI = {
    onOpen: null,
    update(n, total = 5) {
      folder.querySelector('.kit-folder-count').innerHTML = `${n}<small>/${total}</small>`;
      const dots = folder.querySelector('.kit-folder-dots'); if (total && dots.children.length !== total) dots.innerHTML = '<i></i>'.repeat(total); // one dot per clue
      [...folder.querySelectorAll('.kit-folder-dots i')].forEach((d, i) => d.classList.toggle('on', i < n));
      folder.classList.toggle('has-paper', n > 0);
      folder.setAttribute('aria-label', `Open case file, ${n} of ${total} clues filed`);
    },
    receive() { if (!reducedMotion()) folder.animate([{transform: 'none'}, {transform: 'translateY(-6px) rotate(-3deg) scale(1.06)'}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)'}); },
    rect: () => folder.getBoundingClientRect(),
  };
  folder.onclick = () => folderUI.onOpen?.();

  // ---- Tools tray --------------------------------------------------------------
  const tray = el('div', 'kit-tray'); tray.hidden = true; tray.setAttribute('role', 'menu'); root.append(tray);
  const shade = el('div', 'kit-shade'); shade.hidden = true; root.append(shade);
  const toolDefs = [
    {id: 'lens', icon: icons.lens, title: 'Detective lens', text: 'A one-second glimpse of where clues hide.'},
    {id: 'riddle', icon: icons.riddle, title: 'A riddle', text: 'A cryptic nudge toward the missing context.'},
    {id: 'briefing', icon: icons.briefing, title: 'Case briefing', text: 'The story behind the photograph.'},
  ];
  const toolCards = {};
  toolDefs.forEach((t, i) => {
    const c = el('button', 'kit-toolcard', `<span class="kit-toolcard-ico">${t.icon}<svg class="kit-cool" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/></svg></span><span class="kit-toolcard-text"><b>${t.title}</b><small>${t.text}</small></span><span class="kit-toolcard-meta"></span>`);
    c.setAttribute('role', 'menuitem'); c.style.setProperty('--i', i); c.dataset.tool = t.id; tray.append(c); toolCards[t.id] = c;
  });
  const tools = {
    onPick: null, canOpen: () => true, isOpen: false,
    open() {
      if (tools.isOpen || !tools.canOpen()) return;
      tools.isOpen = true; tray.hidden = false; shade.hidden = false; document.body.classList.add('tools-open'); toolsBtn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => tray.classList.add('open')); toolCards.lens.focus();
    },
    close(then) {
      if (!tools.isOpen) { then?.(); return; }
      tray.classList.remove('open'); toolsBtn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { tray.hidden = true; shade.hidden = true; tools.isOpen = false; document.body.classList.remove('tools-open'); then ? then() : toolsBtn.focus(); }, reducedMotion() ? 0 : 220);
    },
    cooldown(id, remaining, total) {
      const c = toolCards[id]; const ring = c.querySelector('.kit-cool circle');
      const k = remaining > 0 ? remaining / total : 0; ring.style.strokeDashoffset = String(113 * (1 - k)); c.classList.toggle('cooling', k > 0);
      c.querySelector('.kit-toolcard-meta').textContent = k > 0 ? `${Math.ceil(remaining / 1000)}s` : '';
    },
    mark(id, text) { toolCards[id].querySelector('.kit-toolcard-meta').textContent = text; },
  };
  toolsBtn.onclick = () => (tools.isOpen ? tools.close() : tools.open());
  shade.onclick = () => tools.close();
  tray.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tools.close(); } });
  Object.values(toolCards).forEach(c => (c.onclick = () => tools.close(() => tools.onPick?.(c.dataset.tool))));

  // ---- Toast slip ------------------------------------------------------------
  const slip = document.getElementById('toast'); slip.className = 'kit-slip';
  function toast(text, tone = '') {
    slip.textContent = text; slip.dataset.tone = tone; slip.classList.remove('visible'); void slip.offsetWidth; slip.classList.add('visible');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => slip.classList.remove('visible'), tone === 'chief' ? 7000 : 3400);
  }

  // ---- Lens sweep (screen-space ripple from the cat) -------------------------
  const sweep = el('div', 'kit-sweep', '<i></i><i></i>'); sweep.hidden = true; root.append(sweep);
  function lensSweep(x, y) {
    if (reducedMotion()) return;
    sweep.style.setProperty('--x', x + 'px'); sweep.style.setProperty('--y', y + 'px');
    sweep.hidden = false; sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
    clearTimeout(lensSweep.t); lensSweep.t = setTimeout(() => { sweep.hidden = true; }, 1100);
  }

  // ---- Controls hint (desktop) ------------------------------------------------
  const hint = el('div', 'kit-hint', coarse() ? '<span>Tap the floor to walk</span>' : '<kbd>W A S D</kbd><span>or click to walk</span><kbd>E</kbd><span>inspect</span><kbd>T</kbd><span>tools</span>');
  root.append(hint);
  document.body.classList.toggle('kit-touch', coarse());

  return {pov, photo, help, pause, setPOV, setPhoto, prompt, folder: folderUI, connect, tools, toast, lensSweep};
}

// Fly a small paper card from one rect to another (evidence → folder).
export function flyCard(fromRect, toRect, label, reduced) {
  if (reduced || !fromRect || !toRect) return Promise.resolve();
  const card = el('div', 'kit-flycard', `<span>${label}</span>`);
  document.body.append(card);
  const w = 120, h = 84;
  const sx = fromRect.left + fromRect.width / 2 - w / 2, sy = fromRect.top + fromRect.height / 2 - h / 2;
  const tx = toRect.left + toRect.width / 2 - w / 2, ty = toRect.top + toRect.height / 2 - h / 2;
  const a = card.animate([
    {transform: `translate(${sx}px,${sy}px) rotate(-4deg) scale(1.2)`, opacity: 1},
    {transform: `translate(${(sx + tx) / 2}px,${Math.min(sy, ty) - 120}px) rotate(8deg) scale(.9)`, opacity: 1, offset: 0.55},
    {transform: `translate(${tx}px,${ty}px) rotate(-2deg) scale(.3)`, opacity: 0.2},
  ], {duration: 720, easing: 'cubic-bezier(.45,0,.25,1)'});
  return a.finished.then(() => card.remove());
}
