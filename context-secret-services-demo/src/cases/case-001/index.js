// Case 001 bundle: story + layout + objects + 3D environment.
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildOfficeParty as buildEnvironment} from './environment.js';
// Background life: passers-by, birds, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {walkers: [{x0: -7, x1: 8, z: 7.0, y: -7.38, scale: 0.95}, {x0: -7, x1: 8, z: 7.0, y: -7.38, scale: 0.95, start: 0.55, seed: 2}], birds: {x: 0, z: -1, y: 6.5, r: 7, count: 5, color: 0xf4f1ea}};

export default {story, layout, objects, buildEnvironment, ambient: AMBIENT};
