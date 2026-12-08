// Ambient occlusion on computers: the soft contact shading where a cake meets its table, a crate meets the floor,
// a wall meets the ground. It's what makes a small diorama read as a solid model rather than floating pieces.
//
// How, per frame: the scene is drawn once, multisampled like the normal canvas, into an off-screen image that
// keeps its depth. three.js's GTAO shaders work out the occlusion from that depth at half resolution (a quarter of
// the pixels) and denoise it; it's multiplied into the image, which is then tone-mapped to the screen exactly as
// the normal render would be. No second drawing of the scene and no extra full-size copies.
// Only the live view uses it; stills (the case photo, reconstructions) render exactly as before.
//
// Cost control (world.js): desktop tier only, and if the frame budget is missed with it on, it's the first thing
// switched off for the session, before the resolution is lowered. ?post=0 turns it off (testing).
import * as THREE from 'three';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {TIER} from './device-tier.js';

export const POST_WANTED = TIER === 'desktop' && (typeof location === 'undefined' || new URLSearchParams(location.search).get('post') !== '0');

export function createPost(renderer, scene, camera) {
  if (!POST_WANTED) return null;
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const depth = new THREE.DepthTexture(size.x, size.y); depth.type = THREE.UnsignedIntType;
  const image = new THREE.WebGLRenderTarget(size.x, size.y, {type: THREE.HalfFloatType, samples: 4, depthTexture: depth});
  // The pass is used for its shaders. It's built normally (r181 can't be built depth-only), then pointed at the
  // scene's own depth: with no normal texture, GTAO rebuilds the normals from depth and skips its normals pass.
  const ao = new GTAOPass(scene, camera, Math.max(1, size.x >> 1), Math.max(1, size.y >> 1));
  ao.setGBuffer(depth);
  // Scene units are metres and the dioramas are ~30 m across: a short radius keeps it to contact shading.
  ao.updateGtaoMaterial({radius: 0.6, distanceExponent: 1, thickness: 1, scale: 1, samples: 12, distanceFallOff: 1});
  ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12});
  // The final pass tone-maps to the screen (read from the renderer: each case sets its own) and multiplies the
  // occlusion in on the way, so the multisampled image is never drawn into a second time (that cost a resolve).
  const output = new OutputPass(); output.renderToScreen = true;
  Object.assign(output.uniforms, {tAO: {value: ao.pdRenderTarget.texture}, aoIntensity: {value: 0.9}});
  const frag = output.material.fragmentShader, read = 'gl_FragColor = texture2D( tDiffuse, vUv );';
  if (!frag.includes(read)) return null; // an unexpected three.js version: no occlusion rather than a broken image
  output.material.fragmentShader = frag.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform sampler2D tAO; uniform float aoIntensity;').replace(read, read + ' gl_FragColor.rgb *= mix( 1.0, texture2D( tAO, vUv ).r, aoIntensity );');
  let w = 0, h = 0;
  const tuning = {strength: 0.9}; if (import.meta.env?.DEV) window.__post = {ao, image, tuning}; // dev-only handle for tuning
  return {
    render() {
      renderer.getDrawingBufferSize(size);
      if (size.x !== w || size.y !== h) { w = size.x; h = size.y; image.setSize(w, h); ao.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
      const info = renderer.info, auto = info.autoReset; info.reset(); info.autoReset = false; // count the whole frame (telemetry)
      try {
        renderer.setRenderTarget(image); renderer.clear(); renderer.render(scene, camera);
        const m = ao.gtaoMaterial.uniforms, cam = camera;
        m.cameraNear.value = cam.near; m.cameraFar.value = cam.far;
        m.cameraProjectionMatrix.value.copy(cam.projectionMatrix); m.cameraProjectionMatrixInverse.value.copy(cam.projectionMatrixInverse); m.cameraWorldMatrix.value.copy(cam.matrixWorld);
        ao._renderPass(renderer, ao.gtaoMaterial, ao.gtaoRenderTarget, 0xffffff, 1.0);
        ao.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(cam.projectionMatrixInverse);
        ao._renderPass(renderer, ao.pdMaterial, ao.pdRenderTarget, 0xffffff, 1.0);
        output.uniforms.aoIntensity.value = tuning.strength; output.uniforms.tAO.value = ao.pdRenderTarget.texture;
        output.render(renderer, null, image);
      } finally { renderer.setRenderTarget(null); info.autoReset = auto; }
    },
    dispose() { ao.dispose(); output.dispose(); image.dispose(); depth.dispose(); },
  };
}
