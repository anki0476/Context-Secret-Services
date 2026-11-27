import { createServer, getServerPort, context } from '@devvit/server';
import { reddit } from '@devvit/reddit';
import { redis } from '@devvit/redis';
import {galleryReport, makeReport} from './src/community-reports.js';
import {CATALOG, DEFAULT_CASE, caseMeta, pad3} from './src/cases/catalog.js';
import {utcDay, nextStreak, liveStreak, cleanSolve, boardScores, describeScore, grade, BOARDS} from './src/progress-core.js';

// ---------------------------------------------------------------- helpers
const json = (res, status, body) => { res.writeHead(status); res.end(JSON.stringify(body)); };
async function readBody(req) {
  let data = ''; for await (const chunk of req) { data += chunk; if (data.length > 20_000) break; }
  try { return data ? JSON.parse(data) : {}; } catch { return {}; }
}
const K = {
  post: id => `post:${id}`,                    // postId → caseId
  released: 'schedule:released',               // hash caseId → postId
  lastPublish: 'schedule:lastDay',             // UTC day of last daily publish
  start: (c, u) => `start:${c}:${u}`,          // first start time (ms)
  solves: c => `solves:${c}`,                  // hash userId → JSON result
  board: (c, b) => `lb:${c}:${b}`,             // sorted set username → score (lower better)
  streakBoard: 'lb:streak',                    // sorted set username → best streak (higher better)
  user: u => `user:${u}`,                      // hash: streak, best, lastDay, name, solved
};
async function currentCase() {
  const fromData = context.postData?.caseId;
  if (typeof fromData === 'string' && caseMeta(fromData)) return fromData;
  if (context.postId) { const mapped = await redis.get(K.post(context.postId)); if (mapped && caseMeta(mapped)) return mapped; }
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
  const next = CATALOG.find(c => !released[c.id]);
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

// ---------------------------------------------------------------- routes
async function route(req, res, url) {
  const path = url.pathname, method = req.method;

  if (method === 'GET' && path === '/api/case') {
    const caseId = await currentCase(), meta = caseMeta(caseId), userId = context.userId;
    const day = Number(context.postData?.day) || null;
    const out = {caseId, number: meta.number, title: meta.title, day, signedIn: Boolean(userId), solved: false, streak: {current: 0, best: 0}};
    if (userId) {
      const [user, prior] = await Promise.all([redis.hGetAll(K.user(userId)), redis.hGet(K.solves(caseId), userId)]);
      out.streak = {current: liveStreak(user, utcDay()), best: Number(user?.best || 0)};
      if (prior) { out.solved = true; out.result = JSON.parse(prior); }
    }
    return json(res, 200, out);
  }

  if (method === 'POST' && path === '/api/start') {
    const body = await readBody(req), caseId = caseFrom(body.caseId) || await currentCase(), userId = context.userId;
    if (userId && !(await redis.hGet(K.solves(caseId), userId)) && !(await redis.get(K.start(caseId, userId))))
      await redis.set(K.start(caseId, userId), String(Date.now()));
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
    const started = Number(await redis.get(K.start(caseId, userId))) || null;
    const solve = cleanSolve(body, started ? Date.now() - started : null);
    const result = {...solve, grade: grade(solve).letter, day: utcDay()};
    const s = nextStreak(user, utcDay());
    const scores = boardScores(solve);
    await redis.hSet(K.solves(caseId), {[userId]: JSON.stringify(result)});
    await redis.hSet(K.user(userId), {streak: String(s.streak), best: String(s.best), lastDay: s.lastDay, name, solved: String(Number(user?.solved || 0) + 1)});
    for (const b of ['time', 'hints', 'lens']) await redis.zAdd(K.board(caseId, b), {member: name, score: scores[b]});
    await redis.zAdd(K.streakBoard, {member: name, score: s.best});
    await redis.del(K.start(caseId, userId));
    const ranks = {}; for (const b of ['time', 'hints', 'lens']) ranks[b] = await rankOf(caseId, b, name);
    return json(res, 200, {ranked: true, result, ranks, streak: {current: s.streak, best: s.best}});
  }

  if (method === 'GET' && path === '/api/leaderboard') {
    const board = BOARDS.includes(url.searchParams.get('board')) ? url.searchParams.get('board') : 'time';
    const caseId = caseFrom(url.searchParams.get('caseId')) || await currentCase();
    const key = board === 'streak' ? K.streakBoard : K.board(caseId, board);
    const rows = await redis.zRange(key, 0, 9, {by: 'rank', reverse: board === 'streak'});
    const name = context.userId ? await reddit.getCurrentUsername() : null;
    const entries = rows.map((r, i) => ({rank: i + 1, name: r.member, label: describeScore(board, r.score), me: r.member === name}));
    let me = null;
    if (name) { const rank = await rankOf(caseId, board, name); if (rank) { const score = board === 'streak' ? await redis.zScore(key, name) : await redis.zScore(key, name); me = {rank, label: describeScore(board, score)}; } }
    return json(res, 200, {board, caseId, entries, me, total: await redis.zCard(key)});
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

  if (method === 'GET' && path === '/api/investigations') {
    const postId = context.postId;
    if (!/^t3_[a-z0-9]+$/.test(postId || '')) return json(res, 400, {error: 'Open this case inside Reddit.'});
    const comments = await reddit.getComments({postId, sort: 'new', limit: 100, depth: 1}).all();
    return json(res, 200, {reports: comments.map(c => galleryReport(c, postId)).filter(Boolean).slice(0, 30)});
  }

  // Scheduler: one new case per UTC day.
  if (method === 'POST' && path === '/internal/scheduler/daily-case') {
    if ((await redis.get(K.lastPublish)) === utcDay()) return json(res, 200, {skipped: 'already published today'});
    const r = await publishNext();
    return json(res, 200, r.done ? {skipped: 'catalog exhausted'} : {published: r.caseMeta.id, day: r.day});
  }
  // Moderator menu: publish the next case right now.
  if (method === 'POST' && path === '/internal/menu/publish-next') {
    const r = await publishNext();
    if (r.done) return json(res, 200, {showToast: 'Every case in the catalog has been published.'});
    return json(res, 200, {navigateTo: r.post.url});
  }
  // Moderator menu: post a playtest of Case 001 without touching the schedule.
  if (method === 'POST' && path === '/internal/create-case') {
    // The newest case in the catalog (the one being tested), outside the daily schedule.
    const meta = CATALOG[CATALOG.length - 1] || caseMeta(DEFAULT_CASE);
    const post = await reddit.submitCustomPost({title: `Context Secret Services — Case ${pad3(meta.number)}: ${meta.title} [Playtest]`, entry: 'default', postData: {caseId: meta.id, day: 0},
      textFallback: {text: 'A fictional 3D detective case. Open this post in the current Reddit app or on reddit.com to play. Share bugs and feedback in the comments; please mark spoilers.'}});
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
