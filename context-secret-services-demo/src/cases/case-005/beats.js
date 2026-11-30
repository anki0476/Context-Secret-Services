// Case 005 interactive evidence, mounted inside the evidence card.
import {watchViews, collectionFrames, collectionNotes, evidenceArtwork, cardFront} from './artwork.js';

// The watch: turn it over and compare it with Hana's post from 7 November.
export function watch(box) {
  box.innerHTML = `<div class="beat beat-compare"><div class="beat-pair"><figure><img class="beat-a" alt="The watch from the parcel"><figcaption class="cap-a">The watch (front)</figcaption></figure><figure><img class="beat-b" alt="Hana's post after the burglary"><figcaption>Hana’s post, 7 Nov</figcaption></figure></div>
    <button type="button" class="kit-pop beat-play beat-flip">↻ Turn it over</button>
    <div class="beat-steps"><button type="button" class="beat-step" data-f="engraving">Engraving</button><button type="button" class="beat-step" data-f="repair">Repair mark</button><button type="button" class="beat-step" data-f="inside">Open the caseback</button></div>
    <p class="beat-result" role="status">Turn the watch over, then compare the details with her post.</p></div>`;
  const a = box.querySelector('.beat-a'), status = box.querySelector('.beat-result'); a.src = watchViews.front; box.querySelector('.beat-b').src = watchViews.post;
  let back = false; const seen = new Set();
  box.querySelector('.beat-flip').onclick = () => { back = !back; a.animate([{transform: 'rotateY(0)'}, {transform: 'rotateY(90deg)'}, {transform: 'rotateY(0)'}], {duration: 420}); setTimeout(() => { a.src = back ? watchViews.back : watchViews.front; box.querySelector('.cap-a').textContent = back ? 'The watch (back)' : 'The watch (front)'; }, 210); };
  const notes = {engraving: 'Both: “For H. — always on time,” in the same italic hand.', repair: 'Both: a re-soldered mark at 4 o’clock from an old repair.', inside: 'Inside, freshly scratched: “F&L 1011.” Jewellers mark watches they’ve handled. Since it was stolen, somebody had it valued.'};
  box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (!back) { status.textContent = 'Turn it over first: the details are on the back.'; return; } seen.add(b.dataset.f); b.classList.add('on'); if (b.dataset.f === 'inside') { a.src = watchViews.inside; box.querySelector('.cap-a').textContent = 'Inside the caseback'; } else { a.src = watchViews.back; box.querySelector('.cap-a').textContent = 'The watch (back)'; } status.textContent = notes[b.dataset.f] + (seen.has('engraving') && seen.has('repair') && b.dataset.f !== 'inside' ? ' It’s her watch.' : ''); });
  return () => {};
}

