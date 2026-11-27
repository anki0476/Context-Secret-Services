// Pure rules for streaks, ranked solves and leaderboards.
// Shared by the Devvit server (Redis) and the local dev fallback (localStorage).

export const BOARDS = ['time', 'hints', 'lens', 'streak'];
export const BOARD_LABELS = {time: 'Fastest', hints: 'Fewest hints', lens: 'No lens', streak: 'Best streak'};
const MAX_TIME_MS = 99_999_999; // ~27.7 hours; keeps composite scores ordered

export const utcDay = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
const prevDay = day => utcDay(Date.parse(day + 'T00:00:00Z') - 86_400_000);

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
