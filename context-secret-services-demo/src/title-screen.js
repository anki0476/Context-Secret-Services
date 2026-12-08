import {showSupport} from './support.js';
import {showPrivacy} from './privacy.js';
import {showSuggestForm} from './community.js';
import './title-screen.css';
import {setMusicVolume,getMusicVolume,isMusicEnabled,toggleMusic} from './soundtrack.js';
import {sfx} from './sfx.js';

export function createTitleScreen({app,reducedMotion,onLeaderboards}){
  const screen=document.createElement('section');screen.id='title-screen';screen.hidden=true;screen.setAttribute('aria-label','Main menu');
  screen.innerHTML=`<div class="title-grade" aria-hidden="true"></div><div class="title-content"><div class="title-logo-slot"></div><nav class="title-menu" aria-label="Game menu"><button data-menu="start">Start Game</button><button data-menu="leaderboards">Leaderboards</button><button data-menu="suggest">Suggest a Case</button><button data-menu="settings">Settings</button></nav></div><div class="title-case"><p class="tc-date"></p><p class="tc-title"></p><p class="tc-kicker"></p></div><div class="title-motto"><p class="tm-stats"></p><p class="tm-credit"></p></div>`;
  const settings=document.createElement('dialog');settings.className='menu-dialog';settings.innerHTML=`<span class="eyebrow">FIELD PREFERENCES</span><h2>Settings</h2><button data-setting="music" class="secondary" aria-pressed="true">Background Music: On</button><button data-setting="sfx" class="secondary" aria-pressed="true">Sound Effects: On</button><label>Music volume <input type="range" min="0" max="100" value="40" aria-label="Music volume"></label><label><input type="checkbox"> Reduce motion</label><button class="secondary" data-privacy>Privacy &amp; data</button><button class="secondary" data-support>Feedback &amp; support</button><button class="primary" data-back-menu>Back to menu</button>`;
  settings.setAttribute('aria-label','Settings');
  document.body.append(screen,settings);
  const logo=document.querySelector('.brand img'),brand=logo.parentElement,slot=screen.querySelector('.title-logo-slot');
  let active=false,resolveStart,starting=false,placeholder;
  let wait;
  settings.querySelector('[data-support]').onclick=showSupport;
  settings.querySelector('[data-privacy]').onclick=showPrivacy;
  const musicSetting=settings.querySelector('[data-setting=music]');
  const syncMusicSetting=()=>{musicSetting.textContent=`Background Music: ${isMusicEnabled()?'On':'Off'}`;musicSetting.setAttribute('aria-pressed',String(isMusicEnabled()));settings.querySelector('input[type=range]').value=getMusicVolume()*100;};
  musicSetting.onclick=async()=>{await toggleMusic();syncMusicSetting();};
  const sfxSetting=settings.querySelector('[data-setting=sfx]');const syncSfx=()=>{sfxSetting.textContent=`Sound Effects: ${sfx.enabled?'On':'Off'}`;sfxSetting.setAttribute('aria-pressed',String(sfx.enabled));};syncSfx();
  sfxSetting.onclick=()=>{sfx.setEnabled(!sfx.enabled);syncSfx();};
  settings.querySelector('input[type=range]').oninput=e=>{setMusicVolume(Number(e.target.value)/100);syncMusicSetting();};
  settings.querySelector('input[type=checkbox]').onchange=e=>document.getElementById('reduce-motion').checked=e.target.checked;
  settings.querySelector('[data-back-menu]').onclick=()=>settings.close();
  screen.querySelector('[data-menu=settings]').onclick=()=>{syncMusicSetting();settings.querySelector('input[type=checkbox]').checked=reducedMotion();settings.showModal();};
  screen.querySelector('[data-menu=suggest]').onclick=showSuggestForm;
  screen.querySelector('[data-menu=leaderboards]').onclick=()=>onLeaderboards?.();
  screen.querySelector('[data-menu=start]').onclick=async()=>{
    if(starting)return;starting=true;screen.querySelectorAll('button').forEach(b=>b.disabled=true);
    const from=logo.getBoundingClientRect();
    document.body.classList.remove('menu-active');
    const to=placeholder.getBoundingClientRect();
    document.body.append(logo);Object.assign(logo.style,{position:'fixed',zIndex:'1200',margin:'0',left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px',transform:'none',background:'none',objectFit:'contain'});
    screen.classList.add('leaving');
    try{await logo.animate([{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'},{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'}],{duration:reducedMotion()?0:900,easing:'cubic-bezier(.22,.75,.18,1)',fill:'forwards'}).finished;}
    finally{logo.getAnimations().forEach(a=>a.cancel());logo.removeAttribute('style');placeholder.replaceWith(logo);screen.hidden=true;app.inert=false;active=false;resolveStart();}
  };
  function show(){active=true;starting=false;wait=new Promise(resolve=>resolveStart=resolve);screen.classList.remove('leaving');screen.querySelectorAll('button').forEach(b=>b.disabled=false);const r=logo.getBoundingClientRect();placeholder=document.createElement('span');placeholder.className='title-logo-placeholder';placeholder.style.width=r.width+'px';placeholder.style.height=r.height+'px';logo.replaceWith(placeholder);slot.append(logo);screen.hidden=false;document.body.classList.add('menu-active');app.inert=true;}
  function ready(){app.inert=true;screen.querySelector('[data-menu=start]').focus();return wait;}
  // The start screen's case card: which case, which day, a one-line teaser, and the player's own record.
  function setInfo({number,title,kicker,day,streak,solved,solvers,credit}){
    const q=c=>screen.querySelector(c),date=new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
    q('.tc-date').innerHTML=`${day?`Daily Case #${day}`:`Case ${String(number).padStart(3,'0')}`} <span aria-hidden="true">◆</span> ${date}`;
    q('.tc-title').textContent=title;q('.tc-kicker').textContent=kicker||'';
    const bits=[];
    if(solved)bits.push('✓ Solved');
    if(streak?.current)bits.push(`🔥 ${streak.current}-day streak`);else bits.push('Start your streak today');
    if(streak?.best>1)bits.push(`Best ${streak.best}`);
    if(solvers>0)bits.push(`${solvers} solved`);
    q('.tm-stats').textContent=bits.join('  ·  ');q('.tm-credit').textContent=credit||'';
  }
  return {show,ready,setInfo,get active(){return active;}};
}

