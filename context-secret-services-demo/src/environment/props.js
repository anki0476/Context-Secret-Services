// Detailed, reusable props for every case: furniture, office kit, clinical and industrial pieces. Each builder
// draws into a kit Ctx positioned with W.at(x, FLOOR_Y, z, ry); local floor is y = 0 and the front faces +z.
// They're built from many small bevelled parts (handles, legs, casters, vents, rivets, buttons) so nothing
// reads as a plain coloured block, in the same chunky indie style as the rest of the game.
import * as THREE from 'three';
import {mat, canvasTexture} from './kit.js';

const M = {
  steel: mat(0x8a93a3, {metalness: 0.55, roughness: 0.35}), chrome: mat(0xc4ccd4, {metalness: 0.8, roughness: 0.2}),
  black: mat(0x1f2229, {roughness: 0.6}), rubber: mat(0x16181d, {roughness: 0.9}), plastic: mat(0x3a3f4a, {roughness: 0.5}),
  paper: mat(0xfaf6ea, {roughness: 0.9}), cream: mat(0xe8e2cf), beige: mat(0xd8d0bc), glass: mat(0x9fd8e8, {roughness: 0.05, metalness: 0.3}),
};
const glowM = (c, i = 1.4) => mat(c, {emissive: c, emissiveIntensity: i, roughness: 0.5});
const tint = (c, o = {}) => mat(c, o);
const handle = (ctx, x, y, z, w = 0.14, m = M.chrome) => { ctx.box(w, 0.025, 0.025, m, x, y, z + 0.03, {r: 0.01}); ctx.box(0.02, 0.025, 0.04, m, x - w / 2 + 0.01, y, z + 0.01); ctx.box(0.02, 0.025, 0.04, m, x + w / 2 - 0.01, y, z + 0.01); };

