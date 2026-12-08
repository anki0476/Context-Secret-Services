// Case 004 — The Last Safe (folder case-009: the id stays unique; the shelved Case 4 keeps case-004). An original
// fictional mystery from the user's script, inspired by anxiety about AI and encryption. The "breakthrough" is part
// of the mystery: nothing here claims that real AI has broken modern encryption. Ashgrove Labs, its people and every
// record are invented.
import {evidenceArtwork} from './artwork.js';

// One timeline (demonstration night):
// Mon 14:10 Felix tickets a faulty door sensor on cabinet B (reports OPEN when shut) · 17:55 the replacement sensor
// arrives · 18:40 Felix bypasses the door-position alert (the lock itself is untouched) · 19:05 a diagnostic file,
// DIAG-0419, is added to the AI's demo package from the director's station · 20:52 Anika on stage for the sound
// check; cabinet B opens with Gideon's badge + PIN; the acquisition drive (AQ-01) comes out, a look-alike diagnostic
// cartridge (DX-114, amber light, clipped corner) goes in · 20:56 Gideon drops a small pouch into the dispatch hatch
// · 21:09 cue 14 reaches Anika's presenter monitor from the DIRECTOR STATION session: "Retrieve the demonstration
// cartridge from cabinet B. Place it in the return dock after the reveal." · 21:15:40 the archive rejects an
// ordinary attempt · 21:16:12 the AI reads DIAG-0419 · 21:17:02 recovery credential RC-7F3 accepted · 21:17:05
// ARCHIVE UNLOCKED · 21:17:30 Tess's burst: Anika at the open cabinet, cartridge in hand · 21:24 the cartridge goes
// into the return dock · 21:31 pouch DP-3 booked "FAILED HARDWARE — SECURE DISPOSAL", device AQ-01, by G. Thorne,
// collection 22:15 · 21:40 the drive is "missing"; Anika's access is suspended · 22:15 the secure collection.
const clues = [
  {id: 'route', name: 'Two systems, one room', short: 'Cable routes', category: 'WIRING · FLOOR BOX UNDER THE SCREEN', beat: 'trace',
    description: 'Everyone assumes the screen and the cabinet are one machine. The floor box under the stage has every cable in the hall. Follow the two that matter.',
    quote: 'Screen → presentation computer → DEMO SERVER (rack 2). Cabinet B → its own ACCESS CONTROLLER on the lab wall. No link between them.',
    thought: 'The demonstration ran on one system and the cabinet on another. That doesn’t prove the cabinet is unbreakable. It proves the demo isn’t evidence that it was broken.', art: 'route', material: 'rigid'},
  {id: 'bypass', name: 'A warning light, switched off', short: 'Sensor panel', category: 'DEVICE · CABINET B SENSOR PANEL',
    description: 'The cabinet’s sensor panel, beside its keypad.',
    quote: 'DOOR-POSITION ALERT: BYPASSED 18:40 · tech: F. PARK · reason: “sensor fault” · LOCK: NORMAL · badge + PIN required.',
    thought: 'Felix silenced the alarm that says “door open”. The lock was still working. A quiet alarm isn’t an open door.', art: 'bypass', material: 'rigid'},
  {id: 'ticket', name: 'A fault, reported on Monday', short: 'Repair ticket', category: 'DOCUMENT · REPAIR BENCH',
    description: 'Felix’s repair bench: a ticket, an opened box and a phone propped against the lamp.',
    quote: 'Ticket #2291, Monday 14:10: “Cab B door sensor reads OPEN when shut.” Replacement sensor: delivered today 17:55, still in its box. Phone video, Monday: the panel flashing OPEN with the door closed.',
    thought: 'The fault was real and two days old. Felix broke a rule. He didn’t invent a reason.', art: 'ticket', material: 'paper'},
  {id: 'actions', name: 'What the AI actually did', short: 'AI action history', category: 'DEVICE · DEMONSTRATION TERMINAL', beat: 'scrub',
    description: 'The demonstration terminal keeps the AI’s step-by-step action history. Step through the last minute and a half before the reveal.',
    quote: '21:15:40 ordinary access: REJECTED · 21:16:12 read attachment DIAG-0419 (troubleshooting notes; line 37: recovery string RC-7F3…) · 21:17:02 recovery credential RC-7F3: ACCEPTED · 21:17:05 ARCHIVE UNLOCKED.',
    thought: 'It didn’t calculate its way through the encryption. It found a recovery password someone had left in its reading. “The lock was never the difficult part” is just true.', art: 'actions', material: 'rigid'},
  {id: 'cabinet', name: 'The padded slot', short: 'Cabinet B', category: 'OBJECT · SECURITY CABINET B',
    description: 'Cabinet B stands open behind the glass partition. One padded slot is empty. The inventory card is still in its holder.',
    quote: 'Slot 1: AQ-01 · acquisition dossier · serial AQ-7731 · inventory photo: matte black, square corners, no lights. Slot 2: empty hook, label “DX diagnostic (temp)”.',
    thought: 'The missing drive has no light and square corners. Remember that. And a “temporary” diagnostic cartridge lived in this cabinet tonight.', art: 'cabinet', material: 'rigid'},
  {id: 'burst', name: 'The amber light', short: 'Tess’s photo burst', category: 'MEDIA · TESS’S CAMERA', beat: 'scrub',
    description: 'Tess shot a burst of frames around the famous one. Step through them, then look closely at the drive in Anika’s hand.',
    quote: 'Frame 14 (the viral one) and its neighbours: the device in Anika’s hand has a small amber light and a clipped corner. The acquisition drive has neither.',
    thought: 'The photograph is real. It just doesn’t show the dossier. It shows something made to look like it.', art: 'burst', material: 'rigid'},
  {id: 'dock', name: 'The same cartridge', short: 'Return dock', category: 'OBJECT · LAB RETURN DOCK', beat: 'compare',
    description: 'The return dock on the lab desk holds one cartridge, its light still glowing. Compare it with the one in Tess’s photograph.',
    quote: 'DX-114 · diagnostic cartridge · amber status light · clipped corner. Docked 21:24. Same serial as the device in Anika’s hand.',
    thought: 'Anika did exactly what she says: she fetched a cartridge and docked it. That clears her of holding the dossier. It doesn’t say who took it.', art: 'dock', material: 'rigid'},
  {id: 'cue', name: 'Cue 14', short: 'Stage cue record', category: 'DEVICE · PRESENTATION CONTROLLER',
    description: 'Anika’s task list was cleared. The printed run sheet taped beside the presentation controller lists the cues by number. The controller keeps its own delivery record.',
    quote: 'Run sheet: “Cue 14 — cartridge retrieval (Anika).” Controller, 21:09: cue 14 delivered to PRESENTER MONITOR: “Retrieve the demonstration cartridge from cabinet B. Place it in the return dock after the reveal.” Session: DIRECTOR STATION · G. THORNE.',
    thought: 'Anika was told to go to that cabinet. The order came from Gideon’s station. A session can be borrowed, though. Keep building.', art: 'cue', material: 'rigid'},
  {id: 'reflection', name: 'In the glass', short: 'Pre-show recording', category: 'MEDIA · TESS’S LAPTOP', beat: 'scrub',
    description: 'Tess started recording before the demonstration. Watch the glass partition behind the stage, not the stage.',
    quote: '20:52 Anika on stage for the sound check. In the partition’s reflection, Gideon stands at cabinet B. 20:55 the reflection shows him walking toward the service corridor with a small grey pouch.',
    thought: 'Gideon was at the cabinet twenty minutes before the reveal, while Anika was on stage. You can’t see what he took. The cabinet can tell us what happened.', art: 'reflection', material: 'rigid'},
  {id: 'cablog', name: 'Who opened cabinet B', short: 'Access controller', category: 'DEVICE · CABINET ACCESS CONTROLLER',
    description: 'The cabinet’s access controller, on the wall beside it, logs every opening with the badge and PIN used.',
    quote: '20:52:18 cabinet B · OPEN · badge G. THORNE (director) + PIN · access: AUTHORISED · 21:17:21 OPEN (handle, already unlocked).',
    thought: 'Same minute as the reflection. Nobody broke in, because nobody needed to. The director used his own badge.', art: 'cablog', material: 'rigid'},
  {id: 'pouch', name: '“Failed hardware”', short: 'Dispatch pouch DP-3', category: 'DISPATCH HATCH · SECURE COLLECTION', beat: 'flag',
    description: 'The dispatch hatch holds tonight’s sealed collections. Read the labels, weights and handling records before anything leaves.',
    quote: 'Pouch DP-3: “FAILED HARDWARE — SECURE DISPOSAL” · device ID AQ-01 · no matching failure report. Opened under witnessed inspection: drive AQ-01, serial AQ-7731.',
    thought: 'The dossier was never stolen out of the building. It was about to be destroyed by a courier, legally, as waste.', art: 'pouch', material: 'rigid'},
  {id: 'booking', name: 'Who booked the disposal', short: 'Dispatch booking', category: 'DOCUMENT · DISPATCH TERMINAL',
    description: 'The dispatch terminal keeps every booking and a still from the corridor camera for each item dropped in.',
    quote: 'DP-3 booked 21:31 by G. THORNE · “failed hardware, secure disposal” · collection 22:15. Corridor camera, 20:56: Gideon drops a grey pouch into the hatch.',
    thought: 'His login, his face, his pouch. Ten minutes after the photo went viral, he booked the dossier for destruction.', art: 'booking', material: 'paper'},
];

