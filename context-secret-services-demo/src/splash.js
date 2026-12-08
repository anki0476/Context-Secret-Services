// The feed post: a static newspaper front page for this post's case. No three.js, no models, no render loop:
// it costs about as much as an image post. Tapping Investigate opens the full game in Reddit's expanded view.
// The photographs are pre-rendered from each case's real scene (tools/news-shots.html → public/news/).
import {context, getWebViewMode, requestExpandedMode} from '@devvit/client';
import {DEFAULT_CASE, caseMeta} from './cases/catalog.js';
import {fillNewspaper, fillExtras} from './newspaper-render.js';
import {createPhotoLoader} from './photo-loader.js';
import './style.css';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource-variable/fredoka/wght.css';
import '@fontsource-variable/jost/wght.css';
import './newspaper.css';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const caseId = [context?.postData?.caseId, params.get('case')].find(id => typeof id === 'string' && caseMeta(id)) || DEFAULT_CASE;
const meta = caseMeta(caseId), day = Number(context?.postData?.day) || Number(params.get('day')) || null;
const loader = createPhotoLoader($('photo-area'), $('snapshot'), $('loading'));

async function open(event) {
  if ($('enter').disabled) return;
  if (context && getWebViewMode() === 'inline') { requestExpandedMode(event, 'game', {title: 'Context Secret Services'}); return; }
  location.href = `./game.html?case=${caseId}${day ? `&day=${day}` : ''}`; // outside Reddit (local playtesting)
}
$('enter').onclick = open;
$('photo-area').onclick = open;

(async () => {
  document.title = `Context Secret Services — ${meta.title}`;
  let news = null;
  try { news = await (await fetch(`/news/${caseId}.json`)).json(); } catch {}
  if (news) fillNewspaper(news, {day, number: meta.number});
  else { document.querySelector('.front-story h1').textContent = meta.headline; document.querySelector('.edition').innerHTML = `Day <b>${meta.number || day}</b>`; }
  $('news-backdrop').src = `/news/${caseId}-bg.jpg`;
  if (news?.extras) fillExtras(news, Array.from({length: news.extras}, (_, i) => `/news/${caseId}-x${i}.jpg`));
  // Investigate works even if the photograph fails to load: the game doesn't depend on it.
  loader.show(`/news/${caseId}.jpg`).catch(() => {}).finally(() => { $('enter').disabled = false; });
})();