// ---- Office ---------------------------------------------------------------------------------------------------
export function officeDesk(ctx, {w = 1.4, d = 0.65, h = 0.74, top = 0x8a5a3a, body = 0x6a4430, pedestal = 'right'} = {}) {
  const T = tint(top), B = tint(body), edge = tint(0x4a3020);
  ctx.box(w, 0.05, d, T, 0, h - 0.025, 0, {r: 0.02}); ctx.box(w + 0.01, 0.02, d + 0.01, edge, 0, h - 0.055, 0, {r: 0.008});
  const px = pedestal === 'left' ? -w / 2 + 0.22 : w / 2 - 0.22, lx = -px;
  ctx.box(0.42, h - 0.07, d - 0.06, B, px, (h - 0.07) / 2, -0.01, {r: 0.015});
  for (let k = 0; k < 3; k++) { const y = 0.14 + k * 0.21; ctx.box(0.38, 0.18, 0.02, tint(0x7a5038), px, y, d / 2 - 0.035, {r: 0.01}); handle(ctx, px, y + 0.04, d / 2 - 0.03, 0.12); }
  ctx.box(0.05, h - 0.07, d - 0.08, B, lx + (lx > 0 ? 0.17 : -0.17), (h - 0.07) / 2, -0.01, {r: 0.01});
  ctx.box(w - 0.5, 0.36, 0.02, B, (lx + px) / 2 - (px > 0 ? 0 : 0), h - 0.3, -d / 2 + 0.06, {r: 0.01}); // modesty panel
  ctx.box(0.06, 0.02, d - 0.08, edge, lx + (lx > 0 ? 0.17 : -0.17), 0.01, -0.01);
}
export function officeChair(ctx, {color = 0x2c3140, turned = 0} = {}) {
  const C = tint(color), c = ctx.at(0, 0, 0, turned);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; c.rod([0, 0.09, 0], [Math.cos(a) * 0.26, 0.06, Math.sin(a) * 0.26], 0.018, M.black); c.blob(0.03, M.rubber, Math.cos(a) * 0.26, 0.03, Math.sin(a) * 0.26, {detail: 1}); }
  c.cyl(0.03, 0.03, 0.3, M.chrome, 0, 0.24, 0, {n: 10}); c.cyl(0.07, 0.07, 0.06, M.black, 0, 0.4, 0, {n: 12});
  c.box(0.44, 0.08, 0.42, C, 0, 0.46, 0, {r: 0.04}); c.box(0.4, 0.5, 0.07, C, 0, 0.78, -0.2, {r: 0.05, rx: -0.12}); c.box(0.05, 0.22, 0.04, M.black, 0, 0.55, -0.2);
  for (const s of [-1, 1]) { c.rod([s * 0.21, 0.48, 0.0], [s * 0.21, 0.62, 0.0], 0.012, M.black); c.box(0.05, 0.03, 0.22, M.black, s * 0.21, 0.63, 0.02, {r: 0.012}); }
}
export function fallenChair(ctx, o = {}) { officeChair(ctx.at(0, 0.24, 0, 0), {...o}); }
export function crtMonitor(ctx, {screen = 0x7dffb0, intensity = 0.9, x = 0, z = 0, ry = 0} = {}) {
  const c = ctx.at(x, 0, z, ry), case_ = M.beige;
  c.box(0.24, 0.03, 0.2, case_, 0, 0.015, 0, {r: 0.01}); c.cyl(0.05, 0.07, 0.06, case_, 0, 0.06, 0, {n: 12});
  c.box(0.44, 0.38, 0.12, case_, 0, 0.3, 0.07, {r: 0.04}); c.box(0.34, 0.3, 0.26, case_, 0, 0.29, -0.1, {r: 0.06});
  c.box(0.35, 0.27, 0.02, M.plastic, 0, 0.31, 0.13, {r: 0.03}); c.box(0.31, 0.23, 0.01, glowM(screen, intensity), 0, 0.31, 0.142, {r: 0.02});
  c.blob(0.008, glowM(0x7dffb0, 2), 0.17, 0.14, 0.135, {detail: 0}); for (let k = 0; k < 3; k++) c.box(0.03, 0.01, 0.01, M.plastic, -0.15 + k * 0.04, 0.14, 0.135);
}
export function keyboard(ctx, {x = 0, z = 0, ry = 0, color = 0xd8d0bc} = {}) {
  const c = ctx.at(x, 0, z, ry); c.box(0.42, 0.025, 0.15, tint(color), 0, 0.012, 0, {r: 0.01, rx: 0.06});
  const key = tint(0xece6d4); for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) c.box(0.024, 0.012, 0.024, key, -0.17 + k * 0.031, 0.03 + r * 0.002, -0.045 + r * 0.03);
  c.box(0.16, 0.012, 0.024, key, 0, 0.034, 0.075 - 0.003);
  c.blob(0.025, tint(color), 0.28, 0.015, 0.03, {sy: 0.5, sz: 1.4}); c.rod([0.28, 0.015, -0.01], [0.2, 0.01, -0.12], 0.004, M.black);
}
export function flatMonitor(ctx, {screen = 0x9fb4ff, intensity = 0.8, x = 0, z = 0, ry = 0, w = 0.36, h = 0.24, tilt = -0.15} = {}) {
  const c = ctx.at(x, 0, z, ry); c.box(0.16, 0.015, 0.12, M.black, 0, 0.008, 0, {r: 0.008}); c.box(0.03, h * 0.6, 0.03, M.black, 0, h * 0.3, -0.03);
  const s = c.at(0, h * 0.6 + h / 2, 0); s.box(w + 0.03, h + 0.03, 0.03, M.black, 0, 0, 0, {r: 0.01, rx: tilt}); s.box(w, h, 0.005, glowM(screen, intensity), 0, 0, 0.017, {rx: tilt});
}
export function filingCabinet(ctx, {drawers = 4, color = 0x6f7a8c, w = 0.48, d = 0.6} = {}) {
  const C = tint(color), F = tint(0x7f8a9c), h = drawers * 0.31 + 0.06;
  ctx.box(w, h, d, C, 0, h / 2, 0, {r: 0.015}); ctx.box(w + 0.01, 0.02, d + 0.01, M.steel, 0, h, 0, {r: 0.005});
  for (let k = 0; k < drawers; k++) { const y = 0.2 + k * 0.31; ctx.box(w - 0.04, 0.28, 0.02, F, 0, y, d / 2, {r: 0.012}); handle(ctx, 0, y + 0.04, d / 2 + 0.005, 0.16); ctx.box(0.09, 0.04, 0.005, M.paper, 0, y + 0.1, d / 2 + 0.012); }
}
export function wallClock(ctx, {r = 0.2} = {}) {
  ctx.cyl(r, r, 0.04, tint(0x2a2d3c), 0, 0, 0, {rx: Math.PI / 2, n: 28}); ctx.cyl(r * 0.9, r * 0.9, 0.045, tint(0xf6f2e6), 0, 0, 0.003, {rx: Math.PI / 2, n: 28});
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.box(0.012, k % 3 ? 0.02 : 0.035, 0.005, M.black, Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.027, {rz: -a}); }
  ctx.box(0.012, r * 0.5, 0.005, M.black, r * 0.12, r * 0.2, 0.03, {rz: -0.6}); ctx.box(0.008, r * 0.72, 0.005, M.black, -r * 0.2, r * 0.25, 0.032, {rz: 0.8}); ctx.blob(0.012, M.black, 0, 0, 0.034, {detail: 0});
}
export function corkboard(ctx, {w = 1.0, h = 0.75} = {}) {
  ctx.box(w + 0.06, h + 0.06, 0.03, tint(0x6a4a30), 0, 0, 0, {r: 0.01}); ctx.box(w, h, 0.032, tint(0xc49a62, {roughness: 0.95}), 0, 0, 0.002);
  const sheets = [[-0.3, 0.15, 0.28, 0.36, 0xfaf6ea, -0.05], [0.05, 0.1, 0.32, 0.24, 0xf2e6a0, 0.04], [0.3, -0.15, 0.22, 0.3, 0xfaf6ea, 0.08], [-0.15, -0.18, 0.26, 0.2, 0xbfe0f0, -0.03], [0.32, 0.22, 0.16, 0.16, 0xffb0b0, 0.1]];
  for (const [x, y, sw, sh, c, r] of sheets) { ctx.box(sw * w, sh * h, 0.004, tint(c), x * w, y * h, 0.02, {rz: r}); ctx.blob(0.015, glowM([0xc8243e, 0x2f7f7a, 0xe8b84a][Math.abs(Math.round(x * 10)) % 3], 0.2), x * w, y * h + sh * h / 2 - 0.02, 0.03, {detail: 0}); }
  ctx.rod([-0.3 * w, 0.15 * h, 0.03], [0.3 * w, -0.15 * h, 0.03], 0.004, tint(0xc8243e)); ctx.rod([0.05 * w, 0.1 * h, 0.03], [-0.15 * w, -0.18 * h, 0.03], 0.004, tint(0xc8243e));
}
export function kettleSet(ctx) {
  ctx.box(0.4, 0.02, 0.24, tint(0x8a6a4a), 0, 0.01, 0, {r: 0.01});
  const k = ctx.at(-0.08, 0.02, 0); k.cyl(0.07, 0.08, 0.06, M.black, 0, 0.03, 0, {n: 16}); k.cyl(0.075, 0.085, 0.18, tint(0xe8e4dc), 0, 0.15, 0, {n: 18}); k.blob(0.075, tint(0xe8e4dc), 0, 0.24, 0, {sy: 0.4}); k.torus(0.05, 0.012, M.black, -0.08, 0.17, 0, {});
  k.cone(0.02, 0.07, tint(0xe8e4dc), 0.09, 0.2, 0, {rz: -1.1, n: 8});
  for (const [x, c] of [[0.1, 0xc8243e], [0.17, 0x2f7f7a]]) { ctx.cyl(0.035, 0.03, 0.08, tint(c), x, 0.06, 0.05, {n: 14}); ctx.torus(0.022, 0.006, tint(c), x + 0.04, 0.06, 0.05, {}); }
}
export function paperStack(ctx, {n = 4, x = 0, z = 0, ry = 0} = {}) { const c = ctx.at(x, 0, z, ry); for (let k = 0; k < n; k++) c.box(0.22, 0.006, 0.3, k % 2 ? M.paper : tint(0xf2ecd8), (k % 2) * 0.01, 0.004 + k * 0.007, (k % 3) * 0.008, {ry: (k % 3 - 1) * 0.08}); }
export function deskLamp(ctx, {x = 0, z = 0, ry = 0, color = 0xe8b84a} = {}) {
  const c = ctx.at(x, 0, z, ry), C = tint(color);
  c.cyl(0.08, 0.09, 0.025, C, 0, 0.013, 0, {n: 16}); c.blob(0.02, M.steel, 0, 0.035, 0, {detail: 1});
  c.rod([0, 0.035, 0], [0.04, 0.26, -0.03], 0.012, C); c.blob(0.022, M.steel, 0.04, 0.26, -0.03, {detail: 1}); c.rod([0.04, 0.26, -0.03], [0.16, 0.34, 0.04], 0.012, C);
  const s = c.at(0.18, 0.32, 0.06); s.cone(0.085, 0.12, C, 0, 0, 0, {rx: 2.5, n: 16}); s.blob(0.03, glowM(0xfff0c0, 2.2), 0, -0.03, 0.02, {detail: 1});
}
export function bookshelf(ctx, {w = 1.5, h = 2.0, d = 0.38, shelves = 4, wood = 0x5a3a26, seed = 1} = {}) {
  const W = tint(wood), L = tint(0x7a5038), rnd = n => { const v = Math.sin((seed + 1) * 91.7 + n * 13.3) * 4375.85; return v - Math.floor(v); };
  ctx.box(0.04, h, d, W, -w / 2 + 0.02, h / 2, 0, {r: 0.01}); ctx.box(0.04, h, d, W, w / 2 - 0.02, h / 2, 0, {r: 0.01}); ctx.box(w, 0.04, d, W, 0, h - 0.02, 0, {r: 0.01}); ctx.box(w - 0.04, h - 0.04, 0.02, tint(0x3a2618), 0, h / 2, -d / 2 + 0.01);
  ctx.box(w, 0.08, d, W, 0, 0.04, 0, {r: 0.01});
  const cols = [0xa8553f, 0x2f5a6a, 0xe8dcc0, 0x5a4a3a, 0x3f6b3a, 0xc49a62, 0x34407a];
  for (let r = 0; r < shelves; r++) {
    const y0 = 0.08 + r * ((h - 0.12) / shelves); if (r) ctx.box(w - 0.06, 0.03, d - 0.02, L, 0, y0, 0, {r: 0.005});
    let x = -w / 2 + 0.06; const top = (h - 0.12) / shelves - 0.06;
    while (x < w / 2 - 0.12) {
      const i = Math.floor(rnd(r * 31 + x * 17) * 100), bw = 0.05 + (i % 4) * 0.015, bh = top * (0.7 + (i % 5) * 0.06);
      if (i % 11 === 0) { ctx.box(0.22, 0.06, d - 0.1, tint(cols[i % 7]), x + 0.11, y0 + 0.045, 0, {r: 0.008}); x += 0.26; continue; } // a book lying flat
      const lean = i % 13 === 0 ? 0.25 : 0; ctx.box(bw, bh, d - 0.1, tint(cols[i % 7]), x + bw / 2 + lean * 0.1, y0 + 0.015 + bh / 2, 0.01, {r: 0.006, rz: -lean});
      ctx.box(bw * 0.7, 0.025, 0.004, M.paper, x + bw / 2 + lean * 0.1, y0 + bh * 0.72, d / 2 - 0.045, {rz: -lean}); x += bw + 0.008 + lean * 0.12;
    }
  }
}

