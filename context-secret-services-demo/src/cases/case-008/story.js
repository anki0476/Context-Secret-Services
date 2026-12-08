// Case 008 — My Audio Twin Has My Alibi. An original fictional mystery inspired by the "audio twin" year-end
// listening-recap trend, from the user's script. The music app is unnamed; every playback record, recap and
// person is invented for this story. A listening recap shows taste, never where someone was or who they are.
import {evidenceArtwork} from './artwork.js';

// One timeline (the night before Lyra's launch, and the morning after):
// 22:10 Lyra refuses Victor's distribution deal (by message) · 23:05 Theo, a freelance sound technician, arrives
// for a work order signed "M. Quinn / production" (job LQ-0412, issued from the management login: A. Hale) ·
// 23:20 Theo tests the shop-floor speakers; the venue tablet, still signed in to Lyra's account, plays her
// playlist · 23:42 the music pauses for 9 seconds; the shutter rattles; a figure crosses the service-corridor
// window; the drive leaves its presentation case · 23:48 a "replacement audio cables" parcel is booked from the
// management login and placed in the collection cabinet (service camera) · 23:58 Theo steps out under the awning
// with a calibration sleeve and is photographed · 08:15 next morning, recaps: Lyra and Theo are audio twins ·
// 10:30 the courier arrives for the parcel; it is flagged and opened.
const clues = [
  {id: 'account', name: 'An account isn’t a witness', short: 'Venue tablet', category: 'DEVICE · LISTENING ROOM', beat: 'compare',
    description: 'The shop’s tablet on its charging stand drives the promotional speakers. Compare tonight’s screen with the setup photo taken four days ago.',
    quote: 'Signed in: LYRA QUINN · “Launch week session”. Setup photo, Monday: the same tablet, the same stand, the same account, already playing through the venue speakers.',
    thought: 'Her account was here all week. That proves a signed-in device was playing. It doesn’t put Lyra in the room.', art: 'account', material: 'rigid'},
  {id: 'invite', name: 'A real invitation', short: 'Theo’s invitation', category: 'MESSAGE · THEO’S PHONE',
    description: 'Theo left his phone on the counter, the invitation still open.',
    quote: '“Ref LQ-0412. Intermittent dropout between tracks before the launch. Please come at 23:00 and stay on the shop floor during the test. Thanks — M. Quinn / production.”',
    thought: 'He didn’t sneak in. Someone asked him to come and told him where to stand. “M. Quinn / production” isn’t a person, though.', art: 'invite', material: 'rigid'},
  {id: 'workorder', name: 'The carbon copy', short: 'Work-order book', category: 'DOCUMENT · SHOP COUNTER',
    description: 'The shop’s work-order book. Each job leaves a carbon copy and the login that issued it.',
    quote: 'LQ-0412 · “Audio dropout, listening room. Technician: Theo Bramley. Keep tech on shop floor during test.” Issued from: MANAGEMENT LOGIN · A. Hale.',
    thought: 'Same reference as Theo’s phone. He didn’t invent his reason for being here. And “production” turns out to be the manager’s login.', art: 'workorder', material: 'paper'},
  {id: 'sleeve', name: 'Not the masters', short: 'Handwritten sleeve', category: 'OBJECT · TEST BENCH', beat: 'flip',
    description: 'A record sleeve with Lyra’s album title written on it, like the one in the photo. Matching sleeves are stacked by the test equipment. Turn it over.',
    quote: 'Front: “AFTER THE RAIN — L.Q.” Inside: a blank calibration disc. Back: “Ch. L / Ch. R / sub. Play side A between tracks; listen for the dropout.”',
    thought: 'Theo was holding a technician’s test disc. The photo isn’t edited. Its meaning has been.', art: 'sleeve', material: 'paper'},
  {id: 'sync', name: 'Nine seconds of silence', short: 'Two recordings', category: 'MEDIA · CAFÉ VIDEO + VOICE MEMO', beat: 'sync',
    description: 'A café customer across the street filmed the shop front. Theo recorded a voice memo while he tested the speakers. Their clocks disagree. Line them up on something both of them heard.',
    quote: 'The song cuts out, then the shutter rattles: in both. At that moment Theo is on the shop floor saying “dropout, speaker two”. In the café video, a figure crosses the service-corridor window.',
    thought: 'Theo was on the shop floor when the music stopped. Someone else was in the corridor. Not identifiable yet.', art: 'sync', material: 'rigid'},
  {id: 'emptycase', name: 'The shape of what’s missing', short: 'Empty presentation case', category: 'OBJECT · LISTENING-ROOM DESK',
    description: 'Behind the listening-room desk: a presentation case, open and empty.',
    quote: 'A foam insert cut for one drive and a USB key. A label: “AFTER THE RAIN · final masters + launch visuals · do not remove”.',
    thought: 'The drive was taken out carefully, not grabbed. Whoever did it knew it was here.', art: 'emptycase', material: 'rigid'},
  {id: 'receipt', name: '“Replacement audio cables”', short: 'Dispatch receipt', category: 'DOCUMENT · BY THE SERVICE EXIT',
    description: 'A dispatch receipt on the floor by the service exit.',
    quote: 'Parcel CX-27 · contents: “replacement audio cables” · to: Northline Distribution, demo suite · status: AWAITING COLLECTION, cabinet 3.',
    thought: 'A distribution company. It tells us where the parcel is going, not what’s in it. And it hasn’t left the building.', art: 'receipt', material: 'paper'},
  {id: 'parcel', name: 'What the cables were', short: 'Parcel CX-27', category: 'COLLECTION CABINET · CABINET 3', beat: 'flag',
    description: 'The collection cabinet holds parcels until a courier releases them. Parcel CX-27 is in cabinet 3. Flag it for inspection before anyone authorises release.',
    quote: 'Inside a cable pouch: the missing drive, label “AFTER THE RAIN · masters”. With it, a printed schedule: “Northline demo, 11:00. Unreleased album, full playback.”',
    thought: 'The masters, packed as cables, booked for a demo with the company Lyra turned down. Now: who sent it?', art: 'parcel', material: 'rigid'},
  {id: 'booking', name: 'Who booked the collection', short: 'Dispatch confirmation', category: 'DOCUMENT · BACK OFFICE PRINTER',
    description: 'The back-office printer keeps a copy of every dispatch confirmation.',
    quote: 'CX-27 booked 23:48 · sender: MANAGEMENT LOGIN · A. Hale · collection 10:30 · “handle discreetly, artist not to be copied in”.',
    thought: 'The same login that booked Theo booked the parcel. Six minutes after the music stopped.', art: 'booking', material: 'paper'},
  {id: 'servicecam', name: 'The hands on the parcel', short: 'Service camera', category: 'MEDIA · SERVICE-CORRIDOR CAMERA', beat: 'scrub',
    description: 'The service corridor has its own camera, pointed at the collection cabinet. Step through it.',
    quote: '23:43 a man comes down from the listening room with a small box · 23:47 he seals it in a cable pouch · 23:49 it goes into cabinet 3. Victor Hale, the manager.',
    thought: 'Not a shadow in a window any more. Victor, with the parcel, minutes after the pause.', art: 'servicecam', material: 'rigid'},
  {id: 'recap', name: 'Audio twins, the morning after', short: 'Year-end recap', category: 'APP · LYRA’S PHONE',
    description: 'Lyra shows you her year-end listening recap and the message thread that followed.',
    quote: 'Recap posted 08:15 · “Your audio twin: theo.b · 97% match.” Theo, 08:22: “Apparently we have identical taste. Sorry about that.” 08:24: “I heard your preview at the shop last night!”',
    thought: 'They found each other the morning after. The twin match came after the theft, not before it.', art: 'recap', material: 'rigid'},
];

