// Case 004 — Round Seven (folder case-002). A tenant, a blocked sink, a finger, and an alibi built out of a prank war.
// A fictional thriller: invented characters and places, no real people or events.
import {evidenceArtwork} from './artwork.js';

const clues = [
  {id: 'tag', name: 'The wrong sticker', short: 'Price tag', category: 'OBJECT · INSIDE THE SINK TRAP',
    description: 'The landlord shoved it back in and screwed the trap on before fleeing. Unscrewed, it slides out: cold, grey, with a real fingernail. The prop-shop sticker has been pressed on over the knuckle, crooked, still wet.',
    quote: '“LOCKED IN PROP SHOP · SILICONE EAR (ADULT) · $4.99”',
    thought: 'An ear’s price tag on a finger. Someone grabbed the nearest sticker in a hurry.', art: 'tag', material: 'rigid'},
  {id: 'chat', name: 'Round seven', short: 'Kai’s phone', category: 'MESSAGE · UNDER THE SOFA CUSHION',
    description: 'A phone wedged deep under the cushion. The lock screen says KAI. It is open on the “LOCKED IN STAFF 🔒” group, and the last message was sent from it on Friday night.',
    quote: 'Kai: “ROUND 7 😈 check your sink, Dee” · Sent Fri 23:52 · Dee: “The games need to stop. I’m trying to heal.”',
    thought: 'Kai “sent” the prank text from inside her sofa. Nobody has seen Kai since Friday.', art: 'chat', material: 'rigid'},
  {id: 'discharge', name: 'Left, not right', short: 'Hospital note', category: 'DOCUMENT · ON THE FRIDGE',
    description: 'Under a pineapple magnet: a discharge sheet with no hospital stamp and no doctor’s signature. The printer streaks match the cheap inkjet on her counter.',
    quote: '“Distal radius fracture (L). Cast 6 weeks. No lifting.”',
    thought: 'The note says left. Her cast is on her right arm. The cast is a costume.', art: 'discharge', material: 'paper'},
  {id: 'dye', name: 'Still sealed', short: 'Dye box', category: 'PACKAGING · BATHROOM BIN',
    description: 'The “spilled” hair dye is on top of the bin. The box has never been opened: the foil seal is intact, the gloves still folded inside.',
    quote: '“CHERRY BOMB RED · semi-permanent” · seal unbroken',
    thought: 'The red puddle never came out of this box. Then what was she mopping?', art: 'dye', material: 'paper'},
  {id: 'seedlings', name: 'Saturday’s plan', short: 'Bed plan', category: 'SKETCH · BACK STEP',
    description: 'The “raised bed” plan is drawn on the back of a hardware receipt. The seedlings beside it still wear today’s price stickers.',
    quote: 'Receipt, Sat 07:14 · tarp · duct tape · 2 × bags of lime · seedlings · “RAISED BED 2 m × 1 m”',
    thought: 'She planned the vegetable bed the morning after Kai disappeared, and bought lime with it.', art: 'seedlings', material: 'paper'},
];

const theories = [
  {id: 'prank', text: 'A prank war: her coworkers hid a prop finger in her sink while she recovers.',
    feedback: 'That is the story she wants you to tell. But “Round 7” was sent from Kai’s phone, and Kai’s phone is under her sofa cushion.'},
  {id: 'murder', text: 'She killed her coworker Kai and staged the prank war as her alibi.', feedback: ''},
  {id: 'landlord', text: 'The landlord planted it to get her evicted.',
    feedback: 'The landlord didn’t print a fake hospital note or leave a sealed dye box in her bin. Every lie in this house is hers.'},
];

const riddle = {
  title: 'The best prop in the house.',
  lines: [
    'I wore a price that wasn’t mine.',
    'A friend “sent” words he never typed.',
    'The red never came out of the box,',
    'and the cast was the best prop in the house.',
    'Who staged a joke',
    'to bury the truth?',
  ],
};

