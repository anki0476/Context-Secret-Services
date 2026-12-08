// Case 006 — The Second Gloom. An original fictional investigation inspired by the fan theory about who is
// really behind Gloom's mask (a fictional casting debate between two invented actors, Roberto and Murphy). The event, the crime and every participant are
// invented; this is not a film leak and makes no claim about either actor, neither of whom is at this event.
import {evidenceArtwork} from './artwork.js';

const clues = [
  {id: 'rehearsal', name: 'Both of them, onstage', short: 'Rehearsal tape', category: 'MEDIA · STAGE CAMERA', beat: 'scrub',
    description: 'The rehearsal camera has been rolling on the stage all evening. Scrub to the moment the stage manager calls places.',
    quote: '18:42 · “Places in five, please.” Cal and Jonah, both booked performers, both onstage in costume, masks in their hands.',
    thought: 'At the moment of that announcement, both performers were here. So who was in the lobby?', art: 'rehearsal', material: 'rigid'},
  {id: 'foyer', name: 'The same announcement', short: 'Foyer recording', category: 'MEDIA · LOBBY CCTV', beat: 'scrub',
    description: 'The lobby camera records continuously, sound included. Dana is escorting a masked visitor from the desk toward the staff door.',
    quote: '18:42 · faint through the auditorium doors: “Places in five, please.” A masked figure is at the ticket desk at that exact moment.',
    thought: 'Same announcement, same second, two places. No camera clocks needed: there were three masks, not two.', art: 'foyer', material: 'rigid'},
  {id: 'eyes', name: 'A colour comparison is not a name', short: 'Eye test', category: 'TEST · DRESSING MIRROR', beat: 'eyes',
    description: 'The mannequin by the mirror wears a neutral grey eye insert. The dressing room has the same teal gel as the corridor lights. Try them.',
    quote: 'Under warm light: grey. Under the corridor’s teal: pale blue. The insert didn’t change. The light did.',
    thought: 'The frame everyone is arguing over can’t choose between people. Look for something that can.', art: 'eyes', material: 'rigid'},
  {id: 'costumes', name: 'Neither of the two', short: 'Booked costumes', category: 'OBJECTS · COSTUME RACK', beat: 'costumes',
    description: 'The two booked costumes on the rack. Compare them with the security frame from every side.',
    quote: 'Cal’s has a rigid shoulder plate. Jonah’s has a stitched repair on the chest. The figure in the frame has neither, but an uneven hem and a silver fastener at the neck.',
    thought: 'The figure wasn’t wearing either booked costume.', art: 'costumes', material: 'rigid'},
  {id: 'cloak', name: 'Where the fastener came from', short: 'Torn spare cloak', category: 'OBJECT · RACK, SPARES', beat: 'cloak',
    description: 'A spare rehearsal cloak at the end of the rack, with a fresh tear at the collar. Line up the torn edge with the fastener in the frame.',
    quote: 'The tear matches the silver fastener’s outline, and the hem was hacked short on one side.',
    thought: 'The visitor assembled a third outfit from pieces already inside this cinema.', art: 'cloak', material: 'rigid'},
  {id: 'messages', name: 'She said the name first', short: 'Guest messages', category: 'SCREEN · TICKET DESK LAPTOP',
    description: 'Dana’s laptop is open on the anonymous conversation. Scroll up from “Your surprise guest has arrived”.',
    quote: 'Unknown, 18:20: “Your surprise guest has arrived at the side door. No photographs backstage.” Dana: “Is it Murphy?? 😱” Unknown: “Can’t say before the reveal.” Dana: “Roberto then?!” Unknown: “You’ll see.”',
    thought: 'The sender never named anyone. Dana supplied the celebrity; the mask let her keep believing it.', art: 'messages', material: 'rigid'},
  {id: 'avcase', name: 'The case in the frame', short: 'AV case slot', category: 'OBJECT · BOOTH AV CUPBOARD',
    description: 'An empty slot in the AV cupboard, sized for the silver case in the security frame. The checkout card is still in its sleeve.',
    quote: 'Case AV-4: taped repair patch, missing corner protector, both visible in the frame. Checkout card: “AV-4 · L. Mercer · 18:05”.',
    thought: 'His equipment. A lead, not a verdict: someone else could have taken it.', art: 'avcase', material: 'paper'},
  {id: 'route', name: 'The equipment route', short: 'Hatch and tracks', category: 'TRACE · SERVICE HATCH',
    description: 'A strip of oxblood cloak fabric is caught in the hinge of the service hatch to the loading bay. Below it, a wheel track in the cleaning powder spilled outside the booth.',
    quote: 'Oxblood fabric, the same weave as the spare cloak. A trolley track runs from the booth door, through the powder, to the bay.',
    thought: 'The figure didn’t leave through the public entrance. The archive went out on the technician’s equipment route.', art: 'route', material: 'rigid'},
  {id: 'locker', name: 'Wrapped in the third cloak', short: 'Transit locker', category: 'OBJECT · LOADING BAY',
    description: 'A transit locker in the loading bay, tagged for tonight’s equipment collection. Inside: the silver case, wrapped in an oxblood cloak with a torn collar.',
    quote: 'Tag: “COLLECTION 20:30 · AV-4 · L. Mercer”. Inside the case: the Orpheum Film Collective’s original reels and interview masters.',
    thought: 'The archive, the case and the cloak, together, waiting to leave as ordinary equipment.', art: 'locker', material: 'rigid'},
  {id: 'loadcam', name: 'No handover', short: 'Loading-bay tape', category: 'MEDIA · LOADING-BAY CAMERA', beat: 'scrub',
    description: 'The loading bay’s camera, one continuous take. Scrub through it.',
    quote: '18:51 the masked figure enters the service passage · 18:52 Leon, unmasked, steps out carrying case AV-4 · 18:53 he locks it in the transit locker. The passage has no other exit.',
    thought: 'One continuous sequence, nobody else in it. The person under the third mask was Leon.', art: 'loadcam', material: 'rigid'},
];

