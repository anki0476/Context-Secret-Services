// Per-character recolouring for sculpted NPCs. Their clothes and hair are painted into one texture, so a small
// shader picks out a colour range (e.g. "the blue shirt": hue 205–245°, saturated) and re-tints just those
// pixels for this copy of the model. Skin sits in a different range and is left alone.
import * as THREE from 'three';

// What can be recoloured on each model: up to two regions, as sRGB hue range (degrees, may wrap past 360),
// minimum saturation and a value (brightness) range.
export const RECOLOR_RULES = {
  youngMan:  [{hue: [205, 248], sat: 0.40, val: [0.18, 1.0], role: 'shirt'}, {hue: [5, 42], sat: 0.35, val: [0.0, 0.28], role: 'hair'}],
  youngWoman:[{hue: [340, 367], sat: 0.38, val: [0.42, 1.0], role: 'shirt'}, {hue: [5, 42], sat: 0.35, val: [0.0, 0.28], role: 'hair'}],
  youngMan2: [{hue: [338, 372], sat: 0.65, val: [0.30, 1.0], role: 'shirt'}, {hue: [192, 238], sat: 0.28, val: [0.15, 1.0], role: 'trousers'}], // shirt sat 0.65: below that his reddish-brown skin is caught too and takes the shirt colour
  winterGirl:[{hue: [200, 245], sat: 0.45, val: [0.0, 0.5], role: 'coat'}, {hue: [8, 34], sat: 0.6, val: [0.45, 1.0], role: 'gingerHair'}, {hue: [100, 150], sat: 0.25, val: [0.1, 1.0], role: 'sweater'}],
};
// Palettes: a shirt is a new hue; hair is a hue/saturation/brightness change from the painted dark brown.
const SHIRTS = [0, 55, 95, 150, 185, 230, 270, 315, 340, 205, 125, 45];
// painted hair is dark brown (~25°): brown, black, auburn, golden blonde, grey, chestnut
const HAIR = [{h: 0, s: 1, v: 1}, {h: 0, s: 0.55, v: 0.45}, {h: -12, s: 1.4, v: 1.5}, {h: 13, s: 0.85, v: 2.5}, {h: 0, s: 0.08, v: 2.3}, {h: -5, s: 1.2, v: 1.3}];
// winter coats stay dark (a hue change at the painted navy's brightness); ginger hair has its own palette
const COATS = [220, 350, 140, 280, 25, 190, 0];
const GINGER = [{h: 0, s: 1, v: 1}, {h: 0, s: 0.75, v: 0.42}, {h: 0, s: 0.4, v: 0.18}, {h: 14, s: 0.65, v: 1.12}, {h: -10, s: 1.05, v: 0.8}];
const SWEATERS = [130, 0, 210, 45, 290, 170];
const TROUSERS = [{h: 215, s: 1, v: 1}, {h: 30, s: 0.5, v: 1.1}, {h: 0, s: 0.05, v: 0.7}, {h: 100, s: 0.5, v: 0.9}, {h: 260, s: 0.6, v: 0.9}];

// Choose a look for copy number `seed`: spreads shirts and hair so neighbours rarely match.
export function lookFor(key, seed) {
  const rules = RECOLOR_RULES[key] || [];
  return rules.map((r, i) => {
    if (r.role === 'shirt') return {mode: 'hue', h: SHIRTS[(seed * 5 + i * 3 + key.length) % SHIRTS.length], s: 1, v: 1};
    if (r.role === 'hair') { const c = HAIR[(seed * 7 + 1) % HAIR.length]; return {mode: 'shift', ...c}; }
    if (r.role === 'coat') return {mode: 'hue', h: COATS[(seed * 3) % COATS.length], s: 1, v: 1};
    if (r.role === 'gingerHair') { const c = GINGER[(seed * 2 + 1) % GINGER.length]; return {mode: 'shift', ...c}; }
    if (r.role === 'sweater') return {mode: 'hue', h: SWEATERS[(seed * 5 + 2) % SWEATERS.length], s: 1, v: 1};
    const c = TROUSERS[(seed * 3 + 2) % TROUSERS.length]; return {mode: 'hue', ...c};
  });
}

