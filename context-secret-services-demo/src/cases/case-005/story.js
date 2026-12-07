// Case 005 — Secret Santa: The Gift Nobody Sent. A fictional town gift exchange, a stolen watch handed
// back by Santa in front of forty witnesses, and the double discovery behind it: an act of courage first,
// a real crime second. Invented people and places; a nod to the season's Secret Santa exchanges.
import {evidenceArtwork} from './artwork.js';

const clues = [
  {id: 'watch', name: 'For H., always on time', short: 'The watch', category: 'OBJECT · UNWRAPPING TABLE', beat: 'watch',
    description: 'The watch from the burgundy parcel, still in its box. Turn it over, compare it with the photo Hana posted after the burglary, then open the caseback.',
    quote: 'Engraved: “For H. — always on time.” A repair mark at 4 o’clock. Inside the caseback, freshly scratched: “F&L 1011”, a jeweller’s job number.',
    thought: 'It’s her watch. And since it was stolen, somebody has had it valued.', art: 'watch', material: 'rigid'},
  {id: 'card', name: 'What the sender almost wrote', short: 'The note', category: 'PAPER · UNWRAPPING TABLE', beat: 'rub',
    description: '“Thought you might want this back. — Your Secret Santa.” Neat capitals, disguised on purpose. Tilt it to the light: the card was written on a pad, and something else was pressed into it first. Shade it with a pencil.',
    quote: 'Indented beneath: “Hana, I’m so sorry it was hi—” crossed out hard, then “N.”',
    thought: 'The sender knew who took it, and couldn’t bring themselves to say. This was never a taunt.', art: 'card', material: 'paper'},
  {id: 'parcel', name: 'The gift she was actually sent', short: 'Second parcel', category: 'PARCEL · BEHIND THE CENTREPIECE',
    description: 'The second parcel from cubby 14, still unopened behind the centrepiece. Inside: a carefully chosen book and her assigned Secret Santa’s card.',
    quote: '“A Field Guide to Winter Birds” · card: “Happy Christmas, Hana! This felt very you. — Priya, your Secret Santa”',
    thought: 'Her real Secret Santa sent a book. The watch parcel was something else entirely.', art: 'parcel', material: 'rigid'},
  {id: 'checkin', name: 'One parcel, checked in', short: 'Check-in ledger', category: 'DOCUMENT · CHECK-IN DESK',
    description: 'The volunteers log every gift as it arrives and drops into its numbered cubby.',
    quote: '“#14 · for Hana M. · from Priya S. · 17:10 · 1 parcel ✓” — no second entry for cubby 14.',
    thought: 'Investigate the extra parcel’s arrival, not the Secret Santa match.', art: 'checkin', material: 'paper'},
  {id: 'paper', name: 'Not from the roll', short: 'Wrapping paper', category: 'TRACE · TORN WRAPPING', beat: 'paper',
    description: 'The watch parcel’s burgundy paper looks like the public wrapping station’s roll. Turn it over.',
    quote: 'On the back: part of an old shop label, “HOLLIS & KEMP · est. 1962”. It was cut from a reused shopping bag, not from the roll.',
    thought: 'Anyone could use the wrapping station. Not everyone had this bag.', art: 'paper', material: 'paper'},
  {id: 'tote', name: 'The rest of the bag', short: 'Nora’s tote', category: 'OBJECT · COAT-HOOK BENCH',
    description: 'A canvas tote on the bench by the coat hooks. Folded inside: a burgundy Hollis & Kemp bag with a piece cut away.',
    quote: 'The torn edge lines up with the label on the wrapping paper. Tote tag: “N. Voss”.',
    thought: 'The packaging came from Nora’s bag. That says who wrapped it, not who stole it.', art: 'tote', material: 'rigid'},
  {id: 'keys', name: 'Unit 3B, 10:05', short: 'Key log', category: 'DOCUMENT · ADRIAN’S WORK BINDER',
    description: 'Adrian’s building-manager binder, left on the cocoa table. A copy of the key checkout log, and the repair booking for Hana’s flat.',
    quote: '“7 Nov · Unit 3B (H. Morley) · boiler repair 10:00 · key OUT 10:05 · IN 11:40 · A. Voss”',
    thought: 'He says he never entered the flat that day. His own log says otherwise.', art: 'keys', material: 'paper'},
  {id: 'valuation', name: 'A valuation, 10 November', short: 'Valuation envelope', category: 'DOCUMENT · ADRIAN’S COAT POCKET',
    description: 'An envelope from a jeweller, folded into the pocket of the grey coat on the hooks. A dated photograph of a watch, with its engraving.',
    quote: '“Ferris & Lowe Jewellers · job no. 1011 · valuation · 10 Nov · customer: A. Voss” · photo: “For H. — always on time.”',
    thought: 'Job 1011: the same number scratched inside the watch. He had it after the burglary, on evidence alone.', art: 'valuation', material: 'paper'},
  {id: 'collection', name: 'Two parcels, one cubby', short: 'Event photos', category: 'MEDIA · EVENT PHOTOGRAPHER’S CAMERA', beat: 'scrub',
    description: 'The volunteer photographer’s wide shots of the hall, timestamped. Scrub through them.',
    quote: '18:04 a burgundy parcel goes into cubby 14 · 18:20 Santa collects BOTH parcels from 14 · 18:31 the public unwrapping',
    thought: 'He delivered the parcel. He didn’t choose what was inside it.', art: 'collection', material: 'rigid'},
];