// ---- Clinical ---------------------------------------------------------------------------------------------------
export function hospitalBed(ctx, {w = 0.8, l = 1.8, h = 0.58, sheet = 0xe8f4f0, blanket = 0x9fd8c8, rails = true, pillow = true} = {}) {
  const F = M.steel;
  ctx.box(w, 0.05, l, F, 0, h - 0.12, 0, {r: 0.015}); for (const sx of [-1, 1]) ctx.box(0.04, 0.06, l, F, sx * (w / 2 - 0.02), h - 0.1, 0, {r: 0.01});
  for (const [x, z] of [[-w / 2 + 0.06, -l / 2 + 0.08], [w / 2 - 0.06, -l / 2 + 0.08], [-w / 2 + 0.06, l / 2 - 0.08], [w / 2 - 0.06, l / 2 - 0.08]]) { ctx.rod([x, 0.1, z], [x, h - 0.12, z], 0.022, F); ctx.box(0.05, 0.05, 0.08, M.black, x, 0.07, z, {r: 0.015}); ctx.cyl(0.05, 0.05, 0.035, M.rubber, x, 0.05, z + 0.02, {rz: Math.PI / 2, n: 12}); }
  ctx.rod([-w / 2 + 0.06, 0.18, -l / 2 + 0.08], [-w / 2 + 0.06, 0.18, l / 2 - 0.08], 0.015, F); ctx.rod([w / 2 - 0.06, 0.18, -l / 2 + 0.08], [w / 2 - 0.06, 0.18, l / 2 - 0.08], 0.015, F);
  for (const z of [-l / 2 + 0.02, l / 2 - 0.02]) { ctx.box(w + 0.04, z < 0 ? 0.5 : 0.32, 0.04, tint(0xe8ecef), 0, h + (z < 0 ? 0.12 : 0.02), z, {r: 0.04}); ctx.box(w + 0.06, 0.04, 0.06, F, 0, h + (z < 0 ? 0.38 : 0.19), z, {r: 0.015}); }
  ctx.box(w - 0.06, 0.12, l - 0.1, tint(sheet, {roughness: 0.95}), 0, h - 0.03, 0, {r: 0.05});
  if (pillow) ctx.box(w * 0.65, 0.09, 0.3, tint(0xffffff, {roughness: 0.95}), 0, h + 0.07, -l / 2 + 0.25, {r: 0.04});
  if (blanket) ctx.box(w - 0.04, 0.04, l * 0.45, tint(blanket, {roughness: 0.95}), 0, h + 0.04, l * 0.22, {r: 0.02});
  if (rails) for (const sx of [-1, 1]) { ctx.rod([sx * (w / 2 + 0.02), h + 0.05, -0.35], [sx * (w / 2 + 0.02), h + 0.05, 0.35], 0.012, M.chrome); for (const z of [-0.35, 0, 0.35]) ctx.rod([sx * (w / 2 + 0.02), h - 0.08, z], [sx * (w / 2 + 0.02), h + 0.05, z], 0.01, M.chrome); }
}
export function lockerBank(ctx, {n = 3, color = 0x8fcfbf, w = 0.4, h = 1.85, d = 0.45, numbers = [5, 6, 7], open = -1} = {}) {
  const C = tint(color), D = tint(new THREE.Color(color).multiplyScalar(0.85).getHex()), dark = tint(0x1f2229), total = n * w;
  ctx.box(total + 0.04, 0.1, d, dark, 0, 0.05, 0, {r: 0.01}); ctx.box(total + 0.04, 0.05, d + 0.02, C, 0, h + 0.025, 0, {r: 0.01});
  for (let k = 0; k < n; k++) {
    const x = -total / 2 + w / 2 + k * w;
    ctx.box(w - 0.01, h - 0.1, d - 0.02, C, x, 0.1 + (h - 0.1) / 2, -0.01, {r: 0.012});
    if (k === open) { ctx.box(w - 0.06, h - 0.2, 0.01, dark, x, 0.1 + (h - 0.1) / 2, d / 2 - 0.02); ctx.box(w - 0.08, 0.02, d - 0.1, M.steel, x, 1.45, 0); const dr = ctx.at(x + w / 2 - 0.02, 0.1, d / 2, -1.9); dr.box(w - 0.04, h - 0.16, 0.025, D, -(w - 0.04) / 2, (h - 0.16) / 2 + 0.03, 0, {r: 0.01}); continue; }
    ctx.box(w - 0.04, h - 0.16, 0.015, D, x, 0.1 + (h - 0.1) / 2, d / 2 - 0.01, {r: 0.01});
    for (let v = 0; v < 5; v++) { ctx.box(w * 0.5, 0.012, 0.01, dark, x, h - 0.2 - v * 0.035, d / 2); ctx.box(w * 0.5, 0.012, 0.01, dark, x, 0.35 + v * 0.035, d / 2); }
    ctx.box(0.03, 0.12, 0.03, M.chrome, x + w / 2 - 0.07, 1.0, d / 2 + 0.01, {r: 0.008}); ctx.box(0.07, 0.04, 0.005, tint(0xf6f2e6), x, h - 0.4, d / 2 + 0.002);
  }
}
export function ivStand(ctx) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; ctx.rod([0, 0.05, 0], [Math.cos(a) * 0.22, 0.03, Math.sin(a) * 0.22], 0.012, M.chrome); } ctx.rod([0, 0.05, 0], [0, 1.9, 0], 0.014, M.chrome); ctx.rod([-0.15, 1.88, 0], [0.15, 1.88, 0], 0.01, M.chrome); ctx.box(0.12, 0.2, 0.04, tint(0xcfefff, {transparent: true, opacity: 0.7, roughness: 0.1}), 0.12, 1.72, 0, {r: 0.03}); ctx.rod([0.12, 1.6, 0], [0.05, 0.9, 0.1], 0.004, tint(0xcfefff)); }

