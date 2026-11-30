import {studio} from './studio.js';
import {daylight} from './daylight.js';
export function createLighting(T,renderer,scene,draw,status){
 let current=null,serial=0;
 function install(next){if(current){scene.remove(current.group);current.dispose()}current=next;scene.add(next.group);scene.environment=next.environment;scene.environmentIntensity=next.environment ? .65 : 1;renderer.toneMappingExposure=next.exposure;next.update()}
 install(studio(T,renderer));
 return {update(){current?.update()},async set(mode){
  const token=++serial;
  if(mode==='studio'){install(studio(T,renderer));status.textContent='Studio · direct lighting';draw();return;}
  status.textContent='Preparing physical sky…';
  try{const next=await daylight(T,renderer);if(token!==serial){next.dispose();return}install(next);status.textContent='Daylight · physical sky + IBL + area-light portals (GI approximation)';draw()}
  catch(e){if(token!==serial)return;install(studio(T,renderer));status.textContent='Daylight unavailable · studio fallback';console.warn(e);draw()}
 }};
}
