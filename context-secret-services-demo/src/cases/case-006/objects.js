// Case 006 inspectable objects: ten pieces of evidence, six people whose answers change with what you've
// filed, and fan-night clutter. Neither actor from the casting theory appears; nobody claims they did.
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});

export const objects = [
  // Evidence.
  object('tripod', 'Rehearsal camera', P.tripod.x, P.tripod.z, 1.9, .5, 'rehearsal'),
  object('cctv', 'Lobby CCTV monitor', P.desk.x - 0.35, P.desk.z - 0.2, 1.6, .5, 'foyer'),
  object('laptop', 'Dana’s laptop', P.desk.x + 0.35, P.desk.z + 0.1, 1.3, .45, 'messages'),
  object('bust', 'Mannequin and mirror lights', P.bust.x, P.bust.z, 1.9, .5, 'eyes'),
  object('rack', 'Booked costumes', P.rack.x - 0.2, P.rack.z - 0.35, 1.9, .5, 'costumes'),
  object('spares', 'Spare cloak', P.rack.x - 0.2, P.rack.z + 0.4, 1.6, .45, 'cloak'),
  object('av', 'AV cupboard', P.av.x, P.av.z, 1.4, .55, 'avcase'),
  object('hatch', 'Service hatch', P.hatch.x, P.hatch.z, 1.5, .45, 'route'),
  object('locker', 'Transit locker', P.locker.x, P.locker.z, 1.4, .55, 'locker'),
  object('loadcam', 'Loading-bay camera', P.loadCam.x + 0.2, P.loadCam.z, 2.3, .5, 'loadcam'),
  // People.
  person('host', 'Leon Mercer, AV technician', P.host.x, P.host.z, 2.85, [
    {after: ['locker', 'loadcam'], text: 'He takes his cap off and studies it. “I’m not saying anything else until someone from the collective is here.”'},
    {after: ['avcase'], text: '“AV-4? Half the crew borrows my cases. Anyone could have signed it out.” He doesn’t look at the card.'},
    {text: '“Mad night. Honestly, if it was really Cillian I’d have asked for a selfie.” He laughs a little too long. “Need anything from the booth?”'},
  ]),
  person('dana', 'Dana Holt, organizer', P.dana.x, P.dana.z, 2.8, [
    {after: ['messages'], text: '“I thought it was Cillian. The message said the guest couldn’t speak before the reveal.” She stares at the laptop. “It never actually said who, did it.”'},
    {text: '“I escorted the guest backstage myself. The mask, the silence, the secrecy… it had to be one of them. Who else would do that?”'},
  ]),
  person('manager', 'Mr Okafor, manager', P.manager.x, P.manager.z, 2.8, [
    {after: ['route'], text: '“Hold the outgoing collections? Already done. Nothing leaves that loading bay until you say so.”'},
    {text: '“Doors open in forty minutes and the archive is gone. Tell me what you need, Detective.”'},
  ]),
  person('cal', 'Cal (performer)', P.cal.x, P.cal.z, 3.2, [
    {after: ['rehearsal'], text: '“See? Onstage, right there on the tape. And that’s my plate on the shoulder. Look at the frame: no plate.”'},
    {text: '“I never left the stage. Ask anyone. Ask the camera.”'},
  ]),
  person('jonah', 'Jonah (performer)', P.jonah.x, P.jonah.z, 3.2, [
    {after: ['costumes'], text: '“My cloak’s the one with the stitched repair. I tore it at dress rehearsal. Whoever that was, they weren’t in mine.”'},
    {text: '“We were running the entrance when the places call came. Both of us.”'},
  ]),
  // Lobby.
  object('theory', '“Who’s behind the mask?” wall', P.theory.x + 0.2, P.theory.z, 2.2, .7, null,
    'Enlarged eye comparisons, red string, and two printed headshots labelled only “A” and “B”. A fan’s note: “THE EYES DON’T LIE.” They might, under the right lights.'),
  object('snacks', 'Refreshments counter', P.snacks.x, P.snacks.z, 1.2, .5, null, 'Popcorn, a coffee machine, and a duffel bag with a basketball. Someone from Eastgate came for the fan night.'),
  object('ropes', 'Rope line', P.ropes.x, P.ropes.z, 1.0, .5, null, 'Fans are already queueing outside in the wet. Doors open at 19:30.'),
  // Stage and booth.
  object('stage', 'Rehearsal marks', P.stage.x - 0.4, P.stage.z, 1.2, .6, null, 'Two taped crosses: “CAL” and “JONAH”. There was never a third mark.'),
  object('projector', 'Projector', P.projector.x, P.projector.z, 1.5, .4, null, 'Threaded with a leader and nothing else. The screening reels were in the archive.'),
  object('archive', 'Archive cabinet', P.archive.x, P.archive.z, 1.5, .5, null, 'The labelled slot is empty: “COLLECTIVE ORIGINALS + INTERVIEW MASTERS”. No sign of forcing. Whoever opened it knew the latch.'),
  // Corridor.
  object('spill', 'Cleaning powder', P.spill.x, P.spill.z, 0.4, .4, null, 'Spilled by the booth door. One wheel track runs through it toward the loading bay.'),
  object('secCam', 'Security camera', P.secCam.x, P.secCam.z + 0.2, 2.8, .4, null, 'The camera that took the photo everyone is sharing. It sees the corridor, not the bay.'),
  object('mop', 'Mop bucket', P.mop.x, P.mop.z, 0.9, .3, null, 'Abandoned mid-clean, which is why the powder never got swept.'),
  // Loading bay.
  object('trolley', 'Equipment trolley', P.trolley.x, P.trolley.z, 1.0, .45, null, 'White powder still caught in the front wheel’s tread.'),
  object('lockers', 'Staff lockers', P.lockers.x, P.lockers.z, 1.5, .5, null, 'Dented, padlocked, ordinary.'),
];
