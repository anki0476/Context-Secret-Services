// Case 007 evidence artwork: original local SVGs. Jaxon, Lucinda and Dr Halden are original designs; nothing here
// resembles any game character. The body is only ever shown covered.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#dfe8e6"'} ${extra}>${v}</text>`;
const SCRUBS = '#9fd8c8', OWN = '#5b6478', SKIN = '#d9a77e';
// A small standing figure: clothes colour, optional lab coat, optional "sitting up" pose.
const man = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${o.sit ? `<rect x="-22" y="20" width="44" height="14" rx="5" fill="${o.cloth || SCRUBS}"/><rect x="-14" y="-14" width="28" height="36" rx="8" fill="${o.cloth || SCRUBS}"/>` : `<rect x="-14" y="-14" width="28" height="44" rx="8" fill="${o.cloth || OWN}"/><rect x="-12" y="28" width="10" height="26" fill="${o.legs || (o.cloth === SCRUBS ? SCRUBS : '#34407a')}"/><rect x="2" y="28" width="10" height="26" fill="${o.legs || (o.cloth === SCRUBS ? SCRUBS : '#34407a')}"/>`}
  ${o.coat ? '<path d="M-17 -12h34l4 48h-42z" fill="#f2f2ee" opacity=".95"/>' : ''}
  <circle cx="0" cy="-26" r="13" fill="${o.skin || SKIN}"/><path d="M-13 -30q13-14 26 0" fill="${o.hair || '#2a1f1c'}"/>
  ${o.glasses ? '<circle cx="-5" cy="-26" r="4" fill="none" stroke="#2a2d3c" stroke-width="1.5"/><circle cx="5" cy="-26" r="4" fill="none" stroke="#2a2d3c" stroke-width="1.5"/>' : ''}
  ${o.torch ? '<rect x="14" y="0" width="16" height="6" rx="2" fill="#c4ccd4"/><path d="M30 3l40-14v28z" fill="#fff6c8" opacity=".35"/>' : ''}</g>`;
const bar = (time, label, color = '#ff8a8a') => `<rect x="0" y="178" width="320" height="22" fill="#0f1218"/>${t(52, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(228, 193, 10, label, `fill="${color}"`)}`;

// ---- The split screen: yard camera (clock right) and chamber-room camera (clock 9 minutes slow) ----------------
const yard = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#1c2430"/><rect y="120" width="320" height="58" fill="#2c3440"/>
  <rect x="30" y="40" width="70" height="90" fill="#3a4250"/><rect x="40" y="52" width="50" height="16" fill="#b9f0e0" opacity=".6"/>${t(65, 64, 7, 'RECOVERY · RETURN', 'fill="#123"')}
  <rect x="200" y="80" width="110" height="60" rx="8" fill="#e8ecef"/><rect x="290" y="92" width="18" height="22" fill="#6f86b8"/><circle cx="222" cy="142" r="10" fill="#111"/><circle cx="288" cy="142" r="10" fill="#111"/>
  ${k === 2 ? '<rect width="320" height="178" fill="#ffb347" opacity=".22"/>' + t(160, 30, 12, '♪ HOOOONK (pump cycle)', 'fill="#ffd28a" font-weight="bold"') : ''}
  ${k < 4 ? man([70, 110, 160, 196][k], 120, 0.9, {cloth: OWN}) + man([94, 134, 184, 220][k], 118, 0.95, {cloth: '#24304a', hair: '#24304a'}) : ''}
  ${bar(time, 'YARD CAM · clock synced', '#9fe8c8')}`);
const room = (k, time) => svg(320, 200, `<rect width="320" height="200" fill="#1e2a2c"/><rect y="120" width="320" height="58" fill="#2a3a3a"/>
  <rect x="34" y="34" width="50" height="100" rx="24" fill="#bff4ff" opacity=".35"/><rect x="34" y="34" width="50" height="100" rx="24" fill="none" stroke="#9fd8c8" stroke-width="3"/>
  <rect x="140" y="122" width="130" height="22" rx="4" fill="#5a6470"/>
  ${k === 2 ? '<rect width="320" height="178" fill="#ff5a5a" opacity=".2"/>' + t(160, 30, 12, '♪ HOOOONK (pump cycle)', 'fill="#ffb0b0" font-weight="bold"') : ''}
  ${k === 0 ? '<rect x="150" y="108" width="110" height="16" rx="7" fill="' + SCRUBS + '"/><circle cx="150" cy="114" r="10" fill="' + SKIN + '"/>' : ''}
  ${k === 1 || k === 2 ? man(170, 112, 0.9, {cloth: SCRUBS, sit: true}) : ''}${k === 3 ? man(110, 116, 0.9, {cloth: SCRUBS}) : ''}${k === 4 ? man(290, 116, 0.9, {cloth: SCRUBS}) : ''}
  ${bar(time, 'CHAMBER CAM · clock 9 min slow?', '#ffb0b0')}`);
