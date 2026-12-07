// Case 003 — While You Were Out Partying (FULL SCRIPT, see FULL-BRIEF.md).
// A viral hooper, a fundraiser, and a sound everyone trusted. Fictional people and places, riffing on
// the "everyone in this town parties except me — HUSSS HUSSS HUSSS" practice meme.
// Fallback: src/cases/case-003-lite (loaded automatically if this version fails).
import {evidenceArtwork} from './artwork.js';

const clues = [
  // A — the false impression of practice
  {id: 'speaker', name: 'The same scooter, twice', short: 'Speaker loop', category: 'AUDIO · COURT BENCH', beat: 'audio',
    description: 'A small speaker on the court bench, still playing: ball impacts, three breaths, a passing scooter, a shoe scrape. Then the same scooter. The same scrape.',
    quote: 'The court speaker is repeating one short practice recording.',
    thought: 'The sound doesn’t establish that he was there. It doesn’t say where he went, either.', art: 'loop', material: 'rigid'},
  {id: 'stream', name: 'Live ended 20:50', short: 'Livestream', category: 'SCREEN · PHONE TRIPOD',
    description: 'Eli’s phone on its tripod. The broadcast end screen is still up; underneath, a local file is playing on repeat through the speaker.',
    quote: '“LIVE ENDED · 20:50 · 1.2K watched” · now playing: practice_loop.m4a ↻',
    thought: 'The evening’s livestream ended before the relevant events. “He was live earlier” was true, and incomplete.', art: 'stream', material: 'rigid'},
  // B — the case in the photograph
  {id: 'kit', name: 'The case in the photograph', short: 'Medical kit', category: 'OBJECT · FOYER BENCH', beat: 'compare',
    description: 'The hall’s first-aid kit. Compare it with the newspaper photo: a recessed handle, a damaged lower corner, a red fastening strap. Turn it over.',
    quote: 'Underside: a white cross on red, hidden in the photograph. “HALL FIRST AID”',
    thought: 'The case Eli carried matches the hall’s medical kit. The donation container has a different handle and proportions.', art: 'kit', material: 'rigid'},
  {id: 'treatment', name: 'First-aid log, 21:13', short: 'Treatment log', category: 'DOCUMENT · FIRST-AID CABINET',
    description: 'The volunteer first-aid log, clipped inside the cabinet door, and a torn wrist-support wrapper in the tray below.',
    quote: '“21:13 · Eli · wrist sprain (R) · ice + support · N.” — Nadia, 21:12: “need ice for Eli’s wrist pls 🧊”',
    thought: 'He left practice because of wrist pain and was helped inside. That explains the kit. It isn’t a minute-by-minute alibi.', art: 'treatment', material: 'paper'},
  // C — the collection's route
  {id: 'photo', name: 'Seal 0417', short: 'Collection photo', category: 'MEDIA · NADIA’S PHONE',
    description: 'Nadia’s camera roll. The counted collection in Mara’s office, sealed in its blue container. The seal number is legible.',
    quote: '21:08 · “Counted & sealed! 🎉” · container seal no. 0417 · Mara’s office',
    thought: 'The donations were sealed in this container, in this room, at 21:08. Remember the number.', art: 'phone', material: 'rigid'},
  {id: 'wheels', name: 'A stutter in the marks', short: 'Wheel marks', category: 'TRACE · SERVICE BAY FLOOR',
    description: 'Fresh grey wheel residue from the office door into the bay. One line stutters every few centimetres, like the trolley’s wobbly front wheel.',
    quote: 'Office threshold → service bay · the damaged wheel leaves a broken line',
    thought: 'The trolley travelled from the office to the bay. A route, not a name.', art: 'wheels', material: 'rigid'},
  {id: 'case', name: 'Too heavy for a speaker case', short: 'Flight case', category: 'OBJECT · BAY TROLLEY',
    description: 'A flight case labelled for the stage speaker. That speaker is still wired up onstage, and the case is far too heavy. Under the foam: the blue donation container.',
    quote: '“STAGE SPK-2” · inside: COLLECTION · seal no. 0417',
    thought: 'The missing collection was concealed inside an equipment case.', art: 'case', material: 'rigid'},
  {id: 'pickup', name: 'One extra line', short: 'Pickup amendment', category: 'DOCUMENT · LOADING CLIPBOARD',
    description: 'Leon’s equipment return list for the hire depot. One line has been added at the bottom in different ink, to a different address.',
    quote: '“+ SPK-2 case — SEPARATE pickup, 7 Kiln Rd (not depot) — M., 21:18”',
    thought: 'Mara arranged for the case containing the collection to leave separately. Preparation, not storage.', art: 'pickup', material: 'paper'},
  {id: 'video', name: 'Nine seconds at 21:16', short: 'Volunteer video', category: 'MEDIA · FUNDRAISER PHOTO WALL', beat: 'scrub',
    description: 'The photo wall by the stage loops volunteer uploads. One is Nadia’s 9-second clip from the foyer. Scrub through it.',
    quote: '21:16 · Eli helped on the bench · behind: Mara wheels the trolley from the office to the bay · outside: ball, ball, HUSSS…',
    thought: 'Mara moved the trolley while Eli was inside and the court recording kept going. The clip doesn’t show what’s in the case.', art: 'video', material: 'rigid'},
];

