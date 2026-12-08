import { createServer, getServerPort, context } from '@devvit/server';
import { reddit } from '@devvit/reddit';
import { redis } from '@devvit/redis';
import {galleryReport, makeReport, makeSuggestion} from './src/community-reports.js';
import {CATALOG, RETIRED, DEFAULT_CASE, caseMeta, pad3} from './src/cases/catalog.js';
import {readClock, openSitting, heartbeat, clockTotal, utcDay, nextStreak, liveStreak, cleanSolve, verifySolve, boardScores, describeScore, grade, BOARDS, DETECTIVE_PERIODS, DETECTIVE_TITLES, detectivePoints, periodKeys, closedPeriods, periodLabel} from './src/progress-core.js';

// ---------------------------------------------------------------- helpers
const json = (res, status, body) => { const s = JSON.stringify(body); res.writeHead(status, {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(s)}); res.end(s); }; // menu actions need Content-Length
async function readBody(req) {
  let data = ''; for await (const chunk of req) { data += chunk; if (data.length > 20_000) break; }
  try { return data ? JSON.parse(data) : {}; } catch { return {}; }
}
// Season 1 (the judged run): from SEASON_START every case is posted again, one a day, as Daily Case #1, #2, …,
// with fresh leaderboards, streaks and Detective titles. Everything a season keeps lives under its own key prefix,
// so the earlier test data is never mixed in (it is retired, see retireOldSeason). Before the season starts, only
// the first PRESEASON_CASES cases are posted, so the new ones stay unseen until their day.
const SEASON_START = '2026-12-08', PRESEASON_CASES = 7; // Day 1 is posted by hand on Dec 8; the scheduler posts Day 2 on Dec 9
const PREFS = u => `prefs:${u}`;               // hash: unranked ('1' = off the boards and flair), noticed ('1' = saw the note); kept across seasons
const SUGGEST_THREAD = 'suggest:thread'; // shared by every season: one community thread for case suggestions
const inSeason = (day = utcDay()) => day >= SEASON_START;
const S = (season = inSeason()) => season ? 's1:' : '';
const keysFor = season => {
  const p = S(season);
  return {
    post: id => `post:${id}`,                      // postId → caseId (shared by every season)
    released: p + 'schedule:released',             // hash caseId → postId
    lastPublish: 'schedule:lastDay',               // UTC day of last daily publish (shared)
    start: (c, u) => `${p}start:${c}:${u}`,        // case clock JSON {banked, start, beat} (ms), see progress-core
    solves: c => `${p}solves:${c}`,                // hash userId → JSON result
    board: (c, b) => `${p}lb:${c}:${b}`,           // sorted set username → score (lower better)
    streakBoard: p + 'lb:streak',                  // sorted set username → best streak (higher better)
    user: u => `${p}user:${u}`,                    // hash: streak, best, lastDay, name, solved
    dotd: (pe, k) => `${p}dotd:${pe}:${k}`,        // sorted set username → detective points for that period (higher better)
    dotdSolves: (pe, k) => `${p}dotd:n:${pe}:${k}`,// sorted set username → first solves in that period
    crowned: pe => `${p}dotd:crowned:${pe}`,       // hash periodKey → JSON {name, points}
    reigning: p + 'dotd:reigning',                 // hash period → JSON {name, points, key}
    flaired: p + 'dotd:flaired',                   // hash username → period whose flair we set
    players: p + 'players',                        // hash userId → username, for the deleted-account sweep
    meta: n => p + n,                              // other per-season flags (backfill, sweep cursor)
  };
};
// The key map for "now": read fresh on every use, so a request just after midnight UTC on the first day uses the season's keys.
const K = new Proxy({}, {get: (_, k) => keysFor(inSeason())[k]});
async function currentCase() {
  const fromData = context.postData?.caseId;
  if (typeof fromData === 'string' && caseMeta(fromData)) return fromData;
  if (context.postId) { const mapped = await redis.get(K.post(context.postId)); if (mapped && caseMeta(mapped)) return mapped; }
  // Last resort for posts made without postData: the title names the case ("… Case 005: …"). Remembered once found.
  if (context.postId) { try { const post = await reddit.getPostById(context.postId); const m = /Case\s+(\d{3})/i.exec(post?.title || ''); const id = m && `case-${m[1]}`; if (id && caseMeta(id)) { await redis.set(K.post(context.postId), id); return id; } } catch (e) { console.error('case from title failed', e); } }
  return DEFAULT_CASE;
}
const caseFrom = id => (typeof id === 'string' && caseMeta(id) ? id : null);