const theories = [
  {id: 'santa', text: 'Santa burgled her flat and handed the watch back as a taunt.',
    feedback: 'Santa delivered a parcel. Which evidence shows he chose what was inside it?'},
  {id: 'sender', text: 'Her assigned Secret Santa sent the watch to frighten her.',
    feedback: 'Her assigned Santa’s gift is still on the table: a book, checked in at 17:10. The watch arrived separately.'},
  {id: 'nora', text: 'Nora stole the watch, then lost her nerve and gave it back.',
    feedback: 'Returning stolen property and stealing it are different actions. Who had the key, and whose name is on the valuation?'},
  {id: 'adrian', text: 'Adrian stole the watch. His sister Nora slipped it back into the exchange, and Santa unknowingly delivered it.', feedback: ''},
];

const reconstruction = {
  claims: [
    {id: 'return', text: 'The burgundy parcel was an anonymous return, added after check-in.', support: ['card', 'parcel', 'checkin', 'paper', 'tote'], optional: ['collection']},
    {id: 'adrian', text: 'Adrian had the stolen watch before it came back.', support: ['watch', 'keys', 'valuation'], optional: []},
    {id: 'santa', text: 'Santa delivered both parcels without choosing what was in them.', support: ['collection'], optional: ['checkin', 'parcel']},
  ],
  claimFeedback: {
    return: 'Show what the note really says, what she was actually sent, what the ledger recorded, and where the wrapping came from.',
    adrian: 'Prove it’s her watch, then connect him to it without relying on Nora’s word.',
    santa: 'What shows when the parcels went into the cubby, and when Santa picked them up?',
  },
  events: [
    {id: 'burglary', text: 'Adrian uses the repair appointment to take the watch.', clue: 'keys'},
    {id: 'valuation', text: 'He has it valued at a jeweller.', clue: 'valuation'},
    {id: 'discovers', text: 'Nora finds the watch among his things.', clue: 'tote'},
    {id: 'returned', text: 'She slips it into cubby 14 in an anonymous parcel.', clue: 'paper'},
    {id: 'collected', text: 'Santa collects both parcels from the cubby.', clue: 'collection'},
    {id: 'unwrapping', text: 'Hana is picked for a public unwrapping.', clue: 'watch'},
    {id: 'photo', text: 'Someone photographs the final handover.', clue: 'watch'},
  ],
  aside: {text: '17:10 · Priya’s real gift, a book, is checked in to cubby 14.', clue: 'parcel'},
  orderFeedback: 'Not quite. The key log, the valuation date, Nora’s bag, the event photos and the unwrapping each have a time.',
};

