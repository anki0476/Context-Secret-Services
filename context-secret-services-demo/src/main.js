import {context as redditContext, getWebViewMode, requestExpandedMode, navigateTo} from '@devvit/client';
import {openDiscussion} from './discussion.js';
import {unlockCommunity, setCommunityCase, previewReport, showInvestigations} from './community.js';
import {createChiefGuide} from './chief-briefing.js';
import {createCrateProgress, containerIds, CRATE_CLICKS, useContainers} from './crate-progress.js';
import {createGamePanels} from './game-panels.js';
import {createTitleScreen} from './title-screen.js';
import {startSoundtrack, setSoundtrack} from './soundtrack.js';
import {sfx, materialOf, installUiSounds} from './sfx.js';
import {npcModelsSettled} from './characters/npc-models.js';
import {createCaseCinematic} from './case-cinematic.js';
import {createPhotoLoader} from './photo-loader.js';
import './style.css';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource-variable/fredoka/wght.css';
import '@fontsource-variable/jost/wght.css';
import './newspaper.css';
import './pov-camera.css';
import {createWorld} from './world.js';
import {attachMovementControls} from './joystick.js';
import {caseLogic} from './case.js';
import {objects, distanceToObject, useObjects} from './exploration.js';
import {useMovementLayout} from './movement.js';
import {loadCase, markCaseBroken} from './cases/index.js';
import {DEFAULT_CASE, pad3} from './cases/catalog.js';
import {getCase, startCase, submitSolve, getLeaderboard, getDetectives, subscribe} from './api.js';
import {BOARD_LABELS, grade as gradeFor, formatTime} from './progress-core.js';
import {createHud, flyCard} from './hud/hud.js';
import {createEvidenceCard, createEmptyCard, createCaseFile, createBriefingCard, createRiddleCard, createTheoryBoard, createResultCard, createLeaderboardCard, useArtwork, useBeats} from './hud/screens.js';
import {createReveal} from './hud/reveal.js';