const theories = [
  {id: 'ai', text: 'Anika’s AI cracked the archive’s encryption on stage, the unlock opened cabinet B, and she lifted the dossier while everyone watched the screen.',
    feedback: 'The screen and the cabinet run on separate systems. The archive opened with a recovery password from an attachment. And the drive in Anika’s hand has an amber light: it’s the diagnostic cartridge now sitting in the return dock.'},
  {id: 'felix', text: 'Felix bypassed cabinet B’s alarm at 18:40, opened it on his repair rounds, and wheeled the dossier out to dispatch on the trolley.',
    feedback: 'The bypass only silenced the door alarm, for a fault ticketed on Monday. The lock still needed a badge and a PIN, and the controller shows whose were used at 20:52: Gideon’s. The reflection shows Gideon, not Felix, carrying the grey pouch away.'},
  {id: 'anika', text: 'Anika swapped the dossier for a look-alike before the show, posed at the open cabinet for the photo, and hid the real drive in the dock.',
    feedback: 'Cue 14 sent her to cabinet B from the director’s station. And the cabinet was opened at 20:52, while she was on stage doing the sound check. The cartridge in the dock is the diagnostic device from the photo, not the dossier.'},
  {id: 'gideon', text: 'Gideon planted a recovery password for the AI, opened cabinet B with his own badge, sent Anika for a decoy, and booked the dossier as waste.', feedback: ''},
];

