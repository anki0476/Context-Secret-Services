import './case-cinematic.css';

// GTA-style loading slides: full-bleed art that slowly pans, and comic-panel
// splits with black gutters. Each panel crops into the artwork by scaling
// around a focal point (fx/fy) and drifting along dx/dy while it is on screen.
const SLIDES = [
  {tip:'Every photograph is a frame. Every frame leaves something out.',
   panels:[{src:'agency',alt:'Context Secret Services — the calico detective',fx:'50%',fy:'50%',s0:1.04,s1:1.12,dx:'-1.6%',dy:'0%'}]},
  {tip:'Walk up to objects to inspect them. Not every container holds evidence.',
   panels:[
    {src:'perspectives',alt:'A sealed box marked with a question mark',fx:'22%',fy:'82%',s0:1.75,s1:1.9,dx:'0%',dy:'-1.5%',clip:'polygon(0 0,57% 0,45% 100%,0 100%)',from:'left'},
    {src:'perspectives',alt:'Two investigators shining lights from above',fx:'56%',fy:'9%',s0:1.5,s1:1.62,dx:'0%',dy:'1.5%',clip:'polygon(58.4% 0,100% 0,100% 100%,46.4% 100%)',from:'right'}]},
  {tip:'Your case folder keeps every clue you file. Compare them before you decide.',
   panels:[{src:'missing-context',alt:'The context is missing',fx:'55%',fy:'50%',s0:1.14,s1:1.03,dx:'1.2%',dy:'0%'}]},
];
const HOLD = 4200;

