import {context,navigateTo} from '@devvit/client';
import {host} from './host-bridge.js';
export function discussionURL(postId){
 return /^t3_[a-z0-9]+$/.test(postId||'') ? `https://www.reddit.com/comments/${postId.slice(3)}/#comments` : 'https://www.reddit.com/r/ContextSecretServices/comments/1y66m9x/context_secret_services_case_001_the_comeback/#comments';
}
// Leaving for the comments closes the game, so ask first instead of jumping away mid-screen.
function confirmLeave(){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.className='kit-dialog';d.setAttribute('aria-label','Go to the comments?');
  d.innerHTML=`<div class="kit-card kit-empty-card"><span class="kit-stamp muted">Spoilers ahead</span><h2>Leave for the comments?</h2><p>This closes the game and opens this post's comments on Reddit, where other detectives discuss the case.</p><div class="kit-leave-actions"><button class="kit-ghost" data-stay>Stay here</button><button class="kit-pop" data-go>Go to comments</button></div></div>`;
  document.body.append(d);
  const done=go=>{d.close();d.remove();resolve(go);};
  d.querySelector('[data-go]').onclick=()=>done(true);d.querySelector('[data-stay]').onclick=()=>done(false);
  d.addEventListener('cancel',e=>{e.preventDefault();done(false);});
  d.addEventListener('click',e=>{if(e.target===d)done(false);}); // a tap outside the card stays
  d.showModal();d.querySelector('[data-stay]').focus();
 });
}
export async function openDiscussion(){
 if(!(await confirmLeave()))return;
 if(new URLSearchParams(location.search).has('landscape-player')) host()?.discuss ? host().discuss() : parent.postMessage({type:'css:discuss-case'},location.origin);
 else if(context) navigateTo(discussionURL(context.postId));
 else window.open(discussionURL(),'_blank','noopener,noreferrer');
}
