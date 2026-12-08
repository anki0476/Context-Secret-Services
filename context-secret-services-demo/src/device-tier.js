// Device quality tiers, the way console/mobile games ship one game with per-platform settings.
//
// Why: a phone's GPU is 10-20x slower than a laptop's and its WebView has a far smaller memory budget. The
// desktop scene (≈930k triangles and ≈1,100 draw calls a frame with shadows, 1024 px textures on every sculpted
// model) ran out of memory or took seconds per frame on phones, which showed up as a black screen in Reddit.
//
//  desktop  full quality: 2x pixel ratio, 2048 shadow maps, finely bevelled geometry, 1024 px model textures.
//           On a graphics card with headroom it also supersamples (up to 2x the screen's pixels, world.js) and
//           filters textures at up to 16x anisotropy.
//  mobile   the same scene built for a ~6" screen: bevels and curves with fewer segments (sub-pixel on a phone),
//           512 px model textures (pre-baked *.m.glb), 1024 shadow maps refreshed at 12 Hz, 1.5-1.75x pixels.
//  safe     used automatically when a previous start on this device never reached play (crash, lost GPU,
//           frozen WebView), or after the GPU context is lost: 1x pixels, no MSAA, no real-time shadows.
//           It's per build, so the next upload tries the normal tier again.
//
// ?tier=desktop|mobile|safe forces a tier (testing).
/* global __BUILD_ID__ */
export const BUILD = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : 'dev';
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const smallScreen = typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 900;
export const MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (coarse && smallScreen);
const memory = typeof navigator !== 'undefined' && navigator.deviceMemory || 8;

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const BOOT = 'css:boot', SAFE = 'css:safe-tier';
const forced = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tier') : null;
// The last start that began but never reached play left its marker behind (we overwrite it on success).
const last = store.get(BOOT);
// Leaving during the download ('start'/'world') isn't a failure; dying while the GPU work runs is.
export const PREVIOUS_START_FAILED = Boolean(last && !['start', 'world', 'play'].includes(last.stage) && last.build === BUILD && Date.now() - last.t < 30 * 60 * 1000);
if (PREVIOUS_START_FAILED) store.set(SAFE, {build: BUILD, since: Date.now(), stage: last.stage});
const safeHere = store.get(SAFE)?.build === BUILD;

export const TIER = ['desktop', 'mobile', 'safe'].includes(forced) ? forced : safeHere ? 'safe' : MOBILE ? 'mobile' : 'desktop';
export const QUALITY = {
  desktop: {pixelRatio: 2, antialias: true, shadows: true, shadowMap: 2048, shadowHz: 30, drsFloor: 0.8, bevel: 2, curve: 1, textureMax: Infinity, models: '', supersample: 2, anisotropy: 16},
  mobile: {pixelRatio: memory <= 4 ? 1.5 : 1.75, antialias: true, shadows: true, shadowMap: 1024, shadowHz: 12, drsFloor: 0.65, bevel: 1, curve: 0.6, textureMax: 512, models: '.m'},
  safe: {pixelRatio: 1, antialias: false, shadows: false, shadowMap: 512, shadowHz: 4, drsFloor: 0.6, bevel: 1, curve: 0.5, textureMax: 512, models: '.m'},
}[TIER];
export const MAX_PIXEL_RATIO = QUALITY.pixelRatio, TEXTURE_MAX = QUALITY.textureMax;

// Boot progress, so a start that dies (and takes the page with it) is known about on the next start.
export function markBoot(stage) { store.set(BOOT, {stage, t: Date.now(), build: BUILD}); }
// Switch this device to the safe tier for this build (e.g. after the GPU context was lost) and restart.
export function enterSafeMode(reason) { store.set(SAFE, {build: BUILD, since: Date.now(), stage: reason}); markBoot('play'); }

// The pre-baked phone copy of a model (512 px textures), e.g. /models/npc-eli.glb -> /models/npc-eli.m.glb.
export const modelUrl = url => QUALITY.models ? url.replace(/\.glb$/, `${QUALITY.models}.glb`) : url;

function shrink(image, w, h) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(image, {resizeWidth: w, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'none'}).catch(() => toCanvas(image, w, h));
  }
  return Promise.resolve(toCanvas(image, w, h));
}
function toCanvas(image, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(image, 0, 0, w, h); return c; }

// Safety net for any texture still larger than the tier allows (the phone copies are already 512 px).
export async function fitTextures(root, max = TEXTURE_MAX) {
  if (!root || !Number.isFinite(max)) return root;
  const seen = new Set(), jobs = [];
  root.traverse(o => {
    for (const m of [].concat(o.material || [])) for (const k in m) {
      const t = m[k]; if (!t?.isTexture || seen.has(t)) continue; seen.add(t);
      const im = t.image, w = im?.width, h = im?.height; if (!w || !h || Math.max(w, h) <= max) continue;
      const s = max / Math.max(w, h);
      jobs.push(shrink(im, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))).then(small => { t.image = small; t.needsUpdate = true; im.close?.(); }).catch(() => {}));
    }
  });
  await Promise.all(jobs);
  return root;
}