const $ = id => document.getElementById(id);
async function boot() {
// ---------------------------------------------------------------- which case is this post?
const info = await getCase().catch(() => ({caseId: DEFAULT_CASE, streak: {current: 0, best: 0}}));
setCommunityCase(info.caseId, Boolean(info.solved));
const caseDef = await loadCase(info.caseId);
const story = caseDef.story, {clues, theories} = story, caseRiddle = story.riddle;
setSoundtrack(caseDef.music); // per-case background music (default: Evidence of Rain)
const {canReconstruct, evaluateTheory} = caseLogic(story);
useObjects(caseDef.objects); useContainers(caseDef.layout.CONTAINERS); useMovementLayout(caseDef.layout); useArtwork(story.artwork); useBeats(caseDef.beats, {get world() { return world; }, get found() { return found; }});
const caseLabel = `Case ${pad3(story.number)} · ${story.title}`;
// The newspaper post: today's tagline, headline and day number.
document.querySelector('.news-flash').textContent = story.newspaper.flash;
document.querySelector('.news-kicker').textContent = story.newspaper.kicker;
{ const h1 = document.querySelector('.front-story h1'), parts = story.newspaper.headlineParts;
  if (parts) { h1.replaceChildren(...parts.map(p => { const s = document.createElement('span'); s.className = p.interrupt ? 'news-line news-interrupt' : 'news-line'; s.textContent = p.interrupt || p; return s; })); h1.setAttribute('aria-label', story.newspaper.headline); }
  else if (story.newspaper.headlineRich) { h1.replaceChildren(...story.newspaper.headlineRich.map(p => { if (typeof p === 'string') return document.createTextNode(p); const em = document.createElement('em'); em.className = 'news-em'; em.textContent = p.em; if (!p.quoted) return em; const w = document.createElement('span'); w.className = 'news-nowrap'; w.append('“', em, '”'); return w; })); h1.setAttribute('aria-label', story.newspaper.headline); }
  else h1.textContent = story.newspaper.headline; }
if (story.newspaper.subhead) { const sub = document.createElement('p'); sub.className = 'news-sub'; sub.textContent = story.newspaper.subhead; document.querySelector('.front-story h1').after(sub); }
document.querySelector('.edition').innerHTML = `Day <b>${info.day || story.number}</b>`;
document.querySelector('.edition').setAttribute('aria-label', `Day ${info.day || story.number}`);
$('snapshot').alt = story.newspaper.photoAlt;
document.title = `Context Secret Services — ${story.title}`;
// The full-screen game view opens straight into the slideshow: the player already saw the newspaper in the feed.
if (new URLSearchParams(location.search).has('landscape-player')) { document.body.classList.add('direct-launch'); const card = document.createElement('div'); card.className = 'launch-loading'; card.setAttribute('role', 'status'); card.innerHTML = `<div class="launch-card"><span class="launch-stamp">Case ${pad3(story.number)}</span><b>Opening the case file…</b><i></i></div>`; document.body.append(card); }
const reduced = () => $('reduce-motion').checked;
$('reduce-motion').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nested = new URLSearchParams(location.search).has('landscape-player');

let world, opened = false, photoMode = false, assetsReady = false;
const found = new Set();
// Stats for the case-closed card.
const stats = {start: 0, lens: 0, riddle: false, wrong: 0, inspected: 0};
const LENS_COOLDOWN = 8000;
let lensReadyAt = 0;

// ---------------------------------------------------------------- HUD + screens
const hud = createHud({root: $('game-ui'), reducedMotion: reduced, caseNumber: story.number});
const toast = (msg, tone) => { sfx.blip(tone === 'chief'); return hud.toast(msg, tone); };
installUiSounds();
const evidenceCard = createEvidenceCard(reduced);
const emptyCard = createEmptyCard(reduced);
const briefingCard = createBriefingCard(reduced, story.briefing, caseLabel);
const riddleCard = createRiddleCard(caseRiddle, reduced, story.hints || [], () => { stats.riddle = true; hud.tools.mark('riddle', 'Hint'); });
const caseFile = createCaseFile({clues, label: caseLabel.toUpperCase(), reduced, onConnect: () => theoryBoard.open(found)});
// A case may add a step after choosing the explanation (prove each claim, order the events).
const afterTheory = () => caseDef.reconstruct ? caseDef.reconstruct({clues, found, reduced, onWrong: () => { stats.wrong++; sfx.wrong(); }}).then(ok => { if (ok) solved(); }) : solved();
const theoryBoard = createTheoryBoard({clues, theories, evaluate: evaluateTheory, reduced, onWrong: () => { stats.wrong++; sfx.wrong(); }, onSolved: afterTheory});
const loadBoard = board => getLeaderboard(info.caseId, board);
const leaderboardCard = createLeaderboardCard({reduced, label: caseLabel, load: loadBoard, labels: BOARD_LABELS, loadDetectives: getDetectives});
const resultCard = createResultCard({
  reduced, story, label: caseLabel, loadBoard, labels: BOARD_LABELS, onStandings: () => leaderboardCard.open('dotd'),
  onShare: caption => previewReport(caption, story.number),
  onDiscuss: openDiscussion,
  onGallery: showInvestigations,
  onCommunity: async () => { try { const r = await subscribe(); if (r.ok && !r.local) { toast('Welcome to r/ContextSecretServices. See you tomorrow, Detective.'); return true; } } catch {} if (nested) parent.postMessage({type: 'css:open-community'}, location.origin); else if (redditContext) navigateTo('https://www.reddit.com/r/ContextSecretServices/'); else window.open('https://www.reddit.com/r/ContextSecretServices/', '_blank', 'noopener'); return false; },
});
const chiefGuide = createChiefGuide({reducedMotion: reduced, beats: story.chiefBeats});
const cinematic = createCaseCinematic({app: $('app'), reducedMotion: reduced});
const titleScreen = createTitleScreen({app: $('app'), reducedMotion: reduced, onLeaderboards: () => leaderboardCard.open()});
document.querySelector('.title-case').innerHTML = `Case ${pad3(story.number)} <span aria-hidden="true">◆</span> ${story.title}`;

function closeAll() { document.querySelectorAll('dialog[open]').forEach(d => d.close()); hud.tools.close(); }

// ---------------------------------------------------------------- evidence
async function inspectClue(id, fromWorld = true) {
  const clue = clues.find(c => c.id === id); if (!clue) return;
  const wasFiled = found.has(id);
  if (!wasFiled) sfx.pickup();
  const choice = await evidenceCard.show(clue, wasFiled);
  if (choice !== 'file' || wasFiled) return;
  const from = evidenceCard.exhibitRect();
  found.add(id); sfx.file();
  await flyCard(from, hud.folder.rect(), clue.short, reduced());
  updateEvidence(); hud.folder.receive();
  toast(`${clue.short} filed in your case file`);
  const react = story.reactions?.(id, found); if (react) setTimeout(() => toast(`Marlowe: ${react}`, 'chief'), 1700);
  if (canReconstruct(found) && !updateEvidence.announced) { updateEvidence.announced = true; setTimeout(() => toast('You have enough to explain the photograph. Connect the clues when you’re ready.'), 1200); }
}
function updateEvidence() {
  hud.folder.update(found.size, clues.length);
  const ready = canReconstruct(found);
  hud.connect.hidden = !ready;
  caseFile.update(found, ready);
}
hud.folder.onOpen = () => { if (playable() || photoMode) caseFile.open(); };
hud.connect.onclick = () => { if (canReconstruct(found)) theoryBoard.open(found); };

// ---------------------------------------------------------------- solving
async function solved() {
  sfx.solve();
  unlockCommunity();
  world.env?.silence?.();
  if (caseDef.epilogue) { try { await caseDef.epilogue({world, story, reduced}); } catch (e) { console.error(e); } }
  const local = {timeMs: Math.round(performance.now() - stats.start), lens: stats.lens, riddle: stats.riddle, wrong: stats.wrong, found: found.size, total: clues.length};
  let server;
  try { server = await submitSolve(info.caseId, local); } catch { server = {ranked: false, reason: 'offline'}; }
  const r = server.result && server.reason !== 'replay' ? server.result : {...local, timeMs: Math.max(1000, local.timeMs)};
  const g = gradeFor(r);
  resultCard.show({
    photo: world.snapshot('photo', 930, 600), full: world.snapshot('overview', 960, 620), grade: g,
    streak: server.streak || info.streak, ranks: server.ranks, ranked: server.ranked, reason: server.reason, detective: server.detective,
    stats: [
      {icon: 'clock', value: formatTime(r.timeMs), label: 'Time to solve'},
      {icon: 'folder', value: `${found.size}/${clues.length}`, label: 'Evidence filed'},
      {icon: 'lens', value: String(r.lens), label: r.lens === 1 ? 'Lens use' : 'Lens uses'},
      {icon: 'link', value: r.wrong ? String(r.wrong + 1) : '1st', label: r.wrong ? 'Tries to solve' : 'Try — first time!'},
    ],
  });
  world.resize();
}

// ---------------------------------------------------------------- tools
hud.tools.canOpen = () => playable();
hud.tools.onPick = id => {
  if (id === 'lens') useLens();
  else if (id === 'riddle') { stats.riddle = true; hud.tools.mark('riddle', 'Read'); riddleCard.show(); }
  else if (id === 'briefing') briefingCard.show();
};
function useLens() {
  const now = performance.now();
  if (now < lensReadyAt) { toast(`Let the lens settle for ${Math.ceil((lensReadyAt - now) / 1000)} more seconds.`); return; }
  lensReadyAt = now + LENS_COOLDOWN; stats.lens++;
  world.revealClues(found);
  const p = world.projectObject({fallback: true, y: 1.2});
  hud.lensSweep(p.x, p.y);
}

// ---------------------------------------------------------------- newspaper → game
const photoLoader = createPhotoLoader($('photo-area'), $('snapshot'), $('loading'));
function introSnapshot() {
  if (!assetsReady) return;
  const r = $('photo-area').getBoundingClientRect();
  $('news-backdrop').src = world.renderOverview(1280, 800);
  const extras = caseDef.layout.CAMERAS?.extras;
  if (extras && story.newspaper.captions) {
    const frame = $('photo-frame'); frame.classList.add('news-triple');
    let cap = $('photo-area').querySelector('.news-cap'); if (!cap) { cap = document.createElement('span'); cap.className = 'news-cap'; $('photo-area').append(cap); } cap.textContent = story.newspaper.captions[extras.length];
    let row = frame.querySelector('.news-extras'); if (!row) { row = document.createElement('div'); row.className = 'news-extras'; $('photo-area').after(row); }
    row.replaceChildren(...extras.map((cam, i) => { const f = document.createElement('figure'); const img = document.createElement('img'); img.alt = story.newspaper.extraAlts?.[i] || ''; img.src = world.renderView({pos: cam.pos, target: cam.target, fov: cam.fov || 34, w: 420, h: 280, setup: on => world.env?.setStage?.(on ? cam.stage : null)}); const c = document.createElement('figcaption'); c.textContent = story.newspaper.captions[i]; f.append(img, c); return f; }));
  }
  const photo = world.renderPhoto(r.width, r.height); if (!nested) world.sleep(); // nothing live behind the newspaper: a feed post costs nothing until it's opened
  photoLoader.show(photo).then(() => { $('enter').disabled = false; if (nested && !opened) enter(); }).catch(() => { $('enter').disabled = true; if (nested && !opened) { $('enter').disabled = false; enter(); } });
}
async function enter(event) {
  if (opened || !world || !assetsReady || $('enter').disabled) return;
  if (!nested && redditContext && event?.isTrusted && getWebViewMode() === 'inline') { requestExpandedMode(event, 'game', {title: 'Context Secret Services'}); return; }
  world.wake(); startSoundtrack(); opened = true; $('enter').disabled = true;
  try {
    document.querySelector('.launch-loading')?.remove();
    await cinematic.play(async () => {
      Object.assign($('scene-shell').style, {inset: '0', left: '0', top: '0', width: '100%', height: '100%', opacity: '1'});
      document.body.classList.add('game-active'); $('game-ui').hidden = false;
      world.start({instant: true});
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, () => titleScreen.show());
    await titleScreen.ready();
    chiefGuide.show(); stats.start = performance.now();
    document.getElementById('chief-guide')?.addEventListener('close', () => { stats.start = performance.now(); startCase(info.caseId).catch(() => {}); if (info.solved) setTimeout(() => toast('You cracked this case before. Replays are just for fun and don’t change the boards.'), 600); }, {once: true});
  } catch (error) { console.error(error); toast('The opening sequence was interrupted. You can keep investigating.'); }
}
$('enter').onclick = enter;
$('photo-area').onclick = enter;

// ---------------------------------------------------------------- photo-frame reveal
let reveal;
function setPhotoMode(on) {
  if (world.switchingView || on === photoMode) return;
  photoMode = on; document.body.classList.toggle('photo-mode', on); hud.setPhoto(on);
  if (on) { hud.tools.close(); sfx.shutter(); world.returnPhoto(); reveal.open(found); }
  else { reveal.close(); world.resume(); }
}
hud.photo.onclick = () => setPhotoMode(!photoMode);

// ---------------------------------------------------------------- restart / menus
function restartGame() {
  closeAll(); crateGeneration++; crateProgress.reset(); world.resetContainers(); world.resetLens(); world.cancelWalk();
  selectedObject = null; lensReadyAt = 0; found.clear(); updateEvidence.announced = false; updateEvidence();
  Object.assign(stats, {start: performance.now(), lens: 0, riddle: false, wrong: 0, inspected: 0}); hud.tools.mark('riddle', '');
  if (photoMode) setPhotoMode(false);
  if (opened) { world.resetInvestigation(); chiefGuide.show(); }
}
const panels = createGamePanels({reducedMotion: reduced, onControls: () => showControls(), onRestart: restartGame, onLaunch: async () => {
  closeAll(); if (photoMode) setPhotoMode(false); world.resume(); titleScreen.show(); await titleScreen.ready(); chiefGuide.show();
}});
document.querySelector('.pause-kicker').innerHTML = `Case ${pad3(story.number)} <span aria-hidden="true">◆</span> ${story.title}`;
hud.help.onclick = () => chiefGuide.show();
hud.pause.onclick = () => panels.showPause();
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !opened || cinematic.active || titleScreen.active || document.querySelector('dialog[open]') || hud.tools.isOpen) return;
  e.preventDefault(); if (photoMode) setPhotoMode(false); else panels.showPause();
});

