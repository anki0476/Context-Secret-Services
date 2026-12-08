// Case 008 evidence artwork: original local SVGs. Lyra, Theo, Victor and Wren are original designs. The music app
// is unnamed and drawn generically; every recap, playback record and login is invented for this story.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${/font-family=/.test(extra) ? '' : 'font-family="monospace"'} font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#f2e8da"'} ${extra}>${v}</text>`;
const SKIN = '#d9a77e', THEO = '#3b5570', VICTOR = '#2f3338', AMBER = '#ffcf7a', PLUM = '#8a3f78';
// A small standing figure.
const man = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o.ghost ? 0.55 : 1}">
  <rect x="-14" y="-14" width="28" height="44" rx="8" fill="${o.cloth || THEO}"/><rect x="-12" y="28" width="10" height="26" fill="${o.legs || '#22283a'}"/><rect x="2" y="28" width="10" height="26" fill="${o.legs || '#22283a'}"/>
  ${o.tie ? '<path d="M-2 -12h4l2 18-4 5-4-5z" fill="#8a2a3a"/>' : ''}
  <circle cx="0" cy="-26" r="13" fill="${o.skin || SKIN}"/><path d="M-13 -30q13-14 26 0" fill="${o.hair || '#2a1f1c'}"/>
  ${o.box ? '<rect x="10" y="4" width="20" height="14" rx="2" fill="#1c1c22" stroke="#c9c2b8"/>' : ''}
  ${o.pouch ? '<rect x="10" y="2" width="22" height="16" rx="3" fill="#5a6470"/><path d="M12 6h18" stroke="#c9c2b8" stroke-width="2"/>' : ''}
  ${o.sleeve ? '<rect x="10" y="-6" width="26" height="26" fill="#efe4cc" stroke="#8a6a4a"/><circle cx="23" cy="7" r="6" fill="#1c1c22"/>' : ''}</g>`;
const bar = (time, label, color = '#ffb0b0') => `<rect x="0" y="178" width="320" height="22" fill="#0f1218"/>${t(52, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(220, 193, 10, label, `fill="${color}"`)}`;
const rain = (n = 40, seed = 3) => Array.from({length: n}, (_, i) => { const x = (i * 83 + seed * 37) % 320, y = (i * 47 + seed * 11) % 170; return `<path d="M${x} ${y}l-4 12" stroke="#9fb8d8" stroke-width="1" opacity=".45"/>`; }).join('');

// ---- The two recordings: café video across the street (its clock 4 min fast) and Theo's voice memo -------------
// Frame 2 in both: the song cuts out and the shutter rattles.
const cafe = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#151a26"/>${rain(36, k)}
  <rect x="20" y="30" width="280" height="130" fill="#2a2430"/><rect x="20" y="22" width="280" height="14" fill="#6a2a3a"/>${t(160, 33, 9, 'SECOND SPIN RECORDS', `fill="${AMBER}" font-weight="bold"`)}
  <rect x="34" y="48" width="104" height="80" fill="${AMBER}" opacity="${k === 2 ? 0.35 : 0.6}"/><rect x="50" y="62" width="72" height="22" fill="#1c1420"/>${t(86, 77, 8, k === 2 ? '…' : 'LYRA’S SESSION', 'fill="#ffd9a0"')}
  <rect x="150" y="60" width="44" height="100" fill="#3a2a22"/><rect x="150" y="60" width="22" height="100" fill="${AMBER}" opacity=".35"/>
  <rect x="234" y="58" width="40" height="34" fill="#4a5a70" opacity=".8"/>${t(254, 104, 7, 'service corridor', 'fill="#9fb0c8"')}
  ${k === 2 ? `<g transform="translate(254 74)"><rect x="-7" y="-8" width="14" height="20" rx="4" fill="#111"/><circle cy="-12" r="5" fill="#111"/></g>` : ''}
  ${k >= 1 && k <= 3 ? '<rect x="150" y="134" width="44" height="26" fill="#6a6a70"/>' : ''}
  ${k === 2 ? t(160, 18, 11, '♪ — silence — · RATTLE', 'fill="#ffb0b0" font-weight="bold"') : k < 2 ? t(160, 18, 10, '♪ ♪ (her single, from the shop)', 'fill="#ffd9a0"') : t(160, 18, 10, '♪ ♪ (music back)', 'fill="#ffd9a0"')}
  ${k === 4 ? man(118, 132, 0.62, {cloth: THEO, sleeve: true}) : ''}
  ${bar(time, 'CAFÉ VIDEO · phone clock', '#ffd28a')}`);
