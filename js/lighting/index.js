import {studio} from './studio.js';
import {daylight} from './daylight.js';
import {architectureLighting} from './architecture.js';
export function createLighting(T,renderer,scene,status){
 const rigs={studio:studio(T,renderer)},pending={};let current=null,serial=0;
 function install(next){if(current!==next){if(current)scene.remove(current.group);current=next;scene.add(next.group)}
 scene.background=new T.Color('#eae7e0');scene.environment=next.environment;scene.environmentIntensity=next.environmentIntensity??(next.environment ? .22:1);
 renderer.toneMappingExposure=next.exposure;next.update();renderer.shadowMap.needsUpdate=true}
 install(rigs.studio);
 return {update(){current?.update();renderer.shadowMap.needsUpdate=true},async set(mode){
 const token=++serial,key=['rt','gi','architecture'].includes(mode)?'architecture':mode;
 if(mode==='studio'){install(rigs.studio);status.textContent='Studio · direct lighting';return true}
 status.textContent=key==='architecture'?'Preparing architectural lighting…':'Preparing simple daylight…';
 try{
 if(!rigs[key]){pending[key]??=(key==='architecture'?architectureLighting(T,renderer,scene):daylight(T,renderer));rigs[key]=await pending[key]}
 if(token!==serial)return false;install(rigs[key]);status.textContent=mode==='architecture'?'Architecture · real-time PBR':key==='architecture'?'RT · initializing path tracer':'Daylight · physical sky + opening lights (preview)';return true;
 }catch(e){delete pending[key];if(token!==serial)return false;install(rigs.studio);status.textContent='Lighting unavailable · studio fallback';console.warn(e);return false}
 }};
}
