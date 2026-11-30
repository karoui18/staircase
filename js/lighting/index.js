import {studio} from './studio.js';
import {daylight} from './daylight.js';
import {createGIRig} from './gi.js';
export function createLighting(T,renderer,scene,status){
 const rigs={studio:studio(T,renderer)},pending={};let current=null,serial=0;
 function install(next){if(current!==next){if(current)scene.remove(current.group);current=next;scene.add(next.group)}
 scene.environment=next.environment;scene.environmentIntensity=next.environmentIntensity??(next.environment ? .22:1);
 renderer.toneMappingExposure=next.exposure;next.update();renderer.shadowMap.needsUpdate=true}
 install(rigs.studio);
 return {update(){current?.update();renderer.shadowMap.needsUpdate=true},async set(mode){
 const token=++serial;
 if(mode==='studio'){install(rigs.studio);status.textContent='Studio · direct lighting';return true}
 status.textContent=mode==='gi'?'Preparing GI sky…':'Preparing architectural daylight…';
 try{
 if(!rigs[mode]){pending[mode]??=(mode==='gi'?createGIRig(T,renderer):daylight(T,renderer));rigs[mode]=await pending[mode]}
 if(token!==serial)return false;install(rigs[mode]);status.textContent=mode==='gi'?'GI · initializing path tracer':'Daylight · physical sky + opening lights (preview)';return true;
 }catch(e){delete pending[mode];if(token!==serial)return false;install(rigs.studio);status.textContent='Lighting unavailable · studio fallback';console.warn(e);return false}
 }};
}
