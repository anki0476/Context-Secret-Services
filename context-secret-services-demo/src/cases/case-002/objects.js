// Case 004 (Round Seven, folder case-002) inspectable objects: evidence, the props of her alibi, and ordinary things.
import {PLACES as P, LOT} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here explains the photograph.') => ({id, name, x, z, y, radius, clue, note});
const area = (id, name, bounds, y, note) => ({...object(id, name, (bounds[0] + bounds[1]) / 2, (bounds[2] + bounds[3]) / 2, y, 0, null, note), bounds});

const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});

export const objects = [
  person('landlord', 'Mr Varga, the landlord', P.landlord.x, P.landlord.z, 2.9, [
    {after: ['tag'], text: '“A shop sticker? I didn’t look that closely. I was busy dropping my wrench.” He rubs the back of his neck. “It looked real enough to me.”'},
    {text: '“I came to fix a sink. I pulled the trap apart and there it was.” He shudders. “She laughed, took it off me, paid the rent and said ‘Round Seven’. I took a photo. Everyone took a photo after that.”'},
  ]),
  // Evidence.
  object('sink-trap', 'Sink trap', P.sink.x, P.sink.z + 0.25, 1.15, .45, 'tag'),
  object('sofa', 'Sofa', P.sofa.x - 0.3, P.sofa.z, 1.5, 1.0, 'chat'),
  object('fridge', 'Fridge', P.fridge.x, P.fridge.z + 0.3, 2.4, .5, 'discharge'),
  object('bin', 'Bathroom bin', P.bin.x, P.bin.z, 1.0, .3, 'dye'),
  object('tray', 'Seedling tray', P.tray.x, P.tray.z, 0.9, .35, 'seedlings'),
  // Containers and red herrings.
  object('prop-box', 'Box marked “BUTCHER’S BASEMENT”', P.propBox.x, P.propBox.z, 1.3, .55, null,
    'Escape-room props: a rubber cleaver, a latex hand, a sheet of price stickers. One sticker is missing from the row marked “SILICONE EAR”.'),
  object('trunk', 'Car trunk', P.trunk.x, P.trunk.z, 1.9, .45, null,
    'A folded tarp, duct tape and a shovel caked in fresh soil. A “LOCKED IN · RETURN TO STORE” sticker has been slapped on the tarp, as if anyone would ask.'),
  object('jugs', 'Jugs by the house', P.jugs.x, P.jugs.z, 1.0, .35, null,
    'Three jugs: “POOL SHOCK · CHLORINE”. Two are empty. The plunge pool is still going green.'),
  object('saw', 'Power saw', P.saw.x, P.saw.z, 0.9, .35, null,
    'A circular saw, back in its box. The receipt says Saturday. The blade guard has been scrubbed very, very clean.'),
  object('bed', 'The hole in the yard', P.bed.x, P.bed.z, 1.0, .9, null,
    'Two metres long, one wide, and much deeper than a vegetable bed needs to be. White powder is scattered in the soil.'),
  object('mop', 'Mop and bucket', P.mop.x, P.mop.z, 1.4, .3, null,
    'The mop head is stained a dark red. It smells of bleach, not cherries.'),
  object('puddle', 'Red puddle', P.puddle.x, P.puddle.z, 0.6, .4, null,
    'Smeared, darker at the edges, and stubborn. Someone has been at it with bleach.'),
  object('toolbox', 'Landlord’s toolbox', P.toolbox.x, P.toolbox.z, 0.9, .3, null,
    'Left behind in a hurry: a wrench, plumber’s tape, and a half-eaten sandwich. Whoever fixed this sink did not stay to finish.'),
  object('counter', 'Kitchen counter', P.counter.x + 0.6, P.counter.z, 1.7, .5, null,
    'A get-well-soon card: “Heal fast! Love, the Locked In crew 🔒” Every name is signed except Kai’s.'),
  object('coffee', 'Coffee table', P.coffee.x, P.coffee.z, 1.1, .5, null,
    'A TV remote, an unopened box of painkillers and a Locked In shift sheet. Kai’s Saturday shift is marked “NO SHOW”.'),
  object('tub', 'Bathtub', P.tub.x, P.tub.z, 1.0, .6, null,
    'Scrubbed bright white. The plughole cover is missing.'),
  object('pool', 'Plunge pool', P.pool.x, P.pool.z, 0.7, P.pool.r, null,
    'A small plunge pool going green at the edges. Nothing at the bottom but leaves.'),
  object('mailbox', 'Mailbox', P.mailbox.x, P.mailbox.z, 1.3, .25, null,
    'A rent reminder, and a flyer with Kai’s face: “MISSING SINCE FRIDAY”.'),
  object('palm', 'Palm tree', P.palm.x, P.palm.z, 1.6, .5, null, 'A sun-bleached palm. It has seen things, but it isn’t talking.'),
  object('host', 'Dee Marsh', P.host.x, P.host.z, 2.85, .4, null,
    '“It’s a prank, okay? Round Seven,” she says, cradling the cast. “Kai’s going to be insufferable about this.”'),
  area('front-wall', 'House front', [LOT.minX, 2.6, 0.45, 0.75], 1.2, 'Fresh pink paint and a porch light that buzzes. No clue here.'),
];
