// Case 007 reconstruction, in three steps:
//  1. Two timelines: sort every sighting of "Jason" into the shared start or one of two nights. Both columns are
//     labelled just JASON until every sighting is placed correctly; then they become REMAINED INSIDE and
//     RETURNED HOME. A wrong placement gets a concrete contradiction, not "wrong".
//  2. Prove each claim with evidence (corroborating extras allowed).
//  3. Put the night back in order.
// Choices are kept after a wrong answer and between openings.
import story from './story.js';

const R = story.reconstruction;
const LANES = ['shared', 'inside', 'home'];
const state = {lane: {}, lanesDone: false, support: Object.fromEntries(R.claims.map(c => [c.id, new Set()])), proved: new Set(), order: [], step: 1};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export function reconstruct({clues, found, reduced, onWrong}) {
  const art = story.artwork;
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'kit-dialog kit-theory kit-recon'; d.setAttribute('aria-label', 'Prove it');
    document.body.append(d);
    let done = false;
    const finish = ok => { if (done) return; done = true; d.close(); d.remove(); resolve(ok); };
    d.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
    const have = clues.filter(c => found.has(c.id));
    const chip = (c, on) => `<button type="button" class="kit-chip recon-chip${on ? ' on' : ''}" data-c="${c.id}"><img alt="" src="${art[c.art]}">${esc(c.short)}</button>`;
    const shake = () => { onWrong?.(); if (!reduced()) d.firstElementChild?.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-8px)'}, {transform: 'translateX(6px)'}, {transform: 'none'}], {duration: 300}); };

    // ---- Step 1: two timelines
    function lanesStep() {
      const split = state.lanesDone;
      const title = {shared: 'BEFORE THE CHAMBER OPENED', inside: split ? 'JASON — REMAINED INSIDE' : 'JASON (A)', home: split ? 'JASON — RETURNED HOME' : 'JASON (B)'};
      const card = s => `<div class="tl-card${state.lane[s.id] ? ' placed' : ''}" data-s="${s.id}"><span>${esc(s.text)}</span><div class="tl-moves">${LANES.map(l => `<button type="button" class="tl-move${state.lane[s.id] === l ? ' on' : ''}" data-s="${s.id}" data-l="${l}" aria-label="Put in ${title[l]}">${l === 'shared' ? 'Before' : l === 'inside' ? 'A' : 'B'}</button>`).join('')}</div></div>`;
      d.innerHTML = `<div class="kit-card kit-board tl-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 1 of 3 · two timelines</span><h2>Whose night is each sighting?</h2>
        <p class="kit-sub">Every sighting says “Jason”. Put each one before the chamber opened, or in column A or B. A familiar face doesn’t make two sightings the same person.</p>
        <div class="tl-lanes">${LANES.map(l => `<section class="tl-lane tl-${l}${split && l !== 'shared' ? ' split' : ''}"><h3>${esc(title[l])}</h3>${R.sightings.filter(s => state.lane[s.id] === l).map(card).join('') || '<p class="tl-empty">…</p>'}</section>`).join('')}</div>
        <div class="tl-pool">${R.sightings.filter(s => !state.lane[s.id]).map(card).join('')}</div>
        <p class="kit-feedback recon-fb" role="status"></p>
        <div class="kit-actions"><button class="kit-pop recon-check"${Object.keys(state.lane).length < R.sightings.length ? ' disabled' : ''}>${split ? 'Next: prove it' : 'Check the timelines'}</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
      d.querySelectorAll('.tl-move').forEach(b => b.onclick = () => { state.lane[b.dataset.s] = b.dataset.l; state.lanesDone = false; lanesStep(); });
      d.querySelector('.recon-check').onclick = () => {
        if (state.lanesDone) { state.step = 2; claimsStep(); return; }
        // Columns are interchangeable until they're named: accept either assignment of inside/home, as long as it's consistent.
        const wrong = R.sightings.find(s => !match(s));
        const fb = d.querySelector('.recon-fb');
        if (wrong) { fb.textContent = R.laneConflicts[wrong.id]; fb.className = 'kit-feedback recon-fb wrong'; d.querySelector(`.tl-card[data-s="${wrong.id}"]`)?.classList.add('tl-bad'); shake(); return; }
        normalise(); state.lanesDone = true; lanesStep();
        const f2 = d.querySelector('.recon-fb'); f2.textContent = 'Two people, two nights. The columns have names now.'; f2.className = 'kit-feedback recon-fb right';
      };
      d.open || d.showModal();
    }
    // Which physical column did the player use for "inside"? Decide from the first non-shared sighting they placed.
    const swapped = () => { const s = R.sightings.find(x => x.lane !== 'shared' && state.lane[x.id] && state.lane[x.id] !== 'shared'); return s ? state.lane[s.id] !== s.lane : false; };
    const expected = s => s.lane === 'shared' ? 'shared' : (swapped() ? (s.lane === 'inside' ? 'home' : 'inside') : s.lane);
    const match = s => state.lane[s.id] === expected(s);
    const normalise = () => { if (swapped()) for (const s of R.sightings) if (state.lane[s.id] !== 'shared') state.lane[s.id] = state.lane[s.id] === 'inside' ? 'home' : 'inside'; };

    // ---- Step 2: claims
    function claimsStep() {
      d.innerHTML = `<div class="kit-card kit-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 2 of 3 · prove it</span><h2>Which evidence supports each claim?</h2>
        <p class="kit-sub">Pick the evidence for every claim. Corroborating evidence is fine; evidence for a different claim is not.</p>
        ${R.claims.map(c => `<section class="recon-claim${state.proved.has(c.id) ? ' proved' : ''}" data-claim="${c.id}"><h3>${state.proved.has(c.id) ? '✓ ' : ''}${esc(c.text)}</h3><div class="recon-chips">${have.map(h => chip(h, state.support[c.id].has(h.id))).join('')}</div><p class="recon-fb" role="status"></p></section>`).join('')}
        <div class="kit-actions"><button class="kit-ghost recon-back">Back to the timelines</button><button class="kit-pop recon-check">Check my claims</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
      d.querySelector('.recon-back').onclick = () => { state.step = 1; lanesStep(); };
      d.querySelectorAll('.recon-claim').forEach(sec => sec.querySelectorAll('.recon-chip').forEach(b => b.onclick = () => {
        const set = state.support[sec.dataset.claim]; set.has(b.dataset.c) ? set.delete(b.dataset.c) : set.add(b.dataset.c); b.classList.toggle('on');
      }));
      d.querySelector('.recon-check').onclick = () => {
        let allOk = true;
        for (const c of R.claims) {
          const sel = state.support[c.id], sec = d.querySelector(`[data-claim="${c.id}"]`), fb = sec.querySelector('.recon-fb');
          const ok = c.support.every(s => sel.has(s)) && [...sel].every(s => c.support.includes(s) || c.optional.includes(s));
          sec.classList.toggle('proved', ok); sec.querySelector('h3').textContent = (ok ? '✓ ' : '') + c.text;
          if (ok) { state.proved.add(c.id); fb.textContent = ''; } else { state.proved.delete(c.id); allOk = false; fb.textContent = R.claimFeedback[c.id]; }
        }
        if (!allOk) { shake(); return; }
        state.step = 3; setTimeout(orderStep, reduced() ? 0 : 450);
      };
      d.open || d.showModal();
    }

    // ---- Step 3: order
    function orderStep() {
      const pool = R.events.filter(e => !state.order.includes(e.id));
      d.innerHTML = `<div class="kit-card kit-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 3 of 3 · the night</span><h2>Put the night back in order</h2>
        <p class="kit-sub">Tap the events in the order they happened. Tap a placed event to take it back.</p>
        <ol class="recon-order">${R.events.map((_, i) => { const id = state.order[i], e = R.events.find(x => x.id === id); return `<li class="${e ? 'filled' : ''}" data-i="${i}"><b>${i + 1}</b><span>${e ? esc(e.text) : '…'}</span></li>`; }).join('')}</ol>
        <div class="recon-pool">${pool.map(e => `<button type="button" class="recon-event" data-e="${e.id}">${esc(e.text)}</button>`).join('')}</div>
        <p class="recon-aside">${esc(R.aside.text)} <i>(how the false accusation started)</i></p>
        <p class="kit-feedback recon-fb" role="status"></p>
        <div class="kit-actions"><button class="kit-ghost recon-back">Back to claims</button><button class="kit-pop recon-check"${state.order.length < R.events.length ? ' disabled' : ''}>Check the order</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
      d.querySelector('.recon-back').onclick = () => { state.step = 2; claimsStep(); };
      d.querySelectorAll('.recon-event').forEach(b => b.onclick = () => { state.order.push(b.dataset.e); orderStep(); });
      d.querySelectorAll('.recon-order li.filled').forEach(li => li.onclick = () => { state.order.splice(+li.dataset.i, 1); orderStep(); });
      d.querySelector('.recon-check').onclick = () => {
        const ok = R.events.every((e, i) => state.order[i] === e.id);
        if (!ok) { d.querySelector('.recon-fb').textContent = R.orderFeedback; d.querySelector('.recon-fb').className = 'kit-feedback recon-fb wrong'; shake(); return; }
        finish(true);
      };
      d.open || d.showModal();
    }

    if (state.step === 3 && state.proved.size === R.claims.length) orderStep();
    else if (state.step >= 2 && state.lanesDone) claimsStep();
    else lanesStep();
  });
}
