// The game's server routes, in one list. Both request filters (the game frame's api.js and the landscape player's
// relay) are built from it, and tests/api-routes.test.js checks every call in api.js is on it, so a new route can't
// be blocked by a filter that wasn't updated (the 0.0.42 case-clock heartbeats were, by api.js's own list).
export const API_ROUTES = ['case', 'start', 'tick', 'solve', 'leaderboard', 'detectives', 'subscribe', 'report', 'suggest', 'telemetry', 'prefs'];
const names = API_ROUTES.join('|');
export const CLIENT_PATH = new RegExp(String.raw`^/api/(${names})(\?|$)`);           // api.js
export const RELAY_PATH = new RegExp(String.raw`^/api/(${names})(\?[\w=&%.-]*)?$`);  // landscape-player.js (stricter query)