async function rankOf(caseId, board, name) {
  if (board === 'streak') { const r = await redis.zRank(K.streakBoard, name), n = await redis.zCard(K.streakBoard); return r == null ? null : n - r; }
  const r = await redis.zRank(K.board(caseId, board), name); return r == null ? null : r + 1;
}

// ---------------------------------------------------------------- daily publishing
async function publishNext() {
  const released = await redis.hGetAll(K.released) || {};
  const next = CATALOG.filter(c => inSeason() || c.number <= PRESEASON_CASES).find(c => !released[c.id]);
  if (!next) return {done: true};
  const day = Object.keys(released).length + 1;
  const post = await reddit.submitCustomPost({
    title: `Daily Case #${day} — Case ${pad3(next.number)}: ${next.title}`,
    entry: 'default',
    postData: {caseId: next.id, day},
    textFallback: {text: `Context Secret Services · Case ${pad3(next.number)}: ${next.title}. A fictional 3D detective case about the missing context behind a misleading photo. Open this post in the Reddit app or on reddit.com to play. Please mark spoilers in the comments.`},
  });
  await redis.hSet(K.released, {[next.id]: post.id});
  await redis.set(K.post(post.id), next.id);
  await redis.set(K.lastPublish, utcDay());
  return {post, caseMeta: next, day};
}

// When the next daily case will appear: 'today' (not posted yet today), 'tomorrow', or null (every case is out).
async function nextCaseWhen() {
  try {
    if (!inSeason()) return 'tomorrow'; // the season starts tomorrow with Case #1
    const released = await redis.hGetAll(K.released) || {};
    if (!CATALOG.some(c => !released[c.id])) return null;
    return (await redis.get(K.lastPublish)) === utcDay() ? 'tomorrow' : 'today';
  } catch { return 'tomorrow'; }
}

// Before 2026-12-06 the solve clock ran from a player's first-ever open of a case, so a case opened one day and
// solved the next was timed at hours (up to the ~27.7 h cap). Those times are not real and can't be recovered,
// so once per case they leave the boards and the solve is cleared: the player can solve again and get a true time.
const IMPOSSIBLE_MS = 6 * 3600 * 1000;
async function repairOldTimes(caseId) {
  const flag = `repair:times:v1:${caseId}`;
  if (await redis.get(flag)) return;
  for (const b of ['time', 'hints', 'lens']) {
    const rows = await redis.zRange(K.board(caseId, b), 0, -1, {by: 'rank'});
    const bad = rows.filter(r => r.score % 1e8 >= IMPOSSIBLE_MS).map(r => r.member);
    if (bad.length) await redis.zRem(K.board(caseId, b), bad);
  }
  const solves = await redis.hGetAll(K.solves(caseId)) || {};
  const badUsers = Object.entries(solves).filter(([, v]) => { try { return JSON.parse(v).timeMs >= IMPOSSIBLE_MS; } catch { return false; } }).map(([u]) => u);
  if (badUsers.length) await redis.hDel(K.solves(caseId), badUsers);
  await redis.set(flag, '1');
}

