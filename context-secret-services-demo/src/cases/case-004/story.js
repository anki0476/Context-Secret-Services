// Case 004 — Cast as Everyone. A premiere-night investigation about a man everyone recognizes and a
// crime nobody actually witnessed. Fictional actor, cinema and archive, riffing on the running joke that
// one actor seems to be cast as everyone.
import {evidenceArtwork} from './artwork.js';

const clues = [
  {id: 'frame', name: 'The rest of the frame', short: 'Production frame', category: 'MEDIA · CAMERA MONITOR', beat: 'frame',
    description: 'The camera rig’s monitor still holds the source image for THE EXIT. Uncropped, it shows what the newspaper trimmed away.',
    quote: 'Beyond the crop: a lighting stand, part of the camera rig, and a continuity board: “VALE PROMO · SC 3 · TK 2 · 17:40”.',
    thought: 'The photograph depicts a staged scene. It doesn’t say which necklace he was holding.', art: 'frame', material: 'rigid'},
  {id: 'stands', name: 'Two display stands', short: 'Staging stand', category: 'OBJECT · SCREENING ROOM STAGE', beat: 'stands',
    description: 'The “open display” from the photograph is here on the little stage: a lightweight stand on hidden wheels, its backing removable, a curtain draped over the base.',
    quote: 'Exhibition cabinet: fixed base, archive lock. Staging stand: casters under a curtain, no lock at all.',
    thought: 'The pictured open display is not the cabinet the original disappeared from.', art: 'stands', material: 'rigid'},
  {id: 'clasp', name: 'A magnetic clasp', short: 'Replica clasp', category: 'OBJECT · WARDROBE ACCESSORIES TRAY',
    description: 'In Mira’s labelled tray: the replica Vesper Necklace. Its clasp is magnetic, so it can come off in a second between takes. A production close-up pinned beside it shows the same clasp in Robert’s hand.',
    quote: 'Tray label: “VESPER — REPLICA · magnetic clasp · PROPS”. Condition report (original): conventional fastening, engraved inventory mark AR-1931-07.',
    thought: 'The campaign used the replica. That is the object talking, not Robert.', art: 'clasp', material: 'rigid'},
  {id: 'continuity', name: 'Checked back in, 18:05', short: 'Continuity record', category: 'DOCUMENT · DRESSING ROOM',
    description: 'Mira’s continuity record for the promotional shoot: costumes, props, takes, and when each item came back to wardrobe.',
    quote: '“17:40 SC 1–3 shot out of order (lighting) · replica necklace RETURNED 18:05 · M.S.”',
    thought: 'The replica was back in wardrobe before 18:20, and the shoot was over long before the photos went out.', art: 'continuity', material: 'paper'},
  {id: 'schedule', name: 'Queued for 18:45', short: 'Release schedule', category: 'SCREEN · PROJECTION BOOTH LAPTOP',
    description: 'Owen’s promotional release schedule. The three stills were exported after the shoot and queued to publish automatically.',
    quote: '“VALE_PROMO stills ×3 · shot 17:40 · exported 18:02 · PUBLISH 18:45 (scheduled)”',
    thought: 'Publication time was mistaken for event time. Three images are not three sightings: they’re one shoot.', art: 'schedule', material: 'rigid'},
  {id: 'check', name: 'Still on display, 18:20', short: 'Display check', category: 'DOCUMENT · EXHIBITION CABINET',
    description: 'The archive’s required pre-admission check, clipped to the empty cabinet: a timestamped wide photo of the display and a close-up of the necklace, inventory mark visible beneath the clasp.',
    quote: '“FINAL DISPLAY CHECK · 18:20 · Vesper Necklace in situ · AR-1931-07 · lock secure · C.W.”',
    thought: 'The original was still here after Robert’s shoot ended. The investigation has to move beyond the actor.', art: 'check', material: 'paper'},
  {id: 'dispatch', name: 'An earlier pickup', short: 'Dispatch amendment', category: 'DOCUMENT · DISPATCH DESK',
    description: 'The archive’s booking, and a dispatch amendment underneath it in Celia’s hand. The attendant told you she called it “an early archive handover”.',
    quote: 'Archive booking: “Vesper — RETURN 19:15”. Amendment: “LX-07 lighting case — EARLY pickup 18:55 · 14 Mercer Yard (not archive) · C. Ward”',
    thought: 'Her explanation doesn’t match the collection arrangements. Suspicious, but not yet a physical connection.', art: 'dispatch', material: 'paper'},
  {id: 'rehearsal', name: 'The edge of the frame', short: 'Rehearsal recording', category: 'MEDIA · BOOTH MONITOR', beat: 'scrub',
    description: 'Owen’s fixed camera recording the technical rehearsal. At the edge of the wide frame, the service doorway stands open. Scrub through it.',
    quote: '18:33 Celia carries the archive’s blue loan container into the passage · 18:35 she lowers it into the numbered lighting case',
    thought: 'The necklace itself isn’t visible. But you know the container, and you know that case number.', art: 'rehearsal', material: 'rigid'},
  {id: 'case', name: 'Under the divider', short: 'Lighting case LX-07', category: 'OBJECT · LOADING PASSAGE',
    description: 'LX-07’s inventory lists two lamps. One is still mounted beside the stage. Under the divider sits the archive’s fitted loan container. Inside: the necklace.',
    quote: 'Inventory mark beneath the clasp: AR-1931-07. The original.',
    thought: 'The original was concealed in the case booked for the unauthorized address.', art: 'case', material: 'rigid'},
];