// The same opening is used for pointer, keyboard, and photograph activation.
export function createCaseCinematic({app, reducedMotion, onStage}) {
  const panel = document.createElement('section');
  panel.id = 'case-cinematic';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Opening The Comeback Cake');
  panel.innerHTML = `<div class="cinema-art"></div><div class="cinema-shade" aria-hidden="true"></div>
    <div class="cinema-hud">
      <div class="cinema-hint"><img class="cinema-logo" src="/branding/logo-transparent.png" alt="Context Secret Services"><p class="cinema-tip" aria-live="polite"></p></div>
      <div class="cinema-load"><div class="cinema-pages" aria-hidden="true"></div><span class="cinema-status" role="status">Loading</span><span class="cinema-spinner" aria-hidden="true"></span><button class="cinema-skip" disabled>Continue</button></div>
    </div>`;
  const iris = document.createElement('div');
  iris.id = 'case-iris'; iris.hidden = true; iris.setAttribute('aria-hidden', 'true');
  iris.innerHTML = `<svg width="100%" height="100%"><defs><mask id="case-iris-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/><circle cx="50%" cy="50%" r="0" fill="black"/></mask></defs><rect width="100%" height="100%" fill="#090b0b" mask="url(#case-iris-mask)"/></svg>`;
  document.body.append(panel, iris);
  const hole = iris.querySelector('circle'), skip = panel.querySelector('.cinema-skip'), status = panel.querySelector('.cinema-status'), tip = panel.querySelector('.cinema-tip');
  const slides = SLIDES.map((def,i) => {
    const slide = document.createElement('div');slide.className='cinema-slide';
    const images = def.panels.map(p => {
      const frame=document.createElement('div');frame.className='cinema-panel'+(p.from?' from-'+p.from:'');
      if(p.clip)frame.style.clipPath=p.clip;
      const image=new Image();image.src=`/loading/${p.src}.jpg`;image.alt=p.alt;image.decoding='async';
      Object.entries({'--fx':p.fx,'--fy':p.fy,'--s0':p.s0,'--s1':p.s1,'--dx':p.dx,'--dy':p.dy}).forEach(([k,v])=>image.style.setProperty(k,v));
      frame.append(image);slide.append(frame);return image;
    });
    panel.querySelector('.cinema-art').append(slide);
    const dot=document.createElement('span');panel.querySelector('.cinema-pages').append(dot);
    return {slide,images,dot,tip:def.tip};
  });
  // Fetch immediately, but start the deadline only when the opening is requested.
  // Initial WebGL compilation can otherwise use up a background decode deadline.
  async function readyArtwork(){
    return (await Promise.all(slides.map(async s=>{
      let timer;
      try{
        await Promise.race([Promise.all(s.images.map(im=>im.complete&&im.naturalWidth?null:im.decode())),new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(Error('Artwork timeout')),15000);
        })]);
        return s;
      }catch{s.slide.remove();s.dot.remove();return null;}
      finally{clearTimeout(timer);}
    }))).filter(Boolean);
  }
  let running=false, ready=false, exitRequested=false, wake;
  const requestExit=()=>{if(ready){exitRequested=true;wake?.();}};
  skip.onclick=requestExit;
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();requestExit();}if(e.key==='Tab'){e.preventDefault();skip.focus();}});
  function showSlide(items,index){
    items.forEach((s,i)=>{s.slide.classList.toggle('current',i===index);s.dot.classList.toggle('current',i===index);s.slide.setAttribute('aria-hidden',String(i!==index));});
    panel.dataset.slide=String(index+1);tip.textContent=items[index]?.tip||'';
  }
  async function aperture(close){
    iris.hidden=false;
    if(reducedMotion()){
      hole.setAttribute('r','0');
      await iris.animate([{opacity:close?0:1},{opacity:close?1:0}],{duration:160,fill:'forwards'}).finished;
      iris.getAnimations().forEach(a=>a.cancel());
      if(!close)iris.hidden=true;
      return;
    }
    await new Promise(resolve=>{
      const start=performance.now();
      function frame(){
        const t=Math.min(1,Math.max(0,(performance.now()-start)/720));
        const e=t*t*(3-2*t), radius=Math.hypot(innerWidth,innerHeight)*.53;
        hole.setAttribute('r',String(radius*(close?1-e:e)));
        if(t<1)requestAnimationFrame(frame);else resolve();
      }frame();
    });
    if(!close)iris.hidden=true;
  }
  async function play(prepareScene,beforeReveal=()=>{},{fromCover=false}={}){
    if(running)return;running=true;ready=false;exitRequested=false;
    app.inert=true;document.body.classList.add('cinematic-active');
    panel.classList.toggle('cinema-reduced',reducedMotion());panel.classList.remove('is-ready');status.textContent='Loading';skip.disabled=true;
    let items=[],revealing=false;
    try{
      if(fromCover){iris.hidden=false;hole.setAttribute('r','0');}else await aperture(true); // over a plain cover, start shut
      panel.hidden=false;
      // Never sit on a black screen: give the artwork a moment, then open onto it (or onto the logo and "Loading"
      // if it's still on its way) and prepare the 3D room behind it. A slow phone used to wait here with the
      // iris shut until the art had decoded AND the room had rendered, which looked like a dead black screen.
      const artwork=readyArtwork().then(list=>{items=list;if(list.length&&!revealing)showSlide(list,0);return list;});
      await Promise.race([artwork,new Promise(r=>setTimeout(r,fromCover?8000:900))]); // as the loading screen, open onto a real slide
      await aperture(false);
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); // the opened panel paints before the heavy work
      onStage?.('cinematic-open');
      // The slideshow is the loading screen: the slides keep looping while the case loads (on a phone that's the
      // whole download, the room build and the shader warm-up), and the game starts once everything is ready.
      let failure=null;
      const prepared=Promise.resolve().then(prepareScene).catch(e=>{failure=e;}).then(()=>{ready=true;status.textContent='Ready';panel.classList.add('is-ready');skip.disabled=false;skip.focus();});
      let index=0;
      while(!exitRequested){
        await new Promise(resolve=>{const timer=setTimeout(done,items.length?HOLD:500);function done(){clearTimeout(timer);wake=null;resolve();}wake=done;});
        if(exitRequested)break;
        if(index+1>=items.length){if(ready)break;if(!items.length)continue;index=-1;}
        showSlide(items,++index);
      }
      await prepared;
      if(failure)throw failure;
      revealing=true;
      await aperture(true);
      beforeReveal();
      panel.hidden=true;
      await aperture(false);
    }finally{
      iris.hidden=true;panel.hidden=true;app.inert=false;document.body.classList.remove('cinematic-active');running=false;
    }
  }
  return {play,get active(){return running;}};
}
