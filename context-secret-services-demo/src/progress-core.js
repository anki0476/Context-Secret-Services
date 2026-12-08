// Pure rules for streaks, ranked solves and leaderboards.
// Shared by the Devvit server (Redis) and the local dev fallback (localStorage).

export const BOARDS = ['time', 'hints', 'lens', 'streak'];
export const BOARD_LABELS = {time: 'Fastest', hints: 'Fewest hints', lens: 'No lens', streak: 'Best streak'};
const MAX_TIME_MS = 99_999_999; // ~27.7 hours; keeps composite scores ordered

export const utcDay = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
const prevDay = day => utcDay(Date.parse(day + 'T00:00:00Z') - 86_400_000);

// Case clock: counts only the time a player is actually in the case, across every sitting until the solve.
// While the game is open it sends a heartbeat every 15 s; a silence longer than CLOCK_GAP_MS means the case was
// closed (or the app was in the background), so that gap is left out and the next heartbeat starts a new stretch.
export const CLOCK_GAP_MS = 45_000;
export function readClock(raw) {
  if (raw == null || raw === '') return null;
  try { const v = typeof raw === 'string' ? JSON.parse(raw) : raw; if (typeof v === 'number') return {banked: 0, start: v, beat: v}; return v && typeof v.start === 'number' ? v : null; } catch { return null; }
}
const bank = c => c ? c.banked + Math.max(0, c.beat - c.start) : 0;
export const openSitting = (c, now) => ({banked: bank(c), start: now, beat: now});
export const heartbeat = (c, now) => !c ? openSitting(null, now) : now - c.beat <= CLOCK_GAP_MS ? {...c, beat: Math.max(c.beat, now)} : openSitting(c, now);
export const clockTotal = (c, now) => !c ? null : c.banked + Math.max(0, (now - c.beat <= CLOCK_GAP_MS ? now : c.beat) - c.start);

// Daily streak: solving on consecutive UTC days. Several solves in one day count once.
export function nextStreak(user, today) {
  const last = user?.lastDay || null, streak = Number(user?.streak || 0), best = Number(user?.best || 0);
  if (last === today) return {streak, best: Math.max(best, streak), lastDay: today, changed: false};
  const s = last === prevDay(today) ? streak + 1 : 1;
  return {streak: s, best: Math.max(best, s), lastDay: today, changed: true};
}
// Streak as displayed: a streak that missed yesterday has lapsed.
export function liveStreak(user, today) {
  if (!user?.lastDay) return 0;
  return user.lastDay === today || user.lastDay === prevDay(today) ? Number(user.streak || 0) : 0;
}

// Validate and normalise a solve report. Time comes from the server's own start stamp when available.
export function cleanSolve(body, serverTimeMs) {
  const n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const timeMs = serverTimeMs != null ? n(serverTimeMs, MAX_TIME_MS) : n(body?.timeMs, MAX_TIME_MS);
  return {
    timeMs: Math.max(1000, timeMs),
    lens: n(body?.lens, 99), riddle: body?.riddle ? 1 : 0, wrong: n(body?.wrong, 9),
    found: n(body?.found, 20), total: n(body?.total, 20),
  };
}
// A ranked solve must be timed by the server's own case clock (opened by /api/start, kept by heartbeats) and must
// fit the case it claims to close: the right evidence total, at least the clues the case needs, whole numbers.
// Anything else still gets its ending and result card; it just doesn't go on the boards.
export const MIN_SOLVE_MS = 30_000;
export function verifySolve(body, serverTimeMs, meta) {
  if (serverTimeMs == null) return {ok: false, reason: 'untimed'};
  const whole = (v, max) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
  const found = body?.found, total = body?.total;
  const fits = serverTimeMs >= MIN_SOLVE_MS && whole(body?.lens, 99) && whole(body?.wrong, 99) && whole(found, 99) && whole(total, 99)
    && (!meta?.clues || (total === meta.clues && found <= total && found >= (meta.required || 0)));
  return fits ? {ok: true, solve: cleanSolve(body, serverTimeMs)} : {ok: false, reason: 'unverified'};
}
export const hintsUsed = s => s.lens + s.riddle + s.wrong;