// ---------------------------------------------------------------- world
try {
  world = createWorld($('world'), {
    onViewChange: (active, switching) => { document.body.classList.toggle('first-person', active); document.body.classList.toggle('switching-view', switching); hud.setPOV(active, switching); },
    onTransitionEnd: () => toast('The whole room was here. The photograph only showed part of it.'),
    reducedMotion: reduced,
    caseDef,
  });
  reveal = createReveal({root: $('game-ui'), world, clues, reduced, onClose: () => setPhotoMode(false)});
  world.env?.setToast?.(toast);
  world.ready.then(() => { try { caseDef.onReady?.({world, found}); } catch (e) { console.error(e); } });
  world.ready.then(() => npcModelsSettled()).then(() => world.prewarm()) /* compile every shader now, so nothing hitches mid-game */.then(() => { assetsReady = true; introSnapshot(); }) /* the photo waits for sculpted NPCs (max 5 s) */.catch(error => { console.error(error); assetsReady = true; introSnapshot(); toast('Character assets could not load. Reload to retry.'); });
} catch (error) {
  console.error(error);
  // A broken full case falls back to its frozen version (once per session), otherwise show the error.
  if (!caseDef.isFallback && markCaseBroken(info.caseId)) { location.reload(); return; }
  $('fatal').hidden = false;
}
let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (!opened && world) introSnapshot(); reveal?.resized(); }, 150); });

