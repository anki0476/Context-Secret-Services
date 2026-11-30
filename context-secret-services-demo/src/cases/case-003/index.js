// Case 003 (full script) bundle: story, layout, objects, 3D environment, Eli, interactive evidence,
// the claims-and-order reconstruction and the reenactment. Fallback: ../case-003-lite.
import './case-003.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildHussParty as buildEnvironment} from './environment.js';
import {createHooperEli as createHost} from '../../characters/hooper-eli.js';
import {audio, scrub} from './beats.js';
import {compare} from './compare.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';
// Background life: passers-by, birds, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {walkers: [{x0: -9, x1: 9, z: 5.45}, {x0: -9, x1: 9, z: 5.45, start: 0.5, seed: 3}], birds: {x: 1, z: -1, y: 6.2, r: 6, count: 4}, sconces: [[6.54, 1.0, -3.4, -Math.PI / 2], [6.54, 1.0, -0.4, -Math.PI / 2], [6.54, 1.0, 1.6, -Math.PI / 2]]};

export default {story, layout, objects, buildEnvironment, createHost, beats: {audio, scrub, compare}, reconstruct, epilogue, ambient: AMBIENT};