const theories = [
  {id: 'staged', text: 'Lyra staged the theft for publicity, using her own account and a stranger as props.',
    feedback: 'Her account was only a tablet signed in all week. And the drive was packed for a demo with the company she refused. That’s not publicity, it’s the opposite of what she wanted.'},
  {id: 'stalker', text: 'Theo, her “audio twin”, found her through her listening habits, got in, and stole the masters.',
    feedback: 'The twin match was posted the next morning, after the theft. Theo was invited by a real work order, held a calibration disc, and was on the shop floor when the music stopped.'},
  {id: 'accomplice', text: 'Theo was paid by the distribution company to take the masters during his visit.',
    feedback: 'The service camera shows who carried the parcel to the cabinet, and the booking came from the management login. Theo was told to stay on the shop floor and listen.'},
  {id: 'adrian', text: 'Victor booked Theo under “M. Quinn / production” to keep him on the shop floor, took the masters during the pause, and packed them for the Northline demo Lyra had refused.', feedback: ''},
];

// Step 1: three relationships the viral story collapsed into one.
const facts = [
  {id: 'f1', text: 'Lyra and Theo have a 97% match in their year-end recaps', lane: 'taste', clue: 'recap'},
  {id: 'f2', text: 'They both keep the same B-side on repeat', lane: 'taste', clue: 'recap'},
  {id: 'f3', text: 'The venue tablet is signed in to Lyra’s account', lane: 'access', clue: 'account'},
  {id: 'f4', text: 'Theo was booked for a technical appointment at 23:00', lane: 'access', clue: 'invite'},
  {id: 'f5', text: 'Theo held a sleeve with Lyra’s album title on it', lane: 'access', clue: 'sleeve'},
  {id: 'f6', text: 'During the pause, someone crossed the service corridor', lane: 'responsibility', clue: 'sync'},
  {id: 'f7', text: 'The drive was packed as “replacement audio cables”', lane: 'responsibility', clue: 'parcel'},
  {id: 'f8', text: 'The management login booked the parcel and the technician', lane: 'responsibility', clue: 'booking'},
];
const laneConflicts = {
  f1: 'A recap match says what two people listen to. Does it give anyone a key, or a reason to steal?',
  f2: 'Liking the same song is taste. It doesn’t open a door.',
  f3: 'A signed-in tablet explains how her music was playing here. It’s about access to the speakers, not who took the drive.',
  f4: 'The appointment is why Theo could be inside. Who did what during it is a separate question.',
  f5: 'The sleeve is a test disc from the bench. It explains what Theo was holding, not who took the masters.',
  f6: 'This is about who did it: Theo was on the shop floor at that moment, so the corridor belongs to someone else.',
  f7: 'Packing the drive to send away is an act. Put it with responsibility.',
  f8: 'The same login sending both the technician and the parcel is about responsibility, not taste or access.',
};

