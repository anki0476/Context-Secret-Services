// Per-platform texture budget, the way console/mobile games ship one asset set with platform texture caps.
// The sculpted models carry 1024 px colour, normal and roughness maps: right for desktop close-ups, but on a
// phone a character is ~150 px tall, so 1024 px maps cost 4x the GPU memory for no visible gain. Together
// they pushed Android's WebView past its memory limit and crashed Reddit. On phones every model texture is
// resized to 512 px before it ever reaches the GPU (the full-size decode is released straight away).
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const smallScreen = typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 900;
export const MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (coarse && smallScreen);
// Phones with little memory (Chrome/WebView report it; Safari doesn't) also render at a slightly lower
// pixel density. 1.5-1.75x on a ~6" screen is indistinguishable from 2x but needs far smaller frame buffers.
const memory = typeof navigator !== 'undefined' && navigator.deviceMemory || 8;
export const TEXTURE_MAX = MOBILE ? 512 : Infinity;
export const MAX_PIXEL_RATIO = MOBILE ? (memory <= 4 ? 1.5 : 1.75) : 2;

function shrink(image, w, h) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(image, {resizeWidth: w, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'none'}).catch(() => toCanvas(image, w, h));
  }
  return Promise.resolve(toCanvas(image, w, h));
}
function toCanvas(image, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(image, 0, 0, w, h); return c; }

// Resize every texture under `root` that is larger than the budget. Call before the model is first rendered.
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
