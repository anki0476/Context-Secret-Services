// Case 007 — The Man Who Came Back. An original science-fiction investigation inspired by a popular open-world game's clone
// theory. In this case's world the duplication is real; the events, the people and the explanation are invented
// for Context Secret Services and make no claim about that game. Jaxon and Lucinda are original characters here.
import {evidenceArtwork} from './artwork.js';

// One timeline (night of 30 Nov):
// 23:38 Jaxon enters the chamber for a paid "water-safety study" run by Dr Halden · 23:41 the chamber reports
// SUBJECT RETURNED (the copy) and SOURCE SUBJECT RETAINED (the original) · 23:47 the copy, in Jaxon's own clothes
// and with his bagged belongings, is walked to the transport · 23:50 the pump-cycle horn sounds facility-wide ·
// 23:52 the transport leaves the gate · 00:03 the original, still in scrubs, records what he finds in the records
// room · 00:07 he schedules a 07:00 message from the study handset to Jaxon's own number · 00:14 chlorine alarm in
// sector C; he asks to be let out; console 1 holds door C-2 shut · 00:16 Halden leaves the window · 00:21 the
// hold is released · 00:31 the copy is dropped on Harbor St · Halden reports the death as part of the procedure ·
// 07:00 the message arrives · 08:10 Lucinda and Jaxon come back; Lucinda finds the body and takes the photograph.
const clues = [
  {id: 'status', name: 'Two status lines', short: 'Chamber console', category: 'SCREEN · CHAMBER CONSOLE', beat: 'slide',
    description: 'The console beside the chamber. In the photo the open chamber door hides half the screen. Slide the door aside.',
    quote: '23:41 · SUBJECT RETURNED. Under it: 23:41 · SOURCE SUBJECT RETAINED.',
    thought: 'Two lines, two subjects, the same minute. One was returned. One was kept. That isn’t proof both lived, but it’s two people.', art: 'status', material: 'rigid'},
  {id: 'sync', name: 'One horn, two places', short: 'Two recordings', category: 'MEDIA · OBSERVATION CONSOLE', beat: 'sync',
    description: 'Two recordings on one split screen: the yard camera and the chamber-room camera. Their clocks disagree. Line them up on something both of them heard.',
    quote: 'The 23:50 pump-cycle horn flashes in both. Yard: Jaxon, in his own clothes, is walked to the transport. Chamber room: Jaxon, in scrubs, sits up on the platform.',
    thought: 'Same horn, same second, two Jaxons. Stop treating them as one timeline.', art: 'sync', material: 'rigid'},
  {id: 'gatelog', name: 'Out through the gate', short: 'Gate log', category: 'SCREEN · SECURITY OFFICE', beat: null,
    description: 'The gate computer logs every vehicle, and the transport’s tracker reports where it stops.',
    quote: '23:52 · TRANSPORT OUT · 1 passenger (returned subject). Tracker: 00:14 on the river road, 2.3 km away · 00:31 stop, Harbor St.',
    thought: 'Whatever happened inside after midnight, the Jaxon who came home was on the river road.', art: 'gatelog', material: 'rigid'},
  {id: 'recorder', name: '“There’s another me”', short: 'Damaged recorder', category: 'AUDIO · UNDER THE RECORDS DESK', beat: 'tape',
    description: 'A dented pocket recorder kicked under the records desk. The tape is crumpled in the middle. Wind past the damage.',
    quote: '00:03 · “It worked. There’s another me.” Pause. “They said I’d be leaving too.” Then paper. “R-four, R-five… all of them say RETAINED.”',
    thought: 'His voice, after the chamber opened. The returned Jaxon has never been in this room.', art: 'recorder', material: 'rigid'},
  {id: 'ledger', name: 'Intake. Return. Retention.', short: 'Subject ledger', category: 'DOCUMENT · RECORDS SHELF',
    description: 'A ledger on the records shelf, filed under “Water Quality Samples”.',
    quote: 'Five earlier subjects, R-01 to R-05. Each row: INTAKE, RETURN, RETENTION. Every one marked “retained”. Signed R. Halden.',
    thought: 'This has happened before. The original found the part of the building where they keep the ones who stay.', art: 'ledger', material: 'paper'},
  {id: 'phones', name: 'Not a threat. A request.', short: 'Study handset', category: 'DEVICE · ON THE PLATFORM', beat: 'pair',
    description: 'A facility handset, “STUDY DEVICE 07”, was found with the body. Jaxon’s own phone went home with the returned subject, bagged with his keys. Pair the two.',
    quote: 'Scheduled outbox, composed 00:07, delivered 07:00: “If you’re reading this at home, go back. Someone is still down there. — J”',
    thought: 'He wrote it after the other Jaxon had already left. Someone with his face was trying to bring him back.', art: 'phones', material: 'rigid'},
  {id: 'report', name: 'The official account', short: 'Incident report', category: 'DOCUMENT · DIRECTOR’S CLIPBOARD',
    description: 'Dr Halden’s incident report, signed and ready to send.',
    quote: '“Source subject did not survive the procedure. Time of death 23:41. No staff action required.”',
    thought: 'Died at 23:41? Then who sat up at the horn, talked into a recorder at 00:03, and wrote a message at 00:07?', art: 'report', material: 'paper'},
  {id: 'doorlog', name: 'Release requested', short: 'Door C-2 log', category: 'SCREEN · DOOR C-2 PANEL',
    description: 'The status panel on door C-2, the records room’s sealed door.',
    quote: '00:14:12 RELEASE REQUESTED (inside) · 00:14:20 EMERGENCY: CHLORINE, SECTOR C · 00:14:31 MANUAL HOLD, console 1 · 00:21:40 HOLD RELEASED.',
    thought: 'He asked to be let out during an emergency. Someone at console 1 decided not to.', art: 'doorlog', material: 'rigid'},
  {id: 'corridorcam', name: 'The hand on the switch', short: 'Corridor camera', category: 'MEDIA · SECURITY OFFICE MONITOR', beat: 'scrub',
    description: 'The corridor camera covers the observation window from behind. It runs on its own recorder, not the observation console’s. Scrub through it.',
    quote: '00:14 the release light flashes on console 1 · Dr Halden is at the window and presses HOLD · 00:16 he leaves. The light is still flashing.',
    thought: 'Not a fault and not a panic. He saw the request and kept the door shut.', art: 'corridorcam', material: 'rigid'},
  {id: 'incident', name: 'The system remembers', short: 'Water-system log', category: 'SCREEN · PUMP HALL CONTROL PANEL',
    description: 'The water system keeps its own alarm log for the city inspectors. Nobody in the building can edit it.',
    quote: '00:14 CHLORINE ALARM, SECTOR C · EVACUATION DOOR C-2 NOT OPENED: MANUAL HOLD · 00:22 VENTILATION RESTORED.',
    thought: 'The emergency was real. So was the decision to keep him in it.', art: 'incident', material: 'rigid'},
];

