// Case 004 (Round Seven, folder case-002) bundle: story + layout + objects + 3D environment + the tenant.
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildRentDay as buildEnvironment} from './environment.js';
import {createTenantDee as createHost} from '../../characters/tenant-dee.js';
// Background life: passers-by, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {walkers: [{x0: -9, x1: 9, z: 5.5}, {x0: -9, x1: 9, z: 5.5, start: 0.6, seed: 1}]};

export default {story, layout, objects, buildEnvironment, createHost, ambient: AMBIENT};