// ---------------------------------------------------------------- Detective of the Day / Week / Month / Year
// Crown the winner of every period that has just closed, once, and give them user flair in the subreddit.
// The flair shows the highest title they hold (Year > Month > Week > Day).
// Text flair in each badge's colour (Reddit user flair can't carry our SVG badges; custom flair emoji can be added in the subreddit later).
const FLAIR = {year: {text: 'Detective of the Year', bg: '#b8862f'}, month: {text: 'Detective of the Month', bg: '#8f2f45'}, week: {text: 'Detective of the Week', bg: '#7c5cc4'}, day: {text: 'Detective of the Day', bg: '#2f7f7a'}};
async function crownWinners(today = utcDay()) {
  const crowned = [];
  for (const {period, key} of closedPeriods(today)) {
    if (await redis.hGet(K.crowned(period), key)) continue;
    const top = await redis.zRange(K.dotd(period, key), 0, 0, {by: 'rank', reverse: true});
    const w = top[0] ? {name: top[0].member, points: top[0].score, key} : null;
    await redis.hSet(K.crowned(period), {[key]: JSON.stringify(w || {name: null, key})});
    if (!w) continue;
    await redis.hSet(K.reigning, {[period]: JSON.stringify(w)});
    crowned.push({period, ...w});
  }
  // Refresh flair for everyone who now holds a title.
  const raw = await redis.hGetAll(K.reigning) || {}, best = {};
  for (const p of ['day', 'week', 'month', 'year']) { try { const w = raw[p] && JSON.parse(raw[p]); if (w?.name) best[w.name] = p; } catch {} }
  let subredditName = context.subredditName;
  if (!subredditName) { try { subredditName = (await reddit.getCurrentSubreddit()).name; } catch {} }
  if (subredditName) {
    for (const [username, p] of Object.entries(best)) {
      try { await reddit.setUserFlair({subredditName, username, text: FLAIR[p].text, backgroundColor: FLAIR[p].bg, textColor: 'light'}); } catch (e) { console.error('flair failed', username, e?.message); }
    }
    // Former title holders who no longer hold any title lose the flair we gave them.
    const flaired = await redis.hGetAll(K.flaired) || {};
    for (const username of Object.keys(flaired)) if (!best[username]) { try { await reddit.removeUserFlair(subredditName, username); } catch {} await redis.hDel(K.flaired, [username]); }
    if (Object.keys(best).length) await redis.hSet(K.flaired, Object.fromEntries(Object.entries(best)));
  }
  return crowned;
}

// ---------------------------------------------------------------- deleted Reddit accounts
// Devvit Rules: when an account is deleted, its user id and username must leave our data. Every day the scheduler
// checks a batch of players; if Reddit no longer knows them (by id and by name), everything we stored about them goes.
const SWEEP_BATCH = 40;
const PERIOD_TTL = {day: 3, week: 16, month: 40, year: 400};          // days a period's running table is kept
const CLOCK_TTL = 30 * 86400;                                        // an unfinished case clock is dropped after 30 days
async function rememberPlayer(userId, name) { await redis.hSet(K.players, {[userId]: name}); }
async function backfillPlayers() {
  if (await redis.get(K.meta('players:backfilled:v1'))) return;
  for (const c of CATALOG) {
    const solves = await redis.hGetAll(K.solves(c.id)) || {};
    for (const userId of Object.keys(solves)) {
      if (await redis.hGet(K.players, userId)) continue;
      const name = (await redis.hGet(K.user(userId), 'name')) || '';
      if (name) await rememberPlayer(userId, name);
    }
  }
  await redis.set(K.meta('players:backfilled:v1'), '1');
}
// Every Detective period table a player could be in: each day, week, month and year from the first test day to today.
const FIRST_DAY = '2026-11-01';
function allPeriodKeys(today = utcDay()) {
  const sets = {day: new Set(), week: new Set(), month: new Set(), year: new Set()};
  for (let t = Date.parse(FIRST_DAY + 'T00:00:00Z'), end = Date.parse(today + 'T00:00:00Z'); t <= end; t += 86_400_000) {
    const k = periodKeys(utcDay(t)); for (const p of DETECTIVE_PERIODS) sets[p].add(k[p]);
  }
  return Object.entries(sets).flatMap(([p, ks]) => [...ks].map(k => [p, k]));
}
// Takes a player off every public board, Detective table, title and flair (both seasons). Their own results stay.
async function unrankPlayer(name, today = utcDay()) {
  if (!name) return;
  const periods = allPeriodKeys(today);
  for (const O of [keysFor(true), keysFor(false)]) {
    for (const c of [...CATALOG, ...RETIRED]) for (const b of ['time', 'hints', 'lens']) await redis.zRem(O.board(c.id, b), [name]);
    await redis.zRem(O.streakBoard, [name]);
    for (const [p, k] of periods) { await redis.zRem(O.dotd(p, k), [name]); await redis.zRem(O.dotdSolves(p, k), [name]); }
    const reigning = await redis.hGetAll(O.reigning) || {};
    for (const [p, v] of Object.entries(reigning)) { try { if (JSON.parse(v).name === name) await redis.hDel(O.reigning, [p]); } catch {} }
    for (const p of DETECTIVE_PERIODS) {
      const crowned = await redis.hGetAll(O.crowned(p)) || {};
      for (const [k, v] of Object.entries(crowned)) { try { if (JSON.parse(v).name === name) await redis.hSet(O.crowned(p), {[k]: JSON.stringify({name: null, key: k})}); } catch {} }
    }
    if (await redis.hGet(O.flaired, name)) {
      try { let sub = context.subredditName; if (!sub) sub = (await reddit.getCurrentSubreddit()).name; await reddit.removeUserFlair(sub, name); } catch {}
      await redis.hDel(O.flaired, [name]);
    }
  }
}
// A deleted account: everything keyed by its id or name goes, in both seasons, for every case (removed ones too).
async function forgetPlayer(userId, name, today = utcDay()) {
  await unrankPlayer(name, today);
  for (const O of [keysFor(true), keysFor(false)]) {
    for (const c of [...CATALOG, ...RETIRED]) { await redis.hDel(O.solves(c.id), [userId]); await redis.del(O.start(c.id, userId)); }
    await redis.del(O.user(userId));
    await redis.hDel(O.players, [userId]);
  }
  await redis.del(`suggested:${userId}`);
  await redis.del(PREFS(userId));
}
async function sweepDeletedAccounts() {
  await backfillPlayers();
  const players = Object.entries(await redis.hGetAll(K.players) || {});
  if (!players.length) return 0;
  const from = Number(await redis.get(K.meta('players:cursor'))) || 0, batch = [];
  for (let i = 0; i < Math.min(SWEEP_BATCH, players.length); i++) batch.push(players[(from + i) % players.length]);
  await redis.set(K.meta('players:cursor'), String((from + batch.length) % players.length));
  let removed = 0;
  for (const [userId, name] of batch) {
    try {
      // Only a clean "not found" twice over counts; any error leaves the player alone until the next sweep.
      if (await reddit.getUserById(userId)) continue;
      if (name && await reddit.getUserByUsername(name)) continue;
      await forgetPlayer(userId, name); removed++;
    } catch (e) { console.error('account check failed', userId, e?.message); }
  }
  return removed;
}

