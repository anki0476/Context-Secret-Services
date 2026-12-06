// Case 007 inspectable objects: ten pieces of evidence, four people whose answers change with what you've filed,
// and the ordinary clutter of a night-shift water annex. The body stays covered.
import {PLACES as P} from './layout.js';

const object = (id, name, x, z, y = .7, radius = .25, clue = null, note = 'Nothing here changes the story.') => ({id, name, x, z, y, radius, clue, note});
const person = (id, name, x, z, y, lines) => ({...object(id, name, x, z, y, .42), talk: found => (lines.find(l => (l.after || []).every(c => found.has(c))) || lines[lines.length - 1]).text});
const PL = P.platform;

export const objects = [
  // Evidence.
  object('console', 'Chamber status console', P.console.x, P.console.z, 1.75, .5, 'status'),
  object('obsdesk', 'Observation consoles', P.obsDesk.x, P.obsDesk.z, 1.7, .55, 'sync'),
  object('clip', 'Director’s clipboard', P.clip.x, P.clip.z, 1.45, .4, 'report'),
  object('crt', 'Gate computer', P.crt.x + 0.25, P.crt.z, 1.6, .5, 'gatelog'),
  object('cctv', 'Corridor-camera monitor', P.cctv.x, P.cctv.z, 1.7, .45, 'corridorcam'),
  object('panel', 'Water-system control panel', P.panel.x, P.panel.z, 1.8, .5, 'incident'),
  object('keypad', 'Door C-2 status panel', P.keypad.x, P.keypad.z, 1.8, .4, 'doorlog'),
  object('desk', 'Records desk', P.desk.x - 0.3, P.desk.z, 1.35, .55, 'recorder'),
  object('shelf', 'Ledger shelf', P.shelf.x, P.shelf.z, 2.0, .5, 'ledger'),
  object('handset', 'Handset by the platform', PL.x + 0.6, PL.z + 0.3, 1.2, .45, 'phones'),
  // People.
  person('host', 'Jaxon (came home)', P.host.x, P.host.z, 2.9, [
    {after: ['corridorcam', 'gatelog'], text: '“I was in the back of a van while he was asking to get out.” He switches the torch off. “He wrote to me. To me.”'},
    {after: ['phones'], text: '“I thought it was a threat. Someone using my number to tell me I didn’t belong.” He reads it again. “He was asking me to come back for him.”'},
    {after: ['sync'], text: 'He watches the split screen for a long time. “That’s me. And that’s… also me. At the same second.”'},
    {text: '“I remember the chamber. Then my street. Then that message.” He keeps the torch pointed at the floor. “Everyone online says I’m the fake one.”'},
  ]),
  person('lucia', 'Lucinda', P.lucia.x, P.lucia.z, 2.85, [
    {after: ['phones'], text: '“So the message was from him. He knew Jaxon would show it to me.” She folds her arms. “Good. Then he wasn’t alone at the end of it.”'},
    {after: ['status'], text: '“I took the photo because I didn’t believe it. I still don’t.” She points at the console. “Retained. They wrote it down like stock.”'},
    {text: '“He woke me up at seven with that message. I said we’re going back, both of us.” She doesn’t look at the platform. “I found him. Then I looked at Jaxon. Same face.”'},
  ]),
  person('halden', 'Dr Royce Halden, director', P.halden.x, P.halden.z, 2.95, [
    {after: ['doorlog', 'corridorcam', 'incident'], text: 'He takes his glasses off. “A subject with unauthorised records, during an emergency. You don’t open the door.” A pause. “I’d like to speak to the council’s lawyer.”'},
    {after: ['ledger'], text: '“Those are sample records. Water quality.” He doesn’t reach for the ledger. “Retention is a technical term.”'},
    {after: ['report'], text: '“The source subject did not survive the procedure. It’s in the report.” He taps the clipboard without looking at it.'},
    {text: '“A returned subject is a property of the study, Detective. We’d like ours back.” He smiles at the glass. “The source didn’t survive. Regrettable, and expected.”'},
  ]),
  person('ortiz', 'Ortiz, night guard', P.ortiz.x, P.ortiz.z, 2.85, [
    {after: ['gatelog'], text: '“I opened the gate at 23:52 myself. One passenger, in his own clothes, half asleep. That’s the guy upstairs now.”'},
    {after: ['corridorcam'], text: '“That camera’s on its own box. Director doesn’t have the password.” He shrugs. “Never thought that would matter.”'},
    {text: '“I watch the gate and the coffee. Nobody tells me what happens downstairs.” He nods at the monitors. “But the cameras see it.”'},
  ]),
  // Chamber room.
  object('chamber', 'The chamber', P.chamber.x, P.chamber.z, 2.9, .8, null, 'Cold glass, a rubber seal still beaded with condensation. A plate on the base: “INTAKE / RETURN”. Whatever it does, it did it twice tonight.'),
  object('body', 'Recovery platform', PL.x - 0.4, PL.z, 1.2, .6, null, 'The body stays covered. Scrubs at the collar, the same face as the man on the walkway. A hospital tag on the wrist: “SOURCE · J”.'),
  object('walkway', 'Metal walkway', 1.9, 1.7, 0.6, .4, null, 'A grated walkway around the platform. Wet bootprints from this morning: two people, both from outside.'),
  // Recovery & Return.
  object('cot', 'Recovery cot', P.cot.x, P.cot.z, 1.0, .5, null, 'A folded blanket and a paper cup. A label on the wall: “RECOVERY AND RETURN”. Someone woke up here and was walked straight out.'),
  object('lockers', 'Belongings lockers', P.lockers.x, P.lockers.z, 1.6, .5, null, 'Locker 07 is empty. Its tag: “Personal belongings (phone, keys, wallet) signed out with RETURNED SUBJECT, 23:47.”'),
  // Security office.
  object('corkboard', 'Site map', P.corkboard.x + 0.2, P.corkboard.z, 1.9, .5, null, 'The annex floor plan. Section C, the records room, is shaded red: “CHLORINE STORE ADJACENT · SEALED DOOR C-2”.'),
  object('kettle', 'Kettle and mugs', P.crt.x + 0.8, P.crt.z + 0.05, 1.3, .3, null, 'Ortiz’s night: instant coffee and a crossword. Not a clue, just a long shift.'),
  // Pump hall.
  object('tanks', 'Treatment tanks', P.tanks[0][0], P.tanks[0][1] + 0.7, 1.8, .6, null, 'Big enamel tanks humming away. The water really is treated here. The annex is a real waterworks with a basement it doesn’t talk about.'),
  // Yard.
  object('cart', 'Utility cart', P.cart.x, P.cart.z, 1.3, .7, null, 'Muddy wheels and a council sticker. The transport that left at 23:52 was a van; this cart never leaves the yard.'),
  object('canal', 'Canal', -3.5, 4.1, 0.8, .5, null, 'Black water, reeds and a rusted ladder. Nothing went in the water tonight. Everything important happened inside.'),
];
