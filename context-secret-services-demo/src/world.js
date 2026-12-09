import {nearbyObjects,LENS_DURATION,lensVisible,objects as caseObjects} from './exploration.js';
import {createPOVCamera} from './pov-camera.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {characterAnimation, setLookTarget} from './character-animation.js';
import {createLocomotion} from './locomotion.js';
import * as THREE from 'three';
import './phone-shading.js'; // phone tiers: lighter lighting maths, patched in before any shader compiles
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fitTextures,MAX_PIXEL_RATIO,QUALITY,modelUrl} from './device-tier.js';
import {applyLod} from './lod.js';
import {indexDownRays} from './environment/down-rays.js';
import {fadingMaterials} from './environment/kit.js';
import {mergeFigures} from './characters/merge-figures.js';
import {moveOnTerrace,cameraRelativeMovement,WALK_BOUNDS,canStand,onStreet} from './movement.js';
import {createCalicoDetective} from './characters/calico-detective.js';
import {createHostCEO} from './characters/host-ceo.js';
import {applyHostLook} from './characters/npc-recolor.js';
import {autoRig} from './characters/auto-rig.js';
import {createClueBeacons,createWalkMarker} from './environment/clue-beacons.js';
import {findPath} from './pathfinding.js';
import {createAmbient} from './environment/ambient.js';
import {sfx} from './sfx.js';
import {npcInstance} from './characters/npc-models.js';
import {createPost} from './post.js';

