import './pause-menu.css';
import {showSupport} from './support.js';
import {showPrivacy} from './privacy.js';
import {isMusicEnabled,toggleMusic} from './soundtrack.js';
import {sfx} from './sfx.js';
export function createGamePanels({reducedMotion,onRestart,onLaunch,onControls}){
 const briefing=document.createElement('dialog');briefing.id='case-briefing';briefing.className='agency-paper';briefing.setAttribute('aria-labelledby','briefing-heading');
 briefing.innerHTML=`<button class="icon-btn paper-close" aria-label="Close case briefing">×</button><span class="agency-stamp">FIELD ASSIGNMENT · CASE 001</span><h2 id="briefing-heading">A comeback.<br>A very bad first impression.</h2><div class="briefing-columns"><section><h3>THE PICTURE EVERYONE SAW</h3><p>The CEO is back, one week after being fired. In the photograph, he stands beside a party cake that reads <strong>“GOOD RIDDANCE.”</strong></p><h3>THE STORY PEOPLE BELIEVE</h3><p>The headline makes it look like his staff are insulting him at his own welcome-back party. The cropped image has become a joke about the world's least enthusiastic reunion.</p></section><section class="reaction-clippings"><h3>ON THE FICTIONAL FEED</h3><blockquote>“Rehired the boss. Forgot to rehire the enthusiasm.”</blockquote><blockquote>“That cake is saying what the staff are thinking.”</blockquote><p class="briefing-disclaimer">Illustrative reactions inside this fictional case, not real posts or news.</p></section></div><div class="briefing-task"><h3>YOUR MISSING CONTEXT</h3><p>Why is a farewell message at a return celebration? Find out when the cake was ordered, what changed, and what the photograph left outside its frame.</p></div><p class="briefing-controls">Walk with the joystick or WASD. Switch to Cat POV (V) to see through the detective’s eyes; drag the scene or use I J K L to look around. Approach an object and choose Inspect (E). Use Detective tools (T) for a one-second lens hint. File evidence, then open your folder to connect the clues.</p>`;
 const pause=document.createElement('dialog');pause.id='pause-dialog';pause.className='pause-menu';pause.setAttribute('aria-labelledby','pause-heading');
 pause.innerHTML=`<div class="pause-grade" aria-hidden="true"></div><div class="pause-content"><p class="pause-kicker">Case 001 <span aria-hidden="true">◆</span> The Comeback Cake</p><h2 id="pause-heading">Paused</h2><p class="pause-note">Your case file is right where you left it.</p><nav aria-label="Pause menu"><button data-pause="resume">Resume</button><button data-pause="music"></button><button data-pause="sfx"></button><button data-pause="controls">Controls</button><button data-pause="restart">Restart Case</button><button data-pause="launch">Main Menu</button><button data-pause="newspaper">Back to Newspaper</button><button data-pause="support">Feedback &amp; Support</button><button data-pause="privacy">Privacy &amp; Data</button></nav><p class="pause-hint"><kbd>Esc</kbd> to resume</p></div><button class="paper-close" aria-label="Resume investigation" hidden></button>`;
 document.body.append(briefing,pause);let closing=false;
 async function closeBriefing(){if(closing)return;closing=true;const trigger=document.querySelector('#detective-tools-root .disclosure-trigger'),from=briefing.getBoundingClientRect(),to=(trigger||briefing).getBoundingClientRect();if(!reducedMotion())await briefing.animate([{transform:'none',opacity:1},{transform:`translate(${to.x+to.width/2-from.x-from.width/2}px,${to.y+to.height/2-from.y-from.height/2}px) scale(.035)`,opacity:.05}],{duration:560,easing:'cubic-bezier(.5,0,.2,1)'}).finished;briefing.close();closing=false;trigger?.focus();if(trigger&&!reducedMotion())trigger.animate([{scale:1},{scale:1.22},{scale:1}],{duration:330});}
 briefing.querySelector('button').onclick=closeBriefing;
 briefing.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();closeBriefing();});
 pause.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();pause.close();});
 pause.querySelector('.paper-close').onclick=()=>pause.close();pause.querySelector('[data-pause=resume]').onclick=()=>pause.close();
 pause.querySelector('[data-pause=support]').onclick=showSupport;
 pause.querySelector('[data-pause=privacy]').onclick=showPrivacy;
 const music=pause.querySelector('[data-pause=music]');const syncMusic=()=>{music.innerHTML=`Music <span class="pause-toggle">${isMusicEnabled()?'On':'Off'}</span>`;music.setAttribute('aria-pressed',String(isMusicEnabled()));};
 music.onclick=()=>{toggleMusic();setTimeout(syncMusic,80);};syncMusic();
 const fx=pause.querySelector('[data-pause=sfx]');const syncFx=()=>{fx.innerHTML=`Sound effects <span class="pause-toggle">${sfx.enabled?'On':'Off'}</span>`;fx.setAttribute('aria-pressed',String(sfx.enabled));};syncFx();
 fx.onclick=()=>{sfx.setEnabled(!sfx.enabled);syncFx();};
 pause.querySelector('[data-pause=controls]').onclick=()=>{pause.close();onControls?.();};
 pause.querySelector('[data-pause=restart]').onclick=()=>{pause.close();onRestart();};pause.querySelector('[data-pause=launch]').onclick=()=>{pause.close();onLaunch();};pause.querySelector('[data-pause=newspaper]').onclick=()=>location.reload();
 function showBriefing(){if(briefing.open)return;briefing.showModal();if(!reducedMotion())briefing.animate([{transform:'translateY(25px) scale(.88)',opacity:0},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});}
 return {showBriefing,showPause(){syncMusic();syncFx();pause.showModal();}};
}

