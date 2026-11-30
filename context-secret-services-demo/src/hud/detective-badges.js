// Custom badges for Detective of the Day / Week / Month / Year, drawn as inline SVG in the game's
// paper-and-brass style. Each is a cat-eared seal with its own colour and emblem:
//   Day   – teal seal, magnifying glass over a rising sun
//   Week  – plum seal, seven-dot ring around a paw print
//   Month – burgundy seal, crescent moon and a star
//   Year  – gold seal with a laurel wreath, a crown and a star
const ink = '#4a2f1a';
const seal = (id, rim, face, emblem, ribbon) => `<svg class="kit-badge" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="g-${id}" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  ${ribbon ? `<path d="M20 44 14 62l8-4 4 6 6-16Z" fill="${ribbon}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M44 44l6 18-8-4-4 6-6-16Z" fill="${ribbon}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>` : ''}
  <path d="M15 22 13 6l12 9M49 22l2-16-12 9" fill="${rim}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M16.5 17 15.5 9.5l5.5 4.2M47.5 17l1-7.5-5.5 4.2" fill="#ffc9b8"/>
  <circle cx="32" cy="34" r="22" fill="${rim}" stroke="${ink}" stroke-width="2.6"/>
  <circle cx="32" cy="34" r="16.5" fill="${face}" stroke="${ink}" stroke-width="1.8"/>
  ${emblem}
  <circle cx="32" cy="34" r="22" fill="url(#g-${id})"/>
</svg>`;

export const BADGES = {
  day: seal('day', '#3aa8a2', '#fff3de', `
    <path d="M20 40a12 12 0 0 1 24 0Z" fill="#ffd46c" stroke="${ink}" stroke-width="1.6"/>
    ${[-60, -30, 0, 30, 60].map(a => `<path d="M32 40l0-17" transform="rotate(${a} 32 40)" stroke="#e8a33a" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 13 4"/>`).join('')}
    <circle cx="34" cy="31" r="6.5" fill="#cfefff" stroke="${ink}" stroke-width="2.2"/><path d="M38.6 35.6l5 5" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`),
  week: seal('week', '#7c5cc4', '#fff3de', `
    ${Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(32 + Math.cos(a) * 12).toFixed(1)}" cy="${(34 + Math.sin(a) * 12).toFixed(1)}" r="2" fill="${i === 6 ? '#ff7aa8' : '#7c5cc4'}"/>`; }).join('')}
    <ellipse cx="32" cy="37" rx="4.6" ry="3.8" fill="${ink}"/>${[[27, 31.5], [30.5, 29], [34, 29], [37.5, 31.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="2.1" fill="${ink}"/>`).join('')}`),
  month: seal('month', '#8f2f45', '#fff3de', `
    <circle cx="30" cy="34" r="10.5" fill="#ffd46c" stroke="${ink}" stroke-width="1.8"/><circle cx="35.5" cy="31" r="9" fill="#fff3de"/>
    <path d="M26.5 39.5a2 2 0 1 0 .1 0M23.5 33a1.4 1.4 0 1 0 .1 0" fill="#e8a33a"/>
    <path d="M40 29l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4Z" fill="#e4b45c" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>`, '#c8243e'),
  year: seal('year', '#e4b45c', '#fff6d8', `
    <path d="M19 40c-3-6-2-12 2-16M45 40c3-6 2-12-2-16" fill="none" stroke="#3f9752" stroke-width="2.2" stroke-linecap="round"/>
    ${[[19.5, 36, -40], [19, 30, -15], [21, 25, 10], [44.5, 36, 40], [45, 30, 15], [43, 25, -10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3.4" transform="rotate(${r} ${x} ${y})" fill="#63b84b" stroke="${ink}" stroke-width=".8"/>`).join('')}
    <path d="M24 28l3 3 5-6 5 6 3-3-1.5 9h-13Z" fill="#ffd46c" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M32 38.5l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5Z" fill="#fff" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>`, '#3aa8a2'),
};