// Step 1: the photograph put three separate things in one frame.
const facts = [
  {id: 'f1', text: 'The archive rejected an ordinary access attempt', lane: 'screen', clue: 'actions'},
  {id: 'f2', text: 'The AI read an attachment holding a recovery password', lane: 'screen', clue: 'actions'},
  {id: 'f3', text: 'The screen’s cable runs only to the demo server', lane: 'screen', clue: 'route'},
  {id: 'f4', text: 'The door alarm was bypassed for a faulty sensor', lane: 'cabinet', clue: 'bypass'},
  {id: 'f5', text: 'Cabinet B opened at 20:52 with Gideon’s badge and PIN', lane: 'cabinet', clue: 'cablog'},
  {id: 'f6', text: 'Anika’s device has an amber light and a clipped corner', lane: 'drive', clue: 'burst'},
  {id: 'f7', text: 'Cue 14 told her to fetch a cartridge from cabinet B', lane: 'drive', clue: 'cue'},
  {id: 'f8', text: 'The same cartridge is sitting in the return dock', lane: 'drive', clue: 'dock'},
];
const laneConflicts = {
  f1: 'That’s the digital archive refusing a login. It happened on the screen’s system, not the cabinet’s.',
  f2: 'The attachment was read by the AI, on the demo server. It explains the screen, not the cabinet door.',
  f3: 'The cable tells you which system the screen belongs to. Put it with the screen.',
  f4: 'The bypass is on the cabinet’s sensor panel. It’s about the physical lock, not the archive or the drive.',
  f5: 'A badge and PIN opened a physical door. That belongs with the cabinet.',
  f6: 'The light and the corner describe the object in Anika’s hand. Put it with the drive.',
  f7: 'The cue explains why Anika was holding something. That’s about the drive, not how the cabinet opened.',
  f8: 'The return dock is where her device ended up. It belongs with the drive.',
};

