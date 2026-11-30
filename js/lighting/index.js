import {studio} from './studio.js';
import {daylight} from './daylight.js';
// Cache each rig for instant switching; avoid repeated PMREM and shadow allocation.
export function createLighting(T,renderer,scene,draw,status){
 const rigs={studio:studio(T,renderer)};let current=null,serial=0,pending=null;
 function install(next){if(current!==next){if(current)scene.remove(current.group);current=next;scene.add(next.group)}
 scene.environment=next.environment;scene.environmentIntensity=next.environment?.isTexture ? .65:1;
 renderer.toneMappingExposure=next.exposure;next.update();renderer.shadowMap.needsUpdate=true}
 install(rigs.studio);
 return {update(){current?.update();renderer.shadowMap.needsUpdate=true},async set(mode){
 const token=++serial;
 if(mode==='studio'){install(rigs.studio);status.textContent='Studio · direct lighting';draw();return;}
 status.textContent='Preparing physical sky…';
 try{
 if(!rigs.daylight){pending??=daylight(T,renderer);rigs.daylight=await pending}
 if(token!==serial)return;install(rigs.daylight);status.textContent='Daylight · physical sky + IBL + area-light portals (GI approximation)';draw();
 }catch(e){pending=null;if(token!==serial)return;install(rigs.studio);status.textContent='Daylight unavailable · studio fallback';console.warn(e);draw()}
 }};
}
