import './chief-briefing.css';

// Beats come from the active case's story (short spoken lines that never give the answer away).
let chiefBriefing = [];

// The opening plays a short version (the case's chiefOpening topics, never the controls pages: those arrive as hints
// during play). The ? button replays the full briefing, controls included.
const CONTROLS = /^(how to move|tools and the finish|your tools|build your case)$/i;

export function createChiefGuide({reducedMotion, beats, opening}) {
  const pick = opening?.length ? beats.filter(b => opening.includes(b.topic)) : [];
  const short = pick.length ? pick : beats.filter(b => !CONTROLS.test(b.topic));
  chiefBriefing = short;
  const dialog=document.createElement('dialog');
  dialog.id='chief-guide';dialog.setAttribute('aria-labelledby','chief-name');
  dialog.innerHTML=`<div class="chief-dialogue"><img class="chief-portrait" src="/characters/chief-marlowe.png" alt="Chief Marlowe, a silver-grey cat in a teal coat, holding a case file" width="1200" height="1312"><section class="chief-box"><span class="chief-stack" aria-hidden="true"></span><div class="chief-tab"><h2 id="chief-name">Chief Marlowe</h2><span class="chief-role">Bureau Chief</span></div><header><div class="chief-topic"></div><span class="chief-page" role="img"></span></header><div class="chief-speech"><p class="chief-visible" aria-hidden="true"></p><p class="chief-readable" aria-live="polite" aria-atomic="true"></p></div><footer><button class="chief-skip">Skip briefing</button><div class="chief-nav"><button class="chief-back">Back</button><button class="chief-next">Continue</button></div></footer></section></div>`;
  const page=dialog.querySelector('.chief-page');
  document.body.append(dialog);
  const visible=dialog.querySelector('.chief-visible'),readable=dialog.querySelector('.chief-readable'),next=dialog.querySelector('.chief-next'),back=dialog.querySelector('.chief-back');
  let index=0,timer=0,typing=false,closing=false;
  function finishTyping(){clearInterval(timer);typing=false;visible.textContent=chiefBriefing[index].text;dialog.classList.add('typed');}
  function render(){
    clearInterval(timer);const beat=chiefBriefing[index];
    dialog.querySelector('.chief-topic').textContent=beat.topic;
    page.setAttribute('aria-label',`Part ${index+1} of ${chiefBriefing.length}`);[...page.children].forEach((d,i)=>{d.className=i<index?'done':i===index?'now':'';});dialog.classList.remove('typed');
    back.disabled=index===0;next.textContent=index===chiefBriefing.length-1?'Begin investigation':'Continue';
    readable.textContent=beat.text;visible.textContent='';typing=!reducedMotion();
    if(!typing){finishTyping();return;}
    let length=0;timer=setInterval(()=>{length+=2;visible.textContent=beat.text.slice(0,length);if(length>=beat.text.length)finishTyping();},24);
  }
  async function close(){
    if(closing||!dialog.open)return;closing=true;finishTyping();
    if(!reducedMotion())await dialog.querySelector('.chief-dialogue').animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(35px)'}],{duration:250,easing:'ease-in',fill:'forwards'}).finished;
    dialog.close();
  }
  function advance(){if(typing){finishTyping();return;}if(index<chiefBriefing.length-1){index++;render();}else close();}
  next.onclick=advance;
  back.onclick=()=>{if(index>0){index--;render();}};
  dialog.querySelector('.chief-skip').onclick=close;
  visible.onclick=finishTyping;
  dialog.addEventListener('cancel',event=>{event.preventDefault();event.stopPropagation();close();});
  dialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();advance();}else if(event.key==='ArrowLeft'&&index>0){event.preventDefault();index--;render();}});
  dialog.addEventListener('close',()=>{clearInterval(timer);typing=false;document.body.classList.remove('chief-speaking');document.getElementById('help')?.focus();});
  return {show({full=false}={}){
    if(dialog.open)return;chiefBriefing=full?beats:short;page.innerHTML=chiefBriefing.map(()=>'<i></i>').join('');index=0;closing=false;dialog.querySelector('.chief-dialogue').getAnimations().forEach(animation=>animation.cancel());
    document.body.classList.add('chief-speaking');dialog.showModal();render();next.focus();
    if(!reducedMotion())dialog.querySelector('.chief-dialogue').animate([{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.22,.8,.22,1)'});
  }};
}
