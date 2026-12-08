// Case 004 bundle (folder case-009): The Last Safe. Story, layout, objects, Ashgrove Labs on demonstration night,
// Dr Anika Sen by the return dock, interactive evidence, the screen/cabinet/drive reconstruction and the reveal.
import '../case-003/case-003.css';
import '../case-007/case-007.css';
import './case-009.css';
import story from './story.js';
import * as layout from './layout.js';
import {objects} from './objects.js';
import {buildLab as buildEnvironment} from './environment.js';
import {createTownsperson, LOOKS} from '../../characters/townsfolk.js';
import {useNpcModel} from '../../characters/npc-models.js';
import {trace, scrub, compare, flag} from './beats.js';
import {reconstruct} from './reconstruct.js';
import {epilogue} from './epilogue.js';

// Anika, by the return dock, hands empty: the cartridge from the photo is already docked.
function createHost() { return useNpcModel(createTownsperson(LOOKS.anikaSen), 'anikaSen'); }
const onReady = ({world, found}) => world.env?.setFound?.(found);

export default {story, layout, objects, buildEnvironment, createHost, beats: {trace, scrub, compare, flag}, reconstruct, epilogue, onReady};
