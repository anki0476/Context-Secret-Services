// Case 004 (The Last Safe) interactive evidence, mounted inside the evidence card. The clue files whatever the player
// does here.
//  trace   – follow the screen's cable and the cabinet's from the floor box
//  scrub   – step through the AI's action history, Tess's photo burst, or her pre-show recording
//  compare – the cartridge in the return dock against the device in Tess's photo: tick what matches
//  flag    – the secure collection is ready: authorise it, or hold it for inspection
import {sequences, routeArt, drive, pouchSides} from './artwork.js';

export function trace(box) {
  const seen = new Set();
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt=""><div class="beat-steps"><button type="button" class="beat-step beat-wide" data-w="screen">Follow the screen’s cable</button><button type="button" class="beat-step beat-wide" data-w="cabinet">Follow the cabinet’s cable</button></div><p class="beat-result" role="status">The floor box under the stage. Pick a cable and follow it.</p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const notes = {screen: 'The screen → the presentation computer → the DEMO SERVER in rack 2. That’s the AI’s world.', cabinet: 'Cabinet B → its own ACCESS CONTROLLER on the lab wall. Badge and PIN. Nothing else.'};
  const show = w => { img.src = routeArt(w); img.alt = w === 'both' ? 'Two separate cable routes: screen to demo server, cabinet to its access controller, no link' : notes[w] || 'The floor box'; };
  box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    seen.add(b.dataset.w); b.classList.add('on');
    if (seen.size === 2) { show('both'); status.textContent = 'Two systems that share a room, not a wire. The demo isn’t evidence the cabinet was broken.'; status.classList.add('beat-match'); }
    else { show(b.dataset.w); status.textContent = notes[b.dataset.w]; }
  });
  show('none');
  return () => {};
}

export function scrub(box, ctx, clue) {
  const seq = sequences[clue?.id] || sequences.actions;
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${seq.times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = seq.frames[i]; img.alt = `${seq.times[i]}: ${seq.notes[i]}`; status.textContent = seq.notes[i]; status.classList.toggle('beat-match', i === seq.times.length - 1); box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}

export function compare(box) {
  const marks = [
    {id: 'light', label: 'Amber light', note: 'Both have the small amber status light.'},
    {id: 'corner', label: 'Clipped corner', note: 'Both have one corner cut off.'},
    {id: 'serial', label: 'Serial DX-114', note: 'Enlarged, the label in frame 14 reads DX-114. So does the docked cartridge.'},
  ];
  const on = new Set();
  box.innerHTML = `<div class="beat beat-compare"><div class="beat-pair"><figure><img class="beat-a" alt="The cartridge in the return dock: DX-114, amber light, clipped corner"><figcaption>Return dock</figcaption></figure><figure><img class="beat-b" alt="Tess’s photo, enlarged: the device in Anika’s hand, amber light, clipped corner"><figcaption>Tess’s photo, enlarged</figcaption></figure></div>
    <div class="beat-steps">${marks.map(m => `<button type="button" class="beat-step beat-wide" data-m="${m.id}">${m.label}: same?</button>`).join('')}</div><p class="beat-result" role="status">Is the cartridge in the dock the thing in Anika’s hand?</p></div>`;
  box.querySelector('.beat-a').src = drive('dx', 'return dock · docked 21:24');
  box.querySelector('.beat-b').src = sequences.burst.frames[3];
  const status = box.querySelector('.beat-result');
  box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = marks.find(x => x.id === b.dataset.m); on.add(m.id); b.classList.add('on'); b.textContent = `${m.label}: same ✓`;
    if (on.size === marks.length) { status.textContent = 'The same cartridge. Anika held a diagnostic device and docked it, exactly as she said. The dossier was never in her hand.'; status.classList.add('beat-match'); }
    else status.textContent = m.note;
  });
  return () => {};
}

// The suspense beat. Authorising gets the Chief's pushback and the choice again; holding opens the pouch.
let held = false;
export function flag(box, ctx) {
  const draw = () => {
    box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt=""><div class="beat-steps">${held ? '' : '<button type="button" class="kit-ghost beat-release">Authorise collection</button><button type="button" class="kit-pop beat-flag">Hold for inspection</button>'}</div><p class="beat-result" role="status"></p></div>`;
    const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
    if (held) {
      img.src = pouchSides.open; img.alt = 'Pouch DP-3 opened under witnessed inspection: the acquisition drive AQ-01, serial AQ-7731';
      status.textContent = 'Inside the “failed hardware”: drive AQ-01, serial AQ-7731. The missing dossier, a quarter of an hour from being destroyed.'; status.classList.add('beat-match');
      return;
    }
    img.src = pouchSides.closed; img.alt = 'The dispatch hatch: three pouches; DP-3 is labelled FAILED HARDWARE — SECURE DISPOSAL, device AQ-01';
    status.textContent = '“Secure collection ready. Awaiting release authorisation.” Gideon: “That material is already classified as waste. Opening it will create a compliance problem.”';
    box.querySelector('.beat-release').onclick = () => { status.textContent = 'Marlowe: Then let’s create a small paperwork problem before we acquire a large missing-evidence problem. DP-3 names device AQ-01, and there’s no failure report for it.'; status.classList.remove('beat-match'); };
    box.querySelector('.beat-flag').onclick = () => { held = true; ctx?.world?.env?.holdPouch?.(); draw(); };
  };
  draw();
  return () => {};
}