// Sorted-set scores: lower is better for case boards (read ascending).
export function boardScores(s) {
  const t = Math.min(s.timeMs, MAX_TIME_MS);
  return {time: t, hints: hintsUsed(s) * 1e8 + t, lens: s.lens * 1e8 + t};
}
export function describeScore(board, score) {
  if (board === 'streak') return `${score} day${score === 1 ? '' : 's'}`;
  const t = score % 1e8, lead = Math.floor(score / 1e8), time = formatTime(t);
  if (board === 'hints') return `${lead} hint${lead === 1 ? '' : 's'} · ${time}`;
  if (board === 'lens') return `${lead} lens · ${time}`;
  return time;
}
export function formatTime(ms) {
  const s = Math.round(ms / 1000);
  return s >= 3600 ? `${Math.floor(s / 3600)}h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}m` : s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

// Detective rating from the same numbers the boards use.
export function grade(s) {
  let score = 0;
  if (s.found >= s.total) score += 2; else if (s.found >= s.total - 1) score += 1;
  if (s.wrong === 0) score += 2; else if (s.wrong === 1) score += 1;
  if (s.lens === 0 && !s.riddle) score += 2; else if (s.lens <= 1) score += 1;
  return score >= 6 ? {letter: 'S', label: 'Master sleuth'} : score >= 4 ? {letter: 'A', label: 'Sharp detective'} : score >= 2 ? {letter: 'B', label: 'Solid work'} : {letter: 'C', label: 'Case closed'};
}

// Which case is live: the catalog in release order, starting from the first release day.
export function caseForDay(catalog, startDay, today) {
  if (!startDay) return null;
  const idx = Math.floor((Date.parse(today + 'T00:00:00Z') - Date.parse(startDay + 'T00:00:00Z')) / 86_400_000);
  if (idx < 0) return null;
  return {index: Math.min(idx, catalog.length - 1), day: idx + 1, entry: catalog[Math.min(idx, catalog.length - 1)], exhausted: idx >= catalog.length};
}

// ---------------------------------------------------------------- Detective of the Day / Week / Month / Year
// Every first solve earns detective points; points add up across the day, ISO week, month and year (UTC).
// One transparent formula, shown to players, used by both the server and the local fallback.
export const DETECTIVE_PERIODS = ['day', 'week', 'month', 'year'];
export const DETECTIVE_TITLES = {day: 'Detective of the Day', week: 'Detective of the Week', month: 'Detective of the Month', year: 'Detective of the Year'};
export const DETECTIVE_RULES = [
  ['Case closed', '+100'], ['Speed bonus', 'up to +50 (full under 3 min, none after 20)'], ['Every clue filed', '+20'],
  ['Daily streak', '+5 a day, up to +35'], ['Each hint (lens or riddle)', '−10, up to −40'], ['Each wrong theory', '−15, up to −45'],
];
export function detectivePoints(s, streak = 0) {
  const min = s.timeMs / 60000;
  const speed = Math.round(50 * Math.max(0, Math.min(1, 1 - (min - 3) / 17)));
  const hints = -Math.min(40, (s.lens + (s.riddle ? 1 : 0)) * 10);
  const wrong = -Math.min(45, s.wrong * 15);
  const clues = s.found >= s.total ? 20 : 0;
  const run = Math.min(35, Math.max(0, streak) * 5);
  const parts = [['Case closed', 100], ['Speed', speed], ['Every clue', clues], ['Streak', run], ['Hints', hints], ['Wrong theories', wrong]].filter(([, v]) => v);
  return {points: Math.max(25, parts.reduce((a, [, v]) => a + v, 0)), parts};
}
// ISO-8601 week key, e.g. 2026-W48 (weeks start on Monday).
export function isoWeek(day) {
  const d = new Date(day + 'T00:00:00Z'), dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow + 3);
  const y = d.getUTCFullYear(), w1 = new Date(Date.UTC(y, 0, 4)), w = 1 + Math.round(((d - w1) / 86_400_000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
export const periodKeys = day => ({day, week: isoWeek(day), month: day.slice(0, 7), year: day.slice(0, 4)});
// Periods that ended before `today` (yesterday's day, and its week/month/year if those have rolled over).
export function closedPeriods(today) {
  const prev = periodKeys(prevDay(today)), now = periodKeys(today);
  return DETECTIVE_PERIODS.filter(p => prev[p] !== now[p]).map(p => ({period: p, key: prev[p]}));
}
export const periodLabel = (period, key) => period === 'day' ? new Date(key + 'T00:00:00Z').toLocaleString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) : period === 'week' ? `Week ${Number(key.slice(6))}, ${key.slice(0, 4)}` : period === 'month' ? new Date(key + '-01T00:00:00Z').toLocaleString('en', {month: 'long', year: 'numeric', timeZone: 'UTC'}) : key;