const theories = [
  {id: 'replacement', text: 'The returned Jaxon is a replacement who got rid of the original to take his place.',
    feedback: 'It’s the obvious reading of the photo, but at 00:14, when the door was held shut, the gate log puts the returned Jaxon 2.3 km away on the river road.'},
  {id: 'procedure', text: 'The original died during the copying, as the facility’s report says.',
    feedback: 'The horn shows him sitting up after the chamber opened, and his own voice is on the recorder at 00:03. The report’s 23:41 is wrong.'},
  {id: 'accident', text: 'The original hid in the annex and died in an accident during the chlorine alarm.',
    feedback: 'The alarm was real, but door C-2 logged his release request and a manual hold from console 1. Somebody chose to keep that door shut.'},
  {id: 'halden', text: 'Both Jaxons survived the chamber. Dr Halden kept the original locked in during the chlorine alarm to stop him leaving with the records, then reported the death as part of the procedure.', feedback: ''},
];

// Step 1 of the reconstruction: every sighting goes in one of two timelines (or the shared one before the split).
const sightings = [
  {id: 's1', text: '23:38 · Enters the chamber for the study', lane: 'shared', clue: 'status'},
  {id: 's2', text: '23:47 · Walked to the transport in his own clothes', lane: 'home', clue: 'sync'},
  {id: 's3', text: '23:50 · Sits up on the platform as the horn sounds', lane: 'inside', clue: 'sync'},
  {id: 's4', text: '23:52 · Leaves through the gate', lane: 'home', clue: 'gatelog'},
  {id: 's5', text: '00:03 · Talks into a recorder in the records room', lane: 'inside', clue: 'recorder'},
  {id: 's6', text: '00:07 · Schedules a message to Jaxon’s number', lane: 'inside', clue: 'phones'},
  {id: 's7', text: '00:14 · Asks to be let out of section C', lane: 'inside', clue: 'doorlog'},
  {id: 's8', text: '00:14 · On the river road, 2.3 km away', lane: 'home', clue: 'gatelog'},
  {id: 's9', text: '07:00 · Receives “go back”', lane: 'home', clue: 'phones'},
];
const laneConflicts = {
  s2: 'At 23:47 one Jaxon is being walked to the transport. Could the man in scrubs on the platform be someone else?',
  s3: 'This places Jaxon on the platform while the yard camera shows him walking to the transport. Could these sightings belong to different people?',
  s4: 'Only one person left through the gate. Which one was wearing his own clothes?',
  s5: 'The returned Jaxon has never seen the records room. Whose voice is on the tape?',
  s6: 'The message was written after the transport had gone. Who was still inside to write it?',
  s7: 'This places Jaxon inside section C while the tracker shows the transport on the river road. Two people again.',
  s8: 'The tracker is on the river road at 00:14. Who was in the transport?',
  s9: 'The message reached Jaxon’s own phone, which went home in the belongings bag.',
  s1: 'Before the chamber opened there was only one Jaxon. Some sightings belong to both of them.',
};

