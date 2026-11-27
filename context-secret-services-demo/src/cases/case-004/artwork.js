// Case 004 evidence artwork: original local SVGs, legible in the evidence card.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#3a3340"'} ${extra}>${v}</text>`;
const necklace = (cx, cy, s = 1, clasp = 'mag') => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-46 -30Q0 40 46 -30" stroke="#e4b45c" stroke-width="5" fill="none"/>
  ${[-30, -15, 0, 15, 30].map((x, i) => `<circle cx="${x}" cy="${Math.abs(x) * -0.6 + 12}" r="${i === 2 ? 10 : 5}" fill="${i === 2 ? '#3a6bd5' : '#bfe9f2'}" stroke="#e4b45c" stroke-width="2"/>`).join('')}
  ${clasp === 'mag' ? '<rect x="-56" y="-40" width="14" height="10" rx="3" fill="#9aa3b8"/><rect x="42" y="-40" width="14" height="10" rx="3" fill="#c8243e"/>' : '<circle cx="-48" cy="-34" r="5" fill="none" stroke="#e4b45c" stroke-width="3"/><path d="M44 -38l8 6-8 6" stroke="#e4b45c" stroke-width="3" fill="none"/>'}</g>`;

// Owen's technical rehearsal, three moments. A sound check on stage; at the frame edge the service doorway.
const rframe = (k, time) => svg(320, 200, `
  <rect width="320" height="200" fill="#3b2a3a"/><rect x="0" y="120" width="320" height="58" fill="#5a2b37"/>
  <rect x="150" y="70" width="150" height="60" fill="#7a3a4a"/><rect x="190" y="40" width="70" height="40" rx="4" fill="#efe3d6"/>${t(225, 64, 9, 'SOUND CHECK', 'font-weight="bold"')}
  <rect x="14" y="30" width="62" height="104" fill="#9fb0b4" stroke="#2a2d3c" stroke-width="3"/>${t(45, 26, 9, 'SERVICE', 'fill="#ffd46c" font-weight="bold"')}
  ${k >= 1 ? `<rect x="22" y="${k === 1 ? 86 : 96}" width="44" height="26" rx="3" fill="#2a2d3c"/>${t(44, k === 1 ? 103 : 113, 9, 'LX-07', 'fill="#ffd46c"')}` : ''}
  ${k <= 1 ? `<g transform="translate(${k === 0 ? 40 : 48} 66)"><circle cx="0" cy="0" r="9" fill="#e2b48f"/><path d="M-9 -3q9-12 18 0v6h-18z" fill="#d9b56a"/><rect x="-10" y="9" width="20" height="30" rx="7" fill="#8f2f45"/><rect x="${k === 0 ? 6 : -4}" y="${k === 0 ? 20 : 30}" width="18" height="12" rx="3" fill="#3a6bd5"/></g>` : `<g transform="translate(50 76)"><circle cx="0" cy="0" r="9" fill="#e2b48f"/><path d="M-9 -3q9-12 18 0v6h-18z" fill="#d9b56a"/><rect x="-10" y="9" width="20" height="30" rx="7" fill="#8f2f45"/></g>`}
  <rect x="0" y="178" width="320" height="22" fill="#1f1a24"/>${t(46, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(238, 193, 10, 'REC · fixed cam · booth', 'fill="#ff8a8a"')}`);
export const rehearsalFrames = [rframe(0, '18:33:10'), rframe(1, '18:35:02'), rframe(2, '18:35:40')];
export const rehearsalNotes = [
  'Edge of frame: Celia carries the archive’s blue loan container through the service doorway.',
  'She lowers the container into the numbered lighting case: LX-07.',
  'The lid is closed. Celia walks back toward the lobby. The sound check goes on.',
];

export const evidenceArtwork = {
  // The uncropped production frame (the beat renders the live set; this is the card thumbnail).
  frame: svg(320, 220, `<rect width="320" height="220" rx="16" fill="#2b2735"/><rect x="16" y="16" width="288" height="188" rx="8" fill="#5a2b37"/>
    <rect x="110" y="50" width="100" height="120" fill="none" stroke="#ffd46c" stroke-width="3" stroke-dasharray="8 5"/>${t(160, 44, 10, 'NEWSPAPER CROP', 'fill="#ffd46c" font-weight="bold"')}
    <path d="M40 200V70" stroke="#c4ccd4" stroke-width="5"/><rect x="26" y="52" width="34" height="22" rx="4" fill="#fff0c0"/>
    <rect x="236" y="120" width="56" height="44" rx="4" fill="#efe3d6"/>${t(264, 140, 9, 'SC 3 TK 2', 'font-weight="bold"')}${t(264, 154, 9, '17:40')}
    <rect x="240" y="40" width="44" height="30" rx="4" fill="#2a2d3c"/><circle cx="284" cy="55" r="9" fill="#4a4f5c"/>`),
  stands: svg(320, 240, `<rect width="320" height="240" rx="16" fill="#efe7da"/>
    <g transform="translate(80 40)"><rect x="-40" y="0" width="80" height="80" rx="6" fill="#bfe9f2" stroke="#8b6440" stroke-width="4"/><rect x="-48" y="80" width="96" height="70" fill="#5a3a2a"/><circle cx="28" cy="110" r="6" fill="#e4b45c"/>${t(0, 172, 12, 'CABINET', 'font-weight="bold"')}${t(0, 188, 10, 'fixed base · lock')}</g>
    <g transform="translate(236 40)"><rect x="-40" y="0" width="80" height="80" rx="6" fill="none" stroke="#8b6440" stroke-width="4" stroke-dasharray="6 4"/><path d="M-48 80h96l-8 60h-80z" fill="#8f2f45"/><circle cx="-30" cy="150" r="7" fill="#2a2d3c"/><circle cx="30" cy="150" r="7" fill="#2a2d3c"/>${t(0, 176, 12, 'STAGING STAND', 'font-weight="bold"')}${t(0, 192, 10, 'casters · no lock')}</g>`),
  clasp: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#f5efe4"/><rect x="20" y="20" width="280" height="130" rx="10" fill="#7d4fb8"/>${t(160, 42, 11, 'VESPER — REPLICA · PROPS', 'fill="#fff4e4" font-weight="bold"')}
    ${necklace(160, 100, 1.2, 'mag')}${t(160, 170, 12, 'magnetic clasp (red/grey)', 'font-weight="bold"')}
    <rect x="40" y="186" width="240" height="56" rx="6" fill="#fffaf0" stroke="#c9d5dc"/>${t(160, 206, 11, 'Original (condition report):')}${t(160, 226, 11, 'hook clasp · engraved AR-1931-07', 'fill="#3a6bd5" font-weight="bold"')}`),
  continuity: svg(300, 400, `<rect width="300" height="400" fill="#fffaf0"/><rect width="300" height="50" fill="#2fa39c"/>${t(150, 33, 15, 'CONTINUITY · VALE PROMO', 'fill="#fff" font-weight="bold"')}
    ${t(150, 84, 12, 'Scene · Look · Prop · Time', 'fill="#7a6a5a"')}<path d="M24 96h252" stroke="#e3d6c0"/>
    ${t(150, 124, 12, 'SC 3 · thief · replica · 17:40', 'fill="#4a5162"')}${t(150, 150, 12, 'SC 1 · spy · replica · 17:48', 'fill="#4a5162"')}${t(150, 176, 12, 'SC 2 · vigilante · replica · 17:56', 'fill="#4a5162"')}
    ${t(150, 204, 11, '(shot out of order: lighting setups)', 'fill="#7a6a5a"')}
    <rect x="20" y="226" width="260" height="40" rx="6" fill="#fff1c9"/>${t(150, 252, 13, 'Replica RETURNED to wardrobe 18:05', 'fill="#3a6bd5" font-weight="bold"')}
    ${t(150, 310, 13, '— M. Sen')}`),
  schedule: svg(320, 240, `<rect width="320" height="240" rx="16" fill="#2b2735"/><rect x="16" y="16" width="288" height="190" rx="8" fill="#1f2433"/>
    ${t(160, 44, 13, 'RELEASE SCHEDULE', 'fill="#c9d2ff" font-weight="bold"')}
    ${t(160, 80, 12, 'VALE_PROMO stills ×3', 'fill="#fff"')}${t(160, 106, 12, 'shot      17:40', 'fill="#7dffb0"')}${t(160, 130, 12, 'exported  18:02', 'fill="#7dffb0"')}
    <rect x="70" y="144" width="180" height="30" rx="6" fill="#e8805f"/>${t(160, 164, 13, 'PUBLISH 18:45 (auto)', 'fill="#fff" font-weight="bold"')}`),
  check: svg(300, 400, `<rect width="300" height="400" fill="#fffaf0"/><rect width="300" height="50" fill="#8f2f45"/>${t(150, 33, 14, 'CITY COSTUME ARCHIVE', 'fill="#fff" font-weight="bold"')}
    ${t(150, 78, 13, 'FINAL DISPLAY CHECK · 18:20', 'font-weight="bold"')}
    <rect x="30" y="94" width="110" height="110" rx="6" fill="#bfe9f2" stroke="#8b6440" stroke-width="3"/>${necklace(85, 150, 0.7, 'hook')}${t(85, 222, 10, 'wide · 18:20')}
    <rect x="160" y="94" width="110" height="110" rx="6" fill="#efe3d6" stroke="#8b6440" stroke-width="3"/>${necklace(215, 165, 0.9, 'hook')}${t(215, 116, 10, 'AR-1931-07', 'fill="#3a6bd5" font-weight="bold"')}${t(215, 222, 10, 'close · 18:20')}
    ${t(150, 270, 12, 'Vesper Necklace in situ · lock secure')}${t(150, 300, 12, 'checked by: C. Ward', 'fill="#7a6a5a"')}`),
  dispatch: svg(300, 400, `<rect width="300" height="400" fill="#fffaf0"/>
    <rect x="20" y="20" width="260" height="120" rx="8" fill="#eaf3f5" stroke="#9fb0b4"/>${t(150, 48, 13, 'ARCHIVE BOOKING', 'font-weight="bold"')}${t(150, 78, 12, 'Vesper Necklace — RETURN')}${t(150, 106, 15, '19:15', 'fill="#2fa39c" font-weight="bold"')}
    <rect x="20" y="170" width="260" height="190" rx="8" fill="#fff1c9" stroke="#e7c37a"/>${t(150, 198, 13, 'DISPATCH AMENDMENT', 'font-weight="bold"')}
    ${t(150, 230, 12, 'LX-07 lighting case')}${t(150, 256, 13, 'EARLY pickup 18:55', 'fill="#c8243e" font-weight="bold"')}${t(150, 282, 12, '14 Mercer Yard (not archive)', 'fill="#c8243e"')}${t(150, 330, 12, '— C. Ward', 'fill="#3a6bd5"')}`),
  rehearsal: rframe(1, '18:35:02'),
  case: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#e6e2ea"/><rect x="30" y="40" width="260" height="180" rx="10" fill="#2a2d36"/>
    <rect x="44" y="54" width="232" height="40" fill="#3a3e4a"/>${t(160, 80, 13, 'LX-07 · LAMP ×2', 'fill="#ffd46c" font-weight="bold"')}
    <rect x="90" y="108" width="140" height="96" rx="8" fill="#3a6bd5"/>${t(160, 128, 10, 'ARCHIVE LOAN', 'fill="#fff"')}
    ${necklace(160, 176, 0.8, 'hook')}${t(160, 246, 12, 'AR-1931-07 · the original', 'font-weight="bold"')}`),
};
