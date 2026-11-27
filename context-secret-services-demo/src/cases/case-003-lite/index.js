// Case 003 bundle: story + layout + objects + 3D environment + Eli + interactive evidence beats.
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildHussParty as buildEnvironment} from './environment.js';
import {createHooperEli as createHost} from '../../characters/hooper-eli.js';
import * as beats from './beats.js';
export default {story, layout, objects, buildEnvironment, createHost, beats};
