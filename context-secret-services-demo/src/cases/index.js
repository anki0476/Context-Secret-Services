// Lazy loaders for each case bundle (keeps every case's 3D scene out of the others' download).
const loaders = {
  'case-001': () => import('./case-001/index.js'),
  'case-002': () => import('./case-002/index.js'),
  'case-003': () => import('./case-003/index.js'),          // full script
  'case-003-lite': () => import('./case-003-lite/index.js'), // frozen fallback
  'case-009': () => import('./case-009/index.js'), // Case 4: The Last Safe
  'case-005': () => import('./case-005/index.js'),
  'case-006': () => import('./case-006/index.js'),
  'case-007': () => import('./case-007/index.js'),
  'case-008': () => import('./case-008/index.js'),
};
// Fallbacks: if a case's bundle fails to load, or its 3D scene fails to build (main.js flags it and
// reloads), the frozen fallback version is used instead. Same case id, so progress and boards are shared.
// To force a fallback by hand, set FORCE_FALLBACK['case-003'] = true.
export const FALLBACKS = {'case-003': 'case-003-lite'};
export const FORCE_FALLBACK = {'case-003': false};
const flagKey = id => `css:fallback:${id}`;
export function markCaseBroken(id) { try { if (FALLBACKS[id]) { sessionStorage.setItem(flagKey(id), '1'); return true; } } catch {} return false; }
function wantsFallback(id) { try { return FORCE_FALLBACK[id] || sessionStorage.getItem(flagKey(id)) === '1' || new URLSearchParams(location.search).get('variant') === 'lite'; } catch { return FORCE_FALLBACK[id]; } }
export async function loadCase(id) {
  const key = loaders[id] ? id : 'case-001';
  if (FALLBACKS[key] && wantsFallback(key)) return {...(await loaders[FALLBACKS[key]]()).default, isFallback: true};
  try { return (await loaders[key]()).default; }
  catch (error) {
    if (!FALLBACKS[key]) throw error;
    console.error(`Case ${key} failed to load; using its fallback.`, error);
    return {...(await loaders[FALLBACKS[key]]()).default, isFallback: true};
  }
}
export const knownCase = id => Object.hasOwn(loaders, id);
