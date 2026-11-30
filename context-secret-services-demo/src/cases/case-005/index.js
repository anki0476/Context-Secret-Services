// Case 005 bundle: story, layout, objects, the town hall diorama, Adrian (on site, hovering near the evidence),
// interactive evidence, the claims-and-order reconstruction and the reenactment.
import '../case-003/case-003.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildSantaHall as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {watch, paper, scrub} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

const createHost = () => createTownsperson(LOOKS.adrian);
import {rub} from './beats.js';
const onReady = ({world, found}) => world.env?.setFound?.(found);
// Background life: passers-by, birds, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {winter: true, walkers: [{x0: -9, x1: 9, z: 5.45}, {x0: -9, x1: 9, z: 5.45, start: 0.5, seed: 2}], smoke: [[-3.5, 4.85, -3.8]], sconces: [[4.54, 1.0, -3.2, -Math.PI / 2], [4.54, 1.0, -0.6, -Math.PI / 2], [4.54, 1.0, 1.7, -Math.PI / 2]]};

export default {story, layout, objects, buildEnvironment, createHost, beats: {watch, paper, scrub, rub}, reconstruct, epilogue, onReady, music: '/audio/snow-on-the-ledger.mp3', ambient: AMBIENT};