// ---------------------------------------------------------------- retiring the test season
// Once, on the season's first scheduled run: the test season's Detective flair comes off, and its stored player
// data (results, boards, streaks, titles) is set to expire in 30 days rather than kept forever.
async function retireOldSeason() {
  if (!inSeason() || await redis.get('s1:retired')) return;
  const O = keysFor(false), ttl = 30 * 86400;
  let subredditName = context.subredditName;
  if (!subredditName) { try { subredditName = (await reddit.getCurrentSubreddit()).name; } catch {} }
  const flaired = await redis.hGetAll(O.flaired) || {};
  if (subredditName) for (const username of Object.keys(flaired)) { try { await reddit.removeUserFlair(subredditName, username); } catch {} }
  const players = await redis.hGetAll(O.players) || {};
  const keys = [O.streakBoard, O.reigning, O.flaired, O.players, O.released, ...DETECTIVE_PERIODS.map(p => O.crowned(p))];
  for (const c of CATALOG) {
    keys.push(O.solves(c.id), ...['time', 'hints', 'lens'].map(b => O.board(c.id, b)));
    const solves = await redis.hGetAll(O.solves(c.id)) || {};
    for (const u of new Set([...Object.keys(solves), ...Object.keys(players)])) keys.push(O.start(c.id, u));
  }
  for (const u of Object.keys(players)) keys.push(O.user(u));
  for (const k of keys) { try { await redis.expire(k, ttl); } catch {} }
  await redis.set('s1:retired', utcDay());
}

