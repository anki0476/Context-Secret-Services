// Field-kit screens: evidence card, no-clue slip, case file spread, briefing,
// riddle, the "what really happened" board and the case-closed result card.
import {icons} from './icons.js';
import {DETECTIVE_PERIODS, DETECTIVE_TITLES, DETECTIVE_RULES} from '../progress-core.js';
import {BADGES} from './detective-badges.js';
// Evidence artwork comes from the active case.
let evidenceArtwork = {};
export function useArtwork(art) { evidenceArtwork = art; }
// Optional interactive evidence (a case's beats, e.g. play a recording or scrub a video).
let evidenceBeats = {}, beatContext = {};
export function useBeats(beats, ctx = {}) { evidenceBeats = beats || {}; beatContext = ctx; }

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function dialog(id, cls, label) {
  const d = el('dialog', 'kit-dialog ' + cls); d.id = id; d.setAttribute('aria-label', label);
  d.addEventListener('click', e => { if (e.target === d && !d.dataset.sticky) d.close(); });
  document.body.append(d); return d;
}
function pop(d, reduced) { d.showModal(); if (!reduced) d.firstElementChild?.animate([{opacity: 0, transform: 'translateY(18px) scale(.97)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)'}); }
const closeBtn = label => `<button class="kit-x" aria-label="${label}">${icons.close}</button>`;
// Gentle 3D tilt that follows the pointer (premium exhibit feel).
function tilt(stage) {
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; stage.style.setProperty('--rx', `${-y * 10}deg`); stage.style.setProperty('--ry', `${x * 12}deg`); stage.style.setProperty('--gx', `${(x + 0.5) * 100}%`); stage.style.setProperty('--gy', `${(y + 0.5) * 100}%`); });
  stage.addEventListener('pointerleave', () => { stage.style.setProperty('--rx', '0deg'); stage.style.setProperty('--ry', '0deg'); });
}

// ---------------------------------------------------------------- evidence card
export function createEvidenceCard(reduced) {
  const d = dialog('inspect-dialog', 'kit-evidence', 'Evidence');
  d.innerHTML = `<div class="kit-card kit-evidence-card">${closeBtn('Close evidence')}
    <div class="kit-exhibit"><div class="kit-exhibit-stage"><img alt=""><span class="kit-glare"></span></div><span class="kit-exhibit-label"></span></div>
    <div class="kit-evidence-text"><span class="kit-stamp"></span><span class="kit-pill"></span><h2></h2><p class="kit-desc"></p><blockquote class="kit-quote"></blockquote>
    <p class="kit-note"><span class="kit-note-ico">${icons.paw}</span><span></span></p>
    <div class="kit-beat" hidden></div>
    <div class="kit-actions"><button class="kit-ghost kit-keep">Keep looking</button><button class="kit-pop kit-file"></button></div></div></div>`;
  tilt(d.querySelector('.kit-exhibit-stage'));
  let resolve, stopBeat = null;
  const finish = v => { if (d.open) d.close(); resolve?.(v); resolve = null; };
  d.querySelector('.kit-x').onclick = () => finish('close');
  d.querySelector('.kit-keep').onclick = () => finish('close');
  d.querySelector('.kit-file').onclick = () => finish('file');
  d.addEventListener('close', () => { stopBeat?.(); stopBeat = null; resolve?.('close'); resolve = null; });
  return {
    show(clue, filed) {
      const beatBox = d.querySelector('.kit-beat'), mount = clue.beat && evidenceBeats[clue.beat];
      stopBeat?.(); stopBeat = null; beatBox.replaceChildren(); beatBox.hidden = !mount;
      if (mount) stopBeat = mount(beatBox, beatContext, clue) || null;
      const img = d.querySelector('img'); img.src = evidenceArtwork[clue.art]; img.alt = clue.name;
      d.querySelector('.kit-exhibit').dataset.material = clue.material;
      d.querySelector('.kit-exhibit-label').textContent = clue.material === 'paper' ? 'Paper evidence' : 'Object evidence';
      d.querySelector('.kit-stamp').textContent = filed ? 'In your file' : 'Evidence found';
      d.querySelector('.kit-pill').textContent = clue.category;
      d.querySelector('h2').textContent = clue.name;
      d.querySelector('.kit-desc').textContent = clue.description;
      d.querySelector('.kit-quote').textContent = clue.quote;
      d.querySelector('.kit-note span:last-child').textContent = clue.thought;
      d.querySelector('.kit-file').innerHTML = filed ? 'Back to investigating' : `<span class="kit-ico">${icons.folder}</span> File it`;
      d.querySelector('.kit-keep').hidden = filed;
      pop(d, reduced());
      return new Promise(r => (resolve = r));
    },
    exhibitRect: () => d.querySelector('.kit-exhibit').getBoundingClientRect(),
  };
}