// ---------------------------------------------------------------- exploration
const crateProgress = createCrateProgress();
let crateGeneration = 0, nearby = [], selectedObject = null, inspectionPending = false;
const playable = () => Boolean(world && !world.switchingView && opened && !cinematic.active && !titleScreen.active && !photoMode && world.state === 'investigate' && !document.querySelector('dialog[open]') && !hud.tools.isOpen);
hud.prompt.onCycle = delta => { if (!nearby.length) return; const i = nearby.findIndex(o => o.id === selectedObject?.id); selectedObject = nearby[(i + delta + nearby.length) % nearby.length]; };
async function inspectNearby() {
  if (inspectionPending || !playable() || !selectedObject || !world.nearby().some(o => o.id === selectedObject.id)) return;
  const item = selectedObject;
  if (containerIds.has(item.id) && crateProgress.get(item.id).status !== 'open') {
    if (crateProgress.get(item.id).status === 'opening') return;
    const progress = crateProgress.click(item.id);
    world.inspectObject(item); world.nudgeContainer(item.id); hud.prompt.bump(); sfx.knock(materialOf(item.id));
    if (progress.status !== 'opening') return;
    sfx.open(materialOf(item.id));
    const generation = crateGeneration, finished = await world.openContainer(item.id);
    if (generation !== crateGeneration || !finished) return;
    crateProgress.finish(item.id);
    if (!playable() || !world.nearby().some(o => o.id === item.id)) return;
  }
  const generation = crateGeneration; inspectionPending = true;
  try { await world.inspectObject(item); } finally { inspectionPending = false; }
  if (generation !== crateGeneration || !playable() || !world.nearby().some(o => o.id === item.id)) return;
  stats.inspected++;
  if (item.clue) inspectClue(item.clue);
  else if (item.talk) { sfx.blip(); emptyCard.show(item.name, item.talk(found), 'They say'); }
  else { sfx.inspect(); emptyCard.show(item.name, item.note); }
}
hud.prompt.onInspect = inspectNearby;
function togglePOV() { if (!playable()) return; world.cancelWalk(); if (world.togglePOV() && world.firstPerson) toast('Cat’s-eye view · drag to look around · V to switch back'); }
hud.pov.onclick = togglePOV;
document.addEventListener('keydown', e => {
  if (e.repeat || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  if (e.code === 'KeyT' && opened && (playable() || hud.tools.isOpen)) { e.preventDefault(); hud.tools.isOpen ? hud.tools.close() : hud.tools.open(); return; }
  if (!playable()) return;
  if (e.code === 'KeyV') { e.preventDefault(); togglePOV(); }
  if (e.code === 'KeyE') { e.preventDefault(); inspectNearby(); }
  if (e.code === 'KeyP') { e.preventDefault(); setPhotoMode(true); }
  if (e.code === 'KeyQ' || e.code === 'BracketLeft') { e.preventDefault(); hud.prompt.onCycle?.(-1); }
  if (e.code === 'KeyR' || e.code === 'BracketRight') { e.preventDefault(); hud.prompt.onCycle?.(1); }
  if (e.code === 'KeyF') { e.preventDefault(); caseFile.open(); }
  if (e.code === 'KeyC' && canReconstruct(found)) { e.preventDefault(); theoryBoard.open(found); }
  if (e.code === 'KeyH' || e.key === '?') { e.preventDefault(); showControls(); }
});
// A card listing every control, reachable with H or ? (and from the pause menu).
function showControls() {
  let d = document.getElementById('controls-dialog');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'controls-dialog'; d.className = 'kit-dialog kit-paperdlg'; d.setAttribute('aria-labelledby', 'controls-heading');
    const rows = [['Walk', 'W A S D or arrow keys · or tap / click the floor'], ['Inspect what’s nearby', 'E'], ['Next / previous thing nearby', 'R / Q  (or ] / [)'], ['Detective tools (lens, riddle, hints)', 'T'], ['Case file', 'F'], ['Connect the clues', 'C (when you have enough)'], ['Cat’s-eye view', 'V · then drag, or I J K L to look'], ['Back inside the photograph', 'P'], ['Pause, music and sound effects', 'Esc'], ['This list', 'H or ?']];
    d.innerHTML = `<div class="kit-card kit-lb-card"><button class="kit-x" aria-label="Close controls">×</button><span class="kit-stamp">Field manual</span><h2 id="controls-heading">Controls</h2><dl class="kit-controls">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="kit-sub">Everything can also be done with the on-screen buttons. Reduce motion is in Settings.</p></div>`;
    document.body.append(d); d.querySelector('.kit-x').onclick = () => d.close();
  }
  if (!d.open) d.showModal();
}