const C={stone:0x737ac3,tile:0xe9d5f2,wall:0xbfc6f5,teal:0x108d9c,dark:0x254b54,wood:0xa97350,cream:0xffe8b5,pink:0xf297a1,green:0x329b52,lightgreen:0x99d946,gold:0xe6b66b};
export function createWorld(canvas,{caseDef,onReady,onSelect,onTransitionEnd,onViewChange,onContextLost,reducedMotion=()=>false}){
 // Quality follows the device tier (device-tier.js); performance also comes from not wasting work (frame budget below).
 // Stills read the canvas right after rendering, so the drawing buffer isn't preserved (that costs every frame).
 const renderer=new THREE.WebGLRenderer({canvas,antialias:QUALITY.antialias,alpha:true,powerPreference:'high-performance'});
 // A phone can drop the GPU context when memory runs out: stop drawing into a dead context and let the game
 // restart in the safe tier, instead of sitting on a black canvas.
 // A see-through double-sided material is drawn twice by three.js (back faces, then front), and each pass
 // flips its side and re-derives its shader: every frame, per mesh. Here those are flat signs, labels, rings and
 // decals, where the two passes look the same, so they draw once. Checked again whenever models arrive.
 function singlePass(){scene.traverse(o=>{const m=o.material;if(!m)return;for(const x of Array.isArray(m)?m:[m])if(x.side===THREE.DoubleSide)x.forceSinglePass=true;});}
 addEventListener('css:scene-changed',()=>{pausedDirty=true;singlePass();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();sleep();onContextLost?.();},false);
 const FULL=Math.min(devicePixelRatio,MAX_PIXEL_RATIO);let drs=1;renderer.setPixelRatio(FULL);renderer.shadowMap.enabled=QUALITY.shadows;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 if(QUALITY.anisotropy&&new URLSearchParams(location.search).get('super')!=='0')THREE.Texture.DEFAULT_ANISOTROPY=Math.min(QUALITY.anisotropy,renderer.capabilities.getMaxAnisotropy()); // PC: textures stay sharp on floors and walls seen at a slant
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true; // shadows are refreshed on a budget, not blindly every frame
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.91;
 const scene=new THREE.Scene();
 const pmrem=new THREE.PMREMGenerator(renderer),roomEnv=new RoomEnvironment(),environment=pmrem.fromScene(roomEnv,.04);scene.environment=environment.texture;scene.environmentIntensity=.18;roomEnv.dispose();pmrem.dispose();
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);const controls=new OrbitControls(camera,canvas);controls.enabled=false;controls.enableDamping=true;controls.dampingFactor=.07;controls.enablePan=false;controls.minDistance=10;controls.maxDistance=26;controls.minPolarAngle=.32;controls.maxPolarAngle=1.18;controls.target.set(0,1,0);
 const mats=new Map();function material(color,extra={}){const key=String(color)+JSON.stringify(extra);if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:.83,metalness:0,...extra}));return mats.get(key);}
 function mesh(geo,color,parent=scene,extra){const m=new THREE.Mesh(geo,typeof color==='object'?color:material(color,extra));m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function box(w,h,d,color,x,y,z,parent=scene,r=.05){const m=mesh(new RoundedBoxGeometry(w,h,d,QUALITY.bevel>1?4:2,Math.min(r,w/3,h/3,d/3)),color,parent);m.position.set(x,y,z);return m;}
 function cyl(rt,rb,h,color,x,y,z,parent=scene,n=16){const m=mesh(new THREE.CylinderGeometry(rt,rb,h,n),color,parent);m.position.set(x,y,z);return m;}
 function ball(r,color,x,y,z,parent=scene,detail=1){const m=mesh(new THREE.IcosahedronGeometry(r,detail),color,parent);m.position.set(x,y,z);return m;}
 function group(x,y,z,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
 function bar(a,b,r,color,parent=scene){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),m=cyl(r,r,av.distanceTo(bv),color,0,0,0,parent,8);m.position.copy(av.clone().add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bv.sub(av).normalize());return m;}
 function textPlane(text,w,h,{bg='#fce6bc',fg='#365b58',size=60,font='bold',border=false}={},parent=scene){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);if(border){ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(20,20,c.width-40,c.height-40);}ctx.fillStyle=fg;ctx.font=`${font} ${size}px Georgia`;ctx.textAlign='center';ctx.textBaseline='middle';const lines=text.split('\n');lines.forEach((l,i)=>ctx.fillText(l,512,c.height/2+(i-(lines.length-1)/2)*size*1.3,940));const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:texture,roughness:.85,side:THREE.DoubleSide}),parent);return m;}

 // The active case builds its own diorama (see src/cases/<case>/environment.js).
 const {PLACES,DETECTIVE_START,CLUE_TARGETS,CAMERAS}=caseDef.layout;const CHARACTER_SCALE=caseDef.layout.CHARACTER_SCALE??1;const buildTimes={},_bt=performance.now();const env=caseDef.buildEnvironment(scene,renderer);buildTimes.envMs=Math.round(performance.now()-_bt);scene.traverse(o=>{if(o.isLight&&o.castShadow){if(!QUALITY.shadows)o.castShadow=false;else if(o.shadow.mapSize.x>QUALITY.shadowMap)o.shadow.mapSize.set(QUALITY.shadowMap,QUALITY.shadowMap);}});const ambient=caseDef.ambient?createAmbient(scene,caseDef.ambient):null;const post=createPost(renderer,scene,camera);let postOn=Boolean(post),playSince=0;/* ambient occlusion on computers (post.js) */let inBuilding=null;
 // Stylized, deliberately non-photoreal characters with readable silhouettes.
 function person(x,z,kind){const g=group(x,.08,z);const detective=kind==='detective',skin=detective?0xbc815c:0xe5b593,coat=detective?0x214f59:0x27363b;
  for(const s of [-1,1]){box(.24,.65,.28,0x384652,s*.19,.5,0,g,.06);box(.32,.2,.49,detective?0xf0d6ae:0x28383d,s*.19,.17,.1,g,.07);}
  const torso=box(.9,.9,.5,coat,0,1.2,0,g,.16);box(.28,.52,.05,detective?0xe7a667:0x303d3e,0,1.46,.28,g);for(const s of [-1,1]){const lapel=box(.17,.42,.05,detective?0x306873:0x405052,s*.22,1.4,.29,g);lapel.rotation.z=s*.3;const arm=box(.25,.78,.27,coat,s*.54,1.18,0,g,.09);arm.rotation.z=s*.12;ball(.14,skin,s*.58,.79,.02,g);}
  const head=ball(.46,skin,0,1.98,0,g,2);head.scale.set(.91,1.07,.88);ball(.105,skin,-.43,1.98,0,g);ball(.105,skin,.43,1.98,0,g);ball(.085,skin,0,1.94,.4,g);
  for(const s of [-1,1]){ball(.043,0x243938,s*.17,2.04,.37,g,2);const brow=box(.19,.045,.05,detective?0x3b3030:0x737975,s*.17,2.17,.36,g,.01);brow.rotation.z=s*-.1;}
  const mouth=box(.14,.025,.03,0x84564a,0,1.8,.38,g,.01);for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(detective?.22:.17,detective?0x3b3030:0xbac0b9,Math.cos(a)*.28,2.28+(i%3)*.025,Math.sin(a)*.21,g,1);}ball(detective?.25:.23,detective?0x3b3030:0xcbd0c3,0,2.36,-.04,g,1);
  if(detective){bar([-.36,1.65,.3],[.4,.83,.31],.045,0xb88757,g);box(.39,.37,.17,0xba8859,.37,.85,.35,g,.08);box(.1,.11,.03,C.gold,.37,.9,.45,g);for(const yy of [1.1,1.35])for(const xx of [-.16,.16])ball(.035,C.gold,xx,yy,.28,g);}
  return g;
 }
 const host=person(PLACES.host.x,PLACES.host.z,'host');host.rotation.y=PLACES.host.rotation;const detective=group(DETECTIVE_START.x,.08,DETECTIVE_START.z);detective.rotation.y=DETECTIVE_START.rotation;
 const movingParts=detective.children.filter(m=>m.geometry?.parameters?.height===.78||m.geometry?.parameters?.height===.65);
 const limbRest=movingParts.map(m=>m.rotation.x);
 let characterMotion=null,hostMotion=null,riggedDetective=false;
 const locomotion=createLocomotion();let inspectingUntil=0,inspectionTarget=null;
 const loader=new GLTFLoader();
 // The calico detective is built procedurally from the reference turnaround (no model download).
 const calico=createCalicoDetective();detective.clear();detective.add(calico.object);detective.traverse(o=>{if(o.isMesh){o.castShadow=true;}});characterMotion=calico.motion;riggedDetective=true;
 // Drop-in: if an externally made cat exists at /models/calico-detective.glb (facing +Z),
 // use it instead, scaled to the cat's in-world height (2.55 units). Its Idle/Walk/Inspect
 // clips drive it when present; otherwise a gentle procedural idle keeps it alive.
 loader.loadAsync(modelUrl('/models/calico-detective.glb')).then(g=>fitTextures(g.scene).then(()=>g)).then(gltf=>{
  const m=gltf.scene;m.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(m),h=box.max.y-box.min.y;if(!(h>0.01))return;
  const k=2.55/h;m.scale.multiplyScalar(k);m.position.y-=box.min.y*k;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  detective.clear();detective.add(m);
  characterMotion=gltf.animations.length?characterAnimation(gltf):{update(dt,_s,o={}){m.userData.t=(m.userData.t||0)+dt;const w=Math.min(1,(o.worldSpeed||0)/1.2);m.position.y=-box.min.y*k+(o.reducedMotion?0:Math.abs(Math.sin(m.userData.t*9))*0.05*w);m.rotation.z=o.reducedMotion?0:Math.sin(m.userData.t*9)*0.04*w;},inspect(){},reset(){}};
 }).catch(()=>{});
 // The returning CEO, built procedurally to match the cat and the diorama.
 const ceo=(caseDef.createHost||createHostCEO)();host.clear();host.add(ceo.object);hostMotion=ceo.motion;
 // A case can swap its host for a sculpted model (layout.HOST_MODEL), sized to the procedural host's height.
 // Unrigged models get a gentle breathing sway instead of skeletal animation.
 if(caseDef.layout.HOST_NPC){const hb=new THREE.Box3().setFromObject(ceo.object);npcInstance(caseDef.layout.HOST_NPC,(hb.max.y-hb.min.y)||2.35).then(inst=>{if(!inst)return;host.clear();host.add(inst.object);pausedDirty=true;const keep=hostMotion;hostMotion={update:(dt,s,o)=>inst.motion.update(dt,s,o),inspect(){},reset(){}};}).catch(()=>{});}
 if(caseDef.layout.HOST_MODEL){const hb=new THREE.Box3().setFromObject(ceo.object),targetH=hb.max.y-hb.min.y;loader.loadAsync(modelUrl(caseDef.layout.HOST_MODEL)).then(g=>fitTextures(g.scene).then(()=>g)).then(g=>{const m=g.scene;m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),h=b.max.y-b.min.y;if(!(h>0.01))return;const k=(caseDef.layout.HOST_HEIGHT||targetH||2.4)/h;m.scale.multiplyScalar(k);m.position.y-=b.min.y*k;
  m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.metalness=0;o.material.roughness=Math.max(0.6,o.material.roughness??0.8);o.material.needsUpdate=true;if(caseDef.layout.HOST_LOOK)applyHostLook(o,caseDef.layout.HOST_LOOK);}}}); /* the case's own colours for its host (layout.HOST_LOOK) */
  const pivot=new THREE.Group();pivot.add(m);host.clear();host.add(pivot);let t=0;
  const rig=!g.animations.length&&caseDef.layout.HOST_RIG?autoRig(m):null; /* an unrigged host the case wants alive gets a small skeleton (auto-rig.js) */
  hostMotion=g.animations.length?characterAnimation(g):rig?characterAnimation({scene:m,animations:rig}):{update(dt,_s,o={}){t+=Math.min(dt,0.1);if(o.reducedMotion){pivot.scale.set(1,1,1);pivot.rotation.set(0,0,0);return;}const br=Math.sin(t*1.6)*0.006;pivot.scale.set(1+br*0.5,1+br,1+br*0.5);pivot.rotation.z=Math.sin(t*0.5)*0.012;pivot.rotation.y=Math.sin(t*0.33)*0.05;},inspect(){},reset(){}};
 }).catch(()=>{});}
 // Each case can size its characters to its own architecture (layout.CHARACTER_SCALE).
 detective.scale.setScalar(CHARACTER_SCALE);host.scale.setScalar(CHARACTER_SCALE);
 // Photo moments: the case may hide its on-site character (e.g. when they are the masked figure in the photo).
 function photoMoment(on){env.setPhotoMoment?.(on);ambient?.setVisible(!on);if(caseDef.layout.HIDE_HOST_IN_PHOTO)host.visible=!on;}
 const assetsReady=Promise.resolve();
 const input={x:0,y:0};let lastFrame=performance.now(),stride=0;
 function setMovement(x,y){input.x=x;input.y=y;if((x||y)&&walk){walk=null;walkMarker.hide();}}
 const containers=env.containers;
 function nudgeContainer(id){const c=containers[id];if(c&&!c.opening&&!c.opened)c.pulse=0;}
 function openContainer(id){const c=containers[id];if(!c)return Promise.resolve();if(c.opened)return Promise.resolve();if(c.promise)return c.promise;c.pulse=null;c.opening=0;c.promise=new Promise(resolve=>c.resolve=resolve);return c.promise;}
 function resetContainers(){for(const c of Object.values(containers)){c.resolve?.(false);c.resolve=null;c.promise=null;c.opening=null;c.opened=false;c.pulse=null;c.lid.rotation.x=c.closed;}}
 function updateContainers(dt){for(const c of Object.values(containers)){if(c.opening!=null){c.opening+=dt;const t=Math.min(1,c.opening/(reducedMotion()?.05:.95)),e=1-Math.pow(1-t,3);c.lid.rotation.x=THREE.MathUtils.lerp(c.closed,c.open,e);if(t===1){c.opening=null;c.opened=true;c.resolve?.(true);c.resolve=null;}}else if(c.pulse!=null){c.pulse+=dt;const t=Math.min(1,c.pulse/.22);c.lid.rotation.x=c.closed-Math.sin(t*Math.PI)*(reducedMotion()?0:.065);if(t===1)c.pulse=null;}}}

 // Lens beacons stand on the surface the clue itself rests on (table top, shelf, bench or floor), found with a ray down
 // from the clue's own spot, so each glow marks that clue and not the floor or the street in front of it.
 // CLUE_TARGETS is the fallback for a clue with no object.
 const lensRay=new THREE.Raycaster(),restingOn=(x,y,z)=>{lensRay.set(new THREE.Vector3(x,y+.15,z),_lensDown);lensRay.far=y+.4;const hit=env?.root&&lensRay.intersectObject(env.root,true).find(h=>h.object.visible&&h.object.isMesh&&h.face&&h.face.normal.y>.3);return hit?hit.point.y:.08;},_lensDown=new THREE.Vector3(0,-1,0);
 const targets=Object.fromEntries(Object.entries(CLUE_TARGETS).map(([id,p])=>{const o=caseObjects.find(o=>o.clue===id&&Number.isFinite(o.x));const x=o?o.x:p[0],z=o?o.z:p[2];return [id,new THREE.Vector3(x,restingOn(x,o?o.y:p[1],z),z)];}));
 let lensUntil=0;const beacons=createClueBeacons(scene,targets,LENS_DURATION);const walkMarker=createWalkMarker(scene);
 const nearRing=mesh(new THREE.TorusGeometry(.45,.018,6,40),new THREE.MeshBasicMaterial({color:0xfff0cc,transparent:true,opacity:.7,depthWrite:false}));nearRing.rotation.x=-Math.PI/2;nearRing.visible=false;
 function projectPoint(x,y,z){const p=new THREE.Vector3(x,y,z).project(camera);return {x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height,visible:p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1};}
 function nearTarget(item){nearRing.visible=Boolean(item)&&!paused&&state==='investigate';if(item){nearRing.position.set(item.fallback?detective.position.x:item.x,.14,item.fallback?detective.position.z:item.z);}}
 const photoPos=new THREE.Vector3(...CAMERAS.photo.pos),photoTarget=new THREE.Vector3(...CAMERAS.photo.target),homePos=new THREE.Vector3(...CAMERAS.home.pos),homeTarget=new THREE.Vector3(...CAMERAS.home.target);
 const PHOTO_ASPECT=1.55,revealPos=CAMERAS.reveal?new THREE.Vector3(...CAMERAS.reveal.pos):(()=>{const back=photoPos.clone().sub(photoTarget).normalize();return photoPos.clone().addScaledVector(back,5.4).add(new THREE.Vector3(-.6,2.3,0));})();let revealT=0;
 const photoCam=new THREE.PerspectiveCamera(38,PHOTO_ASPECT,.1,100);photoCam.position.copy(photoPos);photoCam.lookAt(photoTarget);photoCam.updateMatrixWorld();
 function setReveal(t){revealT=Math.max(0,Math.min(1,t));if(state!=='photo'||transition)return;const e=revealT*revealT*(3-2*revealT);camera.position.lerpVectors(photoPos,revealPos,e);controls.target.copy(photoTarget);camera.lookAt(photoTarget);camera.fov=38+14*e;camera.zoom=THREE.MathUtils.lerp(Math.max(1,camera.aspect/PHOTO_ASPECT),1,e);camera.updateProjectionMatrix();}
 function frameQuad(){const d=photoPos.distanceTo(photoTarget),hh=Math.tan(THREE.MathUtils.degToRad(19))*d,hw=hh*PHOTO_ASPECT;return [[-hw,hh],[hw,hh],[hw,-hh],[-hw,-hh]].map(([x,y])=>{const w=new THREE.Vector3(x,y,-d).applyMatrix4(photoCam.matrixWorld).project(camera);return {x:(w.x*.5+.5)*width,y:(-.5*w.y+.5)*height};});}
 camera.position.copy(photoPos);camera.lookAt(photoTarget);let paused=false;let state='intro',transition=null,raf,ready=false;let width=1,height=1,photoURL=null,walk=null;const clock=new THREE.Clock();
 const pov=createPOVCamera({camera,controls,detective,canvas,reducedMotion,eyeScale:CHARACTER_SCALE,onChange:onViewChange,enabled:()=>state==='investigate'&&!paused&&!transition});
 // The canvas size comes from a ResizeObserver: reading clientWidth every frame forced the browser to lay out the
 // page each frame (the HUD changes it constantly), ~5% of a phone's frame.
 let cssW=canvas.clientWidth,cssH=canvas.clientHeight;const sizeWatch=new ResizeObserver(e=>{const r=e[e.length-1].contentRect;cssW=r.width;cssH=r.height;});sizeWatch.observe(canvas);
 function resize(w=cssW,h=cssH){if(w<1||h<1)return;const nw=Math.round(w),nh=Math.round(h);if(width!==nw||height!==nh){width=nw;height=nh;pausedDirty=true;renderer.setSize(width,height,false);camera.aspect=width/height;if(!pov.active&&!pov.transitioning)camera.zoom=(state==='intro'||state==='photo')?Math.max(1,camera.aspect/1.55):(camera.aspect>2?1.18:1);camera.updateProjectionMatrix();}}
 function renderOverview(w,h){resize(w,h);camera.position.copy(homePos);camera.lookAt(homeTarget);camera.zoom=.92;camera.updateProjectionMatrix();renderer.render(scene,camera);const image=canvas.toDataURL('image/jpeg',.82);camera.zoom=1;camera.updateProjectionMatrix();return image;}
 // A scripted still for case scenes (reenactments, comparisons). Restores the live view afterwards.
 function renderView({pos,target,fov=40,w=930,h=600,photo=false,hideCat=true,hideHost=false,setup}){const p0=camera.position.clone(),q0=camera.quaternion.clone(),f0=camera.fov,z0=camera.zoom,vis=detective.visible,hostVis=host.visible,ambVis=ambient?ambient.root.visible:false;if(ambient)ambient.root.visible=false;if(hideHost)host.visible=false;resize(w,h);if(photo)photoMoment(true);setup?.(true);if(hideCat)detective.visible=false;camera.fov=fov;camera.zoom=1;camera.position.set(...pos);camera.lookAt(new THREE.Vector3(...target));camera.updateProjectionMatrix();renderer.render(scene,camera);const url=canvas.toDataURL('image/jpeg',.88);setup?.(false);if(photo&&state!=='photo')photoMoment(false);detective.visible=vis;host.visible=hostVis;if(ambient)ambient.root.visible=ambVis;camera.position.copy(p0);camera.quaternion.copy(q0);camera.fov=f0;camera.zoom=z0;camera.updateProjectionMatrix();resize();return url;}
 // Result-card stills: rendered at the card's own aspect, then the live camera/scene is put back.
 function snapshot(kind,w,h){const pos=camera.position.clone(),q=camera.quaternion.clone(),fov=camera.fov,zoom=camera.zoom,vis=detective.visible;resize(w,h);if(kind==='photo'){photoMoment(true);detective.visible=false;camera.fov=47;camera.zoom=1;camera.position.copy(photoPos);camera.lookAt(photoTarget);}else{env.setCutaway?.(true);camera.fov=38;camera.zoom=1.32;camera.position.copy(homePos);camera.lookAt(homeTarget);}camera.updateProjectionMatrix();renderer.render(scene,camera);const url=canvas.toDataURL('image/jpeg',.86);if(kind==='photo'&&state!=='photo')photoMoment(false);if(kind!=='photo')env.setCutaway?.(false);detective.visible=vis;camera.position.copy(pos);camera.quaternion.copy(q);camera.fov=fov;camera.zoom=zoom;camera.updateProjectionMatrix();resize();return url;}
 function renderPhoto(w,h){photoMoment(true);resize(w,h);camera.position.copy(photoPos);camera.lookAt(photoTarget);renderer.render(scene,camera);photoURL=canvas.toDataURL('image/png');return photoURL;}
 function animateCamera(pos,target,seconds=1.6,done){transition={start:performance.now(),duration:reducedMotion()?50:seconds*1000,from:camera.position.clone(),to:pos.clone(),fromTarget:controls.target.clone(),toTarget:target.clone(),fromFov:camera.fov,fromZoom:camera.zoom,toZoom:state==='photo'?Math.max(1,camera.aspect/1.55):1,done};controls.enabled=false;}
 function start({instant=false}={}){photoMoment(false);if(instant){state='investigate';transition=null;detective.visible=true;camera.position.copy(homePos);controls.target.copy(homeTarget);camera.lookAt(homeTarget);controls.enabled=true;resize();renderer.render(scene,camera);return;}state='opening';controls.target.copy(photoTarget);detective.visible=true;animateCamera(homePos,homeTarget,2.3,()=>{state='investigate';controls.enabled=true;onTransitionEnd?.();});}
 function returnPhoto(){if(pov.transitioning)return;photoMoment(true);pov.release();walk=null;walkMarker.hide();state='photo';revealT=0;detective.visible=false;animateCamera(photoPos,photoTarget,1.15);}
 function resume(){photoMoment(false);state='investigate';if(pov.active){transition=null;pov.request(true,{restore:true});}else{detective.visible=true;animateCamera(homePos,homeTarget,1.15,()=>{controls.enabled=true;});}}
 function home(){if(state!=='investigate')return;animateCamera(homePos,homeTarget,1,()=>{controls.enabled=true;});}
 function rotate(direction){if(state!=='investigate')return;const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),direction*.35);animateCamera(offset.add(controls.target),controls.target,.5,()=>{controls.enabled=true;});}
 const ray=new THREE.Raycaster(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-.08),ndc=new THREE.Vector2();
 function pickGround(clientX,clientY){const r=canvas.getBoundingClientRect();ndc.set((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);const hit=new THREE.Vector3();if(STAIRWAYS.length&&env?.root){for(const h of ray.intersectObject(env.root,true)){if(!h.object.isMesh||unclimbable(h.object)||isPerson(h.object))continue;if(h.point.y<.15)break;if(h.face&&h.face.normal.y>.5&&STAIRWAYS.some(s=>inRect(h.point,s.upper)||inRect(h.point,s.flight)))return {x:h.point.x,z:h.point.z};}} // a tap on the stairs or up top (railings and all): the first floor-like surface it reaches there, not the ground below
 return ray.ray.intersectPlane(groundPlane,hit)?{x:hit.x,z:hit.z}:null;}
 // Stairways (cases that have one): the route finder knows only the floor, so a route that starts or ends up top goes
 // by the stairs: to the foot, up to the landing, then on (or the reverse). The climbing itself is climbMove's.
 const STAIRWAYS=caseDef.layout.STAIRWAYS||[],inRect=(p,[x0,x1,z0,z1])=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1;
 function stairRoute(start,goal){
  for(const s of STAIRWAYS){
   const goalUp=inRect(goal,s.upper),goalOn=inRect(goal,s.flight),onFlight=inRect(start,s.flight),startUp=climbY>.3&&!onFlight;
   if(!goalUp&&!goalOn&&!startUp&&!(onFlight&&climbY>.05))continue;
   if(startUp||onFlight){ // coming from up top (or partway up the stairs)
    if(goalUp)return startUp?[goal]:[s.top,goal];
    if(goalOn)return [goal];
    const rest=findPath(s.foot,goal);return rest&&[...(startUp?[s.top]:[]),s.foot,...rest];
   }
   const toFoot=Math.hypot(start.x-s.foot.x,start.z-s.foot.z)<.1?[]:findPath(start,s.foot);if(!toFoot)return null;
   return goalOn?[...toFoot,goal]:[...toFoot,s.top,goal];
  }
  return undefined;
 }
 function walkTo(x,z,onArrive){if(state!=='investigate'||pov.active||paused)return null;const start={x:detective.position.x,z:detective.position.z},stair=stairRoute(start,{x,z});const path=stair===undefined?findPath(start,{x,z}):stair;if(!path)return null;const end=path[path.length-1];walk={points:path.map(p=>({x:p.x,z:p.z})),onArrive};walkMarker.show(end.x,end.z,stair?Math.max(0,surfaceAt(end.x,end.z,true)-.08):0);return path;}
 function visit(id){const p=targets[id];if(!p||state!=='investigate')return;const end=new THREE.Vector3(p.x+(p.x>0?-.85:.85),.08,p.z+.7);walk={from:detective.position.clone(),to:end,start:performance.now()};}
 function project(id){const p=targets[id].clone().project(camera);return {x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height,visible:p.z<1&&Math.abs(p.x)<.95&&Math.abs(p.y)<.83};}
 // Frame budget, as console and mobile games do it:
 //  - dynamic resolution, only where it helps: while frames run slow the 3D view renders fewer pixels (never under
 //    80%), and every step down is a test. If the frames don't get faster, the pixels weren't the bottleneck (the
 //    processor is: draw calls, scripts), so full resolution comes straight back and the test isn't repeated for a
 //    while. Phones used to sink to 60% of their pixels for nothing. Back to full as soon as there's headroom.
 //    The UI and all stills stay full resolution.
 //  - shadow caching: shadow maps re-render at 30 Hz while the scene moves and almost never while it's still.
 let frameNo=0,ema=16.7,cpu=0,slowFor=0,fastFor=0,probe=null,lowerAfter=0,backoff=20000,asleep=false,hiddenSlept=false,lastTick=performance.now(),lastShadow=0,worst=0,pausedDirty=true;
 // PC sharpness: a graphics card with room to spare renders more pixels than the screen has (up to 2x, shrunk to fit:
 // cleaner edges, finer textures), the way PC games offer supersampling. Judged from the GPU's own timings (timer
 // queries), since at a steady 60 fps the frame time can't show the headroom. Pulled back as soon as it gets busy;
 // a card without headroom (or without timer queries) stays exactly as before.
 const SUPER=QUALITY.supersample&&new URLSearchParams(location.search).get('super')!=='0'?Math.max(FULL,Math.min(QUALITY.supersample,devicePixelRatio*1.6)):FULL,gl=renderer.getContext(),timer=SUPER>FULL+0.01?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null;
 let boost=1,gpuMs=0,gpuN=0,boostAt=0;const gpuQ=[];
 function gpuBegin(){if(!timer||frameNo%3||gpuQ.length>4||state!=='investigate')return null;const q=gl.createQuery();gl.beginQuery(timer.TIME_ELAPSED_EXT,q);return q;}
 function gpuEnd(q){if(!q)return;gl.endQuery(timer.TIME_ELAPSED_EXT);gpuQ.push({q,pr:renderer.getPixelRatio()});}
 function gpuPoll(){while(gpuQ.length){const {q,pr}=gpuQ[0];if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break;gpuQ.shift();if(!gl.getParameter(timer.GPU_DISJOINT_EXT)&&Math.abs(pr-renderer.getPixelRatio())<0.01){const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gpuMs=gpuN?gpuMs+(v-gpuMs)*0.15:v;gpuN++;}gl.deleteQuery(q);}}
 function setBoost(b,now){b=Math.min(SUPER/FULL,Math.max(1,b));boostAt=now+700;gpuN=0;if(Math.abs(b-boost)<0.005)return;boost=b;renderer.setPixelRatio(FULL*drs*boost);width=0;}
 function supersample(now){gpuPoll();if(drs<1||gpuN<8||now<boostAt)return;const pr=FULL*boost;
  if(gpuMs>12.5&&boost>1)setBoost((pr-0.2)/FULL,now);
  else if(pr<SUPER-0.005&&ema<17.5){const next=Math.min(SUPER,pr+0.15);if(gpuMs*(next/pr)**2<10)setBoost(next/FULL,now);}}
 function setScale(k){k=Math.min(1,Math.max(QUALITY.drsFloor,k));if(Math.abs(k-drs)<0.01)return;drs=k;renderer.setPixelRatio(FULL*drs*boost);width=0;}
 function budget(now){const raw=now-lastTick,ms=Math.min(100,raw);lastTick=now;frameNo++;if(frameNo%120===1)singlePass();if(!paused)worst=Math.max(worst,raw);
  // shadow maps refresh on a clock (30 Hz desktop, 12 Hz phones), not every frame; a paused scene renders once (tick)
  if(!paused&&now-lastShadow>=1000/QUALITY.shadowHz){renderer.shadowMap.needsUpdate=true;lastShadow=now;}
  if(paused||state!=='investigate'||document.hidden){slowFor=fastFor=0;playSince=0;if(probe){probe.at=now;probe.sum=probe.n=0;}return;}
  if(!playSince)playSince=now;ema+=(ms-ema)*0.1;
  if(timer){if(ema>21&&boost>1){setBoost(1,now);ema=17;slowFor=0;return;}supersample(now);} // supersampling goes before any drop below the screen's own resolution
  if(probe){const age=now-probe.at;if(age>300){probe.sum+=ms;probe.n++;}if(age<1500)return; // judge a step down on the frames after it
   const after=probe.sum/Math.max(1,probe.n);
   if(after>probe.before*0.94){setScale(probe.from);lowerAfter=now+backoff;backoff=Math.min(backoff*2,160000);}else{backoff=20000;}
   ema=after;probe=null;slowFor=fastFor=0;return;}
  if(ema>21){slowFor+=ms;fastFor=0;if(postOn&&slowFor>1500&&now-playSince>5000){postOn=false;slowFor=0;ema=17;pausedDirty=true;} /* ambient occlusion goes before any drop in resolution, for the rest of the session */ else if(slowFor>800&&drs>QUALITY.drsFloor+0.005&&now>lowerAfter){probe={from:drs,before:ema,at:now,sum:0,n:0};setScale(drs-0.1);slowFor=0;}}
  else if(ema<17.5){fastFor+=ms;slowFor=0;if(fastFor>2500&&drs<1&&ema*((drs+0.05)/drs)**2<19){setScale(drs+0.05);fastFor=0;}} // climb only if the bigger frame should still fit
  else{slowFor=fastFor=0;}}
 function fullRes(fn){return(...a)=>{const pr=renderer.getPixelRatio(),k=Math.abs(pr-FULL)>0.001;if(k){renderer.setPixelRatio(FULL);width=0;}renderer.shadowMap.needsUpdate=true;try{return fn(...a);}finally{if(k){renderer.setPixelRatio(pr);width=0;}renderer.shadowMap.needsUpdate=true;}};}
 // Climbing: when the cat walks into something low (a crate, a step, a bench), it checks the real surface ahead
 // with a downward ray and hops up onto it; off the far side it drops back down. Walls and tall furniture still
 // block. People are never climbable.
 const STEP=.55,downRay=new THREE.Raycaster(),_down=new THREE.Vector3(0,-1,0),_from=new THREE.Vector3();let climbY=0,climbVis=0;
 const isPerson=o=>{for(let n=o;n;n=n.parent){if(n.userData?.rig||n.isSkinnedMesh||n===detective||n===host)return true;}return false;};
 // Hidden things (a lifted roof, a closed group) and anything a case marks noClimb (a roof that stays on in the cat's
 // own view) are not surfaces: three.js raycasting ignores a parent's visibility, so walk up the tree here.
 const unclimbable=o=>{for(let n=o;n;n=n.parent){if(!n.visible||n.userData?.noClimb)return true;}return false;};
 function surfaceAt(x,z,fromAbove){if(!env?.root)return .08;_from.set(x,fromAbove?8:.08+climbY+STEP+.35,z);downRay.set(_from,_down);downRay.far=_from.y+1.5;const hit=downRay.intersectObject(env.root,true).find(h=>h.object.isMesh&&!unclimbable(h.object)&&!isPerson(h.object)&&h.face&&(fromAbove||h.face.normal.y>-.2));return hit?hit.point.y:.08;}
// Step-up climbing (and the street's lower ground): the cat hops onto anything low enough (STEP) that a collider
// would otherwise block, walks along it, and drops back down. Walls and tall furniture still stop it. From
// above, the first thing a ray meets is the real top of whatever is there, so tall things can't be "climbed".
function climbMove(pos,dx,dz,next){
  const want={x:pos.x+dx,z:pos.z+dz},blocked=Math.hypot(next.x-want.x,next.z-want.z)>1e-4,inside=p=>p.x>WALK_BOUNDS.minX&&p.x<WALK_BOUNDS.maxX&&p.z>WALK_BOUNDS.minZ&&p.z<WALK_BOUNDS.maxZ;
  if(blocked&&(inside(want)||onStreet(want.x,want.z))){const top=surfaceAt(want.x,want.z,true)-.08;if(top<=climbY+STEP&&top>climbY-.8){climbY=top;return want;}}
  if(next.x===pos.x&&next.z===pos.z)return next;
  if(Math.abs(climbY)<.01&&inside(next))return next; // ordinary floor: nothing to check
  const top=surfaceAt(next.x,next.z,!inside(next))-.08;
  if(top<=climbY+STEP){climbY=Math.max(-.8,top);return next;}
  return {x:pos.x,z:pos.z};
}
 // The loop sleeps while nothing on screen needs it (behind the newspaper, in a feed post, in a hidden tab).
 function sleep(){if(asleep)return;asleep=true;cancelAnimationFrame(raf);}
 function wake(){if(!asleep)return;asleep=false;lastFrame=lastTick=performance.now();renderer.shadowMap.needsUpdate=true;tick();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!asleep){hiddenSlept=true;sleep();}}else if(hiddenSlept){hiddenSlept=false;wake();}});
 function tick(){raf=requestAnimationFrame(tick);const tickStart=performance.now(),t=clock.getElapsedTime();budget(performance.now());resize();if(paused){lastFrame=performance.now();if(pausedDirty){pausedDirty=false;renderer.shadowMap.needsUpdate=true;if(postOn)post.render();else renderer.render(scene,camera);}return;} /* nothing moves while paused: draw it once, not every frame */ if(transition){const n=Math.min((performance.now()-transition.start)/transition.duration,1),e=n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2;camera.position.lerpVectors(transition.from,transition.to,e);controls.target.lerpVectors(transition.fromTarget,transition.toTarget,e);camera.lookAt(controls.target);camera.fov=THREE.MathUtils.lerp(transition.fromFov,38,e);camera.zoom=THREE.MathUtils.lerp(transition.fromZoom,transition.toZoom,e);camera.updateProjectionMatrix();if(n===1){const done=transition.done;transition=null;done?.();}}else if(controls.enabled){controls.dampingFactor=1-Math.pow(.93,Math.min(performance.now()-lastFrame,100)*.06);controls.update();} /* OrbitControls eases per frame; scaled to the frame time, the camera settles as fast at 15 fps as at 60 */
 const now=performance.now(),dt=Math.min((now-lastFrame)/1000,.1);lastFrame=now; // a slow frame moves the game on in real time, not in slow motion
 let actualSpeed=0,turnRate=0;
 if(state==='investigate'&&!transition&&!pov.transitioning){
   let direction=cameraRelativeMovement(input.x,input.y,camera.position.x-controls.target.x,camera.position.z-controls.target.z);
   if(walk){let wp=walk.points[0],dx=wp.x-detective.position.x,dz=wp.z-detective.position.z,d=Math.hypot(dx,dz);if(d<.12&&walk.points.length>1){walk.points.shift();wp=walk.points[0];dx=wp.x-detective.position.x;dz=wp.z-detective.position.z;d=Math.hypot(dx,dz);}if(d<.08){walk.onArrive?.();walk=null;walkMarker.arrive();direction={x:0,z:0};}else{const slow=walk.points.length===1?Math.min(1,d/.35):1;direction={x:dx/d*Math.max(.35,slow),z:dz/d*Math.max(.35,slow)};}}
   if(now<inspectingUntil){direction={x:0,z:0};locomotion.reset();}
   // A slow frame (a phone at 15 fps) still moves the cat its full distance, in steps of at most 50 ms, so walls
   // and ledges are checked as finely as at 60 fps.
   const steps=Math.max(1,Math.ceil(dt/.05-1e-6)),h=dt/steps;let next={x:detective.position.x,z:detective.position.z};
   for(let i=0;i<steps;i++){const delta=locomotion.step(direction,h);next=climbMove(next,delta.dx,delta.dz,moveOnTerrace(next,delta.dx,delta.dz));}
   actualSpeed=dt>0?Math.hypot(next.x-detective.position.x,next.z-detective.position.z)/dt:0;
   detective.position.x=next.x;detective.position.z=next.z;
   const look=now<inspectingUntil&&inspectionTarget?{x:inspectionTarget.x-next.x,z:inspectionTarget.z-next.z}:direction;
   if(Math.hypot(look.x,look.z)>.01&&!pov.active){const angle=Math.atan2(look.x,look.z),difference=Math.atan2(Math.sin(angle-detective.rotation.y),Math.cos(angle-detective.rotation.y));const change=difference*(1-Math.exp(-10*dt));detective.rotation.y+=change;turnRate=dt>0?change/dt:0;}
 }else{locomotion.reset();}
 const walking=actualSpeed>.02;
 if(characterMotion)characterMotion.update(dt,0,{look:false,worldSpeed:actualSpeed,turnRate,reducedMotion:reducedMotion()});
 hostMotion?.update(dt,0,{reducedMotion:reducedMotion(),look:state==='investigate'?detective.position:null});
 climbVis=THREE.MathUtils.damp(climbVis,climbY,climbY>climbVis?14:9,dt);if(!riggedDetective&&walking){stride+=dt*10;detective.position.y=climbVis+.08+(reducedMotion()?0:Math.abs(Math.sin(stride))*.035);movingParts.forEach((part,i)=>{part.rotation.x=limbRest[i]+(reducedMotion()?0:Math.sin(stride)*(i%2?1:-1)*.22);});}
 else{detective.position.y=.08+climbVis;movingParts.forEach((part,i)=>{part.rotation.x=limbRest[i];});}
 setLookTarget(state==='investigate'?detective.position:null);env.update(t,reducedMotion(),{player:detective.position,state,pov:pov.active});/* pov: the cat's-eye view, where roofs stay on (they lift only for the bird's-eye view) */ambient?.update(t,dt,reducedMotion());{const B=caseDef.layout.HALL||caseDef.layout.HOUSE;if(B&&state==='investigate'){const p=detective.position,inB=p.x>B.minX&&p.x<B.maxX&&p.z>B.minZ&&p.z<B.maxZ;if(inBuilding!==null&&inB!==inBuilding)sfx.door(inB);inBuilding=inB;}}updateContainers(dt);
 pov.update(dt);
 beacons.update(performance.now(),state==='investigate'&&!paused);walkMarker.update(performance.now());{const q=gpuBegin();if(postOn)post.render();else renderer.render(scene,camera);gpuEnd(q);}cpu+=(performance.now()-tickStart-cpu)*.1;if(!ready){ready=true;onReady?.();}} // cpu: this script's own share of a frame (telemetry: tells a processor-bound phone from a GPU-bound one)
 detective.visible=false;renderOverview=fullRes(renderOverview);renderView=fullRes(renderView);snapshot=fullRes(snapshot);renderPhoto=fullRes(renderPhoto);tick();
 {const t=performance.now();applyLod(scene);buildTimes.lodMs=Math.round(performance.now()-t);const f=performance.now();const fig=mergeFigures(scene,[detective]);buildTimes.figureMeshes=`${fig.meshesBefore}->${fig.meshesAfter}`;buildTimes.figureMs=Math.round(performance.now()-f);const r=performance.now();buildTimes.rayMeshes=indexDownRays(env.root);buildTimes.rayGridMs=Math.round(performance.now()-r);buildTimes.worldMs=Math.round(performance.now()-_bt);} /* + fast downward rays for climbing (environment/down-rays.js) */ // phone tiers: lighter procedural shapes (see lod.js)
 return {buildTimes,surfaceAt,invalidate(){pausedDirty=true;},stats(){const i=renderer.info,w=worst;worst=0;return {post:post?(postOn?"on":"off"):"none",emaMs:+ema.toFixed(1),cpuMs:+cpu.toFixed(1),worstMs:Math.round(w),drs:+drs.toFixed(2),boost:+boost.toFixed(2),gpuMs:+gpuMs.toFixed(1),pr:+renderer.getPixelRatio().toFixed(2),canvas:[canvas.width,canvas.height],calls:i.render.calls,tris:i.render.triangles,programs:i.programs?.length||0,textures:i.memory.textures,geometries:i.memory.geometries,asleep,paused};},sleep,wake,prewarm(){const compile=()=>renderer.compileAsync?renderer.compileAsync(scene,camera).catch(()=>{}):Promise.resolve(renderer.compile(scene,camera));return compile().then(()=>{if(post){post.render();pausedDirty=true;} /* compile the occlusion shaders now, not on the first frame of play */ const flip=[...fadingMaterials].filter(m=>!m.transparent);if(!flip.length)return;flip.forEach(m=>{m.transparent=true;m.needsUpdate=true;});return compile().finally(()=>flip.forEach(m=>{m.transparent=false;m.needsUpdate=true;}));});}, /* + the roof's see-through variant, so the first walk inside doesn't freeze while it compiles */pickGround,walkTo,cancelWalk(){walk=null;walkMarker.hide();},setReveal,frameQuad,get revealT(){return revealT;},projectTarget(id){return project(id);},inspectObject(item){inspectionTarget=item;inspectingUntil=performance.now()+(reducedMotion()?0:650);locomotion.reset();characterMotion?.inspect();return new Promise(resolve=>setTimeout(resolve,reducedMotion()?0:600));},openContainer,nudgeContainer,resetContainers,togglePOV(){return pov.request(!pov.active);},get firstPerson(){return pov.active;},get switchingView(){return pov.transitioning;},nearby(){const items=nearbyObjects(detective.position);return pov.active?items.filter(item=>projectPoint(item.x,item.y,item.z).visible).sort((a,b)=>{const pa=projectPoint(a.x,a.y,a.z),pb=projectPoint(b.x,b.y,b.z);return Math.hypot(pa.x-width/2,pa.y-height/2)-Math.hypot(pb.x-width/2,pb.y-height/2);}):items;},nearTarget,projectObject(item){return projectPoint(item.fallback?detective.position.x:item.x,item.y,item.fallback?detective.position.z:item.z);},revealClues(found){lensUntil=performance.now()+LENS_DURATION;beacons.reveal(found);},resetLens(){lensUntil=0;},setPaused(value){if(value&&!paused)pausedDirty=true;paused=value;if(value)pov.release();if(value){nearRing.visible=false;beacons.hide();}if(value){input.x=0;input.y=0;locomotion.reset();}controls.enabled=!value&&state==='investigate'&&!transition&&!pov.active&&!pov.transitioning;},resetInvestigation(){pov.reset();locomotion.reset();characterMotion?.reset();inspectingUntil=0;inspectionTarget=null;walk=null;input.x=0;input.y=0;climbY=climbVis=0;detective.position.set(DETECTIVE_START.x,.08,DETECTIVE_START.z);detective.rotation.y=DETECTIVE_START.rotation;start({instant:true});},ready:assetsReady,renderOverview,renderPhoto,snapshot,renderView,get env(){return env;},start,returnPhoto,resume,home,rotate,visit,project,resize(w,h){if(w===undefined){cssW=canvas.clientWidth;cssH=canvas.clientHeight;}resize(w,h);},setMovement,get state(){return state;},get photoURL(){return photoURL;},get renderer(){return renderer;},get camera(){return camera;},get controls(){return controls;},get detective(){return detective;},dispose(){cancelAnimationFrame(raf);sizeWatch.disconnect();pov.dispose();controls.dispose();environment.dispose();renderer.dispose();}};
}