const reconstruction = {
  sightings, laneConflicts,
  claims: [
    {id: 'two', text: 'Both Jaxons were alive after the chamber opened.', support: ['status', 'sync'], optional: ['recorder', 'gatelog']},
    {id: 'false', text: 'The facility’s account of the death is false.', support: ['report', 'recorder', 'phones'], optional: ['sync']},
    {id: 'halden', text: 'Dr Halden, not the returned Jaxon, kept the original locked in.', support: ['doorlog', 'corridorcam', 'incident', 'gatelog'], optional: ['ledger']},
  ],
  claimFeedback: {
    two: 'Which screen shows two subjects, and which recordings put both Jaxons in one moment?',
    false: 'Set the report against what he did after 23:41: what he said, and what he wrote.',
    halden: 'Show the request, who held the door, the log nobody could edit, and where the other Jaxon was.',
  },
  events: [
    {id: 'prior', text: 'Earlier subjects are copied and the originals kept: “retained”.', clue: 'ledger'},
    {id: 'copy', text: 'The chamber makes a second Jaxon. Both are alive.', clue: 'status'},
    {id: 'sent', text: 'The returned Jaxon is sent home with the belongings bag.', clue: 'gatelog'},
    {id: 'records', text: 'The original finds the records and records a warning.', clue: 'recorder'},
    {id: 'message', text: 'He schedules a message to his own number: “go back”.', clue: 'phones'},
    {id: 'hold', text: 'During the chlorine alarm, his release is held at console 1.', clue: 'doorlog'},
    {id: 'report', text: 'The death is reported as part of the procedure.', clue: 'report'},
    {id: 'found', text: 'The message brings Jaxon back; Lucinda finds the body.', clue: 'phones'},
  ],
  aside: {text: '23:41 · the console reads SUBJECT RETURNED; the line under it is hidden by the chamber door.', clue: 'status'},
  orderFeedback: 'Not quite. The copying came first, then the transport; the original only found the records after the other Jaxon had gone, and the report was written after the alarm.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'status': return 'Returned. Retained. That’s two words for two people. Now prove both were alive.';
    case 'sync': return 'Same horn, two Jaxons. We have two people, Detective. Stop treating them as one timeline.';
    case 'gatelog': return has('doorlog') ? 'At 00:14 one Jaxon was asking to be let out, and the other was on the river road.' : 'The returned Jaxon left at 23:52. Keep that time in mind.';
    case 'recorder': return 'His voice, after the chamber. Whatever the report says, he was alive at 00:03.';
    case 'ledger': return 'Intake, return, retention. The building has paperwork for keeping people.';
    case 'phones': return 'He wasn’t threatening his replacement. He was asking for help.';
    case 'report': return has('recorder') || has('sync') ? 'Time of death 23:41. We’ve already heard him after that.' : 'Time of death 23:41. Check that against everything else you find.';
    case 'doorlog': return 'A release request and a manual hold. Doors don’t hold themselves. Find out who was at console 1.';
    case 'corridorcam': return 'He saw the light. He pressed hold. He walked away.';
    case 'incident': return 'The one log in this building nobody could rewrite. Good.';
  }
  return null;
}

const riddle = {
  title: 'One face, two nights.',
  lines: [
    'The screen said returned; the door hid retained.',
    'Two clocks disagree, but one horn doesn’t.',
    'He wrote home after home had left.',
    'A door that holds was held by someone.',
    'Ask the log that nobody could edit.',
  ],
};
const hints = [
  'Look at the chamber console without the door in the way. How many subjects does it mention?',
  'The two recordings have different clocks. Line them up on a sound they both heard.',
  'Find out where the returned Jaxon was at 00:14. The security office tracks vehicles.',
  'The records room door keeps its own log, and the pump hall keeps one nobody can change.',
];