export const syncSeq = {
  a: {frames: [0, 1, 2, 3, 4].map(k => yard(k, ['23:48:20', '23:49:10', '23:50:00', '23:50:40', '23:51:30'][k])), notes: ['Jaxon, in his own clothes, is led out of Recovery and Return.', 'He’s walked across the yard, unsteady, a guard at his elbow.', 'The pump-cycle horn: the yard lamp flashes amber.', 'He’s helped into the transport.', 'The transport pulls away toward the gate.']},
  b: {frames: [0, 1, 2, 3, 4].map(k => room(k, ['23:39:20', '23:40:10', '23:41:00', '23:41:40', '23:42:30'][k])), notes: ['Jaxon, in scrubs, lies on the recovery platform.', 'He stirs and sits up.', 'The pump-cycle horn: the room flashes red.', 'He stands and looks at the glass.', 'He walks off camera, toward door C-2.']},
};

// ---- Corridor camera (its own recorder) ----------------------------------------------------------------------
const corridor = k => svg(320, 200, `<rect width="320" height="200" fill="#161c24"/><rect x="0" y="20" width="320" height="100" fill="#2c3a44"/><rect x="40" y="36" width="240" height="70" fill="#9fd8c8" opacity=".18"/>
  <rect x="60" y="112" width="200" height="30" rx="4" fill="#3a4250"/><circle cx="230" cy="122" r="7" fill="${k < 3 ? '#ff4a4a' : '#ff4a4a'}" opacity="${k === 1 ? 1 : 0.7}"/>${t(230, 150, 8, 'C-2 RELEASE', 'fill="#ffb0b0"')}
  <rect x="120" y="116" width="34" height="14" rx="3" fill="${k === 1 ? '#ffd46c' : '#6f7a8c'}"/>${t(137, 126, 8, 'HOLD', 'fill="#111"')}
  ${k < 2 ? man(138, 92, 0.95, {coat: true, glasses: true, cloth: '#e8ecef', hair: '#8a8f99', skin: '#e8c4a4'}) : ''}${k === 1 ? '<path d="M150 100l-12 18" stroke="#e8c4a4" stroke-width="6" stroke-linecap="round"/>' : ''}
  ${k === 2 ? man(296, 92, 0.95, {coat: true, glasses: true, cloth: '#e8ecef', hair: '#8a8f99', skin: '#e8c4a4'}) : ''}
  ${bar(['00:14:15', '00:14:31', '00:16:05'][k], 'CORRIDOR CAM · own recorder', '#9fe8c8')}`);
export const sequences = {
  corridorcam: {frames: [0, 1, 2].map(corridor), times: ['00:14:15', '00:14:31', '00:16:05'], notes: ['The release light for door C-2 starts flashing on console 1. Dr Halden is at the window.', 'He presses HOLD. The light keeps flashing.', 'He walks out of frame. The light is still flashing.']},
};

// ---- The damaged tape -----------------------------------------------------------------------------------------
const tape = (k, label) => svg(320, 200, `<rect width="320" height="200" rx="14" fill="#1c1f26"/><rect x="40" y="30" width="240" height="110" rx="10" fill="#3a3f4c"/><rect x="60" y="48" width="200" height="40" rx="6" fill="#e8dcc6"/>
  <circle cx="110" cy="68" r="14" fill="#1c1f26"/><circle cx="210" cy="68" r="14" fill="#1c1f26"/>${k === 1 ? '<path d="M120 96q20 20 40 0t40 0" stroke="#8a5a3a" stroke-width="4" fill="none"/>' + t(160, 128, 10, 'crumpled tape', 'fill="#ffb0b0"') : ''}
  <path d="M30 170${Array.from({length: 26}, (_, i) => ` l10 ${k === 1 ? (i % 2 ? 1 : -1) : (i % 2 ? 1 : -1) * (6 + (i * 7) % 18)}`).join('')}" stroke="${k === 1 ? '#5a6470' : '#9fe8c8'}" stroke-width="2" fill="none"/>${t(160, 194, 10, label, 'fill="#fff"')}`);