function reactions(id, found) {
  const has = c => found.has(c);
  switch (id) {
    case 'watch': return has('valuation') ? 'Job 1011, inside the case and on his envelope. That settles it.' : 'Good. The box stays with us. And a jeweller’s job number inside a stolen watch: someone wanted to know what it was worth.';
    case 'card': return has('tote') ? '“N.” and a bag with N. Voss on the tag. She knew who took it. Gently, Detective.' : '“I’m so sorry it was hi—.” Whoever sent this knew the thief, and couldn’t say it. That isn’t a taunt. It’s a confession by proxy.';
    case 'parcel': return 'Her real Secret Santa sent a book. So who sent the watch?';
    case 'checkin': return has('collection') ? 'One parcel checked in, two collected. The extra one never came through the desk.' : 'Investigate the extra parcel’s arrival, not the original Secret Santa match.';
    case 'paper': return 'Not the wrapping-station roll. A reused shop bag. That narrows “anyone in the hall” considerably.';
    case 'tote': return 'Returning stolen property and stealing it are different actions. Keep them separate.';
    case 'keys': return has('valuation') ? 'The key and the valuation. That’s Adrian, independently of his sister.' : 'He said he never entered the flat. His own key log disagrees.';
    case 'valuation': return has('watch') ? 'Job 1011: the number scratched inside the watch. Now we don’t need Nora’s word.' : 'A jeweller’s valuation with his name on it. Check the watch for a job number.';
    case 'collection': return 'He delivered the parcel. He didn’t select its contents. The photo just caught the last second.';
  }
  return null;
}

const riddle = {
  title: 'Return to sender.',
  lines: [
    'Wrapped twice: once in paper, once in silence.',
    'A pencil hears what the pen would not say.',
    'The one who carried it never chose it.',
    'A number inside keeps a jeweller’s secret,',
    'and the one who took it',
    'offered to keep it “safe”.',
  ],
};
const hints = [
  'Secure the box, then prove the watch is hers. Look inside it, too.',
  'Notes written on a pad remember what was pressed into them. Try a pencil.',
  'Find the gift her assigned Secret Santa actually sent, and check how many parcels were logged for cubby 14.',
  'Turn the wrapping paper over. Where else in the hall is that paper?',
  'Nora’s word is a lead, not proof. Find what ties the watch to Adrian on its own: keys, and a jeweller.',
];

const chiefBeats = [
  {topic: 'What happened', text: 'Detective, the town hall is holding its Secret Santa exchange tonight. Everyone buys an anonymous gift for one name, leaves it in that person’s numbered cubby, and a volunteer Santa hands them out. Twenty minutes ago Santa gave Hana Morley a burgundy parcel. Inside was her own watch: the one stolen from her flat three weeks ago.'},
  {topic: 'The note', text: 'The card said: “Thought you might want this back. — Your Secret Santa.” Someone took a photo at that exact moment, and now the whole hall thinks Santa is either the burglar or knowingly handing out stolen goods. The note reads like a taunt.'},
  {topic: 'Why it doesn’t add up', text: 'Here’s the problem. Hana’s real Secret Santa says this isn’t what they sent. Santa only carries what’s in the cubbies. So either someone is mocking her, or someone is trying to tell us something. Nobody has left the hall, so the answer is still in this room.'},
  {topic: 'First: the box', text: 'Before anything else, secure the watch box on the unwrapping table. Adrian Voss, the building manager, has already offered to “take it somewhere safe”. Evidence that leaves our sight stops being evidence. Inspect the box and file it.'},
  {topic: 'What to find out', text: 'You have three questions. One: is this really her stolen watch, or just one like it? Two: who put that parcel in her cubby, and why did they hide their name? Three: who stole the watch in the first place? Those can be three different people.'},
  {topic: 'Where to look', text: 'Start at the unwrapping table: the watch, the note, the torn paper, and the second parcel still on the table. Then the check-in desk by the cubbies, which logs every gift. The coat hooks, the cocoa table and the photographer’s camera are worth a look too. And talk to people: what they tell you changes once you can show them evidence.'},
  {topic: 'How to move', text: 'Walk with the joystick, WASD, the arrow keys, or tap the floor. Get close to something and choose Inspect, or press E. Some evidence has more to it: turn things over, open them, shade paper with a pencil. Ribbons take a few tugs. Press H any time for the full list of controls.'},
  {topic: 'Tools and the finish', text: 'Press T for Tools: the lens briefly shows where evidence is, there is a riddle, and hints come one at a time if you ask. When you have enough, press Connect the clues: you’ll choose what really happened, back up each claim with evidence, and put the events in order. Keep the gift and the theft separate, Detective.'},
];