const reconstruction = {
  facts, laneConflicts,
  lanes: [
    {id: 'screen', title: 'THE SCREEN', hint: 'why the digital archive opened'},
    {id: 'cabinet', title: 'THE CABINET', hint: 'why the physical door was open'},
    {id: 'drive', title: 'THE DRIVE', hint: 'what Anika was holding'},
  ],
  shortLabels: {screen: 'Screen', cabinet: 'Cabinet', drive: 'Drive'},
  intro: 'The photograph put three separate things in one frame. Put each fact where it belongs.',
  success: 'One screen, one cabinet, one cartridge. The photo supplied the closeness. Someone else supplied the cause.',
  claims: [
    {id: 'archive', text: 'The archive opened with a recovery password the AI was given, not by breaking encryption.', support: ['actions'], optional: ['route']},
    {id: 'cabinet', text: 'Cabinet B was opened with Gideon’s own authorised access.', support: ['cablog', 'reflection'], optional: ['bypass', 'ticket', 'cabinet']},
    {id: 'drive', text: 'Anika was holding a diagnostic cartridge she’d been sent to fetch.', support: ['burst', 'dock', 'cue'], optional: ['cabinet']},
    {id: 'dossier', text: 'The dossier was booked out as failed hardware, for destruction.', support: ['pouch', 'booking'], optional: ['reflection', 'cabinet']},
  ],
  claimFeedback: {
    archive: 'Show what the AI actually did, step by step.',
    cabinet: 'Show who stood at the cabinet, and whose badge opened it.',
    drive: 'Show what was in her hand, where it ended up, and who sent her for it.',
    dossier: 'Show where the drive was found, and who booked it.',
  },
  events: [
    {id: 'credential', text: 'A diagnostic file with a recovery password is added to the AI’s demo package.', clue: 'actions'},
    {id: 'open', text: 'Gideon opens cabinet B with his badge; the dossier comes out, a look-alike cartridge goes in.', clue: 'cablog'},
    {id: 'cue', text: 'Cue 14 sends Anika to fetch “the demonstration cartridge” from cabinet B.', clue: 'cue'},
    {id: 'unlock', text: 'The AI uses the recovery password: ARCHIVE UNLOCKED.', clue: 'actions'},
    {id: 'photo', text: 'Tess photographs Anika at the open cabinet, cartridge in hand.', clue: 'burst'},
    {id: 'dock', text: 'Anika puts the cartridge in the return dock.', clue: 'dock'},
    {id: 'book', text: 'The dossier’s pouch is booked as failed hardware for secure disposal.', clue: 'booking'},
    {id: 'hold', text: 'The collection is held and the pouch opened under inspection.', clue: 'pouch'},
  ],
  aside: {text: 'The internet’s version starts with ARCHIVE UNLOCKED: “the AI opened the vault”.', clue: 'actions'},
  orderFeedback: 'Not quite. The password and the cabinet came first, before the reveal. The disposal was booked after the photo had already done its job.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'route': return 'Two things happened in the same room. That is not yet a mechanism.';
    case 'bypass': return has('ticket') ? 'He switched off a warning light, for a fault he’d already reported. Embarrassing, not criminal.' : 'A bypassed alarm. Very suspicious, until we know why.';
    case 'ticket': return 'An important distinction. One he might have mentioned before we found the screwdriver.';
    case 'actions': return 'The machine found the secret it was given. Now: who gave it?';
    case 'cabinet': return 'No lights, square corners. Hold that picture in your head.';
    case 'burst': return has('cabinet') ? 'An amber light. The dossier doesn’t have one. Whatever she held, it wasn’t that.' : 'Look at the little light on that drive. Then find out what the real one looks like.';
    case 'dock': return 'She fetched what she was told to fetch and put it where she was told. Someone else wrote the instructions.';
    case 'cue': return 'Anika didn’t wander over to that cabinet. She was sent.';
    case 'reflection': return 'The best witness in the room was a pane of glass.';
    case 'cablog': return has('reflection') ? 'The glass and the controller agree on the minute.' : 'An authorised opening, twenty minutes before the reveal. Find out who was standing there.';
    case 'pouch': return 'Then let’s create a small paperwork problem before we acquire a large missing-evidence problem.';
    case 'booking': return has('pouch') ? 'His login, his pouch, his camera still.' : 'A disposal booked ten minutes after the photo went viral. Find out what’s in it.';
  }
  return null;
}

const riddle = {
  title: 'Close together isn’t connected.',
  lines: [
    'A screen and a door can share a wall, not a wire.',
    'A lock that’s told the password isn’t picked.',
    'A little light can tell two drives apart.',
    'Glass remembers who stood behind it.',
    'Waste is the quietest way out of a building.',
  ],
};
const hints = [
  'Start under the screen: follow the screen’s cable and the cabinet’s, and see where each one goes.',
  'The demonstration terminal remembers every step the AI took. What did it read just before the archive opened?',
  'Compare the drive in Tess’s photo with the cabinet’s inventory card. Then check the return dock.',
  'Someone was at the cabinet before the show. Tess’s pre-show recording and the cabinet’s access controller will agree on when.',
];

