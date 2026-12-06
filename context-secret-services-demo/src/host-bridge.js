// The game runs in an iframe (index.html) inside the Reddit post's page (game.html, landscape-player.js). The two
// are the same origin, so the game calls the host page's functions directly. On some Android Reddit web views the
// postMessage round trip never completes (every relayed call timed out in telemetry, while direct parent.fetch
// worked), which left leaderboards "offline" and Discuss dead. postMessage stays as the fallback.
export function host() { try { return parent !== window ? parent.__cssHost || null : null; } catch { return null; } }
