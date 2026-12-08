// Client API for progress, streaks and leaderboards.
// Inside Reddit: direct fetch to /api/*. In the expanded game view (a nested
// iframe) the parent relays calls. Outside Reddit (local dev), a localStorage
// fallback runs the same rules so everything stays testable offline.
import {context as redditContext} from '@devvit/client';
import {readClock, openSitting, heartbeat, clockTotal, utcDay, nextStreak, liveStreak, cleanSolve, boardScores, describeScore, grade, detectivePoints, periodKeys, periodLabel, DETECTIVE_PERIODS} from './progress-core.js';
import {DEFAULT_CASE, caseMeta} from './cases/catalog.js';
import {host} from './host-bridge.js';
import {CLIENT_PATH} from './api-routes.js';

const nested = new URLSearchParams(location.search).has('landscape-player');
const ALLOWED = CLIENT_PATH;

// Some in-app web views have no crypto.randomUUID, or give the page an opaque ("null") origin, which
// postMessage won't accept as a target; either used to make every relayed call fail there, silently.
const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export const frameTarget = () => (/^https?:\/\//.test(location.origin) ? location.origin : '*');
function relay(method, path, body) {
  const h = host(); if (h?.api) return h.api(method, path, body);
  return new Promise((resolve, reject) => {
    const requestId = newId();
    const done = () => { clearTimeout(timer); window.removeEventListener('message', receive); };
    const receive = e => { if (e.source !== parent || e.origin !== location.origin || e.data?.type !== 'css:api-result' || e.data.requestId !== requestId) return; done(); e.data.error ? reject(Error(e.data.error)) : resolve(e.data.data); };
    const timer = setTimeout(() => { done(); reject(Error('timeout')); }, 10000);
    window.addEventListener('message', receive);
    parent.postMessage({type: 'css:api', requestId, method, path, body}, frameTarget());
  });
}
async function direct(method, path, body) {
  const r = await fetch(path, {method, headers: body ? {'Content-Type': 'application/json'} : undefined, body: body ? JSON.stringify(body) : undefined});
  const data = await r.json(); if (!r.ok) throw Error(data.error || 'request failed'); return data;
}

// ---- local fallback (dev / offline) ---------------------------------------------
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('css:' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('css:' + k, JSON.stringify(v)); } catch {} },
};
const LOCAL_NAME = 'you';
const localCaseId = () => new URLSearchParams(location.search).get('case') || DEFAULT_CASE;
async function local(method, path, body) {
  const url = new URL(path, location.origin), today = utcDay(), user = store.get('user', null);
  if (path.startsWith('/api/case')) {
    const id = caseMeta(localCaseId()) ? localCaseId() : DEFAULT_CASE, prior = store.get('solve:' + id, null), meta = caseMeta(id);
    return {caseId: id, number: meta.number, title: meta.title, day: Number(url.searchParams.get('day')) || null, signedIn: true, local: true, solved: Boolean(prior), result: prior, streak: {current: liveStreak(user, today), best: Number(user?.best || 0)}, prefs: store.get('prefs', {ranked: true, noticed: false}), nextCase: 'tomorrow'};
  }
  if (path.startsWith('/api/start')) { const k = 'clock:' + body.caseId; if (!store.get('solve:' + body.caseId, null)) store.set(k, openSitting(readClock(store.get(k, null)), Date.now())); /* adds to the same clock, like the server */ return {ok: true}; }
  if (path.startsWith('/api/tick')) { const k = 'clock:' + body.caseId, c = readClock(store.get(k, null)); if (c && !store.get('solve:' + body.caseId, null)) store.set(k, heartbeat(c, Date.now())); return {ok: true}; }
  if (path.startsWith('/api/solve')) {
    const prior = store.get('solve:' + body.caseId, null);
    if (prior) return {ranked: false, reason: 'replay', result: prior, ranks: {}, streak: {current: liveStreak(user, today), best: Number(user?.best || 0)}};
    const solve = cleanSolve(body, clockTotal(readClock(store.get('clock:' + body.caseId, null)), Date.now()));
    const result = {...solve, grade: grade(solve).letter, day: today}, s = nextStreak(user, today);
    store.set('solve:' + body.caseId, result); store.set('user', {streak: s.streak, best: s.best, lastDay: s.lastDay});
    if (store.get('prefs', {})?.ranked === false) return {ranked: false, reason: 'private', result, streak: {current: s.streak, best: s.best}}; // same as the server: kept, not ranked
    const boards = store.get('boards:' + body.caseId, {}), scores = boardScores(solve);
    for (const b of ['time', 'hints', 'lens']) boards[b] = scores[b];
    store.set('boards:' + body.caseId, boards);
    const award = detectivePoints(solve, s.streak), keys = periodKeys(today), dp = store.get('detectives', {});
    for (const p of DETECTIVE_PERIODS) dp[p + ':' + keys[p]] = (dp[p + ':' + keys[p]] || 0) + award.points;
    store.set('detectives', dp);
    return {ranked: true, result, ranks: {time: 1, hints: 1, lens: 1}, streak: {current: s.streak, best: s.best}, detective: award};
  }
  if (path.startsWith('/api/leaderboard')) {
    const board = url.searchParams.get('board') || 'time', id = url.searchParams.get('caseId') || localCaseId();
    const score = board === 'streak' ? Number(user?.best || 0) : store.get('boards:' + id, {})[board];
    const entries = score ? [{rank: 1, name: LOCAL_NAME, label: describeScore(board, score), me: true}] : [];
    return {board, caseId: id, entries, me: entries[0] || null, total: entries.length, local: true};
  }
  if (path.startsWith('/api/detectives')) {
    const period = DETECTIVE_PERIODS.includes(url.searchParams.get('period')) ? url.searchParams.get('period') : 'day', key = periodKeys(today)[period];
    const pts = store.get('detectives', {})[period + ':' + key];
    const entries = pts ? [{rank: 1, name: LOCAL_NAME, points: pts, solves: 1, me: true}] : [];
    return {period, key, label: periodLabel(period, key), entries, me: entries[0] || null, total: entries.length, reigning: {}, local: true};
  }
  if (path.startsWith('/api/prefs') && body?.erase === true) { try { Object.keys(localStorage).filter(k => k.startsWith('css:') && !/^css:(music|sfx)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch {} return {ok: true, local: true, prefs: {ranked: true, noticed: false}}; }
  if (path.startsWith('/api/prefs')) { const p = {...store.get('prefs', {ranked: true, noticed: false})}; if (body?.noticed === true) p.noticed = true; if (typeof body?.ranked === 'boolean') { p.ranked = body.ranked; p.noticed = true; } store.set('prefs', p); return {ok: true, local: true, prefs: p}; }
  if (path.startsWith('/api/subscribe')) return {ok: true, local: true};
  if (path.startsWith('/api/report')) return {ok: false, local: true, reason: 'local'};
  if (path.startsWith('/api/suggest')) return method === 'GET' ? {url: null, local: true} : {ok: false, local: true, reason: 'local'};
  throw Error('unknown');
}

export async function api(method, path, body) {
  if (!ALLOWED.test(path)) throw Error('blocked path');
  try {
    if (nested) return await relay(method, path, body);
    if (redditContext) return await direct(method, path, body);
  } catch (error) {
    if (redditContext || nested) { if (!import.meta.env?.DEV) throw error; }
  }
  return local(method, path, body);
}
export const getCase = () => api('GET', '/api/case');
export const startCase = caseId => api('POST', '/api/start', {caseId});
export const tickCase = caseId => api('POST', '/api/tick', {caseId});
export const submitSolve = (caseId, stats) => api('POST', '/api/solve', {caseId, ...stats});
export const getLeaderboard = (caseId, board) => api('GET', `/api/leaderboard?caseId=${encodeURIComponent(caseId)}&board=${encodeURIComponent(board)}`);
export const getDetectives = period => api('GET', `/api/detectives?period=${encodeURIComponent(period)}`);
export const subscribe = () => api('POST', '/api/subscribe');
export const setPrefs = prefs => api('POST', '/api/prefs', prefs);
export const postReport = (caseId, caption) => api('POST', '/api/report', {caseId, caption});
export const postSuggestion = (title, story) => api('POST', '/api/suggest', {title, story});
export const getSuggestionThread = () => api('GET', '/api/suggest');