const theories = [
  {id: 'eli', text: 'Eli lied about practicing, so Eli stole the money.',
    feedback: 'The recording contradicts his account. Which evidence connects him to the donation container?'},
  {id: 'leon', text: 'Leon connected the speaker, so Leon planned the theft.',
    feedback: 'That establishes his involvement with the recording. Who moved the identified container?'},
  {id: 'safe', text: 'The collection was packed with the equipment for safekeeping.',
    feedback: 'Compare the separate pickup destination with the authorized equipment return.'},
  {id: 'mara', text: 'Mara used the empty court’s sound as cover: she hid the collection in a speaker case and arranged for it to leave separately.', feedback: ''},
];

// After the explanation: prove each claim with evidence, then put the events in order.
const reconstruction = {
  claims: [
    {id: 'sound', text: 'The practice sound was not a reliable alibi.', support: ['speaker', 'stream'], optional: []},
    {id: 'kit', text: 'Eli’s photographed case was medical equipment.', support: ['kit', 'treatment'], optional: ['photo']},
    {id: 'mara', text: 'Mara concealed and arranged the removal of the collection.', support: ['case', 'video', 'pickup'], optional: ['photo', 'wheels']},
  ],
  claimFeedback: {
    sound: 'Which records show the sound kept going without him, and that nobody was watching live?',
    kit: 'What physically matches the case in the photo, and what explains why he needed it?',
    mara: 'You need the container itself, who moved it, and the instruction that sent it away. The wheel marks only show a route.',
  },
  events: [
    {id: 'sealed', text: 'The collection is counted and sealed in the office.', clue: 'photo'},
    {id: 'recording', text: 'Eli starts the practice recording and leaves the court.', clue: 'speaker'},
    {id: 'moved', text: 'The collection goes into an equipment case on the trolley.', clue: 'video'},
    {id: 'pickup', text: 'A separate pickup is arranged for that case.', clue: 'pickup'},
  ],
  aside: {text: '21:14 · The photograph: Eli carries the medical kit past the side entrance.', clue: 'kit'},
  orderFeedback: 'Not quite. Check the times on the photo, the recording, the video and the clipboard.',
};

// Marlowe reacts to what you establish, in whatever order you find it.
function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'speaker': return has('kit') ? 'And now we know why he wanted the court to keep sounding busy.' : 'We’ve established that the sound could continue without him. Now establish where he went.';
    case 'stream': return '“He was live earlier” was true. It stopped being true at 20:50.';
    case 'kit': return has('case') ? 'That explains the photograph, and the collection was never in his hands.' : 'That explains the photograph. It doesn’t explain the missing collection.';
    case 'treatment': return 'He was hurt and he was helped. That supports the kit. It isn’t a minute-by-minute alibi.';
    case 'photo': return has('case') ? 'Same seal as the container in the flight case. No doubt left about what that is.' : 'Seal 0417. Keep that number in mind.';
    case 'wheels': return 'A route, not a name. Don’t let it say more than it does.';
    case 'case': return (has('pickup') && has('video')) ? 'The container, the video and the pickup. Now it fits together.' : 'We have the collection. We still need to establish who moved it and whether this was an authorized transfer.';
    case 'pickup': return has('case') ? 'The case with the collection was set to leave on its own. That’s preparation, not storage.' : 'A separate pickup for one speaker case. Find out what’s inside it.';
    case 'video': return 'The clip doesn’t show what’s in the case. Its meaning depends on what you find elsewhere.';
  }
  return null;
}

const riddle = {
  title: 'Follow what moved.',
  lines: [
    'The effort continued after the hands were still.',
    'A familiar sound kept an empty place occupied.',
    'One case crossed the light.',
    'Another travelled out of sight.',
    'Follow what moved,',
    'not only what everyone heard.',
  ],
};
const hints = [
  'Watch the court while you listen.',
  'Compare the case in the photograph with the hall’s medical equipment.',
  'The collection was sealed. Find the same seal elsewhere.',
  'A concealed container establishes where it went. The loading record and the volunteer video establish more.',
];

