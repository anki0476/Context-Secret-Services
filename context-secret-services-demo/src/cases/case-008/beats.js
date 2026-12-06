// Case 008 interactive evidence, mounted inside the evidence card. The clue files whatever the player does here.
//  compare – tonight's tablet against Monday's setup photo: tick what's the same
//  flip    – turn the handwritten sleeve over: front, inside, back
//  sync    – café video and Theo's voice memo, clocks disagreeing: find the moment both caught
//  flag    – the courier is coming for parcel CX-27: release it, or flag it for inspection
//  scrub   – step through the service-corridor camera
import {syncSeq, sequences, tablet, sleeveSides, parcelSides} from './artwork.js';

export function compare(box) {
  const marks = [
    {id: 'acct', label: 'Signed-in account', note: 'LYRA QUINN on both.'},
    {id: 'stand', label: 'Charging stand', note: 'The same stand, same spot on the desk.'},
    {id: 'out', label: 'Output', note: 'Both play straight to the venue speakers.'},
  ];
  const on = new Set();
  box.innerHTML = `<div class="beat beat-compare"><div class="beat-pair"><figure><img class="beat-a" alt="The venue tablet tonight: signed in as Lyra Quinn, playing to the venue speakers"><figcaption>Tonight</figcaption></figure><figure><img class="beat-b" alt="The setup photo from Monday: the same tablet, the same stand, already signed in as Lyra Quinn"><figcaption>Setup photo · Monday</figcaption></figure></div>
    <div class="beat-steps">${marks.map(m => `<button type="button" class="beat-step beat-wide" data-m="${m.id}">${m.label}: same?</button>`).join('')}</div><p class="beat-result" role="status">Compare the two pictures. What hasn’t changed in four days?</p></div>`;
  box.querySelector('.beat-a').src = tablet('tonight', '“Launch week session”');
  box.querySelector('.beat-b').src = tablet('monday', '“Launch week session”');
  const status = box.querySelector('.beat-result');
  box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = marks.find(x => x.id === b.dataset.m); on.add(m.id); b.classList.add('on'); b.textContent = `${m.label}: same ✓`;
    if (on.size === marks.length) { status.textContent = 'Nothing changed since Monday. The tablet has played her account all week, with or without her. A name on a screen isn’t a witness.'; status.classList.add('beat-match'); }
    else status.textContent = m.note;
  });
  return () => {};
}

export function flip(box) {
  const notes = ['Front: “AFTER THE RAIN — L.Q.”, in marker. Exactly what the photo shows.', 'Inside: no album. A blank calibration disc. TEST TONES · L · R · SUB.', 'Back: “Play side A between tracks; listen for the dropout.” Bench stock: six of these.'];
  let i = 0;
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt=""><button type="button" class="kit-pop beat-flip">Turn it over</button><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result'), btn = box.querySelector('.beat-flip');
  const show = () => { img.src = sleeveSides[i]; img.alt = notes[i]; status.textContent = notes[i]; status.classList.toggle('beat-match', i > 0); btn.textContent = i === 2 ? 'Back to the front' : 'Turn it over'; };
  btn.onclick = () => { i = (i + 1) % 3; show(); };
  show();
  return () => {};
}

export function sync(box) {
  let a = 0, b = 0;
  const row = (k, seq, label) => `<div class="beat-sync-row"><span class="beat-tag">${label}</span><div class="beat-steps">${seq.frames.map((_, i) => `<button type="button" class="beat-step" data-r="${k}" data-i="${i}">${i + 1}</button>`).join('')}</div></div>`;
  box.innerHTML = `<div class="beat beat-sync"><div class="beat-pair"><figure><img class="beat-a" alt=""><figcaption>Café video</figcaption></figure><figure><img class="beat-b" alt=""><figcaption>Theo’s voice memo</figcaption></figure></div>
    ${row('a', syncSeq.a, 'Café')}${row('b', syncSeq.b, 'Memo')}<p class="beat-result" role="status">The two clocks are four minutes apart. Ignore them. Find a sound both recordings caught.</p></div>`;
  const imA = box.querySelector('.beat-a'), imB = box.querySelector('.beat-b'), status = box.querySelector('.beat-result');
  const show = () => {
    imA.src = syncSeq.a.frames[a]; imA.alt = syncSeq.a.notes[a]; imB.src = syncSeq.b.frames[b]; imB.alt = syncSeq.b.notes[b];
    box.querySelectorAll('[data-r]').forEach(el => el.classList.toggle('on', +el.dataset.i === (el.dataset.r === 'a' ? a : b)));
    if (a === 2 && b === 2) { status.textContent = 'Lined up on the silence and the rattle. At that second Theo is on the shop floor saying “dropout, speaker two”, and a figure crosses the service-corridor window. Two places, one moment.'; status.classList.add('beat-match'); }
    else { status.classList.remove('beat-match'); status.textContent = `Café: ${syncSeq.a.notes[a]} · Memo: ${syncSeq.b.notes[b]}`; }
  };
  box.querySelectorAll('[data-r]').forEach(el => el.onclick = () => { if (el.dataset.r === 'a') a = +el.dataset.i; else b = +el.dataset.i; show(); });
  show();
  return () => {};
}

// The suspense beat. Releasing gets the Chief's pushback and the choice again; flagging opens the parcel.
let flagged = false;
export function flag(box, ctx) {
  const draw = () => {
    box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt=""><div class="beat-steps">${flagged ? '' : '<button type="button" class="kit-ghost beat-release">Authorise release</button><button type="button" class="kit-pop beat-flag">Flag for inspection</button>'}</div><p class="beat-result" role="status"></p></div>`;
    const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
    if (flagged) {
      img.src = parcelSides.open; img.alt = 'Parcel CX-27 opened: the AFTER THE RAIN masters drive and a printed Northline demo schedule';
      status.textContent = 'Inside the “cables”: Lyra’s masters drive, and a schedule for an 11:00 Northline demo. Full playback of an unreleased album.'; status.classList.add('beat-match');
      return;
    }
    img.src = parcelSides.closed; img.alt = 'Cabinet 3: parcel CX-27, labelled replacement audio cables, awaiting collection';
    status.textContent = 'Cabinet 3: “Courier arriving. Parcel ready for release.” Victor: “That’s just cables. I’ll sign for it.”';
    box.querySelector('.beat-release').onclick = () => { status.textContent = 'Marlowe: Hold on, Detective. “Cables” to a distribution company she turned down, booked the night her masters vanished? Look again before anything leaves.'; status.classList.remove('beat-match'); };
    box.querySelector('.beat-flag').onclick = () => { flagged = true; ctx?.world?.env?.flagParcel?.(); draw(); };
  };
  draw();
  return () => {};
}

export function scrub(box, ctx, clue) {
  const seq = sequences[clue?.id] || sequences.servicecam;
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${seq.times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = seq.frames[i]; img.alt = `${seq.times[i]}: ${seq.notes[i]}`; status.textContent = seq.notes[i]; status.classList.toggle('beat-match', i === seq.times.length - 1); box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}
