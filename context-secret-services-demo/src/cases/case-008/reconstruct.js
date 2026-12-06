// Case 008 reconstruction, in three steps:
//  1. Three relationships: sort each fact into SHARED TASTE, SHARED ACCESS or RESPONSIBILITY. The viral story
//     mashed them into one; a wrong placement gets a concrete reason, not "wrong".
//  2. Prove each claim with evidence (corroborating extras allowed).
//  3. Put the night, and the morning after, back in order.
// Choices are kept after a wrong answer and between openings.
import story from './story.js';

const R = story.reconstruction;
const LANES = R.lanes;
const state = {lane: {}, lanesDone: false, support: Object.fromEntries(R.claims.map(c => [c.id, new Set()])), proved: new Set(), order: [], step: 1};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const SHORT = {taste: 'Taste', access: 'Access', responsibility: 'Who'};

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

    // ---- Step 1: three relationships
    function lanesStep() {
      const card = f => `<div class="tl-card${state.lane[f.id] ? ' placed' : ''}" data-s="${f.id}"><span>${esc(f.text)}</span><div class="tl-moves">${LANES.map(l => `<button type="button" class="tl-move${state.lane[f.id] === l.id ? ' on' : ''}" data-s="${f.id}" data-l="${l.id}" aria-label="Put in ${esc(l.title)}">${SHORT[l.id]}</button>`).join('')}</div></div>`;
      d.innerHTML = `<div class="kit-card kit-board tl-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 1 of 3 · three relationships</span><h2>Taste, access, or responsibility?</h2>
        <p class="kit-sub">The internet made one story out of three different things. Put each fact where it belongs.</p>
        <div class="tl-lanes">${LANES.map(l => `<section class="tl-lane tl-${l.id}${state.lanesDone ? ' split' : ''}"><h3>${esc(l.title)}<br><small>${esc(l.hint)}</small></h3>${R.facts.filter(f => state.lane[f.id] === l.id).map(card).join('') || '<p class="tl-empty">…</p>'}</section>`).join('')}</div>
        <div class="tl-pool">${R.facts.filter(f => !state.lane[f.id]).map(card).join('')}</div>
        <p class="kit-feedback recon-fb" role="status"></p>
        <div class="kit-actions"><button class="kit-pop recon-check"${Object.keys(state.lane).length < R.facts.length ? ' disabled' : ''}>${state.lanesDone ? 'Next: prove it' : 'Check the three columns'}</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
      d.querySelectorAll('.tl-move').forEach(b => b.onclick = () => { state.lane[b.dataset.s] = b.dataset.l; state.lanesDone = false; lanesStep(); });
      d.querySelector('.recon-check').onclick = () => {
        if (state.lanesDone) { state.step = 2; claimsStep(); return; }
        const wrong = R.facts.find(f => state.lane[f.id] !== f.lane);
        const fb = d.querySelector('.recon-fb');
        if (wrong) { fb.textContent = R.laneConflicts[wrong.id]; fb.className = 'kit-feedback recon-fb wrong'; d.querySelector(`.tl-card[data-s="${wrong.id}"]`)?.classList.add('tl-bad'); shake(); return; }
        state.lanesDone = true; lanesStep();
        const f2 = d.querySelector('.recon-fb'); f2.textContent = 'Shared taste introduced them. Shared access put them in the story. Responsibility belongs to someone else.'; f2.className = 'kit-feedback recon-fb right';
      };
      d.open || d.showModal();
    }

    // ---- Step 2: claims
    function claimsStep() {
      d.innerHTML = `<div class="kit-card kit-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 2 of 3 · prove it</span><h2>Which evidence supports each claim?</h2>
        <p class="kit-sub">Pick the evidence for every claim. Corroborating evidence is fine; evidence for a different claim is not.</p>
        ${R.claims.map(c => `<section class="recon-claim${state.proved.has(c.id) ? ' proved' : ''}" data-claim="${c.id}"><h3>${state.proved.has(c.id) ? '✓ ' : ''}${esc(c.text)}</h3><div class="recon-chips">${have.map(h => chip(h, state.support[c.id].has(h.id))).join('')}</div><p class="recon-fb" role="status"></p></section>`).join('')}
        <div class="kit-actions"><button class="kit-ghost recon-back">Back to the columns</button><button class="kit-pop recon-check">Check my claims</button></div></div>`;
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