const theories = [
  {id: 'celebrity', text: 'The surprise guest really was a famous actor, and the archive left with them.',
    feedback: 'The messages never named anyone, and the costume was assembled from the cinema’s own spares. What arrived wasn’t a celebrity. Who wore it?'},
  {id: 'performer', text: 'One of the booked performers slipped backstage between scenes.',
    feedback: 'At 18:42 both performers are onstage while the masked visitor is at the lobby desk, and neither booked costume matches the frame.'},
  {id: 'organizer', text: 'Dana staged the theft for publicity.',
    feedback: 'Dana is a sincere witness to an escort, not to an identity. Whose case, whose route, and whose collection tag?'},
  {id: 'leon', text: 'Leon, the AV technician, built a third costume, used the “surprise guest” to get backstage, and sent the archive out on his equipment route.', feedback: ''},
];

const reconstruction = {
  claims: [
    {id: 'third', text: 'A third masked person was in the building.', support: ['rehearsal', 'foyer'], optional: []},
    {id: 'assumed', text: 'The visitor’s identity was assumed, never shown.', support: ['eyes', 'messages', 'costumes', 'cloak'], optional: ['foyer']},
    {id: 'leon', text: 'Leon took the archive along the equipment route.', support: ['avcase', 'route', 'locker', 'loadcam'], optional: ['cloak']},
  ],
  claimFeedback: {
    third: 'Which two recordings share the same moment, and who is in each?',
    assumed: 'Show why the eyes can’t identify anyone, who supplied the celebrity name, and what the costume was really made from.',
    leon: 'His case is a lead. Add the route, what was in the locker, and the continuous footage.',
  },
  events: [
    {id: 'theory', text: 'The fan night builds itself around “who’s behind the mask?”', clue: 'eyes'},
    {id: 'message', text: 'An anonymous message announces a surprise guest.', clue: 'messages'},
    {id: 'assume', text: 'Dana assumes a celebrity identity for the guest.', clue: 'messages'},
    {id: 'costume', text: 'A third costume is assembled from spare pieces.', clue: 'cloak'},
    {id: 'access', text: 'The masked visitor is escorted backstage.', clue: 'foyer'},
    {id: 'taken', text: 'The archive is taken from the booth.', clue: 'avcase'},
    {id: 'route', text: 'It leaves on the equipment route, into the transit locker.', clue: 'loadcam'},
    {id: 'eyes', text: 'The misleading eye comparison circulates.', clue: 'eyes'},
  ],
  aside: {text: '18:42 · “Places in five, please”: both performers onstage, the masked visitor at the desk.', clue: 'rehearsal'},
  orderFeedback: 'Not quite. The message came first, then the costume and the escort; the eye argument only started once the frame got out.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'rehearsal': return has('foyer') ? 'Same announcement, two places. That’s three masks. Good.' : 'Both performers onstage at 18:42. Now find where the masked visitor was at that moment.';
    case 'foyer': return has('rehearsal') ? 'Same announcement, two places. That’s three masks. Good.' : 'A masked figure at the desk during the places call. Check where the performers were.';
    case 'eyes': return 'A colour comparison is not a name.';
    case 'costumes': return 'Neither booked costume. So where did the third one come from?';
    case 'cloak': return 'Built from the cinema’s own spares. The celebrity theory just lost a lot of weight.';
    case 'messages': return 'She said the name first. He only had to not correct her.';
    case 'avcase': return 'His case, his checkout card. A lead, not a verdict. Follow the route.';
    case 'route': return 'Not the public entrance. The archive went out the way equipment goes out.';
    case 'locker': return has('loadcam') ? 'The archive, the case, the cloak, and the tape. That’s the whole chain.' : 'There it is. Now show who put it there.';
    case 'loadcam': return 'One continuous take, no handover. Everyone wanted to identify the actor. We identified the person carrying the case.';
  }
  return null;
}