// ---------------------------------------------------------------- no-clue slip
export function createEmptyCard(reduced) {
  const d = dialog('empty-inspection', 'kit-empty', 'Nothing here');
  d.innerHTML = `<div class="kit-card kit-empty-card"><span class="kit-stamp muted">Nothing here</span><h2></h2><p></p><button class="kit-pop">Keep looking</button></div>`;
  d.querySelector('button').onclick = () => d.close();
  return {show(name, note, stamp = 'Nothing here') { d.querySelector('.kit-stamp').textContent = stamp; d.querySelector('h2').textContent = name; d.querySelector('p').textContent = note; pop(d, reduced()); d.querySelector('button').focus(); }};
}

// ---------------------------------------------------------------- case file spread
export function createCaseFile({clues, label, reduced, onReview, onConnect}) {
  const d = dialog('evidence-desk', 'kit-casefile', 'Case file');
  d.innerHTML = `<div class="kit-spread"><span class="kit-spread-tab">${esc(label)}</span>${closeBtn('Close case file')}
    <section class="kit-page kit-page-left"><h2>Evidence</h2><p class="kit-sub"></p><div class="kit-slots"></div></section>
    <section class="kit-page kit-page-right"><div class="kit-detail"></div></section>
    <footer class="kit-spread-foot"><p class="kit-foot-note"></p><button class="kit-pop kit-connect-btn"><span class="kit-ico">${icons.link}</span> Connect the clues</button></footer></div>`;
  d.querySelector('.kit-x').onclick = () => d.close();
  d.querySelector('.kit-connect-btn').onclick = () => { d.close(); onConnect(); };
  let found = new Set(), selected = null, ready = false;
  function detail(c) {
    const box = d.querySelector('.kit-detail');
    if (!c) { box.innerHTML = `<div class="kit-detail-empty">${icons.folder}<p>${found.size ? 'Pick a card to review it.' : 'Your file is empty. Inspect things around the party to collect evidence.'}</p></div>`; return; }
    box.innerHTML = `<div class="kit-detail-art"><img alt="${esc(c.name)}" src="${evidenceArtwork[c.art]}"></div><span class="kit-pill">${esc(c.category)}</span><h3>${esc(c.name)}</h3><blockquote class="kit-quote">${esc(c.quote)}</blockquote><p class="kit-note"><span class="kit-note-ico">${icons.paw}</span><span>${esc(c.thought)}</span></p>`;
  }
  function render() {
    const slots = d.querySelector('.kit-slots'); slots.innerHTML = '';
    clues.forEach((c, i) => {
      const has = found.has(c.id);
      const s = el('button', 'kit-slot' + (has ? ' filled' : '') + (selected === c.id ? ' selected' : ''), has ? `<img alt="" src="${evidenceArtwork[c.art]}"><b>${esc(c.short)}</b>` : `<span class="kit-slot-q">?</span><b>Not found</b>`);
      s.style.setProperty('--tilt', `${[-2.5, 1.8, -1, 2.4, -1.6][i % 5]}deg`); s.disabled = !has; s.setAttribute('aria-label', has ? 'Review ' + c.name : 'Evidence not found yet');
      s.onclick = () => { selected = c.id; render(); onReview?.(c.id); };
      slots.append(s);
    });
    d.querySelector('.kit-sub').textContent = `${found.size} of ${clues.length} filed`;
    detail(clues.find(c => c.id === selected && found.has(c.id)));
    const btn = d.querySelector('.kit-connect-btn'); btn.disabled = !ready;
    d.querySelector('.kit-foot-note').textContent = ready ? 'You have enough to explain the photograph. Or keep digging.' : 'The file doesn’t hold together yet. Keep collecting.';
  }
  return {
    update(next, canConnect) { found = new Set(next); ready = canConnect; if (selected && !found.has(selected)) selected = null; if (d.open) render(); },
    open() { if (d.open) return; if (!selected) selected = clues.find(c => found.has(c.id))?.id || null; render(); pop(d, reduced()); },
    get active() { return d.open; },
  };
}

