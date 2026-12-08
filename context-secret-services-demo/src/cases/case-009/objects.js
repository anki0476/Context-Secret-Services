// Case 004 (The Last Safe) inspectable objects: twelve pieces of evidence, four people whose answers change with
// what you've filed, and the ordinary leftovers of a press night in a research lab.
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});

export const objects = [
  // Evidence.
  object('floorbox', 'Floor box under the screen', P.floorbox.x, P.floorbox.z, 0.45, .45, 'route'),
  object('terminal', 'Demonstration terminal', P.terminal.x, P.terminal.z + 0.3, 1.25, .45, 'actions'),
  object('controller', 'Presentation controller', P.controller.x, P.controller.z, 1.2, .45, 'cue'),
  object('camera', 'Tess’s camera', P.press.x - 0.3, P.press.z, 1.0, .35, 'burst'),
  object('laptop', 'Tess’s laptop', P.press.x + 0.3, P.press.z, 1.0, .35, 'reflection'),
  object('cabinet', 'Security cabinet B', P.cabinet.x, P.cabinet.z + 0.3, 1.3, .45, 'cabinet'),
  object('keypad', 'Cabinet access controller', P.keypad.x, P.keypad.z + 0.2, 1.4, .3, 'cablog'),
  object('sensor', 'Cabinet sensor panel', P.sensor.x, P.sensor.z + 0.2, 1.4, .3, 'bypass'),
  object('dock', 'Return dock', P.dock.x, P.dock.z, 1.0, .45, 'dock'),
  object('bench', 'Repair bench', P.bench.x, P.bench.z + 0.3, 1.0, .45, 'ticket'),
  object('hatch', 'Dispatch hatch', P.hatch.x - 0.3, P.hatch.z, 1.2, .5, 'pouch'),
  object('kiosk', 'Dispatch terminal', P.kiosk.x - 0.15, P.kiosk.z, 1.4, .4, 'booking'),
  // People.
  person('host', 'Dr Anika Sen', P.host.x, P.host.z, 2.85, [
    {after: ['booking'], text: '“He booked it as waste.” She laughs once, without humour. “The most valuable drive in the building, and he filed it next to the broken keyboards.”'},
    {after: ['cue'], text: '“Cue 14. I told security that an hour ago.” She lets out a breath. “It’s easier to believe when the controller says it.”'},
    {after: ['actions'], text: '“It found a recovery password in a file it was given. That’s the whole trick.” She rubs her eyes. “I asked them to call it a weakness test. They called it a breakthrough.”'},
    {text: '“The test archive was built to be weak. That was the point.” She folds her arms. “And the drive in that photo isn’t what they think. Someone asked me to fetch it. I can’t prove who yet.”'},
  ]),
  person('gideon', 'Gideon Thorne, director', P.gideon.x, P.gideon.z, 2.95, [
    {after: ['pouch', 'booking'], text: 'He looks at the open pouch for a long time. “The sale would have saved this lab.” Quietly: “The numbers just needed to survive one more meeting.”'},
    {after: ['cablog'], text: '“I open that cabinet every week. It’s my cabinet.” He adjusts his cuffs. “That proves I’m the director, Detective, not a thief.”'},
    {after: ['actions'], text: '“A recovery route is still a route. The machine found it.” He smiles thinly. “Investors don’t care how the door opened.”'},
    {text: '“If the machine could open that archive, we must assume it could open anything.” He glances at the hatch. “The collection is at quarter past. Let’s not make tonight any worse.”'},
  ]),
  person('felix', 'Felix Park, security engineer', P.felix.x, P.felix.z, 2.9, [
    {after: ['cablog'], text: '“Badge and PIN. Authorised.” He shakes his head. “My cabinet worked perfectly. It let in exactly who it was told to.”'},
    {after: ['bypass'], text: '“Fine. I switched off a warning light.” He points at the box on his bench. “The sensor kept saying OPEN when it was shut. The new one came at six. I was going to fit it tomorrow.”'},
    {text: '“A slideshow did not defeat my lock.” He jabs a thumb at the screen. “That’s a demo server. My cabinet doesn’t even know it exists.”'},
  ]),
  person('tess', 'Tess Rowan, journalist', P.tess.x, P.tess.z, 2.85, [
    {after: ['burst'], text: '“I stand by the photograph.” She taps the screen. “I’m less sure about the caption. Everyone wrote it except me.”'},
    {after: ['reflection'], text: '“I started recording early. Light check.” She leans in. “I never looked at the glass. I was filming the stage.”'},
    {text: '“I shot a burst, about twenty frames. The internet picked one.” She holds up her camera. “Want to see the others?”'},
  ]),
  // Presentation hall.
  object('screen', 'Stage and screen', -3.6, P.floorbox.z + 0.1, 1.6, .5, null, 'Still glowing green: ARCHIVE UNLOCKED. Under it, smaller: “The lock was never the difficult part.” Anika’s notes on the podium begin: “Tonight we test a deliberately weak archive.” From the seats, the glass partition reflects cabinet B right beside the screen.'),
  object('chairs', 'Audience chairs', -4.4, P.rows[2] + 0.45, 0.8, .55, null, 'Visitor badges left on the seats. One programme says “LIVE: AI vs ENCRYPTION” in big letters, and “training archive (intentionally weakened)” in very small ones.'),
  object('refresh', 'Refreshments', P.refresh.x - 0.35, P.refresh.z, 1.0, .45, null, 'Empty champagne glasses and a plate of doughnuts nobody finished. Someone has drawn a padlock in the icing sugar.'),
  // Lab.
  object('rack', 'Server rack', P.rack.x, P.rack.z + 0.55, 1.4, .45, null, 'Rack 2 is labelled DEMO SERVER. Its cables run out under the floor to the hall. Nothing runs from here to cabinet B.'),
  object('station', 'Lab workstation', P.station.x, P.station.z + 0.4, 1.2, .45, null, 'Two monitors, a sticky note: “demo pkg: add diag file (G.)”. The note doesn’t say who wrote it. The terminal history will.'),
  object('trolley', 'Equipment trolley', P.trolley.x, P.trolley.z, 1.0, .45, null, 'A case of spare cables, a box of evidence bags, and a clipboard of tonight’s collections: DP-1, DP-2, DP-3.'),
  object('secdesk', 'Security desk', P.secdesk.x, P.secdesk.z, 1.1, .45, null, 'A cold coffee and a note: “21:40, questioned A. Sen. Drive not on her. Access suspended per director.”'),
];