export const tapeSeq = {frames: [tape(0, '00:01 · first section'), tape(1, '00:02 · damaged'), tape(2, '00:03 · after the damage'), tape(3, '00:05 · last section')],
  marks: ['Start', 'Damaged', 'Wind on', 'End'],
  notes: ['A man breathing hard, a door clicking shut. “Hello? Is anyone… Dr Halden?” No answer.', 'Only hiss and a chewed-up squeal. Wind past the damage.', '“It worked. There’s another me.” A long pause. “They said I’d be leaving too.”', 'Paper turning. “R-four, R-five… all of them say RETAINED.” Then, quieter: “I need to tell him.”']};

// ---- Scene art for the reveal ------------------------------------------------------------------------------------
export const sceneArt = {
  form: svg(480, 310, `<rect width="480" height="310" fill="#e9eef1"/><rect x="70" y="20" width="340" height="270" rx="6" fill="#fffdf6" stroke="#c9c2b8"/>${t(240, 52, 14, 'SERVICE FORM · STUDY 7', 'fill="#3a3340" font-weight="bold"')}
    ${t(240, 92, 12, 'Subject: J. (source / returned)', 'fill="#3a3340"')}${t(240, 122, 12, 'Status: DUPLICATE CREATED SUCCESSFULLY', 'fill="#2f7f7a" font-weight="bold"')}
    ${t(240, 152, 12, 'Customer complaint: CLOSED', 'fill="#c8243e" font-weight="bold"')}${t(240, 182, 11, 'Action: none required', 'fill="#3a3340"')}
    <rect x="300" y="210" width="90" height="40" rx="4" fill="none" stroke="#c8243e" stroke-width="3" transform="rotate(-8 345 230)"/>${t(345, 236, 13, 'VOID', 'fill="#c8243e" font-weight="bold" transform="rotate(-8 345 230)"')}`),
  retrieval: svg(480, 310, `<rect width="480" height="310" fill="#10161c"/><rect x="60" y="40" width="360" height="230" rx="12" fill="#1c2a30" stroke="#9fd8c8" stroke-width="2"/>
    ${t(240, 90, 14, 'RETURNED SUBJECT LOCATED', 'fill="#9fe8c8" font-weight="bold"')}${t(240, 120, 13, 'AUTHORIZE RETRIEVAL?', 'fill="#dfe8e6"')}
    <rect x="150" y="150" width="180" height="40" rx="8" fill="#c8243e"/>${t(240, 176, 14, 'CANCELLED', 'fill="#fff" font-weight="bold"')}${t(240, 230, 11, 'by order of Context Secret Services', 'fill="#9fb0b4"')}`),
};