const theories = [
  {id: 'robert', text: 'Robert Vale took the necklace during the shoot. The photographs show it.',
    feedback: 'You have identified the performer. Which evidence places the original in his possession?'},
  {id: 'stunt', text: 'The disappearance is another publicity stunt for the premiere.',
    feedback: 'The staged theft used the replica. Explain why the original was hidden in an outgoing case.'},
  {id: 'celia', text: 'Celia removed the original, hid it in an outgoing lighting case and arranged a separate collection, then pointed everyone at Robert’s photos.', feedback: ''},
];

const reconstruction = {
  claims: [
    {id: 'performance', text: 'The photographs belong to a performance.', support: ['frame', 'stands', 'clasp'], optional: ['schedule']},
    {id: 'present', text: 'The original was still present after filming.', support: ['continuity', 'check'], optional: ['schedule']},
    {id: 'celia', text: 'Celia concealed the original and arranged its removal.', support: ['dispatch', 'rehearsal', 'case'], optional: []},
  ],
  claimFeedback: {
    performance: 'What shows the picture was staged, on which stand, and with which necklace?',
    present: 'Which records place the replica back in wardrobe, and the original still on display afterwards?',
    celia: 'Having the key explains how she could open the cabinet. Establish what she did afterward.',
  },
  events: [
    {id: 'shoot', text: 'The promotional scenes are shot with the replica.', clue: 'frame'},
    {id: 'documented', text: 'The original is documented on display.', clue: 'check'},
    {id: 'removes', text: 'Celia removes the loan from the cabinet.', clue: 'dispatch'},
    {id: 'concealed', text: 'The loan container is hidden in an equipment case.', clue: 'rehearsal'},
    {id: 'published', text: 'The earlier photographs are published.', clue: 'schedule'},
    {id: 'discovered', text: 'The disappearance is discovered.', clue: 'case'},
  ],
  aside: {text: '18:45 · Three stills from one 17:40 shoot reach everyone’s feed at once.', clue: 'schedule'},
  orderFeedback: 'Not quite. Use the timestamps: the shoot, the display check, the rehearsal recording, the release schedule.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'frame': return 'A staged scene. Good. It still doesn’t tell us which necklace was in his hand.';
    case 'stands': return 'So the “open display” was a stand on wheels. The sequence everyone believes is coming apart.';
    case 'clasp': return 'A magnetic clasp. He was handling the replica. We’re identifying an object, not taking his word.';
    case 'continuity': return has('check') ? 'Replica back at 18:05, original on display at 18:20. The actor is out of the timeline.' : 'The replica came back at 18:05. Now find out where the original was after that.';
    case 'schedule': return 'Published at 18:45, shot at 17:40. People mistook when they saw it for when it happened.';
    case 'check': return 'The original was here at 18:20, after the shoot. Now we move beyond the actor.';
    case 'dispatch': return has('case') ? 'And that’s the case she sent to Mercer Yard.' : 'An early pickup to an address that isn’t the archive. Suspicious. Not yet proof.';
    case 'rehearsal': return 'The container, the case number. The footage means something now because you know what to look for.';
    case 'case': return 'Now we have something the photographs never gave us. The original.';
  }
  return null;
}

const riddle = {
  title: 'What remained.',
  lines: [
    'Three faces borrowed one name.',
    'One jewel borrowed another’s shine.',
    'The pictures arrived after their moments.',
    'Find what remained',
    'when the performance was over.',
  ],
};
const hints = [
  'Start with the objects: what exactly is he holding in the photographs?',
  'Compare when the photos were taken with when they were published.',
  'Where was the original after the shoot ended? The archive required a check.',
  'Read the dispatch paperwork, then look for that case number on the rehearsal recording.',
];