const chiefBeats = [
  {topic: 'The headline', text: 'Everyone is asking whether their passwords still work. We have a more immediate question.'},
  {topic: 'What happened', text: 'Detective, Ashgrove Labs invited the press to watch an AI try to open a sealed archive without its password. At 9:17 the screen said ARCHIVE UNLOCKED. Behind the presenter, a security cabinet stood open, its padded slot empty.'},
  {topic: 'The photograph', text: 'A researcher, Dr Anika Sen, was photographed beside that cabinet holding a drive. The AI’s last message was on the screen behind her: “The lock was never the difficult part.” The internet decided she’d built a machine that breaks encryption, and used it to rob the lab.'},
  {topic: 'What’s missing', text: 'The missing drive holds the lab’s only on-site copy of an acquisition dossier: valuations, contracts, and who approved which sales. The off-site backup won’t arrive before tomorrow’s acquisition meeting. Anika’s access has been suspended.'},
  {topic: 'What to establish', text: 'Why was that cabinet open, and what exactly was she holding? Did the AI defeat the security at all? Did Anika take the dossier? And who needed everyone to believe both at once?'},
  {topic: 'Where to look', text: 'The presentation hall: the floor box under the screen, the demonstration terminal, the controller by the stage, Tess’s camera and laptop. Behind the glass: cabinet B and its panels, the return dock, Felix’s repair bench, the dispatch hatch. Talk to Anika, Gideon Thorne the director, Felix Park the security engineer, and Tess Rowan, who took the photo.'},
  {topic: 'How to move', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Inspect things, or press E. Some evidence needs work: trace a cable, step through an action log or a photo burst, compare two cartridges. Press H any time for the full list of controls.'},
  {topic: 'Tools and the finish', text: 'T for Tools: the lens, a riddle, hints one at a time. When you have enough, connect the clues. First separate the screen, the cabinet and the drive. Then prove each claim and put the evening in order. Two things in one photograph are not yet a mechanism, Detective.'},
];

export default {
  id: 'case-009',
  number: 4,
  title: 'The Last Safe',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ['What happened', 'The photograph', 'What to establish', 'Where to look'],
  correctTheory: 'gideon',
  requiredClues: ['route', 'bypass', 'actions', 'burst', 'dock', 'cue', 'reflection', 'cablog', 'pouch', 'booking'],
  missingMessage: 'Not yet. Find out what the AI actually did, what Anika was holding, who opened the cabinet, and where the dossier went.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · Archive unlocked',
    kicker: 'An impossible demonstration',
    headline: 'AI CRACKED THE ENCRYPTION. SOMEONE EMPTIED THE VAULT.',
    headlineParts: ['AI CRACKED THE ENCRYPTION.', {interrupt: 'SOMEONE EMPTIED THE VAULT.'}],
    subhead: 'An impossible demonstration. A stolen research drive. And a security system insisting nobody broke in.',
    photoAlt: 'A research lab after a press demonstration. Dr Anika Sen stands beside an open glass-fronted security cabinet holding a black drive; behind her a huge screen reads ARCHIVE UNLOCKED',
  },
  briefing: {
    heading: 'Did an AI just open the vault?',
    saw: 'At a press demonstration, an AI opened a sealed archive without its password. In the same photo, <strong>Dr Anika Sen</strong> stands beside an <strong>open security cabinet</strong>, holding a drive. The lab’s acquisition dossier is missing.',
    believe: 'Anika built an AI that breaks encryption, used it to steal the lab’s research, and accidentally proved nobody’s secrets are safe.',
    feed: ['“Excellent presentation. Slight concern about the end of privacy.”', '“Changing all my passwords to ‘password’. Why bother now.”'],
    task: 'Establish whether the AI defeated the security, whether Anika took the dossier, and who needed the world to believe both.',
  },
  result: {
    title: 'The AI found a password.', twist: 'The director found a scapegoat.',
    timeline: [['19:05', 'A recovery password is slipped into the AI’s reading'], ['20:52', 'Cabinet B opens with the director’s badge'], ['21:09', 'Cue 14 sends Anika to the cabinet'], ['21:17', 'ARCHIVE UNLOCKED, and the photo'], ['21:31', 'The dossier is booked as “failed hardware”'], ['22:15', 'The collection is held']],
    captions: [['Suggested', 'Close together isn’t connected.'], ['The screen', 'It was given the password.'], ['The drive', 'An amber light, not a dossier.']],
    discuss: 'What sold the story first: the green screen, the open cabinet, or the drive in her hand?',
    summary: 'a cable that went nowhere near the cabinet, an AI that read a recovery password, an amber light, a cue from the director’s station and a pouch of “failed hardware”',
  },
  epilogue: {
    headline: 'THE AI FOUND A PASSWORD. THE DIRECTOR FOUND A SCAPEGOAT.',
    closing: [['Tess', 'Dr Sen, any comment on the future of artificial intelligence?'], ['Anika', 'Tomorrow. Tonight I’d like to discuss access permissions.'], ['Marlowe', 'The machine found the secret it was given. We found the person who needed that to sound impossible.']],
  },
};
