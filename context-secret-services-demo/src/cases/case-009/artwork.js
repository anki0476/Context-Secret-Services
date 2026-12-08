// Case 004 (The Last Safe) evidence artwork: original local SVGs. Ashgrove Labs, its people, the AI's action
// history and every log are invented for this story. Nothing here depicts a real product or a real security system.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#e8eef4"'} ${extra}>${v}</text>`;
const tl = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#cfe4f4"'} ${extra}>${v}</text>`;
const SKIN = '#b7835c', ANIKA = '#3f8a5a', GIDEON = '#2a3a5c', AMBER = '#ffb347', GREEN = '#5ce08a', RED = '#ff7a7a', INK = '#2a3340';
// A small standing figure.
const person = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o.ghost ? 0.5 : 1}">
  <rect x="-14" y="-14" width="28" height="44" rx="8" fill="${o.cloth || ANIKA}"/><rect x="-12" y="28" width="10" height="26" fill="${o.legs || '#22283a'}"/><rect x="2" y="28" width="10" height="26" fill="${o.legs || '#22283a'}"/>
  ${o.tie ? '<path d="M-2 -12h4l2 18-4 5-4-5z" fill="#c8ccd4"/>' : ''}
  <circle cx="0" cy="-26" r="13" fill="${o.skin || SKIN}"/><path d="M-13 -30q13-14 26 0" fill="${o.hair || '#1c1416'}"/>
  ${o.drive ? `<rect x="10" y="2" width="18" height="12" rx="2" fill="#16181d"/><circle cx="24" cy="6" r="2" fill="${AMBER}"/>` : ''}
  ${o.pouch ? '<rect x="10" y="2" width="22" height="16" rx="3" fill="#8a929e"/><path d="M12 6h18" stroke="#c9c2b8" stroke-width="2"/>' : ''}</g>`;
const bar = (time, label, color = '#9fe8c8') => `<rect x="0" y="178" width="320" height="22" fill="#0b0e14"/>${t(52, 193, 11, time, 'fill="#fff" font-weight="bold"')}${t(214, 193, 10, label, `fill="${color}"`)}`;
const screen = (lines, foot, bg = '#0f1b26', edge = '#3f6a8a') => svg(320, 240, `<rect width="320" height="240" rx="14" fill="#0b0f16"/><rect x="18" y="18" width="284" height="176" rx="8" fill="${bg}" stroke="${edge}" stroke-width="2"/>
  ${lines.map((l, i) => tl(32, 44 + i * 21, 10.5, l[0], `fill="${l[1] || '#cfe4f4'}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${t(160, 220, 11, foot, 'fill="#e8eef4"')}`);
const paper = (title, lines, foot) => svg(320, 260, `<rect width="320" height="260" rx="14" fill="#e3e6ea"/><rect x="40" y="16" width="240" height="228" rx="4" fill="#fffdf6"/>${t(160, 44, 12, title, `fill="${INK}" font-weight="bold"`)}
  ${lines.map((l, i) => t(160, 74 + i * 22, 10, l[0], `fill="${l[1] || INK}"${l[2] ? ' font-weight="bold"' : ''}`)).join('')}${foot ? t(160, 234, 10, foot, 'fill="#6a7a8a"') : ''}`);

// ---- The two drives: the acquisition drive (square, no light) and the diagnostic cartridge (amber, clipped) -----
export const drive = (kind, caption) => svg(320, 220, `<rect width="320" height="220" fill="#151a22"/>
  ${kind === 'aq' ? `<rect x="100" y="50" width="120" height="80" rx="3" fill="#121418" stroke="#3a4250" stroke-width="2"/>${t(160, 96, 10, 'AQ-01', 'fill="#8a96a6"')}`
    : `<path d="M100 50h104l16 16v64H100z" fill="#16181d" stroke="#3a4250" stroke-width="2"/><circle cx="200" cy="66" r="6" fill="${AMBER}"/><circle cx="200" cy="66" r="11" fill="${AMBER}" opacity=".25"/>${t(152, 96, 10, 'DX-114', 'fill="#8a96a6"')}`}
  ${t(160, 160, 11, kind === 'aq' ? 'square corners · no lights' : 'clipped corner · amber light', `fill="${kind === 'aq' ? '#cfe4f4' : AMBER}" font-weight="bold"`)}${t(160, 196, 10, caption)}`);

// ---- The AI's action history (demonstration terminal) ------------------------------------------------------------
const actionFrame = k => svg(320, 200, `<rect width="320" height="200" fill="#0b0f16"/><rect x="12" y="10" width="296" height="160" rx="6" fill="#0f1b26" stroke="#3f6a8a"/>
  ${tl(24, 30, 9, 'ACTION HISTORY · demo agent · training archive', 'fill="#7fa8c8"')}
  ${[['21:15:40  try ordinary access ........ REJECTED', RED], ['21:16:12  read attachment DIAG-0419', '#ffd28a'], ['21:17:02  recovery credential RC-7F3 .. ACCEPTED', GREEN], ['21:17:05  ARCHIVE UNLOCKED', GREEN]].map(([l, c], i) => i <= k ? tl(24, 54 + i * 18, 9.5, l, `fill="${c}"${i === k ? ' font-weight="bold"' : ''}`) : '').join('')}
  ${k === 1 ? `<rect x="24" y="112" width="272" height="50" rx="4" fill="#16242f"/>${tl(30, 126, 8.5, '35 retry=3  36 timeout=30s', 'fill="#8aa4b8"')}${tl(30, 140, 8.5, '37 recovery: RC-7F3-9Q2K-77AD', 'fill="#ffd28a" font-weight="bold"')}${tl(30, 154, 8.5, '38 log level=info', 'fill="#8aa4b8"')}` : ''}
  ${k === 2 ? `${tl(24, 128, 9, 'credential id RC-7F3 = line 37 of DIAG-0419', 'fill="#ffd28a"')}${tl(24, 146, 9, 'route: RECOVERY (pre-existing)', 'fill="#cfe4f4"')}` : ''}
  ${k === 3 ? `${tl(24, 132, 10, '“The lock was never the difficult part.”', 'fill="#e8eef4"')}${tl(24, 150, 8.5, 'generated 21:17:09 · after the recovery login', 'fill="#8aa4b8"')}` : ''}
  ${bar(['21:15:40', '21:16:12', '21:17:02', '21:17:05'][k], 'DEMO TERMINAL · action log', '#9fd0ff')}`);

// ---- Tess's photo burst --------------------------------------------------------------------------------------------
const burstFrame = k => svg(320, 200, `<rect width="320" height="200" fill="#20262e"/>
  <path d="M10 22q60-10 120 0v80q-60 8-120 0z" fill="#0d1a14" stroke="#2a3a34" stroke-width="3"/>${t(70, 58, 11, 'ARCHIVE', `fill="${GREEN}" font-weight="bold"`)}${t(70, 74, 11, 'UNLOCKED', `fill="${GREEN}" font-weight="bold"`)}
  <rect x="150" y="10" width="4" height="168" fill="#9fb8c8" opacity=".5"/>
  <rect x="190" y="40" width="70" height="120" rx="4" fill="#1a1d24" stroke="#4a5262"/><rect x="196" y="50" width="58" height="34" fill="#2a3040"/><rect x="200" y="58" width="50" height="18" rx="4" fill="#4a3a52"/>
  <path d="M260 40l26 10v100l-26 10z" fill="#9fb8c8" opacity=".35"/>
  ${k < 3 ? person(176 + k * 4, 118, 1.0, {drive: true}) : ''}
  ${k === 3 ? `<rect x="60" y="20" width="200" height="150" fill="#14181f" stroke="#ffd28a" stroke-width="2"/><path d="M110 60h84l22 22v58H110z" fill="#16181d" stroke="#4a5262" stroke-width="2"/><circle cx="196" cy="80" r="7" fill="${AMBER}"/><circle cx="196" cy="80" r="14" fill="${AMBER}" opacity=".3"/>${t(150, 108, 10, 'DX-114', 'fill="#8a96a6"')}
    ${t(160, 158, 10, 'enlarged · amber light · clipped corner', `fill="${AMBER}"`)}` : ''}
  ${bar(['21:17:29.6', '21:17:30.1', '21:17:30.5', 'frame 14 · zoom'][k], ['TESS · frame 13', 'TESS · frame 14 (viral)', 'TESS · frame 15', 'TESS · frame 14'][k], '#ffd28a')}`);

// ---- Tess's pre-show recording: the glass partition behind the stage --------------------------------------------
const reflFrame = k => svg(320, 200, `<rect width="320" height="200" fill="#1c2129"/><rect x="0" y="120" width="320" height="58" fill="#2a3038"/>
  <rect x="20" y="96" width="140" height="26" fill="#6a4a32"/>${person(80, 70, 0.8, {})}${t(80, 140, 8, k === 0 ? '“one, two… sound check”' : '', 'fill="#c8d4e0"')}
  <rect x="190" y="14" width="120" height="150" fill="#9fc0d8" opacity=".14" stroke="#9fc0d8" stroke-opacity=".4"/>${t(250, 28, 8, 'glass partition', 'fill="#9fc0d8"')}
  <rect x="232" y="54" width="34" height="70" rx="2" fill="#2a2f38" opacity=".7"/>${t(249, 136, 7, 'cabinet B (reflected)', 'fill="#9fc0d8"')}
  ${k === 1 ? person(222, 98, 0.62, {cloth: GIDEON, tie: true, hair: '#4a3a2a', ghost: true}) : ''}
  ${k === 2 ? person(296, 98, 0.62, {cloth: GIDEON, tie: true, hair: '#4a3a2a', ghost: true, pouch: true}) + t(250, 152, 8, '→ service corridor', 'fill="#ffd28a"') : ''}
  ${bar(['20:51:40', '20:52:18', '20:55:02'][k], 'TESS · pre-show light check', '#ffd28a')}`);

export const sequences = {
  actions: {frames: [0, 1, 2, 3].map(actionFrame), times: ['21:15:40', '21:16:12', '21:17:02', '21:17:05'],
    notes: ['The AI tries an ordinary login. The archive rejects it.', 'It reads an attachment, DIAG-0419: troubleshooting notes. Line 37 is a recovery password.', 'It logs in with recovery credential RC-7F3, the one from line 37. Accepted.', 'ARCHIVE UNLOCKED. The spooky message is written four seconds later, after an ordinary recovery login.']},
  burst: {frames: [0, 1, 2, 3].map(burstFrame), times: ['13', '14', '15', 'Zoom'],
    notes: ['Frame 13: Anika steps up to the open cabinet. Something small and black in her hand.', 'Frame 14, the one everyone shared: the screen, the open cabinet, Anika holding “the drive”.', 'Frame 15: she turns. A tiny orange dot on the device.', 'Frame 14, enlarged: an amber status light and a clipped corner. The acquisition drive has neither.']},
  reflection: {frames: [0, 1, 2].map(reflFrame), times: ['20:51:40', '20:52:18', '20:55:02'],
    notes: ['Anika on stage, doing the sound check. Look past her, at the glass.', 'In the glass: Gideon at cabinet B, while Anika is still on stage. You can’t see what’s inside.', 'Gideon again, walking toward the service corridor with a small grey pouch.']},
};

// ---- The cable routes (trace beat) -------------------------------------------------------------------------------
export const routeArt = which => svg(320, 220, `<rect width="320" height="220" fill="#151a22"/>
  <rect x="20" y="24" width="80" height="46" rx="4" fill="#0d1a14" stroke="#2a3a34"/>${t(60, 52, 8, 'SCREEN', `fill="${GREEN}"`)}
  <rect x="220" y="24" width="80" height="46" rx="4" fill="#1a1d24" stroke="#4a5262"/>${t(260, 52, 8, 'CABINET B', 'fill="#cfe4f4"')}
  <rect x="20" y="140" width="80" height="40" rx="4" fill="#1e2a36"/>${t(60, 164, 8, 'DEMO SERVER', 'fill="#9fd0ff"')}
  <rect x="220" y="140" width="80" height="40" rx="4" fill="#2a2230"/>${t(260, 158, 8, 'ACCESS', 'fill="#ffb0c0"')}${t(260, 170, 8, 'CONTROLLER', 'fill="#ffb0c0"')}
  ${which === 'screen' || which === 'both' ? `<path d="M60 70v35h0v35" stroke="#9fd0ff" stroke-width="4" fill="none"/>${t(108, 112, 8, 'via presentation PC', 'fill="#9fd0ff"')}` : ''}
  ${which === 'cabinet' || which === 'both' ? `<path d="M260 70v70" stroke="#ffb0c0" stroke-width="4" fill="none"/>${t(214, 112, 8, 'own wiring', 'fill="#ffb0c0"')}` : ''}
  ${which === 'both' ? `<path d="M106 47h108" stroke="#ff5a5a" stroke-width="2" stroke-dasharray="5 5"/>${t(160, 40, 9, 'no link', 'fill="#ff7a7a" font-weight="bold"')}` : ''}
  ${t(160, 206, 10, which === 'both' ? 'two systems, side by side' : which === 'none' ? 'the floor box: every cable in the hall' : 'following one cable…')}`);

// ---- The dispatch hatch (flag beat) --------------------------------------------------------------------------------
const pouchArt = open => svg(320, 240, `<rect width="320" height="240" rx="14" fill="#1c2028"/><rect x="34" y="26" width="252" height="166" rx="6" fill="#3a4250"/>${t(160, 48, 11, 'DISPATCH HATCH · tonight', 'fill="#ffd46c" font-weight="bold"')}
  ${open ? `<rect x="66" y="64" width="188" height="110" rx="10" fill="#8a929e"/><rect x="96" y="88" width="80" height="54" rx="3" fill="#121418" stroke="#3a4250" stroke-width="2"/>${t(136, 118, 9, 'AQ-01', 'fill="#8a96a6"')}${t(136, 132, 7, 'serial AQ-7731', 'fill="#8a96a6"')}
    <rect x="186" y="84" width="54" height="64" fill="#fffdf6" transform="rotate(4 213 116)"/>${t(213, 104, 6, 'WITNESSED', `fill="${INK}" font-weight="bold"`)}${t(213, 116, 6, 'INSPECTION', `fill="${INK}" font-weight="bold"`)}${t(213, 130, 6, 'F. Park', `fill="${INK}"`)}${t(213, 139, 6, 'T. Rowan', `fill="${INK}"`)}`
    : `${[['DP-1', 'returned samples · 2.1 kg', ''], ['DP-2', 'shredded paper · 4.0 kg', ''], ['DP-3', 'FAILED HARDWARE — SECURE DISPOSAL', 'AQ-01 · 0.3 kg']].map(([id, l, d], i) => `<rect x="52" y="${62 + i * 40}" width="216" height="32" rx="4" fill="${i === 2 ? '#7a8290' : '#5a6270'}"/>${tl(60, 82 + i * 40, 9, id, 'fill="#111" font-weight="bold"')}${tl(96, 78 + i * 40, 7.5, l, 'fill="#111"')}${d ? tl(96, 89 + i * 40, 7.5, 'device ' + d, 'fill="#7a1a1a" font-weight="bold"') : ''}`).join('')}`}
  ${t(160, 216, 11, open ? 'DP-3, held and opened under witnessed inspection' : 'secure collection: 22:15')}`);
export const pouchSides = {closed: pouchArt(false), open: pouchArt(true)};

// ---- Scene art for the reveal ------------------------------------------------------------------------------------
export const sceneArt = {
  diag: svg(480, 310, `<rect width="480" height="310" fill="#0b0f16"/><rect x="60" y="30" width="360" height="240" rx="8" fill="#0f1b26" stroke="#3f6a8a"/>${tl(80, 60, 12, 'DIAG-0419.txt · added 19:05', 'fill="#7fa8c8" font-weight="bold"')}${tl(80, 80, 10, 'from: DIRECTOR STATION', 'fill="#ffb0c0"')}
    ${['33 cache=warm', '34 sensors=ok', '35 retry=3', '36 timeout=30s'].map((l, i) => tl(80, 112 + i * 20, 11, l, 'fill="#8aa4b8"')).join('')}${tl(80, 192, 12, '37 recovery: RC-7F3-9Q2K-77AD', 'fill="#ffd28a" font-weight="bold"')}${tl(80, 212, 11, '38 log level=info', 'fill="#8aa4b8"')}
    ${t(240, 296, 11, 'A secret handed over, not a lock picked.', 'fill="#c8d4e0"')}`),
  cue: svg(480, 310, `<rect width="480" height="310" fill="#1c2129"/><rect x="90" y="24" width="300" height="262" rx="6" fill="#fffdf6"/>${t(240, 56, 14, 'RUN SHEET · PRESS NIGHT', `fill="${INK}" font-weight="bold"`)}
    ${[['12 · lights to stage', INK], ['13 · AI demo start', INK], ['14 · cartridge retrieval (Anika)', '#c8243e'], ['15 · reveal + Q&amp;A', INK]].map(([l, c], i) => t(240, 100 + i * 28, 13, l, `fill="${c}"`)).join('')}
    ${t(240, 216, 11, 'cue 14 sent 21:09', 'fill="#8a3a2a"')}${t(240, 232, 11, 'session DIRECTOR STATION · G. THORNE', 'fill="#8a3a2a"')}
    <rect x="300" y="240" width="84" height="34" rx="4" fill="none" stroke="#2f7f7a" stroke-width="3" transform="rotate(-6 342 257)"/>${t(342, 262, 12, 'EVIDENCE', 'fill="#2f7f7a" font-weight="bold" transform="rotate(-6 342 257)"')}`),
};

// ---- Evidence card art ---------------------------------------------------------------------------------------------
export const evidenceArtwork = {
  route: routeArt('both'),
  bypass: screen([['CABINET B · SENSOR PANEL', '#7fa8c8', true], ['door-position alert: BYPASSED', AMBER, true], ['since 18:40 · tech F. PARK'], ['reason: “sensor fault”'], ['LOCK: NORMAL', GREEN, true], ['entry: badge + PIN required', GREEN]], 'a quiet alarm, a working lock'),
  ticket: paper('REPAIR TICKET #2291', [['Monday 14:10', null, true], ['“Cab B door sensor reads'], ['OPEN when shut.”'], ['replacement delivered 17:55', '#2f6b6a', true], ['(still boxed on the bench)'], ['phone video, Mon: OPEN', '#8a3a2a'], ['flashing, door closed', '#8a3a2a']], 'a real fault, two days old'),
  actions: actionFrame(2),
  cabinet: svg(320, 240, `<rect width="320" height="240" rx="14" fill="#151a22"/><rect x="40" y="20" width="130" height="180" rx="4" fill="#1a1d24" stroke="#4a5262" stroke-width="2"/><path d="M170 20l34 14v152l-34 14z" fill="#9fc0d8" opacity=".3"/>
    <rect x="54" y="40" width="102" height="44" rx="4" fill="#3a2f42"/><rect x="66" y="48" width="78" height="28" rx="3" fill="#121418" opacity=".2" stroke="#8a7a9a" stroke-dasharray="4 3"/>${t(105, 98, 8, 'slot 1 · EMPTY', 'fill="#ffb0b0"')}
    <circle cx="80" cy="130" r="4" fill="#8a96a6"/>${t(105, 148, 7, 'hook · DX (temp)', 'fill="#cfe4f4"')}
    <rect x="212" y="40" width="92" height="120" rx="3" fill="#fffdf6"/>${t(258, 58, 8, 'INVENTORY', `fill="${INK}" font-weight="bold"`)}${t(258, 74, 7, 'AQ-01 · dossier', `fill="${INK}"`)}<rect x="230" y="84" width="56" height="34" rx="2" fill="#121418"/>${t(258, 132, 7, 'square · no lights', `fill="${INK}"`)}${t(258, 146, 7, 'AQ-7731', `fill="${INK}"`)}
    ${t(160, 222, 11, 'an empty slot and a description')}`),
  burst: burstFrame(3),
  dock: drive('dx', 'in the return dock · docked 21:24'),
  cue: screen([['PRESENTATION CONTROLLER', '#7fa8c8', true], ['cue 14 · delivered 21:09'], ['→ PRESENTER MONITOR'], ['“Retrieve the demonstration', '#ffd28a'], ['cartridge from cabinet B. Place', '#ffd28a'], ['it in the return dock…”', '#ffd28a'], ['session: DIRECTOR STATION · G. THORNE', RED, true]], 'the instruction that disappeared'),
  reflection: reflFrame(1),
  cablog: screen([['CABINET B · ACCESS LOG', '#7fa8c8', true], ['20:52:18  OPEN', GREEN, true], ['   badge G. THORNE (director)'], ['   + PIN · AUTHORISED', GREEN], ['21:17:21  OPEN (handle)'], ['   already unlocked'], ['no failed attempts tonight', AMBER]], 'nobody broke in'),
  pouch: pouchSides.open,
  booking: paper('DISPATCH BOOKING · DP-3', [['booked 21:31', null, true], ['by: G. THORNE', '#c8243e', true], ['“failed hardware,'], ['secure disposal”'], ['device: AQ-01', '#8a3a2a', true], ['collection 22:15'], ['corridor cam 20:56: drop-off', '#2f6b6a']], 'dispatch terminal copy'),
};
