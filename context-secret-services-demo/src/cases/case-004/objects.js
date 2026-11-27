// Case 004 inspectable objects: nine pieces of evidence, five people whose answers change with what
// you've filed, and grounded premiere-night clutter (no comic villains, no pratfalls).
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});

export const objects = [
  // Evidence.
  object('tripod', 'Camera monitor', P.tripod.x, P.tripod.z, 1.9, .5, 'frame'),
  object('stand', 'Staging display stand', P.stand.x, P.stand.z, 1.6, .6, 'stands'),
  object('tray', 'Accessories tray', P.tray.x, P.tray.z, 1.3, .45, 'clasp'),
  object('continuity', 'Continuity record', P.continuity.x - 0.1, P.continuity.z, 1.8, .4, 'continuity'),
  object('laptop', 'Release schedule laptop', P.laptop.x, P.laptop.z, 1.3, .5, 'schedule'),
  object('display', 'Empty exhibition cabinet', P.display.x, P.display.z, 1.8, .55, 'check'),
  object('desk', 'Dispatch desk', P.desk.x, P.desk.z, 1.3, .6, 'dispatch'),
  object('monitor', 'Rehearsal monitor', P.monitor.x, P.monitor.z, 1.7, .5, 'rehearsal'),
  object('lx07', 'Lighting case LX-07', P.lx07.x, P.lx07.z, 1.4, .55, 'case'),
  // People.
  person('host', 'Robert Vale', P.host.x, P.host.z, 2.9, [
    {after: ['frame', 'clasp', 'check'], text: '“So it was never about me holding it.” A pause. “I’d still like someone to tell the people outside.”'},
    {after: ['frame'], text: '“Those photographs are my work. They aren’t a record of my evening.”'},
    {text: '“I was told the campaign would show range.” He looks at the posters, all of them him. “It certainly did.”'},
  ]),
  person('celia', 'Celia Ward, event coordinator', P.celia.x, P.celia.z, 2.85, [
    {after: ['dispatch', 'case'], text: 'She looks at the case number for a long moment. “I think I should speak to the archive directly.”'},
    {after: ['check'], text: '“Of course the display was checked. I did it myself.” She glances at the screens. “But we do have pictures.”'},
    {text: '“I’m not making an accusation. I’m saying we have pictures.” She offers you the loan paperwork before you ask.'},
  ]),
  person('attendant', 'Lobby attendant', P.attendant.x, P.attendant.z, 2.7, [
    {after: ['dispatch'], text: '“Like I said: about half six, Celia opened the cabinet. Said she was getting the archive handover ready early. I didn’t think twice.”'},
    {text: '“Half six-ish Celia opened the cabinet. Said she was preparing the archive’s collection early. She has the key, so…”'},
  ]),
  person('mira', 'Mira Sen, costume supervisor', P.mira.x, P.mira.z, 2.75, [
    {after: ['clasp', 'continuity'], text: '“Magnetic clasp, back in my tray at 18:05, logged. The camera made it look like more than it was. That’s its job.”'},
    {text: '“I can tell you what he wore, what he carried, and when I got it back. Start there.”'},
  ]),
  person('owen', 'Owen Price, projectionist', P.owen.x, P.owen.z, 2.75, [
    {after: ['schedule'], text: '“The upload is new. The footage isn’t.” He rubs his eyes. “I scheduled those posts. I didn’t think they’d become evidence.”'},
    {text: '“Tonight’s footage? Well, it’s… footage from tonight. Sort of. It depends what you mean by tonight.”'},
  ]),
  // Lobby.
  object('poster', '“Trust no one” poster', P.poster.x, P.poster.z, 2.0, .35, null, '“TRUST NO ONE. ESPECIALLY HIM.” It was an effective slogan an hour ago.'),
  object('promo', 'Promo screen', P.promo.x, P.promo.z + 0.3, 2.2, .5, null, 'Robert straightens his spy’s cuff and accepts the necklace. The screen cuts to black just before the exchange finishes.'),
  object('concession', 'Concession counter', P.concession.x, P.concession.z, 1.2, .5, null, 'Popcorn, ice, and cups set out for guests who haven’t been admitted.'),
  object('ticket', 'Ticket table', P.ticket.x, P.ticket.z, 1.1, .4, null, 'A guest list, a stamp, and a sign: “ADMISSION SUSPENDED · THANK YOU FOR YOUR PATIENCE”.'),
  object('sofa', 'Lobby sofa', P.sofa.x, P.sofa.z, 1.0, .5, null, 'Burgundy velvet, worn at the arms. Nobody is sitting down tonight.'),
  // Screening room.
  object('table', 'Handover table', P.table.x, P.table.z, 1.5, .45, null, 'The white-clothed table from THE HANDOVER. A tape mark shows where the spy sat.'),
  object('lamp', 'Stage lamp LX-07B', P.lamp.x, P.lamp.z, 2.4, .35, null, 'Still mounted beside the stage. Its stencil says LX-07: it belongs in the case in the loading passage.'),
  object('board', 'Clapper board', P.board.x, P.board.z, 1.2, .3, null, '“VALE PROMO · SC 3 · TK 2.” Chalk dust and a date.'),
  // Dressing room.
  object('mirror', 'Dressing mirror', P.mirror.x, P.mirror.z, 1.6, .5, null, 'Bulbs, pins, spirit gum and a continuity photo for each look. The polish has a lot of work behind it.'),
  object('rack', 'Costume rack', P.rack.x, P.rack.z, 1.8, .5, null, 'Three costumes: a tailored spy’s suit, an original masked-vigilante suit, a dark burglar’s coat. Garment bags, repair thread.'),
  // Booth.
  object('projector', 'Projector', P.projector.x, P.projector.z, 1.6, .45, null, 'Warm, threaded, and waiting for a premiere that hasn’t started.'),
  // Loading passage.
  object('cases', 'Equipment cases', P.cases.x, P.cases.z, 1.1, .5, null, 'Ordinary flight cases waiting for the hire company. People move valuable things through here all the time.'),
  object('roller', 'Loading door', P.roller.x, P.roller.z + 0.35, 1.8, .6, null, 'Locked. Outgoing collections were stopped at 18:50.'),
];