const chiefBeats = [
  {topic: 'What happened', text: 'Detective, last night Jaxon followed a researcher into this water-treatment annex for a paid study. He remembers stepping into a chamber. His next memory is waking up near his flat. At seven this morning a message reached his phone: “If you’re reading this at home, go back. Someone is still down there.”'},
  {topic: 'The body', text: 'He showed it to Lucinda, and they came back together. Lucinda found a body on the recovery platform. It has Jaxon’s face. She took a photograph of Jaxon looking down at it, and that photograph is now everywhere.'},
  {topic: 'The theory', text: 'The internet has decided the man who came home is a replacement, and that the replacement got rid of the original. The facility agrees he’s a replacement. Their director, Dr Halden, says the original simply didn’t survive the procedure.'},
  {topic: 'Why I’m not convinced', text: 'The man who reported the body has the same face as the victim. The facility calls him a replacement. That tells us what they think he is. It doesn’t tell us what happened. And a man who died at the start of the night doesn’t usually leave messages for the morning.'},
  {topic: 'What to establish', text: 'Three things. One: were there really two Jaxons alive at the same time? Two: does the facility’s account of the death hold up? Three: who is responsible for what happened to the man on the platform? Faces won’t help you. Times and places will.'},
  {topic: 'Where to look', text: 'In the chamber room: the console beside the chamber, and whatever was found with the body. Behind the glass: the observation consoles and the director’s clipboard. The security office keeps the gate log and the corridor camera. The records room has its own door panel. The pump hall’s system logs everything. Talk to Lucinda, Jaxon, Dr Halden and Ortiz, the night guard.'},
  {topic: 'How to move', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Inspect things, or press E. Some evidence needs work: slide a door aside, line up two recordings, wind a damaged tape, pair two devices. It’s dark in here; the lamps will help. Press H any time for the full list of controls.'},
  {topic: 'Tools and the finish', text: 'T for Tools: the lens, a riddle, hints one at a time. When you have enough, connect the clues. First you’ll sort every sighting into the right Jaxon’s night. Then prove each claim and put the night in order. Two people, Detective. Keep their timelines apart.'},
];

export default {
  id: 'case-007',
  number: 7,
  title: 'The Man Who Came Back',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","Why I’m not convinced","What to establish","Where to look"],
  correctTheory: 'halden',
  requiredClues: ['status', 'sync', 'gatelog', 'recorder', 'ledger', 'phones', 'report', 'doorlog', 'corridorcam', 'incident'],
  missingMessage: 'Not yet. Prove two Jaxons were alive at once, test the facility’s account of the death, and find out who held that door.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · The man who came back',
    kicker: 'Inspired by the open-world game’s clone theory',
    headline: 'JAXON CAME HOME LAST NIGHT. THIS MORNING, LUCINDA FOUND HIS BODY.',
    headlineParts: ['JAXON CAME HOME LAST NIGHT.', {interrupt: 'THIS MORNING, LUCINDA FOUND HIS BODY.'}],
    subhead: 'A survivor leads investigators to an underground facility, and a dead man with his face. The facility says he never left.',
    photoAlt: 'In a dim clinical room Jaxon stands on a metal walkway holding a torch, looking down at a covered body on a recovery platform that has his face; behind them a tall glass chamber stands open, and a console reads SUBJECT RETURNED, its second line hidden by the chamber door',
    photoFocus: '50% 4%', // the photo box is short: keep the face in frame
  },
  briefing: {
    heading: 'He came home. His body didn’t.',
    saw: 'Last night <strong>Jaxon</strong> took part in a study at a water-treatment annex. This morning <strong>Lucinda</strong> found a body there with <strong>his face</strong>, and photographed Jaxon looking down at it.',
    believe: 'The man who came home is a replacement, and the replacement got rid of the original. The facility’s console even says “SUBJECT RETURNED”.',
    feed: ['“That open-world game’s clone theory just became a crime scene.”', '“The real Jaxon never left that room.”'],
    task: 'Find out whether two Jaxons were alive at once, test the facility’s story, and establish who is responsible for the death.',
  },
  result: {
    title: 'Two Jaxons left the chamber alive.', twist: 'Only one was allowed to leave the facility.',
    timeline: [['23:41', 'The chamber: returned, and retained'], ['23:50', 'The horn: two Jaxons, two places'], ['23:52', 'One leaves through the gate'], ['00:07', 'The other writes “go back”'], ['00:14', 'Release requested; console 1 holds the door'], ['07:00', 'The message arrives']],
    captions: [['Suggested', 'The copying didn’t kill him. A decision did.'], ['The message', 'It wasn’t a threat. It was a request for help.'], ['The console', '“Returned” was only half the screen.']],
    discuss: 'When did “replacement” stop sounding like a suspect to you, and start sounding like a witness?',
    summary: 'two status lines, one horn on two recordings, a scheduled message and a door that was held shut',
  },
  epilogue: {
    headline: 'TWO JAXONS LEFT THE CHAMBER ALIVE. ONLY ONE WAS ALLOWED TO LEAVE THE FACILITY.',
    closing: [['Jaxon', 'So which one of us was the real one?'], ['Marlowe', 'You asked us to find out what happened to him. We did.'], ['Marlowe', 'You don’t have to disappear for his death to matter.']],
  },
};