const chiefBeats = [
  {topic: "What happened", text: "Detective, tonight Eastgate Community Hall held a fundraiser to repair the basketball court next door. Around nine the donations were counted, sealed in a bag and locked in the organizer’s office. By half past nine the bag was gone. Nobody saw it leave."},
  {topic: "The photograph", text: "One photo is doing all the talking. It shows Eli, a young player from the court, at the hall’s side entrance with a dark case in his hand. Half the town has decided the case held the money. Breaking news is already calling it “HUSSS.”"},
  {topic: "The other side", text: "The other half say Eli couldn’t have done it. All evening they heard him practising outside: the ball bouncing, his “HUSSS HUSSS HUSSS” call, the usual noise from the court speaker. They’re just as certain as the first group, and neither group has checked anything."},
  {topic: "A word on evidence", text: "A photograph proves someone was somewhere for one moment. A sound proves less than people think: anyone can play a recording. So don’t pick a side. Test both stories, and keep separate what Eli did and what happened to the money."},
  {topic: "What to find out", text: "Three things. One: was Eli really practising when the bag disappeared, or was something else making that noise? Two: what was in the case in the photograph? Three: where did the collection actually go, and who moved it? The answer may not be Eli at all, or it may be. Let the evidence decide."},
  {topic: "Where to look", text: "On the court: the speaker on the bench and the phone on its tripod. In the foyer: the bench and the first-aid cabinet. Ask Nadia, the volunteer, about the photos on her phone, and check the photo wall. Then go round the back: the service bay, the floor marks, the flight cases on the trolley and the loading clipboard. Talk to Mara, the organizer, and Leon, the DJ, too."},
  {topic: "How to move", text: "Walk with the joystick, WASD, the arrow keys, or tap the floor. Get close and choose Inspect, or press E. Some evidence you can play with: compare two repetitions of a recording, or step through a short video. People tell you more once you can show them evidence, so come back to them. Press H any time for the full list of controls."},
  {topic: "Tools and the finish", text: "T for Tools: the lens, a riddle, and hints one at a time if you ask. When you have enough, Connect the clues: choose an explanation, back each claim with evidence, and put the evening back in order. Tell me which parts of tonight’s story survive the evidence, Detective."},
];

export default {
  id: 'case-003',
  number: 3,
  title: 'While You Were Out Partying',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","The other side","What to find out","Where to look"],
  correctTheory: 'mara',
  requiredClues: ['speaker', 'stream', 'kit', 'treatment', 'case', 'pickup', 'video'],
  missingMessage: 'Not yet. Test the sound and the stream, identify the photographed case and why he needed it, find the collection, and find out who moved it and where it was going.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · HUSSS',
    kicker: 'Parties except him?',
    headline: 'WHILE THE TOWN PARTIED, HUSSS HUSSS HUSSS ITS DONATIONS DISAPPEARED.',
    headlineParts: ['WHILE THE TOWN PARTIED,', {interrupt: 'HUSSS HUSSS HUSSS'}, 'ITS DONATIONS DISAPPEARED.'],
    subhead: 'Viral basketball player photographed with unidentified case after community fundraiser’s collection goes missing.',
    photoAlt: 'At dusk, a young basketball player stands at the community hall’s side entrance holding a dark case low by his leg, a basketball against the court fence behind him and coloured light spilling from the hall',
  },
  briefing: {
    heading: 'A sound everyone heard. A case nobody checked.',
    saw: 'During the court-repair fundraiser, the collection vanished from the organizer’s office. A photo shows <strong>Eli</strong> at the side entrance with <strong>a dark case</strong>.',
    believe: 'Some say the photo proves he took it. Others insist they heard him practicing all evening. Both groups are more certain than their evidence allows.',
    feed: ['“He was live earlier. You could hear him out there all night.”', '“Then explain what he’s carrying.”'],
    task: 'Find the collection. Establish what Eli carried. Then decide which parts of tonight’s story survive the evidence. Start on the court.',
  },
  result: {
    title: 'The alibi was false.', twist: 'The accusation was wrong.',
    timeline: [['20:50', 'Eli ends his livestream but keeps practicing'], ['21:08', 'The collection is counted and sealed'], ['21:09', 'Wrist injured, Eli starts the practice recording'], ['21:14', 'The photo: Eli fetching the medical kit'], ['21:16', 'Mara wheels the trolley to the service bay'], ['21:18', 'A separate pickup is added for that case']],
    captions: [['Starter', 'Everyone heard the practice. Nobody checked the court.'], ['Starter', 'An audience is not the same thing as a witness.'], ['The case', 'Wrong case, right building.']],
    discuss: 'At what point did Eli’s lie stop being evidence of the theft for you? Which changed your mind first: the recording, the medical kit, or the equipment case?',
    summary: 'a practice recording on repeat, a first-aid kit, and a speaker case with the collection inside',
  },
  epilogue: {
    headline: 'THE ALIBI WAS FALSE. THE ACCUSATION WAS WRONG.',
    closing: [['Eli', 'Do I have to tell them about the recording?'], ['Marlowe', 'If we’re correcting the story, we correct all of it.']],
  },
};
