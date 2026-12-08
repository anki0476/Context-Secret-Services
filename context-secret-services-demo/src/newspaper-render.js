// Fills the newspaper front page (headline, kicker, day, photo caption) from a case's `story.newspaper`.
// Shared by the game (index.html) and the light feed page (splash.html), so both print the same front page.
export function fillNewspaper(newspaper, {day, number}) {
  const q = s => document.querySelector(s);
  q('.news-flash').textContent = newspaper.flash;
  q('.news-kicker').textContent = newspaper.kicker;
  const h1 = q('.front-story h1'), parts = newspaper.headlineParts;
  if (parts) { h1.replaceChildren(...parts.map(p => { const s = document.createElement('span'); s.className = p.interrupt ? 'news-line news-interrupt' : 'news-line'; s.textContent = p.interrupt || p; return s; })); h1.setAttribute('aria-label', newspaper.headline); }
  else if (newspaper.headlineRich) { h1.replaceChildren(...newspaper.headlineRich.map(p => { if (typeof p === 'string') return document.createTextNode(p); const em = document.createElement('em'); em.className = 'news-em'; em.textContent = p.em; if (!p.quoted) return em; const w = document.createElement('span'); w.className = 'news-nowrap'; w.append('“', em, '”'); return w; })); h1.setAttribute('aria-label', newspaper.headline); }
  else h1.textContent = newspaper.headline;
  if (newspaper.subhead && !q('.news-sub')) { const sub = document.createElement('p'); sub.className = 'news-sub'; sub.textContent = newspaper.subhead; h1.after(sub); }
  // The case number, not the post's saved day: older posts were made before Cases 2 and 4 swapped places.
  const edition = q('.edition'); edition.innerHTML = `Day <b>${number || day}</b>`; edition.setAttribute('aria-label', `Day ${number || day}`);
  q('#snapshot').alt = newspaper.photoAlt || '';
  q('#snapshot').style.objectPosition = newspaper.photoFocus || ''; // a short photo box crops the picture: keep faces in it
}

// Cases with extra photographs (three-up front page): `srcs` are the extra images, in order.
export function fillExtras(newspaper, srcs) {
  if (!srcs?.length || !newspaper.captions) return;
  const frame = document.getElementById('photo-frame'), area = document.getElementById('photo-area'); frame.classList.add('news-triple');
  let cap = area.querySelector('.news-cap'); if (!cap) { cap = document.createElement('span'); cap.className = 'news-cap'; area.append(cap); } cap.textContent = newspaper.captions[srcs.length];
  let row = frame.querySelector('.news-extras'); if (!row) { row = document.createElement('div'); row.className = 'news-extras'; area.after(row); }
  row.replaceChildren(...srcs.map((src, i) => { const f = document.createElement('figure'); const img = document.createElement('img'); img.alt = newspaper.extraAlts?.[i] || ''; img.src = src; const c = document.createElement('figcaption'); c.textContent = newspaper.captions[i]; f.append(img, c); return f; }));
}
