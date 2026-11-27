// Case 003 evidence artwork: original local SVGs, legible in the evidence card.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#3a3340"'} ${extra}>${v}</text>`;

// The volunteer video, three moments (21:15 · 21:16 · 21:17). Eli is strapped up on the foyer bench
// in the foreground; through the doorway behind, Mara wheels the trolley from the office to the bay.
const frame = (k, time) => {
  const mx = [70, 150, 232][k];
  return svg(320, 200, `
    <rect width="320" height="200" fill="#f3e6cf"/>
    <rect x="0" y="0" width="320" height="96" fill="#cfe3e3"/><rect x="0" y="96" width="320" height="6" fill="#9cbfc0"/>
    <rect x="22" y="18" width="70" height="78" fill="#efd9b3" stroke="#8b6440" stroke-width="3"/>${t(57, 38, 9, 'OFFICE', 'font-weight="bold"')}
    <rect x="236" y="22" width="74" height="74" fill="#5f6b86" stroke="#3a4060" stroke-width="3"/>${t(273, 44, 9, 'BAY', 'fill="#fff" font-weight="bold"')}
    <g transform="translate(${mx} 50)"><rect x="-10" y="4" width="22" height="36" rx="8" fill="#5b3f7a"/><circle cx="1" cy="-4" r="9" fill="#c99a78"/><path d="M-9 -8q10-12 20 0" fill="#2b2230"/>
      <rect x="14" y="20" width="44" height="22" rx="3" fill="#2e3440"/><rect x="18" y="16" width="36" height="6" fill="#4a5262"/><circle cx="20" cy="46" r="4" fill="#222"/><circle cx="52" cy="46" r="4" fill="#222"/></g>
    <rect x="30" y="150" width="200" height="16" rx="4" fill="#b98a55"/>
    <g transform="translate(120 112)"><circle cx="0" cy="0" r="16" fill="#8d5a3c"/><path d="M-15 -4q15-18 30 0" fill="#1f1a1d"/><rect x="-18" y="14" width="36" height="34" rx="10" fill="#2fa39c"/>${t(0, 38, 12, '23', 'fill="#fff" font-weight="bold"')}<rect x="16" y="26" width="18" height="10" rx="4" fill="#26335a"/></g>
    <g transform="translate(170 112)"><circle cx="0" cy="0" r="14" fill="#e8c09a"/><path d="M-14 -2q14-20 28 0v10h-28z" fill="#e0813a"/><rect x="-16" y="12" width="32" height="34" rx="10" fill="#ffd46c"/></g>
    <rect x="0" y="178" width="320" height="22" fill="#2b2735"/>${t(46, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(250, 193, 10, '♪ ball · ball · HUSSS…', 'fill="#ffd46c"')}
    <circle cx="300" cy="12" r="6" fill="#e8805f"/>`);
};
export const scrubFrames = [frame(0, '21:15:02'), frame(1, '21:16:04'), frame(2, '21:17:01')];