export function applyRecolor(material, key, look) {
  const rules = RECOLOR_RULES[key]; if (!rules || !material?.map) return;
  const u = {};
  rules.forEach((r, i) => {
    u[`rcHue${i}`] = {value: new THREE.Vector2(r.hue[0] / 360, r.hue[1] / 360)}; u[`rcSV${i}`] = {value: new THREE.Vector3(r.sat, r.val[0], r.val[1])};
    const L = look[i] || {mode: 'shift', h: 0, s: 1, v: 1};
    u[`rcTo${i}`] = {value: new THREE.Vector4(L.h / 360, L.s, L.v, L.mode === 'hue' ? 1 : 0)};
  });
  const n = rules.length;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      ${rules.map((_, i) => `uniform vec2 rcHue${i}; uniform vec3 rcSV${i}; uniform vec4 rcTo${i};`).join('\n')}
      vec3 rc_rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
      vec3 rc_hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
      vec3 rc_apply(vec3 lin, vec2 hr, vec3 sv, vec4 to){
        vec3 srgb=pow(max(lin,0.0),vec3(1./2.2)); vec3 h=rc_rgb2hsv(srgb);
        float hue=h.x; if(hr.y>1.0 && hue<hr.y-1.0) hue+=1.0;
        float inHue=smoothstep(hr.x-0.02,hr.x+0.01,hue)*(1.0-smoothstep(hr.y-0.01,hr.y+0.02,hue));
        float w=inHue*smoothstep(sv.x-0.08,sv.x+0.04,h.y)*smoothstep(sv.y-0.04,sv.y+0.02,h.z)*(1.0-smoothstep(sv.z-0.02,sv.z+0.04,h.z));
        if(w<0.001) return lin;
        vec3 n=h; if(to.w>0.5){ n.x=fract(to.x + (hue-(hr.x+hr.y)*0.5)*0.35); } else { n.x=fract(h.x+to.x); }
        n.y=clamp(h.y*to.y,0.0,1.0); n.z=clamp(h.z*to.z,0.0,1.0);
        return mix(lin, pow(rc_hsv2rgb(n),vec3(2.2)), w);
      }`).replace('#include <map_fragment>', `#include <map_fragment>
      ${rules.map((_, i) => `diffuseColor.rgb = rc_apply(diffuseColor.rgb, rcHue${i}, rcSV${i}, rcTo${i});`).join('\n')}`);
  };
  material.customProgramCacheKey = () => `rc-${key}-${n}`;
  material.needsUpdate = true;
}

// A uniform: every clothing pixel below the neck repainted one colour (nurse's scrubs, a doctor's whites). The
// neck cut uses the mesh's own height, so eyes, brows and hair are never touched. match picks the clothes:
// 'dark' = near-black, unsaturated (a black suit); 'clothes' = the young woman's pink top and grey trousers.
export function applyUniform(mesh, {color, match, below = 0.62}) {
  const g = mesh.geometry, mat = mesh.material; if (!g || !mat) return;
  g.computeBoundingBox(); const bb = g.boundingBox, cut = bb.min.y + (bb.max.y - bb.min.y) * below;
  const c = new THREE.Color(color), u = {unCol: {value: new THREE.Vector3(c.r, c.g, c.b)}, unCut: {value: cut}};
  const test = match === 'dark' ? 'h.z<0.42 && h.y<0.45' : '((h.x>0.93||h.x<0.03) && h.y>0.3 && h.z>0.4) || (h.y<0.28 && h.z>0.12 && h.z<0.62)';
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUnY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUnY = position.y;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying float vUnY; uniform vec3 unCol; uniform float unCut;
      vec3 un_hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (vUnY < unCut) { vec3 h = un_hsv(pow(max(diffuseColor.rgb,0.0),vec3(1./2.2))); if (${test}) diffuseColor.rgb = unCol * (0.88 + 0.25 * h.z); }`);
  };
  mat.customProgramCacheKey = () => `un-${match}-${cut.toFixed(3)}`;
  mat.needsUpdate = true;
}

