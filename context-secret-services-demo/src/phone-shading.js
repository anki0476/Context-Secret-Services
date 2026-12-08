// Phone shading: a cheaper version of three.js's physically based lighting for the phone tiers, the way mobile
// games ship lighter shader variants of the same materials.
//
// Why: measured on a phone-class GPU, most of the frame went to lighting maths on every pixel: each of the room's
// ~10 lights evaluates a GGX highlight plus a multiple-scattering energy correction (two more BRDF table
// approximations per light), and every pixel also samples the blurred environment map for its reflection.
//
// What changes (phones only; desktop renders exactly as before):
//  - light highlights keep the same GGX shape and size (Case 7's moonlit water keeps its glow), without the
//    multiple-scattering correction, which only brightens very rough metal highlights slightly;
//  - rough surfaces (roughness >= 0.5, most of these dioramas) take their faint environment reflection from the
//    environment light already computed for them instead of a second filtered lookup: at that roughness the two
//    agree. Glossy surfaces (water, glass, polished floors) keep the exact reflection.
// Materials, colours, textures, shadows and the diffuse lighting are untouched, and every material keeps its
// identity, so roof fades, flickering bulbs and other runtime changes keep working.
import * as THREE from 'three';
import {TIER} from './device-tier.js';

// ?shading=full keeps the full lighting on a phone tier (testing, side-by-side comparisons).
const full = typeof location !== 'undefined' && new URLSearchParams(location.search).get('shading') === 'full';
if (TIER !== 'desktop' && !full) {
  const C = THREE.ShaderChunk;
  const direct = 'BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material )';
  const radiance = 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';
  // Only what's recognised is patched, so a future three.js upgrade falls back to the full shading, not a broken one.
  if (C.lights_physical_pars_fragment.includes(direct)) C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(direct, 'BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )');
  if (C.lights_fragment_maps.includes(radiance)) C.lights_fragment_maps = C.lights_fragment_maps.replace(radiance, 'radiance += material.roughness < 0.5 ? getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) : iblIrradiance * RECIPROCAL_PI;');
  // Soft shadows: three.js's soft filter reads the shadow map 16 times per pixel (the map is packed depth, so
  // there's no hardware filtering), and on a GPU limited by pixels that was about half the frame (measured on
  // Case 5). Phones blend the 4 nearest shadow texels instead: still smooth, anti-aliased edges, a quarter of the
  // reads. The penumbra is a little tighter, which a 6" screen doesn't show.
  const pars = C.shadowmap_pars_fragment, from = pars.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), to = pars.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', from);
  if (from > 0 && to > from && pars.slice(from, to).includes('uv -= f * texelSize;')) {
    C.shadowmap_pars_fragment = pars.slice(0, from) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = mix(
				mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( texelSize.x, 0.0 ), shadowCoord.z ), f.x ),
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, texelSize.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ),
				f.y );
		` + pars.slice(to);
  }
}
