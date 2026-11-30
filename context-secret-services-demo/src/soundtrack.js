import './soundtrack.css';
const track=new Audio('/audio/evidence-of-rain.mp3');
track.preload='auto';track.loop=true;track.volume=0.4;
const toggle=document.createElement('button');
toggle.id='music-toggle';toggle.hidden=true;toggle.type='button';
document.body.append(toggle);
function sync(){const audible=!track.paused&&!track.muted;toggle.textContent=audible?'♫ On':'♫ Off';toggle.setAttribute('aria-label',audible?'Mute music':'Play music');toggle.setAttribute('aria-pressed',String(audible));}
toggle.onclick=()=>{if(track.paused){track.muted=false;track.play().then(sync).catch(sync);}else{track.muted=!track.muted;sync();}};
track.addEventListener('error',()=>{toggle.textContent='Music unavailable';toggle.disabled=true;toggle.setAttribute('aria-label','Music unavailable');});
// If the browser blocks autoplay (e.g. the game view opened without a fresh tap),
// start the music on the player's first interaction instead.
export function startSoundtrack(){toggle.hidden=false;sync();
// Dev builds stay silent while cases are being built (production is unaffected). To hear it locally: localStorage.setItem('css:devMusic','1').
if(import.meta.env?.DEV&&localStorage.getItem('css:devMusic')!=='1')return;
track.play().then(sync).catch(()=>{sync();const retry=()=>{window.removeEventListener('pointerdown',retry,true);window.removeEventListener('keydown',retry,true);if(track.paused&&!track.muted)track.play().then(sync).catch(sync);};window.addEventListener('pointerdown',retry,true);window.addEventListener('keydown',retry,true);});}

// A case may bring its own track (e.g. Case 5's Christmas music); call before startSoundtrack().
export function setSoundtrack(src){if(!src)return;const url=new URL(src,location.href).href;if(track.src===url)return;const was=!track.paused;track.src=src;track.load();if(was)track.play().then(sync).catch(sync);}

export function setMusicVolume(value){track.volume=Math.max(0,Math.min(1,value));track.muted=value===0;sync();}
export function getMusicVolume(){return track.muted?0:track.volume;}

export function isMusicEnabled(){return !track.muted && !track.paused && track.volume>0;}
export async function toggleMusic(){if(isMusicEnabled()){track.muted=true;sync();}else{track.muted=false;if(!track.volume)track.volume=.4;try{await track.play();}catch{}sync();}}
// Pause the music while evidence audio plays, then resume only if it was playing before.
let heldByEvidence=false;
export function holdMusic(on){if(on){if(!track.paused){track.pause();heldByEvidence=true;sync();}}else if(heldByEvidence){heldByEvidence=false;track.play().then(sync).catch(sync);}}