// ---------------------------------------------------------------- routes
async function route(req, res, url) {
  const path = url.pathname, method = req.method;

  if (method === 'GET' && path === '/api/case') {
    const caseId = await currentCase(), meta = caseMeta(caseId), userId = context.userId;
    const day = Number(context.postData?.day) || null;
    try { await repairOldTimes(caseId); } catch (e) { console.error('time repair failed', e); }
    const out = {caseId, number: meta.number, title: meta.title, day, signedIn: Boolean(userId), solved: false, streak: {current: 0, best: 0}};
    if (userId) {
      const [user, prior] = await Promise.all([redis.hGetAll(K.user(userId)), redis.hGet(K.solves(caseId), userId)]);
      out.streak = {current: liveStreak(user, utcDay()), best: Number(user?.best || 0)};
      if (prior) { out.solved = true; out.result = JSON.parse(prior); }
      const prefs = await redis.hGetAll(PREFS(userId)) || {};
      out.prefs = {ranked: prefs.unranked !== '1', noticed: prefs.noticed === '1'};
    }
    out.nextCase = await nextCaseWhen();
    try { out.solvers = Number(await redis.hLen(K.solves(caseId))) || 0; } catch { out.solvers = 0; }
    return json(res, 200, out);
  }

  if (method === 'POST' && path === '/api/start') {
    const body = await readBody(req), caseId = caseFrom(body.caseId) || await currentCase(), userId = context.userId;
    // Every sitting adds to the same clock: time already played is kept, the time the case was closed is not.
    if (userId && !(await redis.hGet(K.solves(caseId), userId))) {
      // The clock holds the player's id, so the player joins the deleted-account sweep from their first start,
      // and an unfinished clock expires on its own after CLOCK_TTL.
      if (!(await redis.hGet(K.players, userId))) { try { const name = await reddit.getCurrentUsername(); if (name) await rememberPlayer(userId, name); } catch {} }
      await redis.set(K.start(caseId, userId), JSON.stringify(openSitting(readClock(await redis.get(K.start(caseId, userId))), Date.now())));
      await redis.expire(K.start(caseId, userId), CLOCK_TTL);
    }
    return json(res, 200, {ok: true});
  }

  // Heartbeat while the case is open and on screen (every 15 s, and once when the game goes to the background).
  if (method === 'POST' && path === '/api/tick') {
    const body = await readBody(req), caseId = caseFrom(body.caseId) || await currentCase(), userId = context.userId;
    if (userId && !(await redis.hGet(K.solves(caseId), userId))) {
      // A heartbeat with no clock (the start call was lost on a bad connection) opens one, so the solve is still timed.
      const c = readClock(await redis.get(K.start(caseId, userId)));
      if (!c && !(await redis.hGet(K.players, userId))) { try { const name = await reddit.getCurrentUsername(); if (name) await rememberPlayer(userId, name); } catch {} }
      await redis.set(K.start(caseId, userId), JSON.stringify(heartbeat(c, Date.now())));
      await redis.expire(K.start(caseId, userId), CLOCK_TTL);
    }
    return json(res, 200, {ok: true});
  }

  if (method === 'POST' && path === '/api/solve') {
    const body = await readBody(req), caseId = caseFrom(body.caseId) || await currentCase(), userId = context.userId;
    if (!userId) return json(res, 200, {ranked: false, reason: 'signin'});
    const prior = await redis.hGet(K.solves(caseId), userId);
    const name = (await reddit.getCurrentUsername()) || userId;
    const user = await redis.hGetAll(K.user(userId));
    if (prior) {
      const result = JSON.parse(prior), ranks = {};
      for (const b of ['time', 'hints', 'lens']) ranks[b] = await rankOf(caseId, b, name);
      return json(res, 200, {ranked: false, reason: 'replay', result, ranks, streak: {current: liveStreak(user, utcDay()), best: Number(user?.best || 0)}});
    }
    // Only a solve the server timed itself, and that fits this case, is recorded (see verifySolve). Anything else
    // keeps its ending and result card on the player's screen but changes nothing here: no boards, streak or points.
    const played = clockTotal(readClock(await redis.get(K.start(caseId, userId))), Date.now());
    const check = verifySolve(body, played, caseMeta(caseId));
    if (!check.ok) { console.log('[solve] not ranked', caseId, check.reason); return json(res, 200, {ranked: false, reason: check.reason, streak: {current: liveStreak(user, utcDay()), best: Number(user?.best || 0)}}); }
    const solve = check.solve;
    const result = {...solve, grade: grade(solve).letter, day: utcDay()};
    const s = nextStreak(user, utcDay());
    const scores = boardScores(solve);
    await rememberPlayer(userId, name);
    await redis.hSet(K.solves(caseId), {[userId]: JSON.stringify(result)});
    await redis.hSet(K.user(userId), {streak: String(s.streak), best: String(s.best), lastDay: s.lastDay, name, solved: String(Number(user?.solved || 0) + 1)});
    await redis.del(K.start(caseId, userId));
    // A player who switched "Leaderboards & flair" off keeps their own result and streak, but stays off every
    // public board, the Detective tables and flair.
    if ((await redis.hGet(PREFS(userId), 'unranked')) === '1') return json(res, 200, {ranked: false, reason: 'private', result, streak: {current: s.streak, best: s.best}});
    for (const b of ['time', 'hints', 'lens']) await redis.zAdd(K.board(caseId, b), {member: name, score: scores[b]});
    await redis.zAdd(K.streakBoard, {member: name, score: s.best});
    const award = detectivePoints(solve, s.streak), keys = periodKeys(utcDay());
    for (const p of DETECTIVE_PERIODS) {
      await redis.zIncrBy(K.dotd(p, keys[p]), name, award.points); await redis.zIncrBy(K.dotdSolves(p, keys[p]), name, 1);
      // Each period table expires a while after its last solve; that is always after it closes and is crowned.
      for (const k of [K.dotd(p, keys[p]), K.dotdSolves(p, keys[p])]) await redis.expire(k, PERIOD_TTL[p] * 86400);
    }
    const ranks = {}; for (const b of ['time', 'hints', 'lens']) ranks[b] = await rankOf(caseId, b, name);
    return json(res, 200, {ranked: true, result, ranks, streak: {current: s.streak, best: s.best}, detective: award});
  }

  if (method === 'GET' && path === '/api/leaderboard') {
    const board = BOARDS.includes(url.searchParams.get('board')) ? url.searchParams.get('board') : 'time';
    const caseId = caseFrom(url.searchParams.get('caseId')) || await currentCase();
    try { await repairOldTimes(caseId); } catch (e) { console.error('time repair failed', e); }
    const key = board === 'streak' ? K.streakBoard : K.board(caseId, board);
    const rows = await redis.zRange(key, 0, 9, {by: 'rank', reverse: board === 'streak'});
    const name = context.userId ? await reddit.getCurrentUsername() : null;
    const entries = rows.map((r, i) => ({rank: i + 1, name: r.member, label: describeScore(board, r.score), me: r.member === name}));
    let me = null;
    if (name) { const rank = await rankOf(caseId, board, name); if (rank) { const score = board === 'streak' ? await redis.zScore(key, name) : await redis.zScore(key, name); me = {rank, label: describeScore(board, score)}; } }
    return json(res, 200, {board, caseId, entries, me, total: await redis.zCard(key)});
  }

  // Detective of the Day / Week / Month / Year: the running table for the current period, plus who holds each title.
  if (method === 'GET' && path === '/api/detectives') {
    const period = DETECTIVE_PERIODS.includes(url.searchParams.get('period')) ? url.searchParams.get('period') : 'day';
    const key = periodKeys(utcDay())[period], zkey = K.dotd(period, key);
    const rows = await redis.zRange(zkey, 0, 9, {by: 'rank', reverse: true});
    const name = context.userId ? await reddit.getCurrentUsername() : null;
    const entries = [];
    for (const [i, r] of rows.entries()) entries.push({rank: i + 1, name: r.member, points: r.score, solves: Number(await redis.zScore(K.dotdSolves(period, key), r.member) || 0), me: r.member === name});
    let me = null;
    if (name) { const score = await redis.zScore(zkey, name); if (score != null) { const r = await redis.zRank(zkey, name), n = await redis.zCard(zkey); me = {rank: n - r, points: score}; } }
    const reigning = {}; const raw = await redis.hGetAll(K.reigning) || {};
    for (const p of DETECTIVE_PERIODS) if (raw[p]) { try { const w = JSON.parse(raw[p]); reigning[p] = {...w, title: DETECTIVE_TITLES[p], label: periodLabel(p, w.key)}; } catch {} }
    return json(res, 200, {period, key, label: periodLabel(period, key), entries, me, total: await redis.zCard(zkey), reigning});
  }

  // Player preferences: "Leaderboards & flair" on/off, and that they've seen the note about it. Switching off takes
  // them off every board, Detective table, title and flair straight away; their own results and streak stay.
  if (method === 'POST' && path === '/api/prefs') {
    const userId = context.userId;
    if (!userId) return json(res, 200, {ok: false, reason: 'signin'});
    const body = await readBody(req);
    // "Delete my game data": the same full removal as a deleted Reddit account.
    if (body.erase === true) {
      let name = null; try { name = await reddit.getCurrentUsername(); } catch {}
      try { await forgetPlayer(userId, name); } catch (e) { console.error('erase failed', e?.message); return json(res, 200, {ok: false, reason: 'failed'}); }
      return json(res, 200, {ok: true, prefs: {ranked: true, noticed: false}});
    }
    if (body.noticed === true) await redis.hSet(PREFS(userId), {noticed: '1'});
    if (body.ranked === false) {
      await redis.hSet(PREFS(userId), {unranked: '1', noticed: '1'});
      try { const name = await reddit.getCurrentUsername(); await unrankPlayer(name); } catch (e) { console.error('unrank failed', e?.message); }
    } else if (body.ranked === true) await redis.hDel(PREFS(userId), ['unranked']);
    const prefs = await redis.hGetAll(PREFS(userId)) || {};
    return json(res, 200, {ok: true, prefs: {ranked: prefs.unranked !== '1', noticed: prefs.noticed === '1'}});
  }

  if (method === 'POST' && path === '/api/subscribe') {
    if (!context.userId) return json(res, 200, {ok: false, reason: 'signin'});
    await reddit.subscribeToCurrentSubreddit();
    return json(res, 200, {ok: true});
  }

  // Post the player's own caption to this case's comments, as them, when they press Post.
  if (method === 'POST' && path === '/api/report') {
    const postId = context.postId;
    if (!context.userId) return json(res, 200, {ok: false, reason: 'signin'});
    if (!/^t3_[a-z0-9]+$/.test(postId || '')) return json(res, 200, {ok: false, reason: 'nopost'});
    const body = await readBody(req), caseId = caseFrom(body.caseId) || await currentCase(), meta = caseMeta(caseId);
    if (!(await redis.hGet(K.solves(caseId), context.userId))) return json(res, 200, {ok: false, reason: 'unsolved'});
    let text; try { text = makeReport(String(body.caption || ''), meta.number); } catch (e) { return json(res, 200, {ok: false, reason: 'invalid', error: e.message}); }
    try {
      const c = await reddit.submitComment({id: postId, text, runAs: 'USER'});
      return json(res, 200, {ok: true, url: `https://www.reddit.com/comments/${postId.slice(3)}/comment/${String(c.id).replace(/^t1_/, '')}/`});
    } catch (e) { return json(res, 200, {ok: false, reason: 'failed'}); }
  }

  // Player case suggestions. GET: the community's suggestions thread, if there is one. POST: post the player's pitch
  // into it as a comment from their own account (the text they previewed), at most one a day each. The thread is a
  // plain text post the app account creates the first time someone suggests a case. No suggestion text is stored.
  if (path === '/api/suggest' && method === 'GET') {
    const id = await redis.get(SUGGEST_THREAD);
    return json(res, 200, {url: id ? `https://www.reddit.com/comments/${id.slice(3)}/` : null});
  }
  if (path === '/api/suggest' && method === 'POST') {
    if (!context.userId) return json(res, 200, {ok: false, reason: 'signin'});
    const body = await readBody(req);
    let text; try { text = makeSuggestion(body.title, body.story); } catch (e) { return json(res, 200, {ok: false, reason: 'invalid', error: e.message}); }
    const limitKey = `suggested:${context.userId}`;
    if (await redis.get(limitKey)) return json(res, 200, {ok: false, reason: 'limit'});
    let threadId = await redis.get(SUGGEST_THREAD);
    if (threadId) { try { const p = await reddit.getPostById(threadId); if (!p || p.removed || p.authorName === '[deleted]') threadId = null; } catch { threadId = null; } }
    try {
      if (!threadId) {
        let subredditName = context.subredditName;
        if (!subredditName) subredditName = (await reddit.getCurrentSubreddit()).name;
        const post = await reddit.submitPost({subredditName, title: 'Case suggestions: pitch your own mystery for Context Secret Services',
          text: 'Players suggest storylines for future cases here, straight from the game (title screen → Suggest a case). Upvote the ones you would most like to play.\n\nCases are fictional: change real people\'s names, leave out personal information, and keep it friendly. The developer reads these but can\'t promise every idea becomes a case.'});
        threadId = post.id; await redis.set(SUGGEST_THREAD, threadId);
      }
      const c = await reddit.submitComment({id: threadId, text, runAs: 'USER'});
      await redis.set(limitKey, '1'); await redis.expire(limitKey, 86400);
      return json(res, 200, {ok: true, url: `https://www.reddit.com/comments/${threadId.slice(3)}/comment/${String(c.id).replace(/^t1_/, '')}/`});
    } catch (e) { console.error('suggestion failed', e?.message); return json(res, 200, {ok: false, reason: 'failed'}); }
  }

  // Field telemetry from players' devices (src/telemetry.js): boot stages, GPU limits, frame times, errors.
  // Logged only, for `npx devvit logs`; no personal data is sent or stored.
  if (method === 'POST' && path === '/api/telemetry') {
    let body = {}; try { body = await readBody(req); } catch {}
    console.log('[telemetry]', JSON.stringify(body).slice(0, 8000));
    return json(res, 200, {ok: true});
  }

  if (method === 'GET' && path === '/api/investigations') {
    const postId = context.postId;
    if (!/^t3_[a-z0-9]+$/.test(postId || '')) return json(res, 400, {error: 'Open this case inside Reddit.'});
    const comments = await reddit.getComments({postId, sort: 'new', limit: 100, depth: 1}).all();
    return json(res, 200, {reports: comments.map(c => galleryReport(c, postId)).filter(Boolean).slice(0, 30)});
  }

  // Scheduler: one new case per UTC day.
  if (method === 'POST' && path === '/internal/scheduler/daily-case') {
    let crowned = []; try { crowned = await crownWinners(); } catch (e) { console.error('crowning failed', e); }
    try { await retireOldSeason(); } catch (e) { console.error('retiring the test season failed', e); }
    try { const n = await sweepDeletedAccounts(); if (n) console.log('removed deleted accounts', n); } catch (e) { console.error('account sweep failed', e); }
    if ((await redis.get(K.lastPublish)) === utcDay()) return json(res, 200, {skipped: 'already published today', crowned});
    const r = await publishNext();
    return json(res, 200, r.done ? {skipped: 'catalog exhausted'} : {published: r.caseMeta.id, day: r.day});
  }
  // Moderator menu: crown any detectives whose period has closed (the daily job does this too).
  if (method === 'POST' && path === '/internal/menu/crown-detectives') {
    const c = await crownWinners();
    return json(res, 200, {showToast: c.length ? c.map(w => `${DETECTIVE_TITLES[w.period]}: u/${w.name}`).join(' · ') : 'No new titles to award yet.'});
  }
  // Moderator menu: publish the next case right now.
  if (method === 'POST' && path === '/internal/menu/publish-next') {
    const r = await publishNext();
    if (r.done) return json(res, 200, {showToast: 'Every case in the catalog has been published.'});
    return json(res, 200, {navigateTo: r.post.url});
  }
  // Moderator menu: clear the subreddit for the season. Removes (as a moderator, so each can be restored with Approve)
  // every post except this season's daily cases, the Case suggestions thread and pinned posts. Titles go to the logs.
  if (method === 'POST' && path === '/internal/menu/clean-up') {
    const released = await redis.hGetAll(K.released) || {};
    const keep = new Set(Object.values(released));
    if (!keep.size) return json(res, 200, {showToast: 'Publish Daily Case #1 first, then clean up.'});
    const thread = await redis.get(SUGGEST_THREAD); if (thread) keep.add(thread);
    let subredditName = context.subredditName;
    if (!subredditName) subredditName = (await reddit.getCurrentSubreddit()).name;
    const posts = await reddit.getNewPosts({subredditName, limit: 1000, pageSize: 100}).all();
    let removed = 0, failed = 0;
    for (const p of posts) {
      if (keep.has(p.id) || p.removed || p.stickied) continue;
      try { await reddit.remove(p.id, false); removed++; console.log('[clean-up] removed', p.id, JSON.stringify(p.title)); }
      catch (e) { failed++; console.error('[clean-up] could not remove', p.id, e?.message); }
    }
    return json(res, 200, {showToast: `Removed ${removed} old post${removed === 1 ? '' : 's'}${failed ? `, ${failed} failed` : ''}. Season 1 posts kept.`});
  }
  // Moderator menu: post the newest case as a standalone demo, outside the daily schedule.
  if (method === 'POST' && path === '/internal/create-case') {
    // The most recently added case (highest id; ids are zero-padded), wherever it sits in the release order.
    const meta = CATALOG.reduce((a, c) => (!a || c.id > a.id ? c : a), null) || caseMeta(DEFAULT_CASE);
    const post = await reddit.submitCustomPost({title: `Context Secret Services — Case ${pad3(meta.number)}: ${meta.title}`, entry: 'default', postData: {caseId: meta.id, day: 0},
      textFallback: {text: 'A fictional 3D detective case. Open this post in the current Reddit app or on reddit.com to play. Discuss in the comments; please mark spoilers.'}});
    await redis.set(K.post(post.id), meta.id);
    return json(res, 200, {navigateTo: post.url});
  }
  return json(res, 404, {error: 'Not found'});
}

createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  try { await route(req, res, new URL(req.url, 'http://local')); }
  catch (error) { console.error('Request failed', req.url, error); json(res, 500, {error: 'Something went wrong. Please retry.', showToast: 'Something went wrong. Please try again.'}); }
}).listen(getServerPort());
