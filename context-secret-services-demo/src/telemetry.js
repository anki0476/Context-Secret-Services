// Field telemetry: what actually happens on players' devices. Phones inside the Reddit app have no developer
// tools, so a black screen used to be a guess. Each start reports its boot stages with timings, the device's
// GPU and limits, frame-time statistics, JavaScript errors, three.js shader errors, long main-thread stalls,
// a "stuck at <stage>" watchdog and GPU context loss. Sent through the game's API to the app's server logs
// (read with `npx devvit logs`). No personal data: no usernames or ids, only device capabilities and timings.
import {api} from './api.js';
import {BUILD, TIER, MOBILE, PREVIOUS_START_FAILED} from './device-tier.js';

const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const enabled = !local || new URLSearchParams(location.search).has('telemetry');
const session = Math.random().toString(36).slice(2, 10);
const queue = [], history = (window.__telemetry = []);
const longTasks = {n: 0, max: 0, total: 0};
let timer = 0, batches = 0, stage = 'start', stageAt = performance.now(), statsSource = null;
const now = () => Math.round(performance.now());

function flush() {
  clearTimeout(timer); timer = 0;
  if (!queue.length) return;
  const events = queue.splice(0, 30);
  if (!enabled || batches >= 40) return;
  batches++;
  const payload = {session, build: BUILD, tier: TIER, stage, events};
  // No report ever arrived from an iPhone through the parent-frame relay. If the relay fails, post directly with
  // the parent frame's fetch (Devvit adds its auth there) and say why the relay failed.
  api('POST', '/api/telemetry', payload).catch(error => {
    try { parent.fetch?.('/api/telemetry', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...payload, relayError: String(error?.message || error).slice(0, 160)})}).catch(() => {}); } catch {}
  });
}
export function report(kind, data = {}, urgent = false) {
  const e = {k: kind, t: now(), ...data};
  history.push(e); queue.push(e);
  if (urgent) flush(); else if (!timer) timer = setTimeout(flush, 3000);
}
// A boot milestone: start, world, models, prewarm, photo, enter, cinematic, scene, play.
export function stageReached(name, data = {}) {
  stage = name; stageAt = performance.now(); window.__bootStage = name;
  report('stage', {s: name, lt: {...longTasks, max: Math.round(longTasks.max), total: Math.round(longTasks.total)}, ...data}, name === 'play');
}
// Frame statistics source (world.stats), reported with stalls and for the first half minute of play.
export function watchFrames(fn) { statsSource = fn; }

export function glInfo(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return {gpu: String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).slice(0, 120),
      webgl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      units: gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS), vUniforms: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
      parallelCompile: Boolean(gl.getExtension('KHR_parallel_shader_compile')), aa: gl.getContextAttributes()?.antialias};
  } catch (e) { return {glError: String(e?.message || e).slice(0, 120)}; }
}

// ---------------------------------------------------------------- automatic reports
report('device', {ua: navigator.userAgent.slice(0, 180), dpr: devicePixelRatio, screen: [screen.width, screen.height], view: [innerWidth, innerHeight],
  memGB: navigator.deviceMemory || null, cores: navigator.hardwareConcurrency || null, mobile: MOBILE, retryAfterFailedStart: PREVIOUS_START_FAILED,
  caseId: new URLSearchParams(location.search).get('case')});
addEventListener('error', e => report('error', {msg: String(e.message).slice(0, 300), at: `${String(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}`, stack: String(e.error?.stack || '').slice(0, 700)}, true));
addEventListener('unhandledrejection', e => report('rejection', {msg: String(e.reason?.message || e.reason).slice(0, 300), stack: String(e.reason?.stack || '').slice(0, 700)}, true));
{ // three.js reports shader compile/link failures (e.g. a phone GPU's limits) through console.error
  const original = console.error.bind(console); let n = 0;
  console.error = (...args) => { if (n++ < 8) report('console', {msg: args.map(a => a?.message || String(a)).join(' ').slice(0, 600)}, true); original(...args); };
}
try { new PerformanceObserver(list => { for (const e of list.getEntries()) { longTasks.n++; longTasks.total += e.duration; longTasks.max = Math.max(longTasks.max, e.duration); } }).observe({type: 'longtask', buffered: true}); } catch {}
// Watchdog: a start that stalls says where (if the main thread is frozen, this report arrives late, which is
// itself the answer), and the first half minute of play reports frame times.
let playReports = 0;
setInterval(() => {
  const stuckFor = (performance.now() - stageAt) / 1000;
  if (!['scene', 'play'].includes(stage) && [10, 30, 60, 120].some(s => stuckFor >= s && stuckFor < s + 5)) report('stuck', {s: stage, forS: Math.round(stuckFor), frames: statsSource?.()}, true);
  else if (stage === 'play' && playReports < 6) { playReports++; report('frames', statsSource?.() || {}); }
}, 5000);
addEventListener('visibilitychange', () => { if (document.hidden) { report('hidden', {s: stage}); flush(); } });
