import * as case001 from './cases/case-001/layout.js';
// Ground-plane collision proxies come from the active case layout and
// already include room for the detective's body.
export let WALK_BOUNDS = case001.WALK_BOUNDS;
let STREET = null, circles = case001.COLLIDERS.circles, rectangles = case001.COLLIDERS.rectangles, version = 0;
export function useMovementLayout(layout) { WALK_BOUNDS = layout.WALK_BOUNDS; STREET = layout.STREET_BOUNDS || null; circles = layout.COLLIDERS.circles; rectangles = layout.COLLIDERS.rectangles; version++; }
export const layoutVersion = () => version;
// The pavement and road in front of the lot (cases that have one): walkable, at the street's own height.
export const streetBounds=()=>STREET;
export const onStreet=(x,z)=>!!STREET&&x>STREET.minX&&x<STREET.maxX&&z>STREET.minZ&&z<STREET.maxZ;
export function canStand(x,z){
  if((x<WALK_BOUNDS.minX||x>WALK_BOUNDS.maxX||z<WALK_BOUNDS.minZ||z>WALK_BOUNDS.maxZ)&&!onStreet(x,z))return false;
  if(circles.some(([cx,cz,r])=>(x-cx)**2+(z-cz)**2<r*r))return false;
  return !rectangles.some(([left,right,back,front])=>x>left&&x<right&&z>back&&z<front);
}
export function moveOnTerrace(position,dx,dz){
  let {x,z}=position;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
  for(let i=0;i<steps;i++){
    const nx=x+dx/steps,nz=z+dz/steps;
    if(canStand(nx,nz)){x=nx;z=nz;}
    else{ // Slide along furniture rather than sticking on contact.
      if(canStand(nx,z))x=nx;
      if(canStand(x,nz))z=nz;
    }
  }
  return {x,z};
}
export function cameraRelativeMovement(x,y,cameraX,cameraZ){
  const distance=Math.hypot(cameraX,cameraZ)||1;
  const rx=cameraZ/distance,rz=-cameraX/distance;
  const amount=Math.max(1,Math.hypot(x,y));
  return {x:(rx*x+cameraX/distance*y)/amount,z:(rz*x+cameraZ/distance*y)/amount};
}