// ---- Control and industrial ---------------------------------------------------------------------------------------
export function consoleDesk(ctx, {w = 2.6, d = 0.55, screens = 3, screen = 0x7dffb0, body = 0xc8c2b4} = {}) {
  const B = tint(body), P = tint(0x4a505c);
  ctx.box(w, 0.72, d, B, 0, 0.36, 0, {r: 0.03}); ctx.box(w + 0.04, 0.04, d + 0.04, P, 0, 0.74, 0, {r: 0.015});
  ctx.box(w - 0.06, 0.12, 0.36, P, 0, 0.82, -0.02, {r: 0.03, rx: 0.35}); // sloped control deck
  for (let k = 0; k < Math.floor(w / 0.12); k++) { const x = -w / 2 + 0.1 + k * 0.12, c = [0x7dffb0, 0xe8b84a, 0xc8243e, 0x9fb4ff][k % 4]; ctx.cyl(0.018, 0.018, 0.02, k % 3 ? M.plastic : glowM(c, 1.2), x, 0.88, 0.06, {rx: 0.35, n: 10}); if (k % 2) ctx.box(0.02, 0.012, 0.06, M.chrome, x + 0.04, 0.86, -0.06, {rx: 0.35}); }
  for (let k = 0; k < 5; k++) ctx.box(0.06, 0.4, 0.02, tint(0x9aa0a8), -w / 2 + 0.3 + k * (w - 0.6) / 4, 0.36, d / 2 + 0.002, {r: 0.008}); // access panels
  for (let k = 0; k < screens; k++) flatMonitor(ctx, {x: -w / 2 + (k + 0.5) * w / screens, z: -0.12, screen, w: 0.42, h: 0.28});
  ctx.rod([w / 2 - 0.1, 0.75, -d / 2], [w / 2 - 0.1, 0.02, -d / 2 - 0.05], 0.025, M.black); ctx.rod([w / 2 - 0.16, 0.75, -d / 2], [w / 2 - 0.3, 0.02, -d / 2 - 0.08], 0.02, M.black); // cables
}
export function controlCabinet(ctx, {w = 0.9, h = 1.6, d = 0.4, color = 0x5a6470, screen = 0xffb0b0} = {}) {
  const C = tint(color); ctx.box(w, h, d, C, 0, h / 2, 0, {r: 0.02}); ctx.box(w + 0.04, 0.06, d + 0.04, tint(0x4a505c), 0, h + 0.03, 0, {r: 0.015}); ctx.box(w + 0.02, 0.08, d + 0.02, M.black, 0, 0.04, 0, {r: 0.01});
  ctx.box(w - 0.1, 0.5, 0.02, M.black, 0, h - 0.42, d / 2, {r: 0.02}); ctx.box(w - 0.18, 0.42, 0.01, glowM(screen, 0.75), 0, h - 0.42, d / 2 + 0.012, {r: 0.015});
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const c = [0x7dffb0, 0xe8b84a, 0xc8243e, 0x9fb4ff][(k + r) % 4]; ctx.cyl(0.03, 0.03, 0.025, (k + r) % 2 ? M.plastic : glowM(c, 1.4), -w / 2 + 0.2 + k * (w - 0.4) / 3, h - 0.82 - r * 0.12, d / 2 + 0.01, {rx: Math.PI / 2, n: 12}); }
  ctx.box(0.05, 0.2, 0.04, M.chrome, w / 2 - 0.12, h - 1.12, d / 2 + 0.02, {r: 0.01, rx: -0.4}); ctx.blob(0.035, tint(0xc8243e), w / 2 - 0.12, h - 1.02, d / 2 + 0.07, {detail: 1}); // lever
  for (let v = 0; v < 6; v++) ctx.box(w - 0.3, 0.015, 0.01, M.black, 0, 0.18 + v * 0.04, d / 2 + 0.002);
  ctx.cyl(0.05, 0.05, 0.08, glowM(0xffb03a, 1.2), 0, h + 0.1, 0, {n: 14}); ctx.cyl(0.055, 0.055, 0.02, M.black, 0, h + 0.06, 0, {n: 14}); // warning beacon
}
export function processTank(ctx, {r = 0.55, h = 1.9, color = 0xe8dcc0, pipe = 0x4f9a96, gauge = true, ladder = false} = {}) {
  const C = tint(color), S = M.steel;
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; ctx.rod([Math.cos(a) * r * 0.8, 0, Math.sin(a) * r * 0.8], [Math.cos(a) * r * 0.7, 0.3, Math.sin(a) * r * 0.7], 0.035, S); ctx.box(0.12, 0.02, 0.12, S, Math.cos(a) * r * 0.8, 0.01, Math.sin(a) * r * 0.8); }
  ctx.cyl(r, r, h, C, 0, 0.3 + h / 2, 0, {n: 28}); ctx.lathe([[r, 0], [r * 0.95, r * 0.25], [r * 0.7, r * 0.45], [0.001, r * 0.52]], C, 0, 0.3 + h, 0, {n: 28}); ctx.lathe([[0.001, -r * 0.3], [r * 0.7, -r * 0.22], [r, 0]], C, 0, 0.3, 0, {n: 28});
  for (const y of [0.45, 0.3 + h * 0.5, 0.3 + h - 0.12]) { ctx.torus(r + 0.015, 0.022, S, 0, y, 0, {rx: Math.PI / 2}); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; ctx.blob(0.014, S, Math.cos(a) * (r + 0.02), y + 0.035, Math.sin(a) * (r + 0.02), {detail: 0}); } }
  ctx.box(0.28, 0.14, 0.01, tint(0x2f5a6a), 0, 0.3 + h * 0.7, r + 0.005, {r: 0.01}); ctx.box(0.24, 0.02, 0.012, M.paper, 0, 0.3 + h * 0.72, r + 0.008);
  if (gauge) { const g = ctx.at(r * 0.7, 0.3 + h * 0.55, r * 0.7, Math.PI / 4); g.rod([0, 0, -0.02], [0, 0, 0.1], 0.015, S); g.cyl(0.07, 0.07, 0.03, S, 0, 0, 0.12, {rx: Math.PI / 2, n: 18}); g.cyl(0.06, 0.06, 0.032, tint(0xf6f2e6), 0, 0, 0.122, {rx: Math.PI / 2, n: 18}); g.box(0.006, 0.05, 0.004, tint(0xc8243e), 0.01, 0.01, 0.14, {rz: -0.7});
    ctx.box(0.05, h * 0.6, 0.05, tint(0x9fe8f0, {transparent: true, opacity: 0.6, roughness: 0.05}), -r * 0.72, 0.3 + h * 0.45, r * 0.72, {r: 0.02}); }
  if (ladder) { for (const s of [-0.12, 0.12]) ctx.rod([-r - 0.06, 0.3, s], [-r - 0.06, 0.3 + h + 0.2, s], 0.015, S); for (let k = 0; k < 7; k++) ctx.rod([-r - 0.06, 0.45 + k * h / 7, -0.12], [-r - 0.06, 0.45 + k * h / 7, 0.12], 0.01, S); }
  ctx.rod([0, 0.3 + h + r * 0.5, 0], [0, 0.3 + h + r * 0.5 + 0.4, 0], 0.08, tint(pipe)); flange(ctx, [0, 0.3 + h + r * 0.5 + 0.02, 0], 0.11, 'y');
}
export function flange(ctx, [x, y, z], r, axis = 'x') { const o = axis === 'x' ? {rz: Math.PI / 2} : axis === 'z' ? {rx: Math.PI / 2} : {}; ctx.cyl(r * 1.35, r * 1.35, 0.05, M.steel, x, y, z, {...o, n: 18}); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = Math.cos(a) * r * 1.15, s = Math.sin(a) * r * 1.15; const p = axis === 'x' ? [x + 0.03, y + c, z + s] : axis === 'z' ? [x + c, y + s, z + 0.03] : [x + c, y + 0.03, z + s]; ctx.blob(0.015, M.chrome, ...p, {detail: 0}); } }
// A pipe run through points, with flanges at every bend and a joint ball so elbows read as fittings.
export function pipeRun(ctx, pts, {r = 0.11, color = 0x4f9a96, hangers = true} = {}) {
  const C = tint(color, {metalness: 0.3, roughness: 0.45});
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; ctx.rod(a, b, r, C); const ax = Math.abs(b[0] - a[0]) > 0.01 ? 'x' : Math.abs(b[2] - a[2]) > 0.01 ? 'z' : 'y'; flange(ctx, a, r, ax); flange(ctx, b, r, ax); }
  for (let i = 1; i < pts.length - 1; i++) ctx.blob(r * 1.15, C, ...pts[i], {detail: 2});
  if (hangers) for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); for (let t = 0.6; t < len - 0.3; t += 1.4) { const f = t / len, p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; if (Math.abs(b[1] - a[1]) < 0.01) ctx.rod([p[0], p[1] + r, p[2]], [p[0], p[1] + 0.6, p[2]], 0.015, M.steel); } } // hangers on horizontal runs
}
export function valveWheel(ctx, [x, y, z], {r = 0.18, axis = 'x', color = 0xe8b84a} = {}) {
  const C = tint(color), o = axis === 'x' ? {ry: Math.PI / 2} : {};
  ctx.torus(r, 0.028, C, x, y, z, o); ctx.cyl(0.04, 0.04, 0.08, M.steel, x, y, z, axis === 'x' ? {rz: Math.PI / 2} : {rx: Math.PI / 2});
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; ctx.rod([x, y, z], axis === 'x' ? [x, y + c, z + s] : [x + c, y + s, z], 0.014, C); }
  ctx.cyl(0.07, 0.09, 0.22, M.steel, axis === 'x' ? x - 0.16 : x, y, axis === 'x' ? z : z - 0.16, axis === 'x' ? {rz: Math.PI / 2} : {rx: Math.PI / 2}); // bonnet
}