export const evidenceArtwork = {
  // Phone on its tripod, livestream over, speaker still playing.
  loop: svg(300, 320, `
    <rect width="300" height="320" rx="22" fill="#eadff4"/>
    <path d="M150 230l-50 70M150 230l50 70M150 230v74" stroke="#3b3f55" stroke-width="7" stroke-linecap="round"/>
    <rect x="95" y="30" width="110" height="200" rx="18" fill="#1f2433"/><rect x="104" y="44" width="92" height="170" rx="10" fill="#323a52"/>
    ${t(150, 92, 13, 'LIVE ENDED', 'fill="#ff8a8a" font-weight="bold"')}${t(150, 112, 12, '20:50', 'fill="#fff"')}${t(150, 150, 11, 'Now playing:', 'fill="#c9d2ff"')}${t(150, 168, 10, 'practice_loop.m4a', 'fill="#ffd46c"')}${t(150, 188, 10, '0:42 · repeat ↻', 'fill="#c9d2ff"')}
    <rect x="215" y="200" width="60" height="78" rx="12" fill="#e8805f"/><circle cx="245" cy="230" r="17" fill="#3b2a2a"/><circle cx="245" cy="262" r="7" fill="#3b2a2a"/>
    <path d="M196 214q14 6 19 0" stroke="#3b3f55" stroke-width="4" fill="none"/>`),
  // The hall first-aid kit next to the photo's silhouette: handle, dented corner, strap; the hidden cross.
  kit: svg(320, 300, `
    <rect width="320" height="300" rx="22" fill="#eef1ee"/>
    <rect x="50" y="80" width="220" height="140" rx="16" fill="#2c3340"/><rect x="128" y="64" width="64" height="22" rx="8" fill="none" stroke="#2c3340" stroke-width="10"/>
    <path d="M50 196l26 24H66a16 16 0 01-16-16z" fill="#eef1ee"/><path d="M58 200l14 14" stroke="#e8805f" stroke-width="3" stroke-dasharray="4 3"/>
    <rect x="50" y="138" width="220" height="16" fill="#c8243e"/><rect x="150" y="132" width="20" height="28" rx="3" fill="#e4b45c"/>
    <g transform="translate(220 236)"><rect x="-38" y="-26" width="76" height="52" rx="8" fill="#fff" stroke="#2c3340" stroke-width="3"/><path d="M-6 -16h12v10h10v12h-10v10h-12v-10h-10v-12h10z" fill="#c8243e"/></g>
    ${t(110, 256, 12, 'underside ↗', 'fill="#5a6070"')}${t(160, 40, 14, 'MATCHES THE PHOTO', 'font-weight="bold"')}`),
  // Nadia's phone: the sealed collection at 21:08, seal 0417.
  phone: svg(240, 400, `
    <rect x="10" y="6" width="220" height="388" rx="34" fill="#1f2a33"/><rect x="22" y="38" width="196" height="328" rx="18" fill="#f6efe2"/>
    ${t(120, 66, 12, 'Camera roll · 21:08', 'font-weight="bold"')}
    <rect x="40" y="84" width="160" height="150" rx="10" fill="#efd9b3"/><rect x="66" y="118" width="108" height="86" rx="6" fill="#5a7fb0"/><rect x="66" y="118" width="108" height="16" fill="#46679a"/>
    <rect x="104" y="150" width="32" height="24" rx="3" fill="#ffd46c"/>${t(120, 167, 10, '0417', 'font-weight="bold"')}${t(120, 108, 10, 'COLLECTION')}
    ${t(120, 256, 12, '“Counted &amp; sealed! 🎉”')}
    <rect x="40" y="276" width="160" height="66" rx="10" fill="#2b2735"/><path d="M110 296l26 13-26 13z" fill="#fff"/>${t(120, 338, 10, '21:16 · video 0:09', 'fill="#ffd46c"')}`),
  // Inside the speaker flight case: the donation container, seal 0417.
  case: svg(320, 300, `
    <rect width="320" height="300" rx="22" fill="#e6e2ea"/>
    <rect x="34" y="60" width="252" height="190" rx="10" fill="#2a2d36"/><rect x="46" y="72" width="228" height="166" rx="6" fill="#4a4f5c"/>
    <path d="M46 72h228v40H46z" fill="#3a3e4a"/>${t(160, 98, 13, 'STAGE SPK-2', 'fill="#ffd46c" font-weight="bold"')}
    <rect x="96" y="128" width="128" height="96" rx="8" fill="#5a7fb0"/><rect x="96" y="128" width="128" height="18" fill="#46679a"/>${t(160, 142, 10, 'COLLECTION', 'fill="#fff"')}
    <rect x="140" y="170" width="40" height="28" rx="3" fill="#ffd46c"/>${t(160, 189, 11, '0417', 'font-weight="bold"')}
    ${[40, 274].map(x => `<rect x="${x}" y="150" width="10" height="28" rx="2" fill="#c4ccd4"/>`).join('')}`),
  // Equipment return list with one extra line in different ink.
  pickup: svg(300, 400, `
    <rect width="300" height="400" fill="#fffaf0"/><rect x="110" y="0" width="80" height="26" rx="6" fill="#8b6440"/>
    ${t(150, 58, 15, 'EQUIPMENT RETURN', 'font-weight="bold"')}${t(150, 78, 11, 'to depot · 22:30 · L. Okafor')}
    ${['SPK-1 case ✓', 'SPK-3 case ✓', 'Mixer case ✓', 'Truss bag ✓', 'Lights ×4 ✓', 'Cables ✓'].map((s, i) => t(150, 116 + i * 30, 13, s, 'fill="#4a5162"')).join('')}
    <path d="M30 300h240" stroke="#c9d5dc" stroke-dasharray="5 5"/>
    ${t(150, 330, 14, '+ SPK-2 case — SEPARATE', 'fill="#3a6bd5" font-weight="bold"')}${t(150, 352, 13, 'pickup 7 Kiln Rd (not depot)', 'fill="#3a6bd5"')}${t(150, 378, 13, '— M., 21:18', 'fill="#3a6bd5"')}`),
};
