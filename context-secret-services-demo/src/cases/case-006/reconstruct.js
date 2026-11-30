// Case 006 reconstruction (shared design with Case 003) (after the explanation is chosen):
//  1. Prove each claim: pick the evidence that supports it (corroborating extras are allowed).
//  2. Put the evening back in order: tap the four events into sequence.
// Selections and order are kept after a wrong answer, and between openings.
import story from './story.js';

const R = story.reconstruction;
const state = {support: Object.fromEntries(R.claims.map(c => [c.id, new Set()])), proved: new Set(), order: [], step: 1};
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

    function claimsStep() {
      d.innerHTML = `<div class="kit-card kit-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 1 of 2 · prove it</span><h2>Which evidence supports each claim?</h2>
        <p class="kit-sub">Pick the evidence for every claim. Corroborating evidence is fine; evidence for a different claim is not.</p>
        ${R.claims.map(c => `<section class="recon-claim${state.proved.has(c.id) ? ' proved' : ''}" data-claim="${c.id}"><h3>${state.proved.has(c.id) ? '✓ ' : ''}${esc(c.text)}</h3><div class="recon-chips">${have.map(h => chip(h, state.support[c.id].has(h.id))).join('')}</div><p class="recon-fb" role="status"></p></section>`).join('')}
        <div class="kit-actions"><button class="kit-pop recon-check">Check my claims</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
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
        state.step = 2; setTimeout(orderStep, reduced() ? 0 : 450);
      };
      d.open || d.showModal();
    }

    function orderStep() {
      const pool = R.events.filter(e => !state.order.includes(e.id));
      d.innerHTML = `<div class="kit-card kit-board"><button class="kit-x" aria-label="Close">×</button><span class="kit-stamp">Step 2 of 2 · the evening</span><h2>Put the evening back in order</h2>
        <p class="kit-sub">Tap the events in the order they happened. Tap a placed event to take it back.</p>
        <ol class="recon-order">${R.events.map((_, i) => { const id = state.order[i], e = R.events.find(x => x.id === id); return `<li class="${e ? 'filled' : ''}" data-i="${i}"><b>${i + 1}</b><span>${e ? esc(e.text) : '…'}</span></li>`; }).join('')}</ol>
        <div class="recon-pool">${pool.map(e => `<button type="button" class="recon-event" data-e="${e.id}">${esc(e.text)}</button>`).join('')}</div>
        <p class="recon-aside">${esc(R.aside.text)} <i>(how the false accusation started)</i></p>
        <p class="kit-feedback recon-fb" role="status"></p>
        <div class="kit-actions"><button class="kit-ghost recon-back">Back to claims</button><button class="kit-pop recon-check"${state.order.length < R.events.length ? ' disabled' : ''}>Check the order</button></div></div>`;
      d.querySelector('.kit-x').onclick = () => finish(false);
      d.querySelector('.recon-back').onclick = () => { state.step = 1; claimsStep(); };
      d.querySelectorAll('.recon-event').forEach(b => b.onclick = () => { state.order.push(b.dataset.e); orderStep(); });
      d.querySelectorAll('.recon-order li.filled').forEach(li => li.onclick = () => { state.order.splice(+li.dataset.i, 1); orderStep(); });
      d.querySelector('.recon-check').onclick = () => {
        const ok = R.events.every((e, i) => state.order[i] === e.id);
        if (!ok) { d.querySelector('.recon-fb').textContent = R.orderFeedback; d.querySelector('.recon-fb').className = 'kit-feedback recon-fb wrong'; shake(); return; }
        finish(true);
      };
      d.open || d.showModal();
    }

    state.step === 2 && state.proved.size === R.claims.length ? orderStep() : claimsStep();
  });
}
