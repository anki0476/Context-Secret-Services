// Case 002 bundle: story + layout + objects + 3D environment + the tenant.
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildRentDay as buildEnvironment} from './environment.js';
import {createTenantDee as createHost} from '../../characters/tenant-dee.js';
export default {story, layout, objects, buildEnvironment, createHost};