// ---- Vehicles --------------------------------------------------------------------------------------------------------
export function utilityCart(ctx, {color = 0xd8d2c0, bed = 0x6a6050} = {}) {
  const C = tint(color), B = tint(bed), S = M.steel;
  for (const [x, z] of [[-0.48, -0.42], [0.48, -0.42], [-0.48, 0.42], [0.48, 0.42]]) { ctx.cyl(0.17, 0.17, 0.12, M.rubber, x, 0.17, z, {rx: Math.PI / 2, n: 18}); ctx.cyl(0.09, 0.09, 0.125, tint(0x9aa0a8), x, 0.17, z, {rx: Math.PI / 2, n: 12}); for (let k = 0; k < 4; k++) ctx.blob(0.012, M.chrome, x + Math.cos(k * 1.57) * 0.05, 0.17 + Math.sin(k * 1.57) * 0.05, z + Math.sign(z) * 0.065, {detail: 0}); }
  ctx.box(1.45, 0.12, 0.8, M.black, 0, 0.3, 0, {r: 0.03}); ctx.box(0.6, 0.32, 0.86, C, -0.48, 0.52, 0, {r: 0.08}); // chassis, front cowl
  for (const z of [-0.33, 0.33]) ctx.box(0.06, 0.07, 0.1, glowM(0xfff2c8, 1.2), -0.79, 0.55, z, {r: 0.02});
  ctx.box(0.4, 0.1, 0.72, tint(0x2c3140), -0.05, 0.5, 0, {r: 0.04}); ctx.box(0.12, 0.34, 0.72, tint(0x2c3140), 0.12, 0.7, 0, {r: 0.04, rz: -0.15}); // bench seat
  ctx.rod([-0.42, 0.62, 0.15], [-0.3, 0.86, 0.15], 0.015, M.black); ctx.torus(0.1, 0.012, M.black, -0.3, 0.88, 0.15, {rx: Math.PI / 2 - 0.5});
  for (const [x, z] of [[-0.62, -0.38], [-0.62, 0.38], [0.2, -0.38], [0.2, 0.38]]) ctx.rod([x, 0.62, z], [x * 0.95, 1.45, z * 0.95], 0.018, S);
  ctx.box(1.0, 0.04, 0.86, C, -0.2, 1.47, 0, {r: 0.02}); ctx.box(0.05, 0.42, 0.74, tint(0x9fd8e8, {transparent: true, opacity: 0.35, roughness: 0.05}), -0.64, 1.08, 0, {r: 0.01, rz: 0.08});
  ctx.box(0.62, 0.05, 0.8, B, 0.5, 0.48, 0, {r: 0.01}); for (const z of [-0.39, 0.39]) ctx.box(0.62, 0.22, 0.03, B, 0.5, 0.6, z, {r: 0.01}); ctx.box(0.03, 0.22, 0.8, B, 0.8, 0.6, 0, {r: 0.01});
  ctx.box(0.3, 0.16, 0.24, tint(0x2f7f7a), 0.42, 0.59, -0.15, {r: 0.03}); ctx.cyl(0.08, 0.08, 0.3, tint(0x9aa0a8), 0.6, 0.62, 0.18, {rx: Math.PI / 2, n: 12}); // a toolbox and a hose reel
  ctx.box(0.16, 0.06, 0.005, tint(0xfaf6ea), -0.4, 0.5, 0.432); // council sticker
}