// The wrapping paper: front looks like the station roll; the back tells a different story.
export function paper(box) {
  box.innerHTML = `<div class="beat beat-compare"><img class="beat-frame" alt="The burgundy wrapping paper"><button type="button" class="kit-pop beat-play beat-flip">↻ Turn it over</button><p class="beat-result" role="status">Front: burgundy, much like the wrapping station’s roll.</p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result'); img.src = evidenceArtwork.paper;
  let back = false;
  box.querySelector('.beat-flip').onclick = () => { back = !back; img.animate([{transform: 'rotateY(0)'}, {transform: 'rotateY(90deg)'}, {transform: 'rotateY(0)'}], {duration: 420}); setTimeout(() => { img.src = back ? evidenceArtwork.paperBack : evidenceArtwork.paper; }, 210); status.textContent = back ? 'Back: part of an old “HOLLIS & KEMP” label. Cut from a shop bag, not from the roll, whose back is plain white.' : 'Front: burgundy, much like the wrapping station’s roll.'; };
  return () => {};
}

// The event photographer's wide shots, three moments.
export function scrub(box) {
  const times = ['18:04:12', '18:20:30', '18:31:05'];
  box.innerHTML = `<div class="beat beat-scrub"><img class="beat-frame" alt=""><div class="beat-steps">${times.map((t, i) => `<button type="button" class="beat-step" data-i="${i}">${t}</button>`).join('')}</div><p class="beat-result" role="status"></p></div>`;
  const img = box.querySelector('.beat-frame'), status = box.querySelector('.beat-result');
  const show = i => { img.src = collectionFrames[i]; img.alt = `Event photo at ${times[i]}: ${collectionNotes[i]}`; status.textContent = collectionNotes[i]; box.querySelectorAll('.beat-step').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.querySelectorAll('.beat-step').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(0);
  return () => {};
}

// The note: shade the card with a pencil to raise what was pressed into it from the page above.
export function rub(box) {
  box.innerHTML = `<div class="beat beat-rub"><canvas class="beat-canvas" width="360" height="240" aria-label="The Secret Santa note. Drag across it to shade with a pencil."></canvas>
    <div class="beat-steps"><button type="button" class="beat-step beat-turn">Turn it over</button><button type="button" class="beat-step beat-auto">Shade it for me</button></div>
    <p class="beat-result" role="status">The front is in disguised capitals. Turn it over: the back looks blank, but the light catches something.</p></div>`;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), status = box.querySelector('.beat-result');
  const front = new Image(); front.src = cardFront;
  const rubC = document.createElement('canvas'); rubC.width = 360; rubC.height = 240; const rg = rubC.getContext('2d');
  const maskC = document.createElement('canvas'); maskC.width = 360; maskC.height = 240; const mg = maskC.getContext('2d');
  mg.fillStyle = '#000'; mg.font = 'italic 600 19px Georgia, serif'; mg.textAlign = 'center'; mg.fillText('Hana, I’m so sorry it was hi', 180, 102); mg.fillRect(72, 96, 216, 3); mg.font = 'italic 700 34px Georgia, serif'; mg.fillText('N.', 180, 160);
  let side = 'front', revealed = false;
  const paperBack = () => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 360, 240); g.strokeStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 20 * i); g.lineTo(360, 20 * i + 6); g.stroke(); } };
  const draw = () => {
    if (side === 'front') { g.clearRect(0, 0, 360, 240); if (front.complete) g.drawImage(front, 0, 0); return; }
    paperBack();
    const tmp = document.createElement('canvas'); tmp.width = 360; tmp.height = 240; const tg = tmp.getContext('2d');
    tg.drawImage(rubC, 0, 0); tg.globalCompositeOperation = 'destination-out'; tg.drawImage(maskC, 0, 0); // pressed letters stay paper-white
    g.drawImage(tmp, 0, 0);
  };
  front.onload = draw; draw();
  const coverage = () => { const d = rg.getImageData(0, 0, 360, 240).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 40) n++; return n / (d.length / 64); };
  const stroke = (x, y) => { const grd = rg.createRadialGradient(x, y, 2, x, y, 18); grd.addColorStop(0, 'rgba(70,72,80,.55)'); grd.addColorStop(1, 'rgba(70,72,80,0)'); rg.fillStyle = grd; rg.beginPath(); rg.arc(x, y, 18, 0, Math.PI * 2); rg.fill(); };
  const check = () => { if (!revealed && coverage() > 0.32) { revealed = true; status.textContent = 'Pressed into the card: “Hana, I’m so sorry it was hi—”, crossed out, then “N.” The sender knew who took it.'; } };
  let down = false;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 240 / r.height]; };
  cv.addEventListener('pointerdown', e => { if (side !== 'back') return; down = true; cv.setPointerCapture(e.pointerId); stroke(...at(e)); draw(); });
  cv.addEventListener('pointermove', e => { if (!down) return; stroke(...at(e)); draw(); check(); });
  cv.addEventListener('pointerup', () => { down = false; check(); });
  box.querySelector('.beat-turn').onclick = () => { side = side === 'front' ? 'back' : 'front'; cv.animate([{transform: 'rotateY(0)'}, {transform: 'rotateY(90deg)'}, {transform: 'rotateY(0)'}], {duration: 380}); setTimeout(draw, 190); box.querySelector('.beat-turn').textContent = side === 'front' ? 'Turn it over' : 'Turn back'; if (side === 'back' && !revealed) status.textContent = 'Blank, but there are faint grooves. Drag across the card to shade it with a pencil.'; };
  box.querySelector('.beat-auto').onclick = () => { if (side !== 'back') box.querySelector('.beat-turn').click(); setTimeout(() => { for (let y = 20; y < 230; y += 14) for (let x = 10; x < 355; x += 14) stroke(x, y); draw(); check(); }, 220); };
  return () => {};
}
