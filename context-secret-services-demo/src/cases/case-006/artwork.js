// Case 006 evidence artwork: original local SVGs. Fan costumes are for Gloom, an original parody villain (oxblood cloak + ivory mask),
// not copies of any film costume; no actor likeness appears anywhere.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#3a3340"'} ${extra}>${v}</text>`;
const figure = (x, y, s = 1, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-26 10q26-14 52 0l10 70h-72z" fill="${o.cloak || '#5c1f2b'}"/>${o.hem ? '<path d="M-36 80l18-10 20 10 18-14 16 14" fill="#3b2a3a"/>' : ''}
  <circle cx="0" cy="-8" r="${o.mask === false ? 15 : 17}" fill="${o.mask === false ? (o.skin || '#e6bd98') : '#efe6d4'}"/>
  ${o.mask === false ? '<path d="M-15 -14q15-14 30 0" fill="#2a1f1c"/>' : `<rect x="-11" y="-12" width="8" height="3" fill="${o.eyes || '#1a1a1d'}"/><rect x="3" y="-12" width="8" height="3" fill="${o.eyes || '#1a1a1d'}"/>`}
  ${o.hood ? '<path d="M-20 -4q0-28 20-28t20 28q-4-20-20-20t-20 20z" fill="#5c1f2b"/>' : ''}
  ${o.plates ? '<ellipse cx="-24" cy="12" rx="12" ry="6" fill="#8a929c"/><ellipse cx="24" cy="12" rx="12" ry="6" fill="#8a929c"/>' : ''}
  ${o.patch ? '<rect x="4" y="24" width="14" height="12" fill="#3f6b3a" stroke="#fff4e4" stroke-dasharray="2 2"/>' : ''}
  ${o.fastener ? '<circle cx="8" cy="10" r="4" fill="none" stroke="#d7dde3" stroke-width="2.5"/>' : ''}
  ${o.case ? '<rect x="22" y="40" width="30" height="22" rx="3" fill="#c4ccd4" stroke="#6f7a8c" stroke-width="2"/><rect x="24" y="42" width="8" height="8" fill="#e8805f"/>' : ''}</g>`;

// Scrub sequences: the stage camera, the lobby CCTV, and the loading-bay camera.
const bar = (time, label, extra = '') => `<rect x="0" y="178" width="320" height="22" fill="#1f1a24"/>${t(46, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(232, 193, 10, label, 'fill="#ff8a8a"')}${extra}`;
const stage = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#3b2a3a"/><rect x="0" y="120" width="320" height="58" fill="#5a2b37"/><rect x="40" y="30" width="240" height="80" fill="#cfd5dc" opacity=".25"/>
  ${figure(120, 92, 0.9, {mask: false, plates: true})}${figure(200, 92, 0.9, {mask: false, patch: true, skin: '#e8c09a'})}
  ${k === 1 ? `<rect x="70" y="8" width="180" height="22" rx="6" fill="#fff4e4"/>${t(160, 24, 11, '♪ “Places in five, please.”', 'font-weight="bold"')}` : ''}${bar(time, 'STAGE CAM · rehearsal')}`);
const lobby = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#f1e6d2"/><rect x="0" y="0" width="320" height="90" fill="#2f7f7a"/><ellipse cx="110" cy="132" rx="60" ry="22" fill="#7a4a2a"/>
  ${k < 2 ? figure(150 + k * 20, 96, 0.9, {hood: true, fastener: true, hem: true}) : ''}${figure(k < 2 ? 200 + k * 20 : 250, 98, 0.85, {mask: false, cloak: '#2f7f7a', skin: '#8d5a3c'})}
  ${k === 1 ? `<rect x="40" y="10" width="240" height="22" rx="6" fill="#fff4e4"/>${t(160, 26, 11, '♪ (through the doors) “Places in five, please.”', 'font-weight="bold"')}` : ''}${bar(time, 'LOBBY CCTV · continuous')}`);
const bay = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#6a4a40"/><path d="M0 0h320v40H0z" fill="#5a3a30"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 54}" y="40" width="50" height="20" fill="#7a5448"/>`).join('')}
  <rect x="20" y="70" width="40" height="100" fill="#3a4a5c"/>${t(40, 66, 9, 'PASSAGE', 'fill="#ffd46c"')}<rect x="250" y="80" width="50" height="90" fill="#9aa3b8"/>${t(275, 76, 9, 'LOCKER', 'fill="#ffd46c"')}
  ${k === 0 ? figure(40, 110, 0.85, {hood: true, fastener: true, hem: true, case: true}) : ''}${k >= 1 ? figure(k === 1 ? 70 : 240, 110, 0.85, {mask: false, fastener: true, case: true}) : ''}
  ${bar(time, 'BAY CAM · one take')}`);
export const sequences = {
  rehearsal: {frames: [stage(0, '18:41:30'), stage(1, '18:42:05'), stage(0, '18:42:40')], times: ['18:41:30', '18:42:05', '18:42:40'], notes: ['Cal and Jonah run the masked entrance, masks in hand.', 'The stage manager calls “Places in five, please.” Both performers are onstage.', 'They reset to their marks. Neither leaves.']},
  foyer: {frames: [lobby(0, '18:41:50'), lobby(1, '18:42:05'), lobby(2, '18:42:30')], times: ['18:41:50', '18:42:05', '18:42:30'], notes: ['A hooded, masked figure waits at the ticket desk. Dana hurries over.', 'Through the auditorium doors, faintly: “Places in five, please.” The figure is here, at the desk.', 'Dana leads the figure to the staff door. Hem uneven, a silver fastener at the neck.']},
  loadcam: {frames: [bay(0, '18:51:10'), bay(1, '18:52:02'), bay(2, '18:53:15')], times: ['18:51:10', '18:52:02', '18:53:15'], notes: ['The masked figure enters the service passage, carrying the silver case.', 'Leon steps out of the same passage, unmasked, carrying the same case. Nobody else goes in or out.', 'He locks the case in the transit locker and walks back inside.']},
};

export const sceneArt = {
  message: svg(480, 310, `<rect width="480" height="310" fill="#e9eef1"/><rect x="140" y="20" width="200" height="270" rx="26" fill="#1f2433"/><rect x="152" y="44" width="176" height="222" rx="14" fill="#f6efe2"/>
    <rect x="162" y="60" width="150" height="46" rx="10" fill="#fff"/>${t(237, 80, 10, 'Your surprise guest has')}${t(237, 96, 10, 'arrived. No photos.')}
    <rect x="186" y="116" width="132" height="28" rx="10" fill="#2f7f7a"/>${t(252, 134, 10, 'Is it Murphy?? 😱', 'fill="#fff"')}
    <rect x="162" y="152" width="140" height="28" rx="10" fill="#fff"/>${t(232, 170, 10, 'Can’t say before the reveal')}
    <rect x="204" y="188" width="114" height="28" rx="10" fill="#2f7f7a"/>${t(261, 206, 10, 'Roberto then?!', 'fill="#fff"')}
    <rect x="162" y="224" width="80" height="28" rx="10" fill="#fff"/>${t(202, 242, 10, 'You’ll see.')}${t(240, 300, 12, '18:20 · the name came from Dana', 'font-weight="bold"')}`),
};

export const evidenceArtwork = {
  rehearsal: stage(1, '18:42:05'),
  foyer: lobby(1, '18:42:05'),
  loadcam: bay(1, '18:52:02'),
  eyes: svg(320, 240, `<rect width="320" height="240" rx="16" fill="#2b2735"/><circle cx="100" cy="110" r="50" fill="#d8dbe0"/><circle cx="100" cy="110" r="22" fill="#9aa0a8"/><circle cx="100" cy="110" r="9" fill="#1a1a1d"/>${t(100, 190, 12, 'warm light: grey', 'fill="#fff"')}
    <circle cx="220" cy="110" r="50" fill="#cfefff"/><circle cx="220" cy="110" r="22" fill="#8fd0ff"/><circle cx="220" cy="110" r="9" fill="#1a1a1d"/>${t(220, 190, 12, 'teal gel: pale blue', 'fill="#9fd8ff"')}`),
  costumes: svg(320, 240, `<rect width="320" height="240" rx="16" fill="#efe7da"/>${figure(70, 110, 1.2, {mask: false, plates: true})}${t(70, 225, 11, 'Cal: shoulder plate')}${figure(160, 110, 1.2, {mask: false, patch: true, skin: '#e8c09a'})}${t(160, 225, 11, 'Jonah: stitched repair')}${figure(250, 110, 1.2, {hood: true, fastener: true, hem: true})}${t(250, 225, 11, 'the frame', 'fill="#c8243e" font-weight="bold"')}`),
  cloak: svg(320, 240, `<rect width="320" height="240" rx="16" fill="#efe7da"/><path d="M60 40h200l20 170H40z" fill="#5c1f2b"/><path d="M150 40q10 20 0 40q-10 -20 0 -40" fill="#efe7da"/><circle cx="210" cy="60" r="12" fill="none" stroke="#d7dde3" stroke-width="5"/><path d="M160 60h38" stroke="#3a3340" stroke-width="2" stroke-dasharray="4 3"/><path d="M40 210l40-24 40 24 40-30 40 30 40-24" fill="#efe7da"/>${t(160, 232, 11, 'fresh tear at the collar · hem hacked short')}`),
  messages: sceneArt.message,
  avcase: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#e6e2ea"/><rect x="40" y="40" width="240" height="120" rx="8" fill="#5a3a2a"/><rect x="60" y="60" width="200" height="80" fill="#2a1f1c"/>${t(160, 106, 12, 'AV-4 · empty slot', 'fill="#ffd46c" font-weight="bold"')}
    <rect x="80" y="176" width="160" height="66" rx="6" fill="#fffaf0"/>${t(160, 198, 12, 'CHECKOUT · AV-4')}${t(160, 220, 13, 'L. Mercer · 18:05', 'fill="#3a6bd5" font-weight="bold"')}`),
  route: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#cfd9d4"/><rect x="30" y="30" width="110" height="90" rx="6" fill="#6f7a8c"/><rect x="40" y="40" width="90" height="70" fill="#9fb0b4"/><path d="M128 50l10 18-6 14" stroke="#5c1f2b" stroke-width="8"/>${t(85, 140, 11, 'hatch hinge: green fabric')}
    <ellipse cx="230" cy="190" rx="70" ry="30" fill="#f4f1ea"/><path d="M290 200C240 205 190 215 120 230" stroke="#6d7678" stroke-width="6" stroke-dasharray="10 6"/>${t(200, 248, 11, 'a wheel track through the powder')}`),
  locker: svg(320, 260, `<rect width="320" height="260" rx="16" fill="#e6e2ea"/><rect x="40" y="30" width="240" height="200" rx="8" fill="#9aa3b8"/><rect x="56" y="46" width="208" height="168" fill="#3a4250"/>
    <path d="M70 80h180l-10 120H80z" fill="#5c1f2b"/><rect x="100" y="110" width="120" height="70" rx="6" fill="#c4ccd4"/><rect x="104" y="114" width="20" height="16" fill="#e8805f"/>${t(160, 152, 11, 'AV-4 · ARCHIVE', 'fill="#3a3340" font-weight="bold"')}
    <rect x="200" y="20" width="90" height="26" rx="4" fill="#ffd46c"/>${t(245, 38, 10, 'COLLECT 20:30 · L.M.')}`),
};