const chiefBeats = [
  {topic: "What happened", text: "Detective, this is Palm Hollow, Unit 4. This morning the landlord came to fix a blocked kitchen sink. He pulled the trap apart and found a human finger. The tenant, Dee Marsh, laughed, took it back, paid her rent and told him it was “Round Seven.”"},
  {topic: "The joke everyone believes", text: "Dee works at Locked In, an escape room famous for its staff prank war. The finger has a $4.99 price tag on it. She’s in a cast. The feed is calling it “that open-world game’s sink scene, but real.” Our fictional comments say “prank war of the year.” Those are invented reactions, not real posts or news."},
  {topic: "Why I’m not laughing", text: "One detail nobody is talking about: her coworker, Kai Romero, hasn’t been seen since Friday. Nobody at Locked In has heard from him, and nobody seems to be looking. A joke is a very good place to hide something."},
  {topic: "First: the sink", text: "Start where the landlord did. Open the sink trap yourself and look at that price tag closely. Props come from shops, and shops have their own stickers. If the joke is real, the details will match. If they don’t, we have a problem."},
  {topic: "What to find out", text: "Three questions. One: is that finger really a prop? Two: when did Dee last see Kai, and what was going on between them? Three: does her story about the cast and the prank war actually fit her week? Treat every “funny” detail as something that needs proof."},
  {topic: "Where to look", text: "The kitchen: the sink trap, the counter, and the fridge door, where people pin the things they need to remember. The living room: check under the sofa cushions. The bathroom bin. And the back garden: the seedling tray on the step and that fresh hole in the yard. Some of this will look terrible and mean nothing. Some will look ordinary and matter a lot."},
  {topic: "How to move", text: "Walk with the joystick, WASD, the arrow keys, or tap the floor. Get close and choose Inspect, or press E. Stubborn fittings take a few turns. Press V for Cat view, and use Photo to step back inside the picture the internet saw, then see what it left out. Press H any time for the full list of controls."},
  {topic: "Tools and the finish", text: "T for Tools: the lens shows where evidence hides for a second, there’s a riddle, and the written briefing. When you’re ready, Connect the clues and choose what really happened. Everyone has seen the joke, Detective. Find out what it was covering."},
];

export default {
  id: 'case-002',
  number: 4,
  title: 'Round Seven',
  clues, theories, riddle, chiefBeats,
  chiefOpening: ["What happened","Why I’m not laughing","What to find out","Where to look"],
  correctTheory: 'murder',
  requiredClues: ['chat', 'discharge', 'dye'],
  missingMessage: 'Not yet. Find out who really sent “Round 7”, whether her injury is real, and what that red puddle was.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking · The sink scene',
    kicker: 'The sink scene, IRL?',
    headline: 'THAT OPEN-WORLD GAME’S SINK SCENE, IN REAL LIFE: LANDLORD FINDS A FINGER. TENANT TAKES IT BACK, CALLS IT “ROUND SEVEN.”',
    photoAlt: 'A photo from the kitchen counter: a red-haired tenant with an arm in a sling stands over a finger on the checkered floor, with a red puddle in the bathroom behind her',
    photoFocus: '50% 10%', // the photo box is short: keep the face in frame
  },
  briefing: {
    heading: 'A finger in the sink. A punchline on the internet.',
    saw: 'Fixing a blocked sink at Palm Hollow, Unit 4, the landlord pulled out <strong>a finger</strong>. The tenant took it back, paid, and laughed: “Round Seven.”',
    believe: 'A prop finger with a price tag, a famous escape-room prank war and a tenant in a cast. The internet says: harmless joke.',
    feed: ['“It’s that open-world game’s sink scene, but real.”', '“Best landlord jump-scare ever.”', '“Prank war of the year.”'],
    task: 'Her coworker Kai hasn’t been seen since Friday. Test every piece of the joke: the price tag, the text, the cast, the puddle and the hole. Start under the sink.',
  },
  result: {
    title: 'Round Seven.', twist: 'It was never a prank.',
    timeline: [['3 weeks ago', 'Kai finds the missing cash at Locked In'], ['Friday', 'Kai visits Dee and vanishes'], ['Today', 'The sink gives him back']],
    captions: [['The sticker', 'She didn’t forget about it. She hoped you would.'], ['The text', 'Round 7 was sent from her sofa.'], ['The puddle', 'Semi-permanent dye. Permanent alibi.']],
    summary: 'a stolen price tag, a borrowed phone, a costume cast and a sealed box of dye',
  },
};