// Tap / click to walk, with route finding. A tap on an object walks next to it and selects it.
{
  const canvas = $('world'); let down = null;
  canvas.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, t: performance.now()}; });
  canvas.addEventListener('pointerup', e => {
    if (!down || !playable() || world.firstPerson) { down = null; return; }
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 380; down = null;
    if (moved > 8 || !quick) return; // that was an orbit drag
    const g = world.pickGround(e.clientX, e.clientY); if (!g) return;
    const target = objects.filter(o => !o.bounds && distanceToObject(g, o) < 0.25).sort((a, b) => distanceToObject(g, a) - distanceToObject(g, b))[0];
    const path = world.walkTo(g.x, g.z, target ? () => { selectedObject = world.nearby().find(o => o.id === target.id) || selectedObject; } : null);
    if (!path) toast('You can’t get there from here.');
  });
}

function updateExploration() {
  requestAnimationFrame(updateExploration);
  reveal?.update();
  if (!world || !opened) return;
  world.setPaused(cinematic.active || titleScreen.active || hud.tools.isOpen || Boolean(document.querySelector('dialog[open]')));
  const remaining = lensReadyAt - performance.now(); hud.tools.cooldown('lens', remaining, LENS_COOLDOWN);
  const active = playable();
  nearby = active ? world.nearby() : [];
  if (!nearby.some(o => o.id === selectedObject?.id)) selectedObject = nearby[0] || null;
  world.nearTarget(active ? selectedObject : null);
  if (!selectedObject) { hud.prompt.hide(); return; }
  const p = world.projectObject(selectedObject);
  if (!p.visible) { hud.prompt.hide(); return; }
  hud.prompt.place(selectedObject.name, p.x, p.y - 10, nearby.length > 1);
  const container = containerIds.has(selectedObject.id), state = container ? crateProgress.get(selectedObject.id) : null;
  if (container && state.status !== 'open') hud.prompt.pips(state, CRATE_CLICKS); else { hud.prompt.pips(null); hud.prompt.resetLabel(); }
  hud.prompt.busy(state?.status === 'opening');
}
updateExploration();
updateEvidence();
attachMovementControls({pad: $('movement-pad'), thumb: $('movement-thumb'), enabled: () => playable(), onMove: (x, y) => world?.setMovement(x, y)});

// Dev-only inspection hook (stripped from production builds).
if (import.meta.env.DEV) Object.defineProperty(window, '__world', {get: () => world});
}
boot();
