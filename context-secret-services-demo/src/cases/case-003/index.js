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
export default {story, layout, objects, buildEnvironment, createHost, beats: {audio, scrub, compare}, reconstruct, epilogue};
