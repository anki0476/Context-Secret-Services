// Case 004 bundle: story, layout, objects, the Orpheum diorama, Robert, interactive evidence, the
// claims-and-order reconstruction and the reenactment. Shares Case 003's reconstruction/reenactment styles.
import '../case-003/case-003.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildOrpheum as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {frame, stands, scrub} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

const createHost = () => createTownsperson(LOOKS.robert);
// Once the world can render: put the spy's handover on the lobby promo screen (it cuts to black in a loop).
function onReady({world}) {
  const cam = layout.CAMERAS.extras[0];
  const url = world.renderView({pos: cam.pos, target: cam.target, fov: cam.fov, w: 512, h: 300, setup: on => world.env?.setStage?.(on ? cam.stage : null)});
  world.env?.setPromo?.(url);
}
// Background life: passers-by, birds, smoke and wall lamps (see src/environment/ambient.js).
const AMBIENT = {walkers: [{x0: -9, x1: 9, z: 5.45, seed: 1}, {x0: -9, x1: 9, z: 5.45, start: 0.45, seed: 2}], birds: {x: 0, z: -1, y: 6.4, r: 6.5, count: 4}, sconces: [[-6.34, 1.0, -1.2, Math.PI / 2], [-6.34, 1.0, 1.4, Math.PI / 2]]};

export default {story, layout, objects, buildEnvironment, createHost, beats: {frame, stands, scrub}, reconstruct, epilogue, onReady, ambient: AMBIENT};