const riddle = {
  title: 'Three masks, two names.',
  lines: [
    'Two were booked; a third was believed.',
    'The eyes took the colour of the corridor.',
    'The cloak was borrowed, the case was not.',
    'Follow what was carried,',
    'not who it looked like.',
  ],
};
const hints = [
  'Two recordings share one moment: the stage manager’s places call. Where was everyone then?',
  'Test the eyes under the corridor’s light before you trust the frame.',
  'Compare the frame with the booked costumes, then look at the spares.',
  'The silver case has a home. Find it, then follow where it went: hatch, bay, locker, camera.',
];

const chiefBeats = [
  {topic: 'Tonight', text: 'Detective, the Orpheum is hosting an unofficial fan night built around one question the internet can’t stop asking: who is really behind Gloom’s mask? Roberto, or Murphy? The lobby is covered in eye comparisons. Two hired performers, Cal and Jonah, are rehearsing a masked entrance.'},
  {topic: 'What happened', text: 'At 18:20 the organizer, Dana Holt, got an anonymous message: “Your surprise guest has arrived. No photographs backstage.” She escorted a masked figure through the staff door. Minutes later the cinema’s screening archive was gone: the collective’s original films and interview masters for tonight. Not a studio blockbuster. Their own work.'},
  {topic: 'The photograph', text: 'The security camera caught a masked figure leaving down the projection corridor with a silver case. Under those lights the eye slits look pale blue, and the whole internet is arguing about whose eyes they are. Almost nobody is talking about the case.'},
  {topic: 'The puzzle', text: 'Both performers have alibis. Dana swears she escorted the other one. There were supposed to be two masks. There were three people wearing them. Neither actor is here, Detective. Somebody is using the theory.'},
  {topic: 'What to establish', text: 'Three things. One: prove there really was a third masked person. Two: work out why everyone believed it was a celebrity, and what the costume was really made of. Three: identify who carried the case, and where it went.'},
  {topic: 'Where to look', text: 'The lobby: Dana’s laptop and the CCTV monitor at the ticket desk. The stage: the rehearsal camera. The dressing room: the costumes and the mannequin by the mirror. The booth and its AV cupboard. The corridor’s service hatch, and the loading bay behind it. Talk to people as you go.'},
  {topic: 'How to move', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Inspect things, or press E. Some evidence wants testing: scrub recordings, change a light, line up a torn edge. Lockers take a few tries. Press H any time for the full list of controls.'},
  {topic: 'Tools and the finish', text: 'T for Tools: the lens, a riddle, hints one at a time. When you have enough, connect the clues: choose what happened, prove each claim, and put the evening in order. Everyone wants to identify the actor, Detective. We need to identify the person carrying the case.'},
];

export default {
  id: 'case-006',
  number: 6,
  title: 'The Second Gloom',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","The puzzle","What to establish","Where to look"],
  correctTheory: 'leon',
  requiredClues: ['rehearsal', 'foyer', 'eyes', 'costumes', 'cloak', 'messages', 'avcase', 'route', 'locker', 'loadcam'],
  missingMessage: 'Not yet. Prove there was a third mask, show why it was taken for a celebrity, and follow the silver case to the person who carried it.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · Who’s behind the mask?',
    kicker: 'Roberto or Murphy?',
    headline: 'A MASKED “SURPRISE GUEST” WALKED OUT WITH THE SCREENING ARCHIVE. FANS ARE STILL ARGUING WHOSE EYES THEY WERE.',
    headlineParts: ['A MASKED “SURPRISE GUEST” WALKED OUT WITH THE SCREENING ARCHIVE.', {interrupt: 'FANS ARE STILL ARGUING WHOSE EYES THEY WERE.'}],
    subhead: 'Two performers were booked for a fictional fan night. A masked visitor was admitted as a surprise guest. Now the archive is missing, and nobody saw the visitor’s face.',
    photoAlt: 'A security-camera frame: a figure in a oxblood cloak and ivory mask walks down a teal corridor carrying a silver case, past an open door marked Projection, Staff Only; the mask’s eye slits look pale blue',
    photoFocus: '50% 12%', // the photo box is short: keep the mask in frame
  },
  briefing: {
    heading: 'Two masks booked. Three masks seen.',
    saw: 'At the Orpheum’s fan night, a masked “surprise guest” was escorted backstage. Minutes later the <strong>screening archive</strong> was gone, and a security frame shows a masked figure leaving with <strong>a silver case</strong>.',
    believe: 'The internet is comparing the frame’s pale-blue eyes with the two actors in the casting theory. Almost nobody is asking about the case.',
    feed: ['“Those are NOT Roberto’s eyes.”', '“Fan night got a cameo and lost its films. Iconic.”'],
    task: 'Prove there was a third mask, find out why everyone assumed a celebrity, and follow the silver case.',
  },
  result: {
    title: 'Neither actor was there.', twist: 'The third mask hid the archive thief.',
    timeline: [['18:05', 'Leon checks out case AV-4'], ['18:20', '“Your surprise guest has arrived”'], ['18:42', 'Places call: two performers onstage, a mask at the desk'], ['18:48', 'The archive leaves the booth'], ['18:51', 'Through the hatch to the loading bay'], ['18:53', 'Leon locks it in the transit locker']],
    captions: [['Suggested', 'He didn’t need a convincing disguise. He needed an audience with a preferred answer.'], ['The eyes', 'A colour comparison is not a name.'], ['The case', 'Everyone looked at the mask. Nobody looked at the luggage.']],
    discuss: 'Which convinced you first that the eyes didn’t matter: the light test, the costume, or the case?',
    summary: 'two recordings with one announcement, a cloak made from spares, and a silver case that went out with the equipment',
  },
  epilogue: {
    headline: 'NEITHER ROBERTO NOR MURPHY. THE THIRD MASK HID THE ARCHIVE THIEF.',
    closing: [['Marlowe', 'He didn’t need a convincing disguise. He needed an audience with a preferred answer.']],
  },
};