export default {
  id: 'case-005',
  number: 5,
  title: 'The Gift Nobody Sent',
  clues, theories, riddle, hints, chiefBeats, reactions, reconstruction,
  chiefOpening: ["What happened","Why it doesn’t add up","What to find out","Where to look"],
  correctTheory: 'adrian',
  requiredClues: ['watch', 'card', 'parcel', 'checkin', 'paper', 'tote', 'keys', 'valuation', 'collection'],
  missingMessage: 'Not yet. Prove it’s her watch, find out how the extra parcel arrived and who wrapped it, and connect the theft to someone on evidence alone.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · Secret Santa',
    kicker: 'Re-gifted?',
    headline: 'SANTA JUST DELIVERED A STOLEN CHRISTMAS GIFT. THE RECIPIENT RECOGNIZED IT. IT WAS HERS.',
    headlineParts: ['SANTA JUST DELIVERED A STOLEN CHRISTMAS GIFT.', {interrupt: 'THE RECIPIENT RECOGNIZED IT. IT WAS HERS.'}],
    subhead: 'A missing watch resurfaces at the town’s anonymous gift exchange. The person assigned to buy her present says this isn’t what they sent.',
    photoAlt: 'In a decorated town hall a woman sits holding an open watch box, recognition on her face, while Santa stands beside her with a gloved hand still extended; a Christmas tree and a snowy window behind them',
  },
  briefing: {
    heading: 'A gift nobody sent. A watch nobody expected.',
    saw: 'At the town’s Secret Santa exchange, <strong>Hana</strong> opened a parcel from Santa and found <strong>her own watch</strong>, stolen from her flat three weeks ago. “Thought you might want this back. — Your Secret Santa.”',
    believe: 'Santa either did the burglary or knowingly delivered stolen goods. The note sounds like a taunt, and the photo puts him right there.',
    feed: ['“Santa really said ho ho ho, here’s your stuff back.”', '“That note is the creepiest thing I’ve read all year.”'],
    task: 'Secure the box. Then find out whether this was a gift, a threat, or someone trying to tell us something.',
  },
  result: {
    title: 'Santa didn’t steal Christmas.', twist: 'He accidentally delivered the evidence.',
    timeline: [['7 Nov', 'Adrian takes the watch during a repair'], ['10 Nov', 'He has it valued'], ['Last week', 'Nora finds it'], ['18:04', 'She slips it into cubby 14'], ['18:20', 'Santa collects both parcels'], ['18:31', 'The public unwrapping, and the photo']],
    captions: [['Suggested', 'The scariest gift at the exchange was an act of courage.'], ['The note', '“Thought you might want this back” was meant kindly.'], ['Santa', 'He carried it. He didn’t choose it.']],
    discuss: 'When did the “stolen gift” stop looking like a taunt to you, and what pointed you at the real thief?',
    summary: 'a book from her real Secret Santa, a reused shop bag, a key log and a jeweller’s valuation',
  },
  epilogue: {
    headline: 'SANTA DIDN’T STEAL CHRISTMAS. HE ACCIDENTALLY DELIVERED THE EVIDENCE.',
    closing: [['Marlowe', 'For once, the awkward part of Secret Santa wasn’t the spending limit.']],
  },
};
