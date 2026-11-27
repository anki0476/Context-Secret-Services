// Case 003 (full script) inspectable objects: nine pieces of evidence, four people whose answers change
// with what you've established, and grounded ordinary things (no joke props).
import {PLACES as P, COURT} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const area = (id, name, bounds, y, note) => ({...object(id, name, (bounds[0] + bounds[1]) / 2, (bounds[2] + bounds[3]) / 2, y, 0, null, note), bounds});
// A person: their line depends on what the detective has already filed. Repeating Talk unlocks nothing.
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});

export const objects = [
  // Evidence.
  object('phone-bench', 'Court speaker', P.phoneBench.x + 0.3, P.phoneBench.z, 1.2, .4, 'speaker'),
  object('tripod', 'Phone on a tripod', P.tripod.x, P.tripod.z, 1.9, .3, 'stream'),
  object('foyer-bench', 'Foyer bench', P.foyerBench.x, P.foyerBench.z - 0.2, 1.2, .5, 'kit'),
  object('aid-cabinet', 'First-aid cabinet', P.aidCabinet.x + 0.25, P.aidCabinet.z + 0.55, 2.1, .3, 'treatment'),
  object('refresh', 'Nadia’s phone', P.refresh.x + 0.38, P.refresh.z, 1.3, .4, 'photo'),
  object('wheel-marks', 'Wheel marks', P.wheels.x, P.wheels.z, 0.5, .4, 'wheels'),
  object('flight-case', 'Heavy flight case', P.trolley.x, P.trolley.z, 1.5, .5, 'case'),
  object('clipboard', 'Loading clipboard', P.clipboard.x - 0.15, P.clipboard.z, 1.9, .3, 'pickup'),
  object('photo-wall', 'Fundraiser photo wall', P.photoWall.x, P.photoWall.z + 0.15, 2.6, .8, 'video'),
  // People.
  person('host', 'Eli', P.host.x, P.host.z, 2.85, [
    {after: ['speaker', 'stream'], text: '“I needed ten minutes. I didn’t want ten minutes becoming the whole story.” He looks at the court. “It’s still playing, isn’t it.”'},
    {after: ['kit'], text: '“Fine, it was the first-aid kit. My wrist went. But I was on the court before and after. People heard me.”'},
    {text: '“I was on the court. People heard me.” He holds his right wrist a little too carefully.'},
  ]),
  person('mara', 'Mara, the organizer', P.mara.x, P.mara.z, 2.85, [
    {after: ['case', 'pickup'], text: 'She reads the clipboard line twice. “I’d like to speak to someone before I answer anything else.”'},
    {after: ['case'], text: '“Equipment moves all night. I can’t watch every case.” She doesn’t ask what was in it.'},
    {text: '“We counted the collection, sealed it, and put it in the office. It should never have left that room.”'},
  ]),
  person('leon', 'Leon, the DJ', P.leon.x, P.leon.z, 3.3, [
    {after: ['speaker'], text: '“I connected a speaker. Apparently I also supplied an alibi.” He shrugs. “The return list is mine. The extra line isn’t.”'},
    {text: '“I just did the music. Ask Eli about the court, not me.”'},
  ]),
  person('nadia', 'Nadia, the volunteer', P.nadia.x, P.nadia.z, 2.75, [
    {after: ['kit'], text: '“I saw him carrying a case. I shouldn’t have said which one.” She points you to her phone and the photo wall.'},
    {text: '“I saw him with a dark case by the side door. After the money went, I just… assumed.”'},
  ]),
  // The court.
  object('ball', 'Basketball by the fence', P.ball.x, P.ball.z, 0.7, .25, null, 'Stationary. The bouncing continues.'),
  object('hoop', 'Hoop', P.hoop.x, P.hoop.z, 2.6, .4, null, 'A bent rim and a net worn to threads. Someone has practised here for years.'),
  object('court-bench', 'Eli’s kit bag', P.courtBench.x, P.courtBench.z, 1.0, .5, null,
    'Shoes worn smooth at the toes, tape, a half-drunk bottle. The practice is real. Tonight it just stopped early.'),
  object('estimate', 'Repair estimate', P.estimate.x, P.estimate.z, 1.3, .3, null,
    '“Resurface court: $8,400. Fundraiser goal: $8,400.” The reason the collection matters.'),
  area('cracks', 'Cracked court', [COURT.minX + 0.6, COURT.maxX - 0.8, -2.6, 0.4], 0.5,
    'Cracks run through the paint. This is the surface the collection was meant to fix.'),
  // The service bay.
  object('tables', 'Folded tables', P.tables.x, P.tables.z, 1.4, .4, null, 'Stacked for the hire company. Nothing tucked between them.'),
  object('spk1', 'Flight case SPK-1', P.spk1.x, P.spk1.z, 1.0, .35, null, 'Light and empty, waiting for its speaker. The way a speaker case should feel.'),
  object('roller', 'Loading door', P.roller.x, P.roller.z + 0.35, 1.8, .6, null, 'Locked from inside since departures and equipment collection were paused.'),
  // The office.
  object('desk', 'Organizer’s desk', P.desk.x, P.desk.z, 1.4, .6, null,
    'Neat stacks, and a bare rectangle in the dust where the collection sat. A sticky note: “Counted 21:05 · sealed · stays HERE.”'),
  object('cork', 'Office corkboard', P.cork.x, P.cork.z + 0.1, 1.9, .35, null, 'Rotas, a hall-hire invoice stamped OVERDUE, and a thank-you card from the youth league.'),
  // The hall.
  object('stage', 'Stage speaker SPK-2', P.stage.x - 0.3, P.stage.z - 1.0, 1.6, .5, null, 'Still wired up onstage, still warm. Its flight case should be empty.'),
  object('dj', 'DJ booth', P.dj.x - 0.3, P.dj.z + 0.3, 1.6, .45, null,
    'Leon’s ordinary equipment checklist: every case back to the depot at 22:30. Nothing about a separate pickup.'),
  object('banner', '“Keep our court open” banner', P.banner.x, P.banner.z, 2.4, .5, null, 'Hand-painted by the youth league. The donation sign beneath it points at the court outside.'),
  object('table1', 'Abandoned table', P.table1.x, P.table1.z, 1.1, .45, null, 'Half-eaten cake and a programme: “9:30 collection total”. The gathering ended abruptly.'),
  object('foyer-bin', 'Foyer bin', P.foyerBin.x, P.foyerBin.z, 0.9, .25, null, 'Paper towels and an ice-pack wrapper.'),
  object('landing-bin', 'Outside bin', P.landingBin.x, P.landingBin.z, 1.0, .3, null, 'Party rubbish. No collection here.'),
];