// A fixed costume change for one model: the painted cloak hue (green, 120–185°) becomes `cloak`, keeping its
// shading, and the unsaturated mask on the head (above `maskAbove` of the mesh height) becomes `mask`.
// Used for Case 6's masked visitor, so the costume is the game's own design (oxblood cloak, ivory mask).
export function applyCostume(mesh, {cloak, mask, maskAbove = 0.8}) {
  const g = mesh.geometry, mat = mesh.material; if (!g || !mat) return;
  g.computeBoundingBox(); const bb = g.boundingBox, cut = bb.min.y + (bb.max.y - bb.min.y) * maskAbove;
  const a = new THREE.Color(cloak), b = new THREE.Color(mask ?? 0), useMask = mask != null;
  const u = {csCloak: {value: new THREE.Vector3(a.r, a.g, a.b)}, csMask: {value: new THREE.Vector3(b.r, b.g, b.b)}, csCut: {value: cut}};
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCsY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCsY = position.y;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying float vCsY; uniform vec3 csCloak; uniform vec3 csMask; uniform float csCut;
      vec3 cs_hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 h = cs_hsv(pow(max(diffuseColor.rgb,0.0),vec3(1./2.2)));
        float green = smoothstep(0.27, 0.30, h.x) * (1.0 - smoothstep(0.50, 0.53, h.x)) * smoothstep(0.09, 0.15, h.y);
        if (green > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, csCloak * (0.35 + 2.4 * h.z), green);
        else if (${useMask ? 'true' : 'false'} && vCsY > csCut && h.y < 0.22 && h.z > 0.1) diffuseColor.rgb = csMask * (0.72 + 0.5 * h.z); }`);
  };
  mat.customProgramCacheKey = () => `cs-${useMask}-${cut.toFixed(3)}`;
  mat.needsUpdate = true;
}

// A host's own look (Case 1's CEO): light hair becomes `hair`, and the near-black jacket between `jacketFrom`
// and `jacketTo` (fractions of the mesh height) becomes `jacket`, keeping the painted shading. Above `hairAbove`
// every light, unsaturated pixel is hair. Between `sideFrom` and `hairAbove` (eye level) only the sides and back
// count, so the sideburns change but the whites of the eyes, at the front of the face (z > faceZ), never do.
// Darker than `jacketMaxV` counts as jacket, so a lighter shirt underneath and the trousers below keep theirs.
export function applyHostLook(mesh, {hair, hairAbove = 0.86, sideFrom = 0.8, faceZ = 0.05, hairMinV = 0.42, jacket, jacketFrom = 0.42, jacketTo = 0.8, jacketMaxV = 0.2}) {
  const g = mesh.geometry, mat = mesh.material; if (!g || !mat) return;
  g.computeBoundingBox(); const bb = g.boundingBox, H = bb.max.y - bb.min.y, at = f => bb.min.y + H * f;
  const a = new THREE.Color(hair), b = new THREE.Color(jacket);
  const u = {hlHair: {value: new THREE.Vector3(a.r, a.g, a.b)}, hlJacket: {value: new THREE.Vector3(b.r, b.g, b.b)},
    hlCuts: {value: new THREE.Vector4(at(hairAbove), at(jacketFrom), at(jacketTo), at(sideFrom))}, hlV: {value: new THREE.Vector3(hairMinV, jacketMaxV, faceZ)}};
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHlP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHlP = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vHlP; uniform vec3 hlHair; uniform vec3 hlJacket; uniform vec4 hlCuts; uniform vec3 hlV;
      vec3 hl_hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 h = hl_hsv(pow(max(diffuseColor.rgb,0.0),vec3(1./2.2)));
        bool hairZone = vHlP.y > hlCuts.x || (vHlP.y > hlCuts.w && vHlP.z < hlV.z);
        if (hairZone && h.y < 0.25 && h.z > hlV.x) diffuseColor.rgb = hlHair * (0.6 + 0.9 * h.z);
        else if (vHlP.y > hlCuts.y && vHlP.y < hlCuts.z && h.y < 0.45 && h.z < hlV.y) diffuseColor.rgb = hlJacket * (0.78 + 1.1 * h.z); }`);
  };
  mat.customProgramCacheKey = () => `hl-${hairAbove}-${sideFrom}-${faceZ}-${jacketFrom}-${jacketTo}-${jacketMaxV}-${hairMinV}`;
  mat.needsUpdate = true;
}