const reconstruction = {
  facts, laneConflicts,
  lanes: [
    {id: 'taste', title: 'SHARED TASTE', hint: 'what they listen to'},
    {id: 'access', title: 'SHARED ACCESS', hint: 'why her music, and Theo, were in the shop'},
    {id: 'responsibility', title: 'RESPONSIBILITY', hint: 'who took the masters'},
  ],
  claims: [
    {id: 'device', text: 'Lyra’s account at the venue proves only that a signed-in device was playing there.', support: ['account'], optional: ['recap']},
    {id: 'appointment', text: 'Theo’s presence and his sleeve prove he attended a technical appointment.', support: ['invite', 'workorder', 'sleeve'], optional: []},
    {id: 'adrian', text: 'Victor used that appointment to cover the removal of the masters.', support: ['sync', 'parcel', 'booking', 'servicecam'], optional: ['receipt', 'emptycase', 'workorder']},
  ],
  claimFeedback: {
    device: 'Which device was playing her music, and since when?',
    appointment: 'Show why he was invited, that the shop recorded the same job, and what he was really holding.',
    adrian: 'Show where Theo was during the pause, what was in the parcel, who booked it and who carried it.',
  },
  events: [
    {id: 'refuse', text: 'Lyra refuses the Northline distribution deal.', clue: 'parcel'},
    {id: 'book', text: '“M. Quinn / production” books Theo for a dropout test.', clue: 'workorder'},
    {id: 'test', text: 'Theo tests the shop-floor speakers; Lyra’s playlist plays from the venue tablet.', clue: 'account'},
    {id: 'pause', text: 'The music pauses; someone crosses the service corridor; the drive leaves its case.', clue: 'sync'},
    {id: 'pack', text: 'The drive goes into cabinet 3 as “replacement audio cables”.', clue: 'servicecam'},
    {id: 'photo', text: 'Theo steps outside with the test sleeve and is photographed.', clue: 'sleeve'},
    {id: 'twins', text: 'Next morning, Lyra and Theo discover they’re audio twins.', clue: 'recap'},
    {id: 'courier', text: 'The courier arrives; the parcel is flagged and opened.', clue: 'parcel'},
  ],
  aside: {text: 'The internet’s version starts with the audio-twin match: “he found her through her playlist”.', clue: 'recap'},
  orderFeedback: 'Not quite. The deal and the booking came first; the theft happened during the test; the audio-twin match was only discovered the next morning.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'account': return 'An account name is a label. It isn’t a witness.';
    case 'invite': return 'Someone made an outsider believe he was working for Lyra. Find out who.';
    case 'workorder': return has('invite') ? 'Same reference number. His reason for being here was real, and so was the login behind it.' : 'A job for a technician, issued from the manager’s login. Keep that reference in mind.';
    case 'sleeve': return 'A calibration disc. Nothing in the picture was fake. The story around it was.';
    case 'sync': return 'Theo was on the shop floor saying “dropout”. Someone else was in the corridor. Now find out who.';
    case 'emptycase': return 'Taken out neatly. Whoever did it wasn’t in a hurry.';
    case 'receipt': return 'Cables, apparently. To a distribution company. Let’s see what cables look like these days.';
    case 'parcel': return 'While everyone argued about a photograph, the masters were about to leave in a courier van.';
    case 'booking': return has('servicecam') ? 'The login and the camera agree.' : 'The same login again. A login can be borrowed, though. Find something with a face on it.';
    case 'servicecam': return 'There’s the face.';
    case 'recap': return 'A coincidence introduced them. Note the time it was posted.';
  }
  return null;
}