// ---- Room dressing ----------------------------------------------------------------------------------------------------
export function fluorescentLight(ctx, {len = 1.2, on = true, color = 0xe8fff8, rods = true} = {}) { ctx.box(len + 0.06, 0.06, 0.16, tint(0xe8ecef), 0, 0, 0, {r: 0.02}); ctx.box(len, 0.03, 0.1, on ? glowM(color, 1.8) : tint(0xc8ccd0), 0, -0.035, 0, {r: 0.015}); if (rods) for (const x of [-len / 2 - 0.02, len / 2 + 0.02]) ctx.rod([x, 0.03, 0], [x, 0.4, 0], 0.006, M.steel); }
// A wall-mounted strip light: a bracket on the wall and a glowing tube angled down into the room.
export function wallLight(ctx, {len = 1.0, color = 0xe8fff8} = {}) { ctx.box(len + 0.08, 0.08, 0.06, tint(0xe8ecef), 0, 0, 0.03, {r: 0.02}); ctx.box(len, 0.05, 0.12, tint(0xd8dce0), 0, -0.04, 0.1, {r: 0.02, rx: 0.5}); ctx.box(len - 0.06, 0.02, 0.08, glowM(color, 2.0), 0, -0.07, 0.12, {r: 0.01, rx: 0.5}); }
export function wallSign(ctx, {w = 0.5, h = 0.18, color = 0x2f7f7a} = {}) { ctx.box(w, h, 0.02, tint(color), 0, 0, 0, {r: 0.02}); ctx.box(w * 0.8, h * 0.18, 0.004, tint(0xf6f2e6), 0, 0, 0.012); }
export function fireExtinguisher(ctx) { ctx.box(0.12, 0.04, 0.06, M.steel, 0, 0.55, -0.02, {r: 0.01}); ctx.cyl(0.06, 0.06, 0.38, tint(0xc8243e, {roughness: 0.4}), 0, 0.3, 0.05, {n: 14}); ctx.blob(0.06, tint(0xc8243e, {roughness: 0.4}), 0, 0.49, 0.05, {sy: 0.6}); ctx.box(0.08, 0.04, 0.03, M.black, 0, 0.55, 0.05, {r: 0.01}); ctx.rod([0.04, 0.53, 0.05], [0.07, 0.2, 0.09], 0.01, M.black); ctx.box(0.08, 0.1, 0.005, tint(0xf6f2e6), 0, 0.3, 0.112); }
export function electricalBox(ctx, {w = 0.4, h = 0.55} = {}) { ctx.box(w, h, 0.14, tint(0x9aa0a8), 0, 0, 0, {r: 0.02}); ctx.box(w - 0.04, h - 0.04, 0.01, tint(0xaab0b8), 0, 0, 0.072); ctx.box(0.12, 0.12, 0.005, tint(0xe8b84a), 0, h * 0.2, 0.078); ctx.box(0.03, 0.08, 0.02, M.black, w / 2 - 0.06, -0.05, 0.08, {r: 0.008}); ctx.rod([0, h / 2, 0], [0, h / 2 + 1.2, 0], 0.025, M.steel); }
export function ventGrille(ctx, {w = 0.6, h = 0.35} = {}) { ctx.box(w, h, 0.03, tint(0x8a93a3), 0, 0, 0, {r: 0.01}); for (let k = 0; k < 6; k++) ctx.box(w - 0.06, 0.02, 0.04, M.black, 0, -h / 2 + 0.05 + k * (h - 0.1) / 5, 0.005, {rx: 0.5}); }
export function skirting(ctx, len, {color = 0x5a6470} = {}) { ctx.box(len, 0.1, 0.03, tint(color), 0, 0.05, 0, {r: 0.008}); }
export function trashBin(ctx, {color = 0x5a6470} = {}) { ctx.cyl(0.13, 0.11, 0.34, tint(color), 0, 0.17, 0, {n: 16}); ctx.torus(0.13, 0.012, M.black, 0, 0.34, 0, {rx: Math.PI / 2}); ctx.box(0.12, 0.08, 0.1, M.paper, 0.02, 0.34, 0.01, {ry: 0.6, rz: 0.3}); }
export function cableBundle(ctx, a, b, {n = 3} = {}) { for (let k = 0; k < n; k++) ctx.rod([a[0], a[1] - k * 0.025, a[2] + k * 0.02], [b[0], b[1] - k * 0.025, b[2] + k * 0.02], 0.012, k % 2 ? M.black : tint(0x2f5a6a)); }