// ---------------------------------------------------------------- briefing + riddle papers
export function createBriefingCard(reduced, b, label) {
  const d = dialog('case-briefing', 'kit-paperdlg', 'Case briefing');
  d.innerHTML = `<div class="kit-card kit-briefing">${closeBtn('Close case briefing')}<span class="kit-stamp">Field assignment · ${esc(label)}</span><h2>${esc(b.heading)}</h2>
    <div class="kit-cols"><section><h4>The picture everyone saw</h4><p>${b.saw}</p><h4>The story people believe</h4><p>${esc(b.believe)}</p></section>
    <section class="kit-clippings"><h4>On the fictional feed</h4>${b.feed.map(f => `<p class="kit-clip">${esc(f)}</p>`).join('')}<small>Invented reactions inside this fictional case.</small></section></div>
    <div class="kit-task"><h4>Your missing context</h4><p>${esc(b.task)}</p></div></div>`;
  d.querySelector('.kit-x').onclick = () => d.close();
  return {show() { pop(d, reduced()); }};
}
export function createRiddleCard(riddle, reduced, hints = [], onHint) {
  const d = dialog('case-riddle', 'kit-paperdlg', 'Riddle');
  d.innerHTML = `<div class="kit-card kit-riddle">${closeBtn('Close riddle')}<span class="kit-stamp">A whisper from the archive</span><h2>${esc(riddle.title)}</h2><div class="kit-verse">${riddle.lines.map(l => `<span>${esc(l)}</span>`).join('')}</div><p class="kit-foot">Keep this thought with you. The room still holds the proof.</p><button class="kit-pop">Back to investigating</button></div>`;
  d.querySelectorAll('.kit-x,.kit-pop').forEach(b => (b.onclick = () => d.close()));
  // Progressive hints: requested one at a time, never forced.
  if (hints.length) {
    const box = el('div', 'kit-hints'), list = el('ol', 'kit-hint-list'), more = el('button', 'kit-ghost kit-hint-more', 'Still stuck? Show a hint');
    let shown = 0; more.onclick = () => { if (shown >= hints.length) return; list.append(el('li', '', esc(hints[shown++]))); onHint?.(shown); if (shown >= hints.length) { more.disabled = true; more.textContent = 'That’s every hint'; } };
    box.append(list, more); d.querySelector('.kit-foot').before(box);
  }
  return {show() { pop(d, reduced()); if (!reduced()) d.querySelectorAll('.kit-verse span').forEach((s, i) => s.animate([{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: 120 + i * 110, fill: 'backwards'})); }};
}

// ---------------------------------------------------------------- what really happened?
export function createTheoryBoard({clues, theories, evaluate, reduced, onSolved, onWrong, rankNote}) {
  const d = dialog('theory-dialog', 'kit-theory', 'What really happened?');
  d.innerHTML = `<div class="kit-card kit-board">${closeBtn('Close')}<span class="kit-stamp">The picture isn’t the whole story</span><h2>What really happened?</h2>
    <div class="kit-board-evidence"></div><p class="kit-sub">Choose the explanation your evidence supports.</p><div class="kit-theories"></div>
    <p class="kit-feedback" role="status"></p><p class="kit-rank-note"></p><div class="kit-actions"><button class="kit-pop kit-test" disabled>Test this explanation</button></div></div>`;
  d.querySelector('.kit-x').onclick = () => d.close();
  let pick = null, foundRef = new Set();
  const list = d.querySelector('.kit-theories');
  theories.forEach((t, i) => {
    const b = el('button', 'kit-theory-card', `<span class="kit-theory-letter">${'ABCDE'[i]}</span><span>${esc(t.text)}</span>`);
    b.onclick = () => { pick = t.id; list.querySelectorAll('.kit-theory-card').forEach(x => x.classList.toggle('selected', x === b)); d.querySelector('.kit-test').disabled = false; d.querySelector('.kit-feedback').textContent = ''; d.querySelector('.kit-feedback').className = 'kit-feedback'; };
    list.append(b);
  });
  d.querySelector('.kit-test').onclick = () => {
    const r = evaluate(pick, foundRef), fb = d.querySelector('.kit-feedback');
    if (!r.correct) { fb.textContent = r.message; fb.className = 'kit-feedback wrong'; onWrong?.(); if (!reduced()) d.firstElementChild.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-8px)'}, {transform: 'translateX(6px)'}, {transform: 'none'}], {duration: 300}); return; }
    d.close(); onSolved();
  };
  return {
    open(found) {
      foundRef = found; pick = null; d.querySelector('.kit-test').disabled = true; d.querySelector('.kit-feedback').textContent = '';
      { const note = d.querySelector('.kit-rank-note'), text = rankNote?.() || ''; note.textContent = text; note.hidden = !text; } // said before every ranked solve
      list.querySelectorAll('.kit-theory-card').forEach(x => x.classList.remove('selected'));
      d.querySelector('.kit-board-evidence').innerHTML = clues.filter(c => found.has(c.id)).map((c, i) => `<span class="kit-chip" style="--tilt:${[-3, 2, -1.5, 3, -2][i % 5]}deg"><img alt="" src="${evidenceArtwork[c.art]}">${esc(c.short)}</span>`).join('');
      pop(d, reduced());
    },
    reset() { pick = null; },
  };
}

// ---------------------------------------------------------------- case closed
export function createResultCard({reduced, story, label, onShare, onDiscuss, onGallery, onSuggest, onCommunity, onScene, loadBoard, labels, onStandings, nextCase}) {
  const R = story.result;
  const d = dialog('result-dialog', 'kit-result', 'Case closed'); d.dataset.sticky = '1';
  d.innerHTML = `<div class="kit-card kit-result-card">${closeBtn('Back to the scene')}
    <div class="kit-result-head"><span class="kit-closed-stamp">Case closed</span><div><span class="kit-kicker">${esc(label)}</span><h2>${esc(R.title)} <em>${esc(R.twist)}</em></h2></div><div class="kit-grade" aria-label=""><span class="kit-grade-letter"></span><small>Detective rating</small></div></div>
    <div class="kit-compare"><figure><img class="kit-saw" alt="The cropped photograph everyone saw"><figcaption>What everyone saw</figcaption></figure><span class="kit-compare-arrow">${icons.arrowRight}</span><figure><img class="kit-real" alt="The whole rooftop reception"><figcaption>What was really there</figcaption></figure></div>
    <div class="kit-stats"></div><div class="kit-ranked"></div>
    <div class="kit-next"><span class="kit-ico">${icons.flame}</span><p><b class="kit-streak"></b><span class="kit-next-text"></span></p><button class="kit-pop small kit-join">Join</button></div>
    <div class="kit-caption"><label for="caption">Give the photograph a better caption</label><textarea id="caption" rows="2" maxlength="180">${esc(R.captions[0][1])}</textarea>
      <div class="kit-caption-ideas">${R.captions.map(([n, c]) => `<button data-caption="${esc(c)}">${esc(n)}</button>`).join('')}</div></div>
    <div class="kit-result-actions"><button class="kit-pop kit-share"><span class="kit-ico">${icons.share}</span> Share my investigation</button><button class="kit-ghost kit-discuss"><span class="kit-ico">${icons.chat}</span> Discuss (spoilers!)</button></div>
    ${R.discuss ? `<p class="kit-discuss-prompt">${esc(R.discuss)}</p>` : ''}
    <p class="kit-result-links"><button class="kit-link kit-gallery">See other players’ investigations</button><span aria-hidden="true">·</span><button class="kit-link kit-suggest">Suggest a case</button></p>
    <details class="kit-timeline-wrap"><summary>What really happened, minute by minute</summary><ol class="kit-timeline">${R.timeline.map(([w, t]) => `<li><b>${esc(w)}</b><span>${esc(t)}</span></li>`).join('')}</ol></details>
    <div class="kit-result-lb"><h4>Leaderboards · today’s case</h4><div class="kit-lb-host"></div></div></div>`;
  const q = s => d.querySelector(s);
  q('.kit-x').onclick = () => { d.close(); onScene?.(); };
  d.addEventListener('cancel', e => { e.preventDefault(); d.close(); onScene?.(); });
  d.querySelectorAll('[data-caption]').forEach(b => (b.onclick = () => { q('#caption').value = b.dataset.caption; }));
  q('.kit-share').onclick = () => onShare(q('#caption').value);
  q('.kit-discuss').onclick = onDiscuss; q('.kit-gallery').onclick = onGallery; q('.kit-suggest').onclick = () => onSuggest?.();
  q('.kit-join').onclick = async () => { const b = q('.kit-join'); b.disabled = true; const ok = await onCommunity(); b.textContent = ok ? 'Joined ✓' : 'Join'; b.disabled = Boolean(ok); };
  const board = mountLeaderboard(q('.kit-lb-host'), {load: loadBoard, labels});
  return {
    show({photo, full, stats, grade, streak, ranks, ranked, reason, detective}) {
      const when = nextCase?.(); // 'today' | 'tomorrow' | null (every case is out)
      q('.kit-next-text').innerHTML = when ? `A new case lands ${when} at 15:00 UTC. Join <b>r/ContextSecretServices</b> so it’s waiting in your feed.` : 'That’s every case so far. Join <b>r/ContextSecretServices</b> to catch the next batch the day it lands.';
      q('.kit-saw').src = photo || ''; q('.kit-real').src = full || '';
      q('.kit-grade-letter').textContent = grade.letter; q('.kit-grade').setAttribute('aria-label', `Detective rating ${grade.letter}: ${grade.label}`); q('.kit-grade').dataset.grade = grade.letter;
      q('.kit-stats').innerHTML = stats.map(s => `<div class="kit-stat"><span class="kit-ico">${icons[s.icon] || ''}</span><b>${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('');
      const cur = streak?.current || 0, best = streak?.best || 0;
      q('.kit-streak').textContent = cur > 1 ? `${cur}-day streak! (best ${best})` : best > 1 ? `Streak restarted · best ${best}` : 'Streak started!';
      const names = {time: 'fastest', hints: 'fewest hints', lens: 'no-lens'};
      const chips = Object.entries(ranks || {}).filter(([, r]) => r).map(([b, r]) => `<span>#${r} ${names[b]}</span>`);
      q('.kit-ranked').innerHTML = reason === 'replay' ? `<span class="muted">Replay — your first solve is what counts on the boards</span>${chips.join('')}` : reason === 'signin' ? '<span class="muted">Sign in to Reddit to join the leaderboards</span>' : reason === 'offline' ? '<span class="muted">Leaderboards are offline right now</span>' : reason === 'private' ? '<span class="muted">Kept private: you’re off the leaderboards (Privacy &amp; data)</span>' : reason === 'untimed' || reason === 'unverified' ? '<span class="muted">This solve couldn’t be checked by the server, so it isn’t on the leaderboards</span>' : chips.join('');
      if (detective?.points) q('.kit-ranked').insertAdjacentHTML('afterbegin', `<span class="kit-dp" title="${esc(detective.parts.map(([a, v]) => `${a} ${v > 0 ? '+' : ''}${v}`).join(' · '))}">+${detective.points} detective points</span>${onStandings ? '<button class="kit-ghost small kit-dp-open">Detective of the Day race</button>' : ''}`);
      q('.kit-dp-open')?.addEventListener('click', () => onStandings());
      board.show('time');
      pop(d, reduced());
      if (!reduced()) q('.kit-closed-stamp').animate([{transform: 'rotate(-14deg) scale(2.4)', opacity: 0}, {transform: 'rotate(-8deg) scale(.92)', opacity: 1, offset: 0.7}, {transform: 'rotate(-8deg) scale(1)', opacity: 1}], {duration: 520, delay: 200, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards'});
    },
    get open() { return d.open; },
  };
}

// ---------------------------------------------------------------- leaderboards
// A tabbed paper board (Fastest / Fewest hints / No lens / Best streak).
export function mountLeaderboard(host, {load, labels}) {
  host.classList.add('kit-board-panel');
  host.innerHTML = `<div class="kit-tabs" role="tablist">${Object.entries(labels).map(([b, l], i) => `<button role="tab" data-board="${b}" aria-selected="${i === 0}">${esc(l)}</button>`).join('')}</div><ol class="kit-ranks" aria-live="polite"></ol><p class="kit-rank-me"></p>`;
  const list = host.querySelector('.kit-ranks'), meRow = host.querySelector('.kit-rank-me');
  let current = Object.keys(labels)[0], ticket = 0;
  async function show(board) {
    current = board; const mine = ++ticket;
    host.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.board === board)));
    list.innerHTML = '<li class="kit-rank-empty">Opening the ledger…</li>'; meRow.textContent = '';
    try {
      const data = await load(board); if (mine !== ticket) return;
      list.innerHTML = data.entries.length ? data.entries.map(e => `<li class="${e.me ? 'me' : ''}"><b>${e.rank}</b><span>${esc(e.name)}</span><em>${esc(e.label)}</em></li>`).join('') : '<li class="kit-rank-empty">No detectives on this board yet. Be the first.</li>';
      meRow.textContent = data.me && !data.entries.some(e => e.me) ? `You: #${data.me.rank} · ${data.me.label}` : data.total > 10 ? `${data.total} detectives ranked` : '';
    } catch { if (mine === ticket) list.innerHTML = '<li class="kit-rank-empty">The ledger couldn’t be reached. Try again in a moment.</li>'; }
  }
  host.querySelectorAll('[role=tab]').forEach(t => (t.onclick = () => show(t.dataset.board)));
  return {show, refresh: () => show(current)};
}
// Detective of the Day / Week / Month / Year: title holders, the running table, and how points are earned.
export function mountDetectives(host, {load}) {
  host.classList.add('kit-board-panel', 'kit-dotd');
  host.innerHTML = `<div class="kit-dotd-crowns" aria-label="Current title holders"></div>
    <div class="kit-tabs" role="tablist">${DETECTIVE_PERIODS.map((p, i) => `<button role="tab" data-period="${p}" aria-selected="${i === 0}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
    <p class="kit-dotd-race"></p><ol class="kit-ranks" aria-live="polite"></ol><p class="kit-rank-me"></p>
    <details class="kit-dotd-rules"><summary>How detective points work</summary><ul>${DETECTIVE_RULES.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}</ul><p>Only your first solve of each case counts. Points add up over the day, week, month and year (UTC). When a period ends, the top detective takes the title and a flair in r/ContextSecretServices.</p></details>`;
  const list = host.querySelector('.kit-ranks'), meRow = host.querySelector('.kit-rank-me'), race = host.querySelector('.kit-dotd-race'), crowns = host.querySelector('.kit-dotd-crowns');
  let current = 'day', ticket = 0;
  async function show(period) {
    current = period; const mine = ++ticket;
    host.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.period === period)));
    list.innerHTML = '<li class="kit-rank-empty">Tallying the points…</li>'; meRow.textContent = ''; race.textContent = '';
    try {
      const data = await load(period); if (mine !== ticket) return;
      crowns.innerHTML = DETECTIVE_PERIODS.map(p => { const w = data.reigning?.[p]; return `<div class="kit-crown ${w ? '' : 'empty'}"><span class="kit-crown-medal">${BADGES[p]}</span><small>${esc(DETECTIVE_TITLES[p])}</small><b>${w ? 'u/' + esc(w.name) : 'Not yet awarded'}</b>${w ? `<em>${esc(w.label)} · ${w.points} pts</em>` : ''}</div>`; }).join('');
      race.textContent = `The race for ${DETECTIVE_TITLES[period]} · ${data.label}`;
      list.innerHTML = data.entries.length ? data.entries.map(e => `<li class="${e.me ? 'me' : ''}"><b>${e.rank === 1 ? `<span class="kit-rank-badge" title="Leading">${BADGES[period]}</span>` : e.rank}</b><span>${esc(e.name)}</span><em>${e.points} pts · ${e.solves} case${e.solves === 1 ? '' : 's'}</em></li>`).join('') : '<li class="kit-rank-empty">No points yet in this period. Solve today’s case to take the lead.</li>';
      meRow.textContent = data.me && !data.entries.some(e => e.me) ? `You: #${data.me.rank} · ${data.me.points} pts` : data.total > 10 ? `${data.total} detectives in the race` : '';
    } catch { if (mine === ticket) list.innerHTML = '<li class="kit-rank-empty">The ledger couldn’t be reached. Try again in a moment.</li>'; }
  }
  host.querySelectorAll('[role=tab]').forEach(t => (t.onclick = () => show(t.dataset.period)));
  return {show, refresh: () => show(current)};
}

