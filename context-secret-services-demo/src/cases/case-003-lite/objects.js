// Case 003 inspectable objects: evidence, and grounded ordinary things (no joke props).
import {PLACES as P, COURT} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const area = (id, name, bounds, y, note) => ({...object(id, name, (bounds[0] + bounds[1]) / 2, (bounds[2] + bounds[3]) / 2, y, 0, null, note), bounds});

export const objects = [
  // Evidence.
  object('phone-bench', 'Phone and speaker', P.phoneBench.x, P.phoneBench.z, 1.2, .55, 'loop'),
  object('foyer-bench', 'Foyer bench', P.foyerBench.x, P.foyerBench.z - 0.2, 1.2, .5, 'kit'),
  object('refresh', 'Refreshments table', P.refresh.x, P.refresh.z, 1.4, .5, 'phone'),
  object('flight-case', 'Heavy flight case', P.trolley.x, P.trolley.z, 1.5, .5, 'case'),
  object('clipboard', 'Loading clipboard', P.clipboard.x - 0.15, P.clipboard.z, 1.9, .3, 'pickup'),
  // The court.
  object('ball', 'Basketball by the fence', P.ball.x, P.ball.z, 0.7, .25, null,
    'Stationary, against the fence. And yet, out across the court, the bouncing continues.'),
  object('hoop', 'Hoop', P.hoop.x, P.hoop.z, 2.6, .4, null,
    'A bent rim and a net worn to threads. Someone has practised here for years.'),
  object('court-bench', 'Eli’s kit bag', P.courtBench.x, P.courtBench.z, 1.0, .5, null,
    'A pair of shoes worn smooth at the toes, tape, a half-drunk bottle. The practice is real. Tonight, it just stopped early.'),
  object('estimate', 'Repair estimate', P.estimate.x, P.estimate.z, 1.3, .3, null,
    '“Resurface court: $8,400. Fundraiser goal: $8,400.” Pinned to the fence like a promise.'),
  area('cracks', 'Cracked court', [COURT.minX + 0.6, COURT.maxX - 0.8, -2.6, 0.4], 0.5,
    'Cracks run through the paint. This is the surface the collection was meant to fix.'),
  // The service bay.
  area('wheel-marks', 'Wheel marks', [1.7, 2.7, -4.0, -2.6], 0.4,
    'Fresh grey lines from the office door to the trolley. One wheel wobbles, leaving a stutter. A route, not a name.'),
  object('tables', 'Folded tables', P.tables.x, P.tables.z, 1.4, .4, null, 'Stacked for the hire company. Nothing tucked between them.'),
  object('spk1', 'Flight case SPK-1', P.spk1.x, P.spk1.z, 1.0, .35, null, 'Light, empty, waiting for its speaker. The way a speaker case should feel.'),
  object('roller', 'Loading door', P.roller.x, P.roller.z + 0.35, 1.8, .6, null, 'Locked from inside since equipment pickups were paused.'),
  // The office.
  object('desk', 'Organizer’s desk', P.desk.x, P.desk.z, 1.4, .6, null,
    'Mara’s neat stacks, and a bare rectangle in the dust where the collection sat. A sticky note: “Counted 21:05 · sealed · stays HERE.”'),
  object('cork', 'Office corkboard', P.cork.x, P.cork.z + 0.1, 1.9, .35, null, 'Rotas, a hall-hire invoice marked OVERDUE, and a thank-you card from the youth league.'),
  // The hall.
  object('stage', 'Stage speaker SPK-2', P.stage.x - 0.3, P.stage.z - 1.0, 1.6, .5, null,
    'Still wired up onstage, still warm. Its flight case should be empty.'),
  object('dj', 'DJ booth', P.dj.x, P.dj.z, 1.6, .45, null,
    'Leon’s laptop and a sticky note: “Eli’s speaker → paired ✓ (favour, don’t ask)”. Helping with a speaker isn’t moving a collection.'),
  object('banner', '“Keep our court open” banner', P.banner.x, P.banner.z, 2.4, .5, null, 'Hand-painted by the youth league. One corner has come unstuck.'),
  object('table1', 'Abandoned table', P.table1.x, P.table1.z, 1.1, .45, null, 'Half-eaten cake, a raffle stub and a programme: “9 pm thank-yous · 9:30 collection total”. People left in a hurry.'),
  object('aid-cabinet', 'First-aid cabinet', P.aidCabinet.x + 0.25, P.aidCabinet.z + 0.55, 1.9, .3, null, 'Hanging open. The kit is missing from its hooks.'),
  object('foyer-bin', 'Foyer bin', P.foyerBin.x, P.foyerBin.z, 0.9, .25, null, 'Paper towels and an ice-pack wrapper.'),
  object('landing-bin', 'Outside bin', P.landingBin.x, P.landingBin.z, 1.0, .3, null, 'Party rubbish. No collection here.'),
  object('host', 'Eli', P.host.x, P.host.z, 2.85, .4, null,
    '“I was on the court. People heard me,” he says, holding his wrist a little too carefully.'),
];
