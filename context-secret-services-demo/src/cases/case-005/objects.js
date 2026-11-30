// Case 005 inspectable objects: eight pieces of evidence, five people whose answers change with what you've
// filed, and festive town-hall things (no killer elves, no supernatural Santa).
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});
const T = P.table;

export const objects = [
  // Evidence.
  object('watch-box', 'Open watch box', T.x, T.z, 1.3, .35, 'watch'),
  object('card', 'The Secret Santa note', T.x - 0.3, T.z + 0.3, 1.15, .3, 'card'),
  object('parcel', 'Unopened parcel', T.x + 0.65, T.z - 0.15, 1.3, .35, 'parcel'),
  object('paper', 'Torn burgundy paper', T.x - 0.65, T.z + 0.1, 1.2, .35, 'paper'),
  object('checkin', 'Check-in ledger', P.checkin.x, P.checkin.z, 1.3, .5, 'checkin'),
  object('tote', 'Tote on the bench', P.bench.x, P.bench.z, 1.0, .4, 'tote'),
  object('binder', 'Work binder', P.cocoa.x - 0.35, P.cocoa.z, 1.2, .35, 'keys'),
  object('coat', 'Grey coat (ticket 31)', P.hooks.x + 0.15, P.hooks.z - 0.25, 1.7, .4, 'valuation'),
  object('camera', 'Event photographer’s camera', P.camera.x, P.camera.z, 1.8, .4, 'collection'),
  // People.
  person('host', 'Adrian Voss', P.host.x, P.host.z, 2.85, [
    {after: ['keys', 'valuation'], text: 'He looks at the envelope, then at the coat hooks. “I think I’d like to speak to a solicitor.”'},
    {after: ['keys'], text: '“I was never in that flat that day. The log must be wrong. Logs are wrong all the time.”'},
    {after: ['watch'], text: '“Of course. Keep it. I was only trying to help.” He keeps glancing at the box.'},
    {text: '“Awful business. Here, let me take that suspicious parcel somewhere safe, before anything else goes missing.”'},
  ]),
  person('hana', 'Hana Morley', P.hana.x, P.hana.z, 2.8, [
    {after: ['valuation'], text: '“Someone tried to sell it?” She closes her hand around the watch. “Three weeks. I thought it was gone.”'},
    {after: ['watch'], text: '“The engraving’s mine. ‘For H., always on time.’ And the mark from the repair. I posted photos everywhere.”'},
    {text: '“It was stolen from my flat three weeks ago. And it comes back wrapped, from ‘Santa’, in front of everyone.”'},
  ]),
  person('santa', 'Santa (Walt, a volunteer)', P.santa.x, P.santa.z, 2.6, [
    {after: ['collection'], text: '“Two parcels in cubby fourteen. I took both. That’s what the cubbies are for.” He takes off his hat. “I just hand them out.”'},
    {text: '“Forty years with the post office, delivering things I never opened. I collect from the cubbies and hand them out. I didn’t wrap a thing.”'},
  ]),
  person('nora', 'Nora Voss', P.nora.x, P.nora.z, 2.75, [
    {after: ['card', 'paper', 'tote'], text: '“I put it there.” Barely a whisper. “I found it in Adrian’s drawer, with the engraving from her post. I couldn’t hand it to her with him in the room.”'},
    {after: ['card'], text: 'You show her the rubbing. She goes very still. “Where did you get that?” Her eyes go to her brother, then to the floor.'},
    {text: '“I don’t know anything about it.” She grips her cocoa and doesn’t look up.'},
  ]),
  person('coatcheck', 'Coat-check volunteer', P.coatcheck.x, P.coatcheck.z, 2.7, [
    {after: ['tote'], text: '“Like I said, about six Nora went over to the cubbies, then turned right round when her brother came in. Left her tote here with me.”'},
    {text: '“About six, Nora went towards the cubbies with something, then turned right round the second Adrian walked in.”'},
  ]),
  // The hall.
  object('tree', 'Christmas tree', P.tree.x + 0.9, P.tree.z + 0.6, 2.2, .7, null, 'Lights, brass bells and red baubles. The presents underneath are for the children’s raffle.'),
  object('wrap-desk', 'Wrapping station', P.wrapDesk.x, P.wrapDesk.z, 1.3, .55, null, 'A public roll of burgundy paper, ribbon spools, scissors and tags. The roll’s back is plain white: no shop labels.'),
  object('bin', 'Wrapping bin', P.bin.x, P.bin.z, 0.9, .25, null, 'Offcuts, ribbon ends, and somebody’s abandoned attempt at a bow.'),
  object('throne', 'Santa’s throne', P.throne.x, P.throne.z, 1.6, .55, null, 'Red velvet, a little worn. The volunteer rota is taped to the back: “Santa — Walt B.”'),
  object('sack', 'Santa’s sack', P.sack.x, P.sack.z, 0.9, .35, null, 'Empty now. Every parcel in it came straight from the cubbies.'),
  object('cubbies', 'Collection cubbies', P.cubbies.x, P.cubbies.z + 0.35, 2.0, .7, null, 'Numbered cubbies, one per participant. Number 14 is empty: both its parcels went out with Santa.'),
  object('cocoa', 'Hot-chocolate table', P.cocoa.x + 0.25, P.cocoa.z, 1.2, .4, null, 'An urn of cocoa, mugs, and a plate of slightly burnt gingerbread.'),
  object('coat-desk', 'Coat-check desk', P.coatDesk.x, P.coatDesk.z, 1.2, .45, null, 'The ticket book: “31 · grey wool coat · A. Voss” and “32 · canvas tote · N. Voss”. Reading glasses and a flask of something warm.'),
  object('door', 'Hall doors', 0.0, 2.45, 1.8, .5, null, 'Snow is coming in on people’s boots. Nobody has left since the unwrapping.'),
];