const memo = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#1a1622"/><rect x="20" y="24" width="280" height="140" rx="12" fill="#241e2e"/>
  ${t(160, 46, 10, 'VOICE MEMO · Theo · “LQ-0412 test”', 'fill="#c9b8e8"')}
  <path d="M30 104${Array.from({length: 26}, (_, i) => { const quiet = k === 2 && i > 6 && i < 18; const spike = k === 2 && i === 18; return ` l10 ${quiet ? (i % 2 ? 1 : -1) : spike ? -34 : (i % 2 ? 1 : -1) * (8 + (i * 7 + k * 5) % 20)}`; }).join('')}" stroke="${k === 2 ? '#ffb0b0' : '#9fe8c8'}" stroke-width="2" fill="none"/>
  ${k === 2 ? t(160, 150, 11, '“…dropout, speaker two.” · RATTLE', 'fill="#ffb0b0" font-weight="bold"') : t(160, 150, 10, ['“Left channel, fine.”', '“Right channel… fine.”', '', '“Back again. Logging it.”', '“Going out for some air.”'][k], 'fill="#e8dcf8"')}
  ${bar(time, 'VOICE MEMO · Theo’s phone', '#c9b8e8')}`);
export const syncSeq = {
  a: {frames: [0, 1, 2, 3, 4].map(k => cafe(k, ['23:44:10', '23:45:20', '23:46:05', '23:46:40', '00:02:30'][k])), notes: ['Her single is playing out of the shop. The window screen says LYRA’S SESSION.', 'Still playing. The shutter by the shop door is half down.', 'The song cuts out. The shutter rattles. A figure crosses the service-corridor window.', 'The music comes back. The corridor window is empty.', 'Theo comes out under the awning with a sleeve.']},
  b: {frames: [0, 1, 2, 3, 4].map(k => memo(k, ['23:39:50', '23:41:00', '23:42:05', '23:42:40', '23:58:10'][k])), notes: ['Theo, on the shop floor: “Left channel, fine.”', '“Right channel… fine.”', 'The music drops. Theo: “…dropout, speaker two.” Then the rattle.', '“Back again. Logging it.”', '“Going out for some air.”']},
};

// ---- Service-corridor camera (its own recorder, pointed at the collection cabinet) --------------------------------
const corridor = k => svg(320, 200, `<rect width="320" height="200" fill="#14181f"/><rect x="0" y="20" width="320" height="140" fill="#262c36"/><rect y="140" width="320" height="38" fill="#30363f"/>
  <rect x="220" y="40" width="70" height="110" rx="4" fill="#4a5262"/>${[0, 1, 2, 3].map(i => `<rect x="226" y="${46 + i * 25}" width="58" height="20" rx="2" fill="${i === 2 && k >= 2 ? '#ffd46c' : '#5a6474'}"/>${t(255, 60 + i * 25, 8, 'CAB ' + (i + 1), 'fill="#111"')}`).join('')}
  <rect x="30" y="34" width="60" height="110" fill="#1e2228"/>${t(60, 30, 8, 'to listening room', 'fill="#9fb0c8"')}
  ${k === 0 ? man(70, 112, 1.0, {cloth: VICTOR, tie: true, hair: '#5a4a3a', box: true}) : ''}
  ${k === 1 ? man(150, 112, 1.0, {cloth: VICTOR, tie: true, hair: '#5a4a3a', pouch: true}) + '<rect x="128" y="132" width="50" height="8" fill="#c9c2b8"/>' + t(150, 160, 8, 'cable pouch · tape', 'fill="#ffd28a"') : ''}
  ${k === 2 ? man(200, 112, 1.0, {cloth: VICTOR, tie: true, hair: '#5a4a3a'}) : ''}
  ${bar(['23:43:12', '23:47:30', '23:49:05'][k], 'SERVICE CAM · own recorder', '#9fe8c8')}`);
export const sequences = {
  servicecam: {frames: [0, 1, 2].map(corridor), times: ['23:43:12', '23:47:30', '23:49:05'], notes: ['A man comes down from the listening room carrying a small black box. Suit, tie.', 'He seals the box inside a cable pouch at the shelf and tapes it.', 'Cabinet 3 lights up: a parcel goes in. He turns to the camera on his way out: Victor Hale.']},
};

// ---- Scene art for the reveal ------------------------------------------------------------------------------------
export const sceneArt = {
  notice: svg(480, 310, `<rect width="480" height="310" fill="#2a2430"/><rect x="90" y="24" width="300" height="262" rx="6" fill="#fffdf6" stroke="#c9c2b8"/>${t(240, 56, 14, 'WORK ORDER · LQ-0412', 'fill="#3a3340" font-weight="bold"')}
    ${t(240, 92, 12, 'Audio dropout · listening room', 'fill="#3a3340"')}${t(240, 120, 12, 'Technician: Theo Bramley', 'fill="#3a3340"')}${t(240, 148, 12, 'KEEP TECH ON THE SHOP FLOOR', 'fill="#c8243e" font-weight="bold"')}
    ${t(240, 186, 11, 'Issued by: MANAGEMENT LOGIN · A. Hale', 'fill="#3a3340"')}${t(240, 214, 11, 'signed: “M. Quinn / production”', 'fill="#8a6a4a"')}
    <rect x="290" y="232" width="84" height="36" rx="4" fill="none" stroke="#2f7f7a" stroke-width="3" transform="rotate(-6 332 250)"/>${t(332, 256, 12, 'EVIDENCE', 'fill="#2f7f7a" font-weight="bold" transform="rotate(-6 332 250)"')}`),
  recaps: svg(480, 310, `<rect width="480" height="310" fill="#1a1622"/>
    <rect x="40" y="30" width="180" height="250" rx="22" fill="#2a2234"/><rect x="52" y="52" width="156" height="206" rx="12" fill="${PLUM}"/>${t(130, 84, 12, 'YOUR YEAR IN MUSIC', 'fill="#fff" font-weight="bold"')}${t(130, 120, 11, 'Lyra · top B-side', 'fill="#f6dff0"')}${t(130, 150, 22, '♪', 'fill="#fff"')}${t(130, 190, 10, 'audio twin: theo.b', 'fill="#fff"')}${t(130, 210, 14, '97%', 'fill="#ffd9a0" font-weight="bold"')}
    <rect x="260" y="30" width="180" height="250" rx="22" fill="#2a2234"/><rect x="272" y="52" width="156" height="206" rx="12" fill="${THEO}"/>${t(350, 84, 12, 'YOUR YEAR IN MUSIC', 'fill="#fff" font-weight="bold"')}${t(350, 120, 11, 'Theo · top B-side', 'fill="#dfeaf6"')}${t(350, 150, 22, '♪', 'fill="#fff"')}${t(350, 190, 10, 'audio twin: lyra.q', 'fill="#fff"')}${t(350, 210, 14, '97%', 'fill="#ffd9a0" font-weight="bold"')}
    ${t(240, 300, 11, 'Taste, not location. Not identity. Posted 08:15, the morning after.', 'fill="#c9b8e8"')}`),
};

// ---- Evidence card art ---------------------------------------------------------------------------------------------
const screen = (lines, foot, bg = '#13202a', edge = '#3f6a8a') => svg(320, 240, `<rect width="320" height="240" rx="14" fill="#10141c"/><rect x="20" y="20" width="280" height="170" rx="8" fill="${bg}" stroke="${edge}" stroke-width="2"/>
  ${lines.map((l, i) => t(160, 52 + i * 24, 11, l[0], `fill="${l[1] || '#cfe4f4'}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${t(160, 216, 11, foot, 'fill="#f2e8da"')}`);
const paper = (title, lines, foot, carbon = false) => svg(320, 260, `<rect width="320" height="260" rx="14" fill="#e6e2ea"/><rect x="40" y="16" width="240" height="228" rx="4" fill="${carbon ? '#eef0f8' : '#fffdf6'}"/>${t(160, 44, 12, title, `fill="${carbon ? '#2a3a8a' : '#3a3340'}" font-weight="bold"`)}
  ${lines.map((l, i) => t(160, 74 + i * 22, 10, l[0], `fill="${l[1] || (carbon ? '#2a3a8a' : '#3a3340')}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${foot ? t(160, 234, 10, foot, 'fill="#8a6a4a"') : ''}`);
// The tablet (tonight) and the setup photo (Monday): used by the compare beat too.
export const tablet = (when, playing) => svg(320, 220, `<rect width="320" height="220" fill="${when === 'tonight' ? '#1c1622' : '#e9e2d6'}"/>
  ${when === 'monday' ? '<rect x="0" y="0" width="320" height="220" fill="#fff" opacity=".12"/>' : ''}
  <rect x="100" y="150" width="120" height="30" rx="4" fill="#5a4a3a"/><rect x="146" y="120" width="28" height="34" fill="#3a3030"/>
  <rect x="70" y="28" width="180" height="104" rx="10" fill="#1a1a1f"/><rect x="80" y="36" width="160" height="88" rx="4" fill="${PLUM}"/>
  ${t(160, 56, 9, 'SIGNED IN: LYRA QUINN', 'fill="#fff" font-weight="bold"')}${t(160, 76, 9, playing, 'fill="#f6dff0"')}${t(160, 98, 8, '▶ output: VENUE SPEAKERS', 'fill="#ffd9a0"')}
  <rect x="20" y="60" width="30" height="80" rx="4" fill="#2a2a30"/><circle cx="35" cy="112" r="10" fill="#444"/><rect x="270" y="60" width="30" height="80" rx="4" fill="#2a2a30"/><circle cx="285" cy="112" r="10" fill="#444"/>
  ${t(160, 204, 10, when === 'tonight' ? 'tonight · after the theft' : 'setup photo · Monday, four days ago', `fill="${when === 'tonight' ? '#f2e8da' : '#3a3340'}"`)}`);
export const sleeveSides = [
  svg(320, 240, `<rect width="320" height="240" rx="14" fill="#2a2430"/><rect x="70" y="20" width="180" height="180" fill="#efe4cc" stroke="#8a6a4a" stroke-width="2"/>${t(160, 100, 16, 'AFTER THE RAIN', 'fill="#3a2a22" font-weight="bold" font-family="cursive"')}${t(160, 128, 14, '— L.Q.', 'fill="#3a2a22" font-family="cursive"')}${t(160, 224, 10, 'front · like the one in the photo')}`),
  svg(320, 240, `<rect width="320" height="240" rx="14" fill="#2a2430"/><rect x="70" y="20" width="180" height="180" fill="#efe4cc" stroke="#8a6a4a" stroke-width="2"/><circle cx="190" cy="110" r="78" fill="#151518"/><circle cx="190" cy="110" r="22" fill="#d8d8d8"/>${t(190, 107, 7, 'TEST TONES', 'fill="#222" font-weight="bold"')}${t(190, 118, 6, 'L · R · SUB', 'fill="#222"')}${t(160, 224, 10, 'inside · a blank calibration disc')}`),
  svg(320, 240, `<rect width="320" height="240" rx="14" fill="#2a2430"/><rect x="70" y="20" width="180" height="180" fill="#efe4cc" stroke="#8a6a4a" stroke-width="2"/>${t(160, 70, 12, 'Ch. L / Ch. R / sub', 'fill="#3a2a22" font-family="cursive"')}${t(160, 100, 11, 'Play side A between tracks;', 'fill="#3a2a22" font-family="cursive"')}${t(160, 122, 11, 'listen for the dropout.', 'fill="#3a2a22" font-family="cursive"')}${t(160, 160, 10, '(bench stock · 6 of these)', 'fill="#8a6a4a"')}${t(160, 224, 10, 'back · technician’s notes')}`),
];
const parcelArt = open => svg(320, 240, `<rect width="320" height="240" rx="14" fill="#1c2028"/><rect x="40" y="30" width="240" height="160" rx="6" fill="#4a5262"/>${t(160, 52, 11, 'COLLECTION CABINET 3', 'fill="#ffd46c" font-weight="bold"')}
  ${open ? `<rect x="70" y="70" width="180" height="100" rx="8" fill="#5a6470"/><rect x="92" y="90" width="64" height="44" rx="4" fill="#111"/>${t(124, 116, 7, 'AFTER THE RAIN', 'fill="#ffd9a0"')}${t(124, 126, 6, 'masters', 'fill="#ffd9a0"')}
    <rect x="168" y="84" width="66" height="70" fill="#fffdf6" transform="rotate(4 200 120)"/>${t(201, 104, 7, 'NORTHLINE DEMO', 'fill="#3a3340" font-weight="bold"')}${t(201, 118, 6, '11:00 · unreleased', 'fill="#3a3340"')}${t(201, 130, 6, 'album, full playback', 'fill="#3a3340"')}`
    : `<rect x="80" y="76" width="160" height="90" rx="8" fill="#6a7484"/>${t(160, 112, 10, 'CX-27', 'fill="#111" font-weight="bold"')}${t(160, 132, 9, '“replacement audio cables”', 'fill="#111"')}`}
  ${t(160, 216, 11, open ? 'flagged for inspection, and opened' : 'awaiting collection')}`);
export const parcelSides = {closed: parcelArt(false), open: parcelArt(true)};

export const evidenceArtwork = {
  account: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#10141c"/><image href="${tablet('tonight', '“Launch week session”')}" x="10" y="20" width="148" height="102"/><image href="${tablet('monday', '“Launch week session”')}" x="162" y="20" width="148" height="102"/>
    ${t(84, 140, 10, 'tonight')}${t(236, 140, 10, 'Monday')}${t(160, 176, 13, 'SAME ACCOUNT · SAME STAND', `fill="${AMBER}" font-weight="bold"`)}${t(160, 200, 10, 'signed in all week, playing alone')}`),
  invite: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#e9eef1"/><rect x="100" y="12" width="120" height="216" rx="16" fill="#1f2433"/><rect x="108" y="28" width="104" height="184" rx="8" fill="#f6efe2"/>${t(160, 46, 8, 'Messages · 21:30', 'fill="#3a3340" font-weight="bold"')}
    <rect x="114" y="56" width="92" height="124" rx="8" fill="#fff"/>${['Ref LQ-0412.', 'Dropout between', 'tracks. Come at', '23:00 and stay', 'SHOP FLOOR during', 'the test. Thanks —', 'M. Quinn /', 'production'].map((l, i) => t(160, 72 + i * 13, 8, l, `fill="${i === 4 ? '#c8243e' : '#3a3340'}"${i === 4 ? ' font-weight="bold"' : ''}`)).join('')}${t(160, 200, 7, 'from: production (no name)', 'fill="#8a6a4a"')}`),
  workorder: paper('WORK ORDER BOOK · carbon', [['LQ-0412 · audio dropout', null, true], ['listening room'], ['Technician: Theo Bramley'], ['KEEP TECH ON THE', '#c8243e', true], ['SHOP FLOOR (TEST)', '#c8243e', true], ['Issued from:'], ['MANAGEMENT LOGIN · A. Hale', null, true]], 'same ref as Theo’s phone', true),
  sleeve: sleeveSides[1],
  sync: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#10141c"/><image href="${syncSeq.a.frames[2]}" x="10" y="20" width="148" height="93"/><image href="${syncSeq.b.frames[2]}" x="162" y="20" width="148" height="93"/>
    ${t(84, 130, 10, 'café · “23:46:05”')}${t(236, 130, 10, 'memo · 23:42:05')}${t(160, 170, 13, 'ONE SILENCE · ONE RATTLE', 'fill="#ffd28a" font-weight="bold"')}${t(160, 196, 10, 'Theo on the shop floor · someone in the corridor')}`),
  emptycase: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#2a2430"/><rect x="50" y="40" width="220" height="140" rx="10" fill="#141418"/><rect x="62" y="52" width="196" height="116" rx="6" fill="#3a3a44"/>
    <rect x="86" y="74" width="90" height="60" rx="4" fill="#1c1c22"/><rect x="196" y="88" width="40" height="16" rx="3" fill="#1c1c22"/>${t(160, 158, 8, 'AFTER THE RAIN · final masters · DO NOT REMOVE', 'fill="#ffd9a0"')}
    ${t(160, 216, 11, 'two neat empty shapes')}`),
  receipt: paper('DISPATCH RECEIPT', [['Parcel CX-27', null, true], ['contents:'], ['“replacement audio cables”', '#8a3a2a', true], ['to: Northline Distribution'], ['demo suite'], ['AWAITING COLLECTION', '#c8243e', true], ['cabinet 3']], 'found by the service exit'),
  parcel: parcelSides.open,
  booking: paper('DISPATCH CONFIRMATION', [['CX-27 · booked 23:48', null, true], ['sender:'], ['MANAGEMENT LOGIN · A. Hale', '#c8243e', true], ['collection 10:30'], ['“handle discreetly,'], ['artist not to be copied in”', '#8a3a2a', true]], 'back-office printer copy'),
  servicecam: corridor(2),
  recap: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#1a1622"/><rect x="24" y="16" width="120" height="208" rx="16" fill="#2a2234"/><rect x="32" y="32" width="104" height="176" rx="8" fill="${PLUM}"/>${t(84, 54, 8, 'YOUR YEAR IN MUSIC', 'fill="#fff" font-weight="bold"')}${t(84, 96, 9, 'audio twin', 'fill="#f6dff0"')}${t(84, 116, 11, 'theo.b', 'fill="#fff" font-weight="bold"')}${t(84, 146, 16, '97%', 'fill="#ffd9a0" font-weight="bold"')}${t(84, 196, 8, 'posted 08:15', 'fill="#ffd9a0"')}
    <rect x="160" y="16" width="140" height="208" rx="16" fill="#1f2433"/><rect x="168" y="32" width="124" height="176" rx="8" fill="#f6efe2"/>${t(230, 52, 8, 'theo.b', 'fill="#3a3340" font-weight="bold"')}
    <rect x="174" y="62" width="112" height="40" rx="8" fill="#fff"/>${t(230, 78, 7, '08:22 Apparently we have', 'fill="#3a3340"')}${t(230, 92, 7, 'identical taste. Sorry.', 'fill="#3a3340"')}
    <rect x="174" y="110" width="112" height="40" rx="8" fill="#fff"/>${t(230, 126, 7, '08:24 I heard your preview', 'fill="#3a3340"')}${t(230, 140, 7, 'at the shop last night!', 'fill="#3a3340"')}${t(230, 190, 8, 'the morning after', 'fill="#c8243e" font-weight="bold"')}`),
};
