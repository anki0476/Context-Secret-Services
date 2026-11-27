import {CONTAINERS, SUPPLY_CRATES} from './cases/case-001/layout.js';
export const CRATE_CLICKS=6;
export const dummyCrates=SUPPLY_CRATES;
export let containerIds=new Set(CONTAINERS);
export function useContainers(ids){containerIds=new Set(ids);}
export function createCrateProgress(){
 const states=new Map();
 const get=id=>states.get(id)||{clicks:0,status:'closed'};
 return {get,click(id){if(!containerIds.has(id))return null;const previous=get(id);if(previous.status==='opening'||previous.status==='open')return previous;const clicks=Math.min(CRATE_CLICKS,previous.clicks+1),next={clicks,status:clicks===CRATE_CLICKS?'opening':'closed'};states.set(id,next);return next;},finish(id){if(get(id).status==='opening')states.set(id,{clicks:CRATE_CLICKS,status:'open'});},reset(){states.clear();}};
}
