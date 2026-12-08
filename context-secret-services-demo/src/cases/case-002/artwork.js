// Case 004 (Round Seven, folder case-002) evidence artwork: original, local SVG illustrations, legible in the evidence card.
const svg = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
const t = (x, y, s, v, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${s}" ${/fill=/.test(extra) ? '' : 'fill="#3a3340"'} ${extra}>${v}</text>`;

export const evidenceArtwork = {
  // The finger from the trap: a real nail, and a prop shop's EAR sticker pressed on crooked.
  tag: svg(320, 300, `
    <rect width="320" height="300" rx="22" fill="#e9eef1"/>
    <rect x="40" y="40" width="240" height="210" rx="16" fill="#ffffff" fill-opacity=".55" stroke="#b9c6cf" stroke-width="3" stroke-dasharray="7 6"/>
    <g transform="rotate(-18 160 150)">
      <rect x="70" y="128" width="170" height="46" rx="23" fill="#c9b8a8"/>
      <ellipse cx="226" cy="151" rx="22" ry="20" fill="#d9c9ba"/>
      <rect x="206" y="138" width="22" height="26" rx="8" fill="#efe3d6"/>
      <path d="M118 132v40M150 131v42" stroke="#a89585" stroke-width="3" stroke-linecap="round"/>
      <rect x="62" y="132" width="20" height="38" rx="8" fill="#b4a090"/>
    </g>
    <g transform="rotate(8 200 210)">
      <rect x="150" y="186" width="130" height="62" rx="8" fill="#ffd46c" stroke="#8b6440" stroke-width="3"/>
      ${t(215, 207, 13, 'LOCKED IN PROP SHOP', 'font-weight="bold"')}${t(215, 224, 12, 'SILICONE EAR', 'fill="#c81e3d" font-weight="bold"')}${t(215, 241, 15, '$4.99', 'font-weight="bold"')}
    </g>`),
  // Dee's phone: the staff group chat.
  chat: svg(240, 400, `
    <rect x="10" y="6" width="220" height="388" rx="34" fill="#1f2a33"/>
    <rect x="22" y="38" width="196" height="328" rx="18" fill="#e9f3ee"/>
    <rect x="22" y="38" width="196" height="40" rx="18" fill="#c8e3d8"/>${t(120, 63, 13, 'LOCKED IN STAFF 🔒', 'font-weight="bold"')}${t(120, 28, 11, 'KAI · 23:52 FRI', 'fill="#fff" font-weight="bold"')}
    <rect x="34" y="92" width="150" height="62" rx="12" fill="#fff"/>${t(109, 112, 11, 'Me: ROUND 7 😈')}${t(109, 128, 11, 'check your')}${t(109, 144, 11, 'sink, Dee')}
    <rect x="34" y="164" width="140" height="44" rx="12" fill="#fff"/>${t(104, 184, 11, 'Sent from')}${t(104, 199, 11, 'this phone')}
    <rect x="58" y="222" width="150" height="80" rx="12" fill="#3aa8a2"/>${t(133, 244, 11, 'The games need', 'fill="#fff"')}${t(133, 260, 11, 'to stop.', 'fill="#fff"')}${t(133, 278, 11, "I'm trying to heal.", 'fill="#fff"')}
    ${t(170, 318, 10, 'Read 18:47', 'fill="#6b7f78"')}
    <rect x="34" y="330" width="120" height="26" rx="10" fill="#fff"/>${t(94, 347, 11, 'Mia: kai?? 😬')}`),
  // Hospital discharge sheet from the fridge.
  discharge: svg(300, 420, `
    <rect width="300" height="420" fill="#ffffff"/>
    <rect width="300" height="54" fill="#cfe7f4"/>${t(150, 34, 17, 'PALM HOLLOW GENERAL', 'font-weight="bold"')}
    ${t(150, 84, 15, 'DISCHARGE SUMMARY')}<path d="M26 100H274" stroke="#c9d5dc" stroke-dasharray="5 5"/>
    ${t(150, 134, 14, 'Patient: D. MARSH')}${t(150, 160, 14, 'Date: 14 days ago')}
    ${t(150, 200, 15, 'Distal radius fx (L)', 'font-weight="bold" fill="#c81e3d"')}${t(150, 226, 14, 'Cause: fall from ladder')}
    <rect x="34" y="250" width="232" height="74" rx="6" fill="#fff4d6" stroke="#e7c37a" stroke-width="2"/>
    ${t(150, 278, 15, 'CAST 6 WEEKS', 'font-weight="bold"')}${t(150, 304, 14, 'NO LIFTING · REST')}
    ${t(150, 360, 12, 'No stamp · no signature', 'fill="#c81e3d"')}<path d="M190 386c18-14 34 8 52-6" stroke="#3a6bd5" stroke-width="2" fill="none"/>`),
  // The Cherry Bomb dye box: never opened.
  dye: svg(300, 360, `
    <rect width="300" height="360" rx="20" fill="#f4e9ea"/>
    <path d="M70 70h160l10 220H60z" fill="#c81e3d"/><path d="M70 70h160l-6 24H76z" fill="#9c1730"/>
    <circle cx="150" cy="150" r="46" fill="#ffccd6"/><path d="M128 140c6-24 38-24 44 0 4 18-8 34-22 40-14-6-26-22-22-40z" fill="#c81e3d"/>
    ${t(150, 226, 24, 'CHERRY BOMB', 'font-weight="bold" fill="#fff3de"')}${t(150, 250, 14, 'RED · semi-permanent', 'fill="#fff3de"')}
    <rect x="76" y="262" width="148" height="20" rx="4" fill="#fff3de"/>${t(150, 277, 10, 'SEAL UNBROKEN', 'font-weight="bold"')}
    <path d="M200 300c14 6 28 4 40-6" stroke="#c81e3d" stroke-width="10" stroke-linecap="round"/>`),
  // The raised-bed plan weighing down the seedling tray.
  seedlings: svg(320, 300, `
    <rect width="320" height="300" fill="#fffaf0"/>
    ${t(160, 40, 18, 'RAISED BED', 'font-weight="bold"')}${t(160, 64, 13, '2 m × 1 m · 40 cm deep')}
    <rect x="60" y="88" width="200" height="100" fill="none" stroke="#5a405e" stroke-width="3"/>
    <path d="M60 88l-18 -14M260 88l18 -14M60 188l-18 14M260 188l18 14" stroke="#5a405e" stroke-width="2"/>
    ${t(100, 132, 12, 'tomatoes')}${t(220, 132, 12, 'peppers')}${t(160, 166, 12, 'basil')}
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="${84 + i * 38}" cy="236" r="12" fill="#7fbf5a"/><path d="M${84 + i * 38} 248v16" stroke="#6a4630" stroke-width="3"/>`).join('')}
    ${t(160, 286, 12, 'Receipt SAT 07:14 · tarp · tape · lime ×2', 'fill="#c81e3d"')}`),
};