const riddle = {
  title: 'Same songs, different rooms.',
  lines: [
    'A name on a screen can play all week alone.',
    'A sleeve can hold a song, or a test tone.',
    'When the music stops, check who was speaking.',
    'Cables can be heavier than they look.',
    'A twin found in the morning can’t plan the night.',
  ],
};
const hints = [
  'Start in the listening room: what was actually playing Lyra’s music, and since when?',
  'Theo says someone invited him. The shop keeps its own copy of every job.',
  'Two recordings, two clocks. Line them up on a sound both of them caught.',
  'The receipt by the service exit names a cabinet. The cabinet has a camera.',
];

const chiefBeats = [
  {topic: 'The headline', text: 'The internet has found a suspect, an accomplice, and a marketing campaign. We have a photograph and a missing drive. Let’s catch up slowly.'},
  {topic: 'What happened', text: 'Detective, Lyra Quinn launches her first album tonight. Three years of work. Last night at 23:42, someone took the drive with her final masters and launch visuals from the listening room in this record shop.'},
  {topic: 'The audio twins', text: 'This morning Lyra posted her year-end listening recap. So did a stranger called Theo. The app says they’re audio twins. Theo messaged her: “Apparently we have identical taste.” Then he said he’d heard her private preview here last night.'},
  {topic: 'The photograph', text: 'Lyra says that’s impossible. She was at home, the preview was invitation-only, and Theo wasn’t invited. Then a photo spread: Theo outside this shop with a sleeve in Lyra’s handwriting, and her account name on the screen behind him.'},
  {topic: 'The theories', text: 'Half the internet says Lyra staged it for publicity. The other half says her “audio twin” is a stalker who stole her work. Neither explanation accounts for everything.'},
  {topic: 'What to establish', text: 'Who was actually here. Why Theo came. And how Lyra’s account became part of the scene. Shared taste, shared access and responsibility are three different things. The story online has mashed them into one.'},
  {topic: 'Where to look', text: 'The listening room at the back: the venue tablet, the desk. The counter: the work-order book. The test bench, the back office, the service corridor and its collection cabinet. Talk to Lyra, Theo, Victor Hale her manager, and Wren, who owns the shop.'},
  {topic: 'How to move', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Inspect things, or press E. Some evidence needs work: compare two screens, turn a sleeve over, line up two recordings, step through a camera. Press H any time for the full list of controls.'},
  {topic: 'Tools and the finish', text: 'T for Tools: the lens, a riddle, hints one at a time. When you have enough, connect the clues. First you’ll separate taste, access and responsibility. Then prove each claim and put the night in order. Listen carefully, Detective.'},
];

export default {
  id: 'case-008',
  number: 8,
  title: 'My Audio Twin Has My Alibi',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","The theories","What to establish","Where to look"],
  correctTheory: 'adrian',
  requiredClues: ['account', 'invite', 'workorder', 'sleeve', 'sync', 'parcel', 'booking', 'servicecam', 'recap'],
  missingMessage: 'Not yet. Find out what was playing her music, why Theo was here, where he was when the music stopped, and where the masters went.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · Audio twins',
    kicker: 'Same music taste. Same crime scene?',
    headline: 'HER MUSIC APP FOUND HER AUDIO TWIN. SOMEONE ELSE FOUND HER AT THE CRIME SCENE.',
    headlineParts: ['HER MUSIC APP FOUND HER AUDIO TWIN.', {interrupt: 'SOMEONE ELSE FOUND HER AT THE CRIME SCENE.'}],
    subhead: 'A singer says she spent the night listening at home. A stranger’s music recap places her account inside the venue where her unreleased album disappeared.',
    photoAlt: 'A rain-dark record shop after closing. Theo stands under the awning holding a record sleeve with Lyra’s handwritten album title, looking back at a half-open door; through the window a screen reads LYRA’S SESSION',
  },
  briefing: {
    heading: 'Same taste. Same crime scene?',
    saw: 'Last night <strong>Lyra Quinn</strong>’s unreleased album vanished from a record shop. This morning a stranger, <strong>Theo</strong>, turned out to be her <strong>audio twin</strong>, and a photo puts him outside the shop with her handwritten sleeve.',
    believe: 'Either Lyra staged it for publicity, or her “audio twin” is a stalker who found her through her playlist and stole her work.',
    feed: ['“Same music taste. Same crime scene. Very efficient matchmaking.”', '“The algorithm literally introduced her to her stalker.”'],
    task: 'Establish who was really there, why Theo came, and how Lyra’s account became part of the scene.',
  },
  result: {
    title: 'They shared a playlist.', twist: 'The manager supplied the cover story.',
    timeline: [['22:10', 'Lyra refuses the Northline deal'], ['23:05', 'Theo arrives for job LQ-0412'], ['23:42', 'Nine seconds of silence; the drive leaves its case'], ['23:49', 'Cabinet 3: “replacement audio cables”'], ['08:15', 'The recaps: audio twins'], ['10:30', 'The courier is turned away']],
    captions: [['Suggested', 'Shared taste isn’t shared access.'], ['The sleeve', 'It held a test tone, not an album.'], ['The account', 'A name on a screen isn’t a witness.']],
    discuss: 'Which felt more convincing at first: the account name on the screen, or the sleeve in his hand?',
    summary: 'a signed-in tablet, a real work order, a calibration sleeve, nine seconds of silence on two recordings and a parcel of “cables”',
  },
  epilogue: {
    headline: 'THEY SHARED A PLAYLIST. THE MANAGER SUPPLIED THE COVER STORY.',
    closing: [['Theo', 'Does this mean we should stop talking?'], ['Lyra', 'You still owe me an explanation for your most-played song.'], ['Theo', 'I was hoping the criminal investigation would distract you.'], ['Marlowe', 'A coincidence introduced them. Someone else tried to make it a motive.']],
  },
};