export function createLeaderboardCard({reduced, label, load, labels, loadDetectives}) {
  const d = dialog('leaderboard-dialog', 'kit-paperdlg', 'Leaderboards');
  d.innerHTML = `<div class="kit-card kit-lb-card">${closeBtn('Close leaderboards')}<span class="kit-stamp">The detective ledger</span><h2>Leaderboards</h2>
    ${loadDetectives ? `<div class="kit-lb-switch" role="tablist"><button role="tab" data-view="dotd" aria-selected="true">Detective of the…</button><button role="tab" data-view="case" aria-selected="false">This case</button></div>` : ''}
    <div class="kit-dotd-host"></div><div class="kit-case-view"><p class="kit-sub">${esc(label)} · first solves only</p><div class="kit-lb-host"></div></div></div>`;
  d.querySelector('.kit-x').onclick = () => d.close();
  const board = mountLeaderboard(d.querySelector('.kit-lb-host'), {load, labels});
  const dotd = loadDetectives ? mountDetectives(d.querySelector('.kit-dotd-host'), {load: loadDetectives}) : null;
  let view = dotd ? 'dotd' : 'case';
  const setView = v => { view = v; d.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === v))); d.querySelector('.kit-dotd-host').hidden = v !== 'dotd'; d.querySelector('.kit-case-view').hidden = v !== 'case'; (v === 'dotd' ? dotd : board)?.refresh(); };
  d.querySelectorAll('[data-view]').forEach(b => (b.onclick = () => setView(b.dataset.view)));
  return {open(v) { pop(d, reduced()); setView(v || view); }};
}
