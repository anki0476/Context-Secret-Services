// Case 005 evidence artwork: original local SVGs, legible in the evidence card.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#3a3340"'} ${extra}>${v}</text>`;
const watchFace = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#c9a24e"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8ec"/>
  ${[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return `<rect x="${cx - 2 + Math.sin(a) * (r - 10)}" y="${cy - 5 - Math.cos(a) * (r - 10)}" width="4" height="10" fill="#3a3340" transform="rotate(${i * 30} ${cx + Math.sin(a) * (r - 10)} ${cy - Math.cos(a) * (r - 10)})"/>`; }).join('')}
  <path d="M${cx} ${cy}L${cx} ${cy - r * 0.6}M${cx} ${cy}L${cx + r * 0.45} ${cy + r * 0.1}" stroke="#3a3340" stroke-width="4" stroke-linecap="round"/>
  <rect x="${cx - 18}" y="${cy - r - 50}" width="36" height="40" rx="6" fill="#7a4a2a"/><rect x="${cx - 18}" y="${cy + r + 10}" width="36" height="40" rx="6" fill="#7a4a2a"/>`;
const watchBack = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#c9a24e"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#e4c47a"/>
  ${t(cx, cy - 6, 13, 'For H. —', 'font-style="italic" font-weight="bold"')}${t(cx, cy + 14, 13, 'always on time', 'font-style="italic" font-weight="bold"')}
  <path d="M${cx + r * 0.62} ${cy + r * 0.25}l10 6-6 8" stroke="#8a5a2a" stroke-width="3" fill="none"/><circle cx="${cx + r * 0.7}" cy="${cy + r * 0.33}" r="12" fill="none" stroke="#c8243e" stroke-width="2" stroke-dasharray="4 3"/>`;