// ---- Home and hall ------------------------------------------------------------------------------------------------
export function sofa(ctx, {w = 2.0, d = 0.85, color = 0x9d5ee6, cushion = null, feet = 0x5a3a26} = {}) {
  const C = tint(color), Dk = tint(new THREE.Color(color).multiplyScalar(0.85).getHex()), Cu = tint(cushion ?? new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.18).getHex()), Ft = tint(feet);
  for (const [x, z] of [[-w / 2 + 0.12, -d / 2 + 0.1], [w / 2 - 0.12, -d / 2 + 0.1], [-w / 2 + 0.12, d / 2 - 0.1], [w / 2 - 0.12, d / 2 - 0.1]]) ctx.cone(0.035, 0.1, Ft, x, 0.05, z, {rx: Math.PI, n: 8});
  ctx.box(w, 0.22, d, Dk, 0, 0.21, 0, {r: 0.08}); // base
  ctx.box(w - 0.1, 0.55, 0.24, Dk, 0, 0.62, -d / 2 + 0.14, {r: 0.11}); // back
  for (const s of [-1, 1]) { ctx.box(0.22, 0.42, d, Dk, s * (w / 2 - 0.11), 0.46, 0, {r: 0.1}); ctx.box(0.24, 0.08, d - 0.02, C, s * (w / 2 - 0.11), 0.68, 0, {r: 0.04}); }
  const seats = Math.max(2, Math.round((w - 0.44) / 0.75)), sw = (w - 0.44) / seats;
  for (let k = 0; k < seats; k++) { const x = -w / 2 + 0.22 + sw * (k + 0.5); ctx.box(sw - 0.03, 0.16, d - 0.28, Cu, x, 0.4, 0.06, {r: 0.07}); ctx.box(sw - 0.05, 0.42, 0.16, Cu, x, 0.66, -d / 2 + 0.3, {r: 0.08, rx: -0.12}); ctx.box(0.015, 0.1, d - 0.4, Dk, x, 0.49, 0.06); }
}
export function coffeeTable(ctx, {w = 1.2, d = 0.6, h = 0.45, wood = 0x8a5a3a} = {}) {
  const Wd = tint(wood), L = tint(new THREE.Color(wood).multiplyScalar(0.75).getHex());
  ctx.box(w, 0.06, d, Wd, 0, h - 0.03, 0, {r: 0.025}); ctx.box(w - 0.12, 0.03, d - 0.12, L, 0, 0.14, 0, {r: 0.01});
  for (const [x, z] of [[-w / 2 + 0.07, -d / 2 + 0.07], [w / 2 - 0.07, -d / 2 + 0.07], [-w / 2 + 0.07, d / 2 - 0.07], [w / 2 - 0.07, d / 2 - 0.07]]) ctx.cyl(0.03, 0.022, h - 0.06, L, x, (h - 0.06) / 2, z, {n: 10});
  ctx.box(0.28, 0.03, 0.2, tint(0xe8805f), -w / 4, 0.17, 0, {r: 0.01}); ctx.box(0.24, 0.025, 0.18, tint(0x34407a), -w / 4 + 0.02, 0.198, 0.01, {r: 0.008, ry: 0.15}); // magazines on the shelf
}
export function fridge(ctx, {w = 0.85, h = 2.4, d = 0.75, color = 0xffc58a} = {}) {
  const C = tint(color), Dk = tint(new THREE.Color(color).multiplyScalar(0.82).getHex());
  ctx.box(w, h, d - 0.06, C, 0, h / 2, -0.03, {r: 0.1}); ctx.box(w - 0.04, 0.08, 0.06, tint(0x2a2d3c), 0, 0.05, d / 2 - 0.05, {r: 0.02}); // body, kick grille
  const split = h * 0.66; ctx.box(w - 0.02, h - split - 0.05, 0.07, C, 0, split + (h - split) / 2, d / 2 - 0.035, {r: 0.07}); ctx.box(w - 0.02, split - 0.14, 0.07, C, 0, 0.1 + (split - 0.14) / 2, d / 2 - 0.035, {r: 0.07});
  ctx.box(w + 0.01, 0.03, d - 0.02, Dk, 0, split - 0.02, 0); for (const [y, l] of [[split + 0.3, 0.38], [split - 0.45, 0.6]]) { ctx.box(0.04, l, 0.04, M.chrome, w / 2 - 0.1, y, d / 2 + 0.03, {r: 0.015}); ctx.box(0.04, 0.03, 0.05, M.chrome, w / 2 - 0.1, y + l / 2 - 0.02, d / 2 + 0.01); ctx.box(0.04, 0.03, 0.05, M.chrome, w / 2 - 0.1, y - l / 2 + 0.02, d / 2 + 0.01); }
}
export function wallCabinet(ctx, {w = 0.8, h = 0.7, d = 0.36, color = 0x9be3c8, doors = 2} = {}) {
  const C = tint(color), Dk = tint(new THREE.Color(color).multiplyScalar(0.88).getHex());
  ctx.box(w, h, d, Dk, 0, 0, 0, {r: 0.02}); ctx.box(w + 0.02, 0.03, d + 0.02, tint(0xf4ede0), 0, h / 2, 0, {r: 0.01});
  for (let k = 0; k < doors; k++) { const dw = w / doors, x = -w / 2 + dw * (k + 0.5); ctx.box(dw - 0.03, h - 0.04, 0.025, C, x, 0, d / 2, {r: 0.02}); ctx.box(dw - 0.12, h - 0.16, 0.005, Dk, x, 0, d / 2 + 0.013, {r: 0.015}); ctx.box(0.02, 0.1, 0.03, M.chrome, x + (k % 2 ? -1 : 1) * (dw / 2 - 0.06), -h / 2 + 0.12, d / 2 + 0.02, {r: 0.008}); }
}
export function diningChair(ctx, {color = 0xb98a55, seat = null} = {}) {
  const C = tint(color), S = tint(seat ?? color);
  for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) ctx.cyl(0.022, 0.018, 0.44, C, x, 0.22, z, {n: 8});
  ctx.rod([-0.18, 0.12, -0.18], [0.18, 0.12, -0.18], 0.012, C); ctx.rod([-0.18, 0.12, 0.18], [0.18, 0.12, 0.18], 0.012, C);
  ctx.box(0.44, 0.05, 0.42, S, 0, 0.46, 0, {r: 0.025}); ctx.box(0.4, 0.03, 0.38, tint(new THREE.Color(seat ?? color).lerp(new THREE.Color(0xffffff), 0.15).getHex()), 0, 0.495, 0.01, {r: 0.015});
  for (const x of [-0.18, 0.18]) ctx.cyl(0.022, 0.02, 0.48, C, x, 0.7, -0.19, {n: 8});
  ctx.box(0.42, 0.1, 0.04, C, 0, 0.92, -0.19, {r: 0.02}); for (const x of [-0.08, 0, 0.08]) ctx.cyl(0.012, 0.012, 0.36, C, x, 0.68, -0.19, {n: 6});
}
export function laptop(ctx, {x = 0, z = 0, ry = 0, screen = 0xdfe8ff, intensity = 0.8, open = 1.85} = {}) {
  const c = ctx.at(x, 0, z, ry), B = tint(0x9aa0a8, {metalness: 0.5, roughness: 0.35});
  c.box(0.34, 0.018, 0.23, B, 0, 0.009, 0, {r: 0.008}); c.box(0.3, 0.004, 0.12, M.black, 0, 0.02, -0.025); c.box(0.1, 0.003, 0.06, tint(0x8a9098), 0, 0.02, 0.07);
  const lid = c.at(0, 0.018, -0.115); lid.box(0.34, 0.22, 0.012, B, 0, 0.11, 0, {r: 0.008, rx: -(open - Math.PI / 2)}); lid.box(0.3, 0.18, 0.003, glowM(screen, intensity), 0, 0.11, 0.008, {rx: -(open - Math.PI / 2)});
}
