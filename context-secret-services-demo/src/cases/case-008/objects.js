// Case 008 inspectable objects: eleven pieces of evidence, four people whose answers change with what you've
// filed, and the ordinary clutter of a record shop on a wet night.
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});
const CT = P.counter;

export const objects = [
  // Evidence.
  object('tablet', 'Venue tablet', P.tablet.x, P.tablet.z, 1.4, .45, 'account'),
  object('phone', 'Theo’s phone', CT.x - 0.85, CT.z, 1.2, .4, 'invite'),
  object('book', 'Work-order book', CT.x + 0.15, CT.z, 1.2, .4, 'workorder'),
  object('laptop', 'Two recordings (shop laptop)', CT.x + 0.85, CT.z, 1.3, .4, 'sync'),
  object('bench', 'Test bench', P.bench.x, P.bench.z, 1.2, .5, 'sleeve'),
  object('ldesk', 'Listening-room desk', P.ldesk.x, P.ldesk.z, 1.25, .55, 'emptycase'),
  object('receipt', 'Receipt by the service exit', P.receipt.x, P.receipt.z, 0.45, .4, 'receipt'),
  object('cabinet', 'Collection cabinet', P.cabinet.x - 0.3, P.cabinet.z, 1.5, .55, 'parcel'),
  object('printer', 'Back-office printer', P.printer.x, P.printer.z, 1.3, .5, 'booking'),
  object('cctv', 'Service-camera monitor', P.cctv.x, P.cctv.z, 1.6, .45, 'servicecam'),
  object('maraphone', 'Lyra’s phone', P.mara.x + 0.55, P.mara.z + 0.4, 1.1, .4, 'recap'),
  // People.
  person('host', 'Theo Bramley', P.host.x, P.host.z, 2.9, [
    {after: ['servicecam'], text: '“He told me to stay on the shop floor and listen for the dropout. So I did.” He looks at the sleeve. “I was the alibi. Not hers. His.”'},
    {after: ['sync'], text: '“That’s me saying ‘speaker two’. I was standing right by it.” He laughs, not happily. “Recording my own alibi by accident.”'},
    {after: ['recap'], text: '“I saw the recap at eight and thought it was funny. Same taste, same songs.” He winces. “Then I mentioned the preview.”'},
    {text: '“I got a job, I did the job, I stepped out for air.” He holds up his hands. “Now I’m a stalker because we like the same B-side.”'},
  ]),
  person('mara', 'Lyra Quinn', P.mara.x, P.mara.z, 2.85, [
    {after: ['parcel'], text: '“Northline. I said no to them twice.” She closes her eyes. “Three years, and he packed it as cables.”'},
    {after: ['account'], text: '“I signed in on that tablet for the soundcheck on Monday. I never signed out.” She stares at it. “So it’s been playing me all week.”'},
    {after: ['recap'], text: '“His recap matched mine. Fine. Strangers have taste.” She folds her arms. “Strangers don’t usually know about my preview.”'},
    {text: '“I was at home. In pyjamas. Listening to my own album for the hundredth time.” She looks at the empty case. “Tonight is the launch.”'},
  ]),
  person('adrian', 'Victor Hale, manager', P.adrian.x, P.adrian.z, 2.9, [
    {after: ['servicecam', 'booking'], text: 'A long pause. “It was a demo. One listen. Northline would have doubled her reach.” He doesn’t look at Lyra. “She’d have thanked me.”'},
    {after: ['parcel'], text: '“That parcel? Cables. Probably mislabelled.” He checks his watch. “The courier is literally waiting.”'},
    {after: ['workorder'], text: '“Production books technicians all the time. I don’t micromanage.” He smiles. “Ask him who he really is.”'},
    {text: '“Honestly, Detective? The twin thing is creepy. He found her through an algorithm.” He straightens his collar. “Let’s not overcomplicate it.”'},
  ]),
  person('wren', 'Wren, shop owner', P.wren.x, P.wren.z, 2.8, [
    {after: ['receipt'], text: '“Cabinet 3 releases on a code or a manual override. The override’s mine.” She holds up a key. “I can flag anything for inspection.”'},
    {after: ['sync'], text: '“Someone at the café sent me that video this morning. Wanted to know if the shop was haunted.” She shrugs. “Turns out it was busy.”'},
    {text: '“I rent them the listening room for launches. Management gets a login for the work orders.” She taps the book. “Everything goes in here.”'},
  ]),
  // Shop floor.
  object('bins', 'Record bins', P.bins[0][0], P.bins[0][1], 1.0, .55, null, 'Used soul, new jazz, a “local artists” section with Lyra’s first single face-out. Somebody has written “launch tonight!” on the divider.'),
  object('screen', 'Window screen', P.screen.x, P.screen.z - 0.25, 1.6, .5, null, 'The window screen mirrors whatever the venue tablet plays. Right now it still says LYRA’S SESSION. It would say that with nobody in the building.'),
  object('turntable', 'Listening station', P.bins[1][0], P.bins[1][1], 1.1, .45, null, 'A turntable and headphones for trying records before buying. The cue card says “please be gentle”. Nobody was gentle last night.'),
  // Listening room.
  object('speakers', 'Studio speakers', P.speakers[1][0], P.speakers[1][1] + 0.4, 1.2, .45, null, 'Big monitors on stands for tonight’s launch. Theo’s job sheet says the dropout was on the shop-floor speakers by the window (“SPK 2”), so the work order kept him out there, away from this room.'),
  object('sofa', 'Listening-room sofa', P.sofa.x, P.sofa.z + 0.3, 0.9, .6, null, 'A tired velvet sofa facing the speakers. Twelve folding chairs stacked for tonight’s launch.'),
  // Corridor and street.
  object('exit', 'Service exit', 5.1, 2.3, 1.4, .45, null, 'A steel door to the side alley, propped with a wedge for deliveries. Couriers collect from the cabinet just inside.'),
  object('awning', 'The awning', -4.8, 3.3, 2.2, .45, null, 'Striped canvas dripping onto the pavement. The photo was taken from the café across the street, under this exact drip line.'),
  object('cafe', 'The café across the street', 2.6, 4.1, 1.2, .45, null, 'Still open, still steamy. A customer filmed the shop front last night because the music “sounded amazing from here”.'),
];
