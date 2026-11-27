// Proximity inspection over the active case's semantic props.
import {objects as case001Objects} from './cases/case-001/objects.js';
export let objects = case001Objects;
export function useObjects(list) { objects = list; }
export function distanceToObject(position,item){
 if(item.bounds){const [l,r,b,f]=item.bounds;return Math.hypot(Math.max(l-position.x,0,position.x-r),Math.max(b-position.z,0,position.z-f));}
 return Math.max(0,Math.hypot(position.x-item.x,position.z-item.z)-item.radius);
}
export function nearbyObjects(position){return objects.filter(o=>distanceToObject(position,o)<=1.15).sort((a,b)=>Number(!!a.fallback)-Number(!!b.fallback)||distanceToObject(position,a)-distanceToObject(position,b));}
export const LENS_DURATION=1000;
export function lensVisible(now,until){return now<until;}
