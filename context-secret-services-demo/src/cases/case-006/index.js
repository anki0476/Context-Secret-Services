// Case 006 bundle: story, layout, objects, fan night at the Orpheum, Leon (on site, "helping"), interactive
// evidence, the claims-and-order reconstruction and the reenactment.
import '../case-003/case-003.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildFanNight as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {scrub, eyes, costumes, cloak} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

const createHost = () => createTownsperson(LOOKS.techLeon);
const onReady = ({world, found}) => world.env?.setFound?.(found);
// Background life: passers-by, birds, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {walkers: [{x0: -9, x1: 9, z: 5.1, seed: 3}, {x0: -9, x1: 9, z: 5.1, start: 0.55}], birds: {x: 0, z: -1, y: 6.6, r: 6.5, count: 4}};

export default {story, layout, objects, buildEnvironment, createHost, beats: {scrub, eyes, costumes, cloak}, reconstruct, epilogue, onReady, ambient: AMBIENT};