const chiefBeats = [
  {topic: "What happened", text: "Detective, the Orpheum Picture House is premiering a film tonight. For the occasion, a city archive lent the cinema a famous piece of jewellery, the Vesper Necklace, for the lobby display. At 18:50 the cabinet was found empty. The archive would very much like it back before anyone has to explain."},
  {topic: "The photographs", text: "Five minutes before that, at 18:45, three photographs went everywhere. They show the film’s star, Robert Vale, accepting a necklace, standing beside an open display, and slipping it inside his coat. People are joking that the man who plays everyone has finally played a thief."},
  {topic: "Why it doesn’t add up", text: "Robert was hired to perform all three of those scenes for the premiere’s promotion. That explains the poses and the costumes. It doesn’t tell us which necklace he was holding, or when those photographs were really taken. Published at 18:45 is not the same as taken at 18:45."},
  {topic: "First: the timing", text: "So start with the clock, not the face. A famous face makes an unfamiliar story look obvious. Pin down when each picture was shot, and when the real necklace was last seen on display. If those times don’t overlap, the photographs prove nothing about the theft."},
  {topic: "What to find out", text: "Three questions. One: when were the photographs taken, and was that the real necklace or a prop? Two: when was the original last seen, and who had a key to the cabinet? Three: where is it now? Cinemas move a lot of equipment in and out on a night like this."},
  {topic: "Where to look", text: "The camera monitor from the shoot, and the display stands on the screening-room stage. In the dressing room: the accessories tray and the continuity record. Up in the booth: the laptop and the rehearsal monitor. In the lobby: the empty cabinet. Then the dispatch desk and the loading passage. Talk to Celia, the coordinator, Mira, the costume supervisor, Owen, the projectionist, and the lobby attendant."},
  {topic: "How to move", text: "Walk with the joystick, WASD, the arrow keys, or tap the floor. Get close and choose Inspect, or press E. Some evidence needs a closer look: compare frames, check times against each other. Come back to people once you know more; their answers change. Press H any time for the full list of controls."},
  {topic: "Tools and the finish", text: "T for Tools: the lens, a riddle, hints one at a time, and the written briefing. When you’re ready, Connect the clues: choose what happened, prove each claim with evidence, and put the evening in order. Start with the objects, Detective. The face can wait."},
];

export default {
  id: 'case-004',
  number: 4,
  title: 'Cast as Everyone',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","Why it doesn’t add up","What to find out","Where to look"],
  correctTheory: 'celia',
  requiredClues: ['frame', 'stands', 'clasp', 'continuity', 'check', 'dispatch', 'rehearsal', 'case'],
  missingMessage: 'Not yet. Establish what the photographs really show, where the original was after the shoot, and who moved it.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · Cast as everyone',
    kicker: 'Who isn’t he?',
    headline: 'ROBERT PLAYS EVERYONE: A SPY. A CRIME-FIGHTING BAT. AND NOW, A THIEF?',
    headlineParts: ['ROBERT PLAYS EVERYONE:', 'A SPY. A CRIME-FIGHTING BAT.', {interrupt: 'AND NOW, A THIEF?'}],
    subhead: 'A historic necklace vanishes during premiere preparations. Photographs place the leading actor at every stage of its apparent disappearance.',
    captions: ['THE HANDOVER', 'THE OPEN DISPLAY', 'THE EXIT'],
    extraAlts: ['Robert dressed as a spy accepts a necklace across a table', 'Robert dressed as a masked vigilante stands beside an open display'],
    photoFocus: 'center 12%', // the feed's wide box crops top and bottom: keep Robert's face in frame
    photoAlt: 'Robert Vale in a dark burglar’s coat slips a necklace inside it, looking at someone outside the frame',
  },
  briefing: {
    heading: 'Three photographs. One face. No witness.',
    saw: 'At 18:50 the archive’s <strong>Vesper Necklace</strong> was reported missing from the Orpheum’s exhibition. Five minutes earlier, photos of <strong>Robert Vale</strong> handing, displaying and pocketing a necklace went everywhere.',
    believe: 'Outside, people are joking that the man who plays everyone finally played a thief. Inside, a loan is missing and an actor is being accused before anyone has a timeline.',
    feed: ['“He literally plays every role. Including this one.”', '“Three photos, three costumes, one necklace. Case closed.”'],
    task: 'Establish when the pictures were taken, what he was holding, and who handled the real loan afterward. Start with the objects.',
  },
  result: {
    title: 'Robert played all three.', twist: 'The real thief wasn’t in the cast.',
    timeline: [['17:40', 'Promo shot with the replica, out of order'], ['18:05', 'Replica checked back into wardrobe'], ['18:20', 'Original documented on display'], ['18:32', 'Celia removes it with her key'], ['18:35', 'Loan container hidden in LX-07'], ['18:45', 'The earlier photos are published']],
    captions: [['Suggested', 'Three costumes, one suspect, and a collection slip nobody read.'], ['The photos', 'A performance is not a record of an evening.'], ['The loan', 'One necklace was a prop. The other was a loan.']],
    discuss: 'When did you stop trusting the photographs, and which piece of evidence redirected your investigation?',
    summary: 'a replica on a magnetic clasp, a display check at 18:20, and a lighting case booked for the wrong address',
  },
  epilogue: {
    headline: 'ROBERT PLAYED ALL THREE. THE REAL THIEF WASN’T IN THE CAST.',
    sub: 'Recovered necklace and dispatch records reveal how premiere publicity concealed an unauthorized collection.',
    closing: [['Robert', 'So I wasn’t particularly convincing as a thief.'], ['Marlowe', 'You convinced everyone. That was the problem.'], ['Marlowe', 'The performance was convincing. The accusation wasn’t supported.']],
  },
};
