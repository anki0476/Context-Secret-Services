// Case 003 — While You Were Out Partying. A viral hooper, a fundraiser, and a sound everyone trusted.
// Fictional: invented characters and places, riffing on the "HUSSS HUSSS HUSSS" practice meme.
// Shipped as the "fit + new beats" version; the full design is kept in FULL-BRIEF.md.
import {evidenceArtwork} from './artwork.js';

const clues = [
  {id: 'loop', name: 'Three breaths, on repeat', short: 'Speaker loop', category: 'AUDIO · COURT BENCH', beat: 'audio',
    description: 'Eli’s phone sits on its tripod, plugged into a little speaker. The livestream ended at 20:50. Since then the speaker has been playing one short recording, over and over.',
    quote: 'Ball, ball, ball. HUSSS. HUSSS. HUSSS. A scooter passes. A shoe scrapes. Then the same scooter passes again.',
    thought: 'The sound kept practicing after he stopped. Hearing him wasn’t the same as seeing him.', art: 'loop', material: 'rigid'},
  {id: 'kit', name: 'The case in the photo', short: 'Medical kit', category: 'OBJECT · FOYER BENCH',
    description: 'The hall’s first-aid kit: recessed handle, a dented lower corner, a red strap. The same dark case Eli carries in the photograph. Beside it, a torn wrist-support wrapper and a melting bag of ice.',
    quote: 'Underside: a white cross, hidden in the photo. “HALL FIRST AID · RETURN TO CABINET”',
    thought: 'He was carrying a medical kit for his own wrist, not the donations.', art: 'kit', material: 'rigid'},
  {id: 'phone', name: 'Nadia’s camera roll', short: 'Volunteer phone', category: 'MEDIA · REFRESHMENTS TABLE', beat: 'scrub',
    description: 'The volunteer’s phone. A photo of the counted collection, sealed in the office at 21:08, and a short video from 21:16. Scrub through it.',
    quote: '21:08 · “Counted & sealed! 🎉” · seal no. 0417 · 21:16 · video, 9 seconds',
    thought: 'Eli is on the bench having his wrist strapped. Behind him, Mara pushes the trolley out of the office.', art: 'phone', material: 'rigid'},
  {id: 'case', name: 'Seal 0417', short: 'Flight case', category: 'OBJECT · SERVICE BAY TROLLEY',
    description: 'A speaker flight case, far too heavy for its label. Its speaker is still connected onstage. Under the foam, the donation container, still sealed.',
    quote: '“STAGE SPK-2” · inside: COLLECTION · seal no. 0417',
    thought: 'Same seal as Nadia’s photo. The collection never left the building. It was packed to leave.', art: 'case', material: 'rigid'},
  {id: 'pickup', name: 'One extra line', short: 'Pickup sheet', category: 'DOCUMENT · LOADING CLIPBOARD',
    description: 'The equipment return list for the hire company, in Leon’s handwriting. One line has been added at the bottom in different ink.',
    quote: '“+ SPK-2 case — SEPARATE pickup, 7 Kiln Rd (not depot) — M., 21:18”',
    thought: 'Mara sent the case with the collection somewhere other than the equipment depot.', art: 'pickup', material: 'paper'},
];

const theories = [
  {id: 'eli', text: 'Eli lied about practicing, so Eli took the donations.',
    feedback: 'The recording proves his alibi was false. But the case he carried is the hall’s medical kit, and the sealed collection turned up in a flight case someone else sent away.'},
  {id: 'mara', text: 'Mara used Eli’s fake practice as cover to hide the collection in a flight case and send it away.', feedback: ''},
  {id: 'leon', text: 'Leon set up the speaker, so Leon planned the theft.',
    feedback: 'Leon connected a speaker. That helped create a false impression, but who moved the container, and whose initial is on the extra pickup?'},
];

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

const chiefBeats = [
  {topic: 'The collection', text: 'Detective, the collection was meant to repair that court. It disappeared before the evening was over.'},
  {topic: 'The photograph', text: 'That photograph puts Eli at the side entrance with a case. People have decided it contained the donations.'},
  {topic: 'The sound', text: 'Others say he couldn’t have taken them. They heard him outside all night. Ball, ball, ball. HUSSS HUSSS HUSSS. The comments are calling it the “everyone parties except me” alibi. Invented reactions for this case, not real posts.'},
  {topic: 'Your assignment', text: 'A photograph establishes a moment. A sound establishes less than people think. Find the collection, establish what Eli carried, then tell me which parts of tonight’s story survive the evidence.'},
  {topic: 'Look around', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Get close to something and choose Inspect, or press E. Some things hold evidence. Stubborn latches need several tries.'},
  {topic: 'A different perspective', text: 'Use Cat view, or V, to see through your own eyes. The Photo button puts you back inside the picture everyone saw, then steps back to show what it left out.'},
  {topic: 'Your tools', text: 'Open Tools, or press T. The lens gives you a one-second glimpse of where clues hide. Stuck? Ask for a riddle. The written briefing is in there too.'},
  {topic: 'Build your case', text: 'File what you find, then connect the clues. Everyone heard the practice, Detective. Find out who was watching the court.'},
];

export default {
  id: 'case-003',
  number: 3,
  title: 'While You Were Out Partying',
  clues, theories, riddle, chiefBeats,
  correctTheory: 'mara',
  requiredClues: ['loop', 'kit', 'case', 'pickup'],
  missingMessage: 'Not yet. Test the sound, identify the case in the photo, find the collection, and find out who sent it away.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · HUSSS',
    kicker: 'Parties except him?',
    headline: 'WHILE THE TOWN PARTIED, HUSSS HUSSS HUSSS ITS DONATIONS DISAPPEARED.',
    // Rendered on three lines; the middle one is a typographic interruption.
    headlineParts: ['WHILE THE TOWN PARTIED,', {interrupt: 'HUSSS HUSSS HUSSS'}, 'ITS DONATIONS DISAPPEARED.'],
    photoAlt: 'At dusk, a young basketball player stands in the community hall’s side doorway holding a dark case low by his leg, a basketball against the court fence behind him and coloured party light spilling from the hall',
  },
  briefing: {
    heading: 'A sound everyone heard. A case nobody checked.',
    saw: 'During the court-repair fundraiser, the collection vanished from the office. A photo shows viral hooper <strong>Eli</strong> in the side doorway carrying <strong>a dark case</strong>.',
    believe: 'Half the town says the photo proves he took it. The other half says he never left the court: they heard him practicing all night.',
    feed: ['“He was live earlier. You could hear him out there all night.”', '“Then explain what he’s carrying.”', '“Everyone parties except him. Apparently.”'],
    task: 'Test the sound, identify the case in the photo, and find the collection. Start on the court.',
  },
  result: {
    title: 'The alibi was false.', twist: 'The accusation was wrong.',
    timeline: [['21:09', 'Eli’s wrist gives out; he leaves a practice recording playing'], ['21:14', 'The photo: Eli fetching the first-aid kit'], ['21:18', 'Mara sends the collection away in a speaker case']],
    captions: [['The sound', 'Everyone heard the practice. Nobody checked the court.'], ['The photo', 'An audience is not the same thing as a witness.'], ['The case', 'Wrong case, right building.']],
    summary: 'a practice loop on repeat, a first-aid kit, and a speaker case with the collection inside',
  },
};