// ---- Evidence card art ---------------------------------------------------------------------------------------------
const screen = (lines, foot) => svg(320, 240, `<rect width="320" height="240" rx="14" fill="#10161c"/><rect x="20" y="20" width="280" height="170" rx="8" fill="#13262a" stroke="#2f7f7a" stroke-width="2"/>
  ${lines.map((l, i) => t(160, 52 + i * 24, 11, l[0], `fill="${l[1] || '#9fe8c8'}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${t(160, 216, 11, foot, 'fill="#dfe8e6"')}`);
const paper = (title, lines, foot) => svg(320, 260, `<rect width="320" height="260" rx="14" fill="#e6e2ea"/><rect x="40" y="16" width="240" height="228" rx="4" fill="#fffdf6"/>${t(160, 44, 12, title, 'fill="#3a3340" font-weight="bold"')}
  ${lines.map((l, i) => t(160, 74 + i * 22, 10, l[0], `fill="${l[1] || '#3a3340'}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${foot ? t(160, 234, 10, foot, 'fill="#8a6a4a"') : ''}`);
export const evidenceArtwork = {
  status: screen([['CHAMBER 1 · CYCLE COMPLETE'], ['23:41 SUBJECT RETURNED', '#9fe8c8', true], ['23:41 SOURCE SUBJECT RETAINED', '#ffb0b0', true], ['door seal: open']], 'the line the chamber door was hiding'),
  sync: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#10161c"/><image href="${syncSeq.a.frames[2]}" x="10" y="20" width="148" height="93"/><image href="${syncSeq.b.frames[2]}" x="162" y="20" width="148" height="93"/>
    ${t(84, 130, 10, 'yard · 23:50:00')}${t(236, 130, 10, 'chamber · “23:41:00”')}${t(160, 170, 13, 'ONE HORN · TWO JAXONS', 'fill="#ffd28a" font-weight="bold"')}${t(160, 196, 10, 'the clocks lie; the horn doesn’t')}`),
  gatelog: screen([['GATE 1 · VEHICLE LOG'], ['23:52 TRANSPORT OUT · 1 PAX', '#9fe8c8', true], ['TRACKER 00:14 · river road (2.3 km)', '#ffd28a'], ['TRACKER 00:31 · stop, Harbor St']], 'away from the annex at 00:14'),
  recorder: tape(2, '“It worked. There’s another me.”'),
  ledger: paper('WATER QUALITY SAMPLES (?)', [['R-01  intake · return · RETAINED'], ['R-02  intake · return · RETAINED'], ['R-03  intake · return · RETAINED'], ['R-04  intake · return · RETAINED'], ['R-05  intake · return · RETAINED'], ['J     intake · return · …', '#c8243e', true]], 'signed R. Halden'),
  phones: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#e9eef1"/><rect x="24" y="20" width="120" height="196" rx="16" fill="#1f2433"/><rect x="32" y="36" width="104" height="160" rx="8" fill="#f6efe2"/>${t(84, 56, 9, 'JAXON · inbox 07:00', 'fill="#3a3340" font-weight="bold"')}<rect x="38" y="66" width="92" height="74" rx="8" fill="#fff"/>${t(84, 88, 8, 'If you’re reading', 'fill="#3a3340"')}${t(84, 102, 8, 'this at home, go', 'fill="#3a3340"')}${t(84, 116, 8, 'back. Someone is', 'fill="#3a3340"')}${t(84, 130, 8, 'still down there. —J', 'fill="#3a3340"')}
    <rect x="176" y="20" width="120" height="196" rx="16" fill="#3a4250"/><rect x="184" y="36" width="104" height="160" rx="8" fill="#e8f4f0"/>${t(236, 56, 9, 'STUDY DEVICE 07', 'fill="#2f7f7a" font-weight="bold"')}${t(236, 82, 8, 'scheduled outbox', 'fill="#3a3340"')}${t(236, 104, 9, 'composed 00:07', 'fill="#c8243e" font-weight="bold"')}${t(236, 122, 9, 'deliver 07:00', 'fill="#3a3340"')}${t(236, 140, 9, 'to: Jaxon (own no.)', 'fill="#3a3340"')}
    <path d="M144 118h32" stroke="#2f7f7a" stroke-width="3" stroke-dasharray="5 4"/>${t(160, 232, 10, 'paired: the same message', 'fill="#3a3340"')}`),
  report: paper('INCIDENT REPORT · STUDY 7', [['Source subject did not survive'], ['the procedure.'], ['Time of death: 23:41', '#c8243e', true], ['No staff action required.'], [''], ['— R. Halden, Director']], 'ready to send'),
  doorlog: screen([['DOOR C-2 · SECTION C'], ['00:14:12 RELEASE REQUESTED (inside)', '#ffd28a'], ['00:14:20 EMERGENCY · CHLORINE', '#ffb0b0', true], ['00:14:31 MANUAL HOLD · CONSOLE 1', '#ffb0b0', true], ['00:21:40 HOLD RELEASED']], 'someone kept it shut'),
  corridorcam: corridor(1),
  incident: screen([['CITY WATER · ALARM LOG (read-only)'], ['00:14 CHLORINE ALARM · SECTOR C', '#ffb0b0', true], ['EVAC DOOR C-2 NOT OPENED', '#ffb0b0'], ['REASON: MANUAL HOLD', '#ffd28a', true], ['00:22 VENTILATION RESTORED']], 'nobody in the building can edit this'),
};