const caseInside = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#c9a24e"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#d9dde3"/>
  ${[...Array(8)].map((_, i) => `<circle cx="${cx + Math.cos(i * 0.8) * r * 0.5}" cy="${cy + Math.sin(i * 0.8) * r * 0.5}" r="${6 + (i % 3) * 3}" fill="${i % 2 ? '#b8bec8' : '#e4b45c'}"/>`).join('')}
  <path d="M${cx - 34} ${cy + r * 0.62}l2 -8M${cx - 28} ${cy + r * 0.62}l2 -8" stroke="#6a6f78" stroke-width="1"/>${t(cx, cy + r * 0.68, 12, 'F&amp;L 1011', 'fill="#c8243e" font-style="italic" font-weight="bold"')}`;
export const watchViews = {
  front: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#f3ece2"/>${watchFace(160, 150, 70)}`),
  back: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#f3ece2"/>${watchBack(160, 150, 70)}${t(160, 285, 11, 'repair mark at 4 o’clock', 'fill="#c8243e"')}`),
  inside: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#f3ece2"/>${caseInside(160, 150, 70)}${t(160, 285, 11, 'scratched inside: a jeweller’s job number', 'fill="#c8243e"')}`),
  post: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#2b2735"/><rect x="20" y="20" width="280" height="260" rx="14" fill="#fffaf2"/>
    ${t(160, 46, 12, 'Hana M. · 7 Nov', 'font-weight="bold"')}${t(160, 64, 10, '“My watch was stolen from my flat. Please share!”', 'fill="#5a6070"')}
    <g transform="translate(0 20)">${watchBack(160, 150, 58)}</g>`),
};

// The volunteer photographer's wide shots, three moments (cubby wall on the right, the hall door left).
const frame = (k, time) => svg(320, 200, `
  <rect width="320" height="200" fill="#f1e2c6"/><rect x="0" y="130" width="320" height="48" fill="#b98a55"/>
  <rect x="200" y="20" width="110" height="110" fill="#8a5a2a"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${206 + c * 34}" y="${26 + r * 26}" width="30" height="22" fill="#5a3a2a"/>`).join('')).join('')}
  ${t(257, 92, 9, '14', 'fill="#ffd46c" font-weight="bold"')}
  ${k === 0 ? '<rect x="242" y="78" width="16" height="12" fill="#3a6bd5"/><rect x="230" y="82" width="12" height="10" fill="#8f2f45"/>' : k === 1 ? '' : ''}
  ${k === 0 ? '<g transform="translate(222 98)"><circle r="9" fill="#e6bd98"/><path d="M-9 -3q9-12 18 0" fill="#6a4a36"/><rect x="-10" y="9" width="20" height="28" rx="7" fill="#f2e6d3"/></g><g transform="translate(40 92)"><circle r="9" fill="#e6bd98"/><path d="M-9 -3q9-12 18 0" fill="#6a4a36"/><rect x="-10" y="9" width="20" height="30" rx="7" fill="#6f7a8c"/></g><rect x="20" y="40" width="44" height="90" fill="#7a4a2a" stroke="#3a2a1a" stroke-width="3"/>' : ''}
  ${k === 1 ? '<g transform="translate(250 96)"><circle r="10" fill="#e8c09a"/><path d="M-8 -6l8-16 8 16z" fill="#c8243e"/><rect x="-12" y="9" width="24" height="32" rx="8" fill="#c8243e"/><rect x="-22" y="14" width="14" height="11" fill="#3a6bd5"/><rect x="8" y="14" width="14" height="11" fill="#8f2f45"/></g>' : ''}
  ${k === 2 ? '<g transform="translate(110 104)"><circle r="9" fill="#d9a77e"/><rect x="-11" y="9" width="22" height="22" rx="7" fill="#3f9752"/><rect x="-9" y="14" width="18" height="10" fill="#2a2d3c"/></g><g transform="translate(140 96)"><circle r="10" fill="#e8c09a"/><path d="M-8 -6l8-16 8 16z" fill="#c8243e"/><rect x="-12" y="9" width="24" height="32" rx="8" fill="#c8243e"/></g><circle cx="125" cy="70" r="16" fill="#fff" opacity=".7"/>' : ''}
  <rect x="0" y="178" width="320" height="22" fill="#2b2735"/>${t(46, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(236, 193, 10, 'EVENT PHOTOS · wide', 'fill="#ffd46c"')}`);
export const collectionFrames = [frame(0, '18:04:12'), frame(1, '18:20:30'), frame(2, '18:31:05')];
export const collectionNotes = [
  'A burgundy parcel goes into cubby 14, next to the blue one already there. At the far door, Adrian has just walked in.',
  'Santa collects from cubby 14: both parcels, the blue one and the burgundy one.',
  'The public unwrapping. The flash of the photo everyone has seen.',
];

// Off-site moments for the reenactment.
export const sceneArt = {
  burglary: svg(480, 310, `<rect width="480" height="310" fill="#e9ddc6"/><rect x="40" y="40" width="160" height="230" rx="6" fill="#7a4a2a"/>${t(120, 80, 16, 'UNIT 3B', 'fill="#ffd46c" font-weight="bold"')}<circle cx="180" cy="160" r="8" fill="#e4b45c"/>
    <g transform="translate(300 150)"><circle r="26" fill="#e6bd98"/><path d="M-26 -8q26-34 52 0" fill="#6a4a36"/><rect x="-30" y="26" width="60" height="90" rx="20" fill="#6f7a8c"/><rect x="-60" y="40" width="40" height="10" rx="4" fill="#c4ccd4"/></g>
    ${t(240, 296, 14, '7 Nov · key OUT 10:05 · “boiler repair”', 'font-weight="bold"')}`),
  valuation: svg(480, 310, `<rect width="480" height="310" fill="#f6efe4"/><rect x="40" y="40" width="400" height="60" fill="#2f3a5c"/>${t(240, 78, 18, 'FERRIS &amp; LOWE · JEWELLERS', 'fill="#ffd46c" font-weight="bold"')}
    <g transform="translate(0 30)">${watchBack(240, 170, 60)}</g>${t(240, 296, 14, '10 Nov · valuation · customer: A. Voss', 'font-weight="bold"')}`),
  drawer: svg(480, 310, `<rect width="480" height="310" fill="#efe3d0"/><rect x="60" y="120" width="360" height="130" rx="8" fill="#8a5a2a"/><rect x="80" y="100" width="320" height="40" rx="6" fill="#a8703c"/>
    <g transform="translate(0 -20) scale(1)">${watchFace(240, 175, 34)}</g>
    <rect x="320" y="40" width="110" height="70" rx="8" fill="#fff"/>${t(375, 70, 11, 'Hana’s post:')}${t(375, 90, 11, '“always on time”', 'font-style="italic"')}
    ${t(240, 296, 14, 'Last week · Nora finds it in Adrian’s drawer', 'font-weight="bold"')}`),
};

export const cardFront = svg(360, 240, `<rect width="360" height="240" rx="10" fill="#fffaf0"/><rect x="10" y="10" width="340" height="220" rx="8" fill="none" stroke="#c8243e" stroke-width="3"/><path d="M20 26l14 -10 14 10" fill="#2f7c4b"/>
  ${t(180, 100, 15, 'THOUGHT YOU MIGHT', 'font-weight="bold"')}${t(180, 124, 15, 'WANT THIS BACK.', 'font-weight="bold"')}${t(180, 170, 13, '— YOUR SECRET SANTA')}`);
export const evidenceArtwork = {
  card: svg(360, 240, `<rect width="360" height="240" rx="10" fill="#fffaf0"/><rect x="10" y="10" width="340" height="220" rx="8" fill="#9aa0a8" opacity=".55"/>
    ${t(180, 96, 16, 'Hana, I’m so sorry it was hi', 'fill="#fffaf0" font-style="italic"')}<path d="M70 92h220" stroke="#fffaf0" stroke-width="3"/>${t(180, 150, 22, 'N.', 'fill="#fffaf0" font-style="italic" font-weight="bold"')}${t(180, 210, 11, '(pencil rubbing of the indentations)', 'fill="#3a3340"')}`),
  watch: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#f3ece2"/><rect x="40" y="60" width="240" height="180" rx="12" fill="#2b2735"/><rect x="52" y="72" width="216" height="156" rx="8" fill="#8f2f45"/>${watchFace(160, 150, 50)}`),
  parcel: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#eef1f6"/><rect x="40" y="70" width="140" height="190" rx="6" fill="#2f7c4b"/>${t(110, 120, 12, 'A FIELD GUIDE', 'fill="#fff4e4" font-weight="bold"')}${t(110, 140, 12, 'TO WINTER', 'fill="#fff4e4" font-weight="bold"')}${t(110, 160, 12, 'BIRDS', 'fill="#fff4e4" font-weight="bold"')}<circle cx="110" cy="210" r="18" fill="#c8243e"/>
    <rect x="170" y="50" width="120" height="160" rx="6" fill="#fffaf0" transform="rotate(6 230 130)"/>${t(232, 92, 11, 'Happy Christmas,')}${t(232, 110, 11, 'Hana!')}${t(232, 136, 10, 'This felt very you.')}${t(232, 170, 11, '— Priya, your', 'fill="#3a6bd5"')}${t(232, 186, 11, 'Secret Santa', 'fill="#3a6bd5"')}`),
  checkin: svg(300, 400, `<rect width="300" height="400" fill="#fffaf0"/><rect width="300" height="50" fill="#2f7c4b"/>${t(150, 33, 15, 'GIFT CHECK-IN', 'fill="#fff" font-weight="bold"')}
    ${t(150, 80, 11, '# · for · from · time · parcels', 'fill="#7a6a5a"')}<path d="M20 92h260" stroke="#e3d6c0"/>
    ${t(150, 120, 12, '12 · Tom R. · Ali K. · 16:55 · 1 ✓', 'fill="#4a5162"')}${t(150, 146, 12, '13 · Mei L. · Jo P. · 17:02 · 1 ✓', 'fill="#4a5162"')}
    <rect x="14" y="158" width="272" height="32" rx="6" fill="#fff1c9"/>${t(150, 179, 12, '14 · Hana M. · Priya S. · 17:10 · 1 ✓', 'fill="#3a6bd5" font-weight="bold"')}
    ${t(150, 216, 12, '15 · Sam D. · Rae V. · 17:16 · 1 ✓', 'fill="#4a5162"')}${t(150, 270, 12, 'No second entry for cubby 14.', 'fill="#c8243e" font-weight="bold"')}`),
  paper: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#f3ece2"/><path d="M40 50l230 -10 10 170-240 20z" fill="#8f2f45"/>${t(160, 140, 12, 'front: burgundy, like the roll', 'fill="#fff4e4"')}`),
  paperBack: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#f3ece2"/><path d="M40 50l230 -10 10 170-240 20z" fill="#f4ede0" stroke="#c9b48a" stroke-width="3"/>
    <rect x="70" y="90" width="150" height="54" rx="4" fill="#8f2f45"/>${t(145, 114, 13, 'HOLLIS &amp; KEMP', 'fill="#ffd46c" font-weight="bold"')}${t(145, 133, 10, 'est. 1962', 'fill="#ffd46c"')}<path d="M220 80l18 70" stroke="#3a3340" stroke-width="3" stroke-dasharray="6 4"/>${t(160, 200, 12, 'back: a cut-up shop bag')}`),
  tote: svg(320, 300, `<rect width="320" height="300" rx="20" fill="#eef1ee"/><path d="M60 110h200l-16 160H76z" fill="#e8dcc6"/><path d="M110 110q50-70 100 0" stroke="#c9b48a" stroke-width="10" fill="none"/>
    <path d="M120 140h110l-6 80H128z" fill="#8f2f45"/><path d="M200 140l12 40-10 40" stroke="#f3ece2" stroke-width="6" fill="none"/>${t(170, 170, 11, 'HOLLIS &amp;', 'fill="#ffd46c" font-weight="bold"')}
    <rect x="80" y="240" width="80" height="20" rx="4" fill="#fff"/>${t(120, 254, 11, 'N. Voss')}`),
  keys: svg(300, 400, `<rect width="300" height="400" fill="#fffaf0"/><rect width="300" height="50" fill="#6f7a8c"/>${t(150, 33, 14, 'BUILDING KEY LOG', 'fill="#fff" font-weight="bold"')}
    ${t(150, 80, 11, 'date · unit · reason · out · in · by', 'fill="#7a6a5a"')}<path d="M20 92h260" stroke="#e3d6c0"/>
    ${t(150, 122, 11, '5 Nov · 2A · leak · 14:10 · 14:55 · A.V.', 'fill="#4a5162"')}
    <rect x="12" y="136" width="276" height="34" rx="6" fill="#fff1c9"/>${t(150, 158, 11, '7 Nov · 3B · boiler · 10:05 · 11:40 · A.V.', 'fill="#3a6bd5" font-weight="bold"')}
    ${t(150, 196, 11, '8 Nov · 1C · lock · 09:30 · 09:50 · A.V.', 'fill="#4a5162"')}
    <rect x="30" y="236" width="240" height="90" rx="8" fill="#eaf3f5"/>${t(150, 262, 12, 'REPAIR BOOKING', 'font-weight="bold"')}${t(150, 286, 11, 'Unit 3B · H. Morley')}${t(150, 306, 11, '7 Nov · 10:00 · boiler')}`),
  valuation: svg(300, 360, `<rect width="300" height="360" rx="10" fill="#f6efe4"/><rect width="300" height="54" fill="#2f3a5c"/>${t(150, 34, 14, 'FERRIS &amp; LOWE', 'fill="#ffd46c" font-weight="bold"')}
    ${t(150, 80, 12, 'VALUATION · 10 Nov', 'font-weight="bold"')}<g transform="translate(-10 10)">${watchBack(160, 170, 56)}</g>${t(150, 300, 12, 'customer: A. Voss', 'fill="#3a6bd5" font-weight="bold"')}${t(150, 322, 11, 'est. value on request', 'fill="#7a6a5a"')}`),
  collection: frame(1, '18:20:30'),
};
