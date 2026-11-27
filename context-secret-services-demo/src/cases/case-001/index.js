// Case 001 bundle: story + layout + objects + 3D environment.
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildOfficeParty as buildEnvironment} from './environment.js';
export default {story, layout, objects, buildEnvironment};
