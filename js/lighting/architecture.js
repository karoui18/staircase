import {$,val,state} from '../core.js';
import {stairEnd} from '../staircase.js';
import {wcOpening} from '../doors.js';
import {doorAngle} from '../motion.js';
import {extendedContext,groundBounds} from '../ground-floor.js';
import {makeSky} from './sky.js';
import {createFixtures} from './fixtures.js';
import {createGarden} from './garden.js';

// Single lighting rig for rasterized Architecture, RT and RT-GI. Area lights
// are a fast approximation of diffuse daylight and interior bounce, not
// physical sampling portals. The real-time mode has no sample accumulation.
export async function architectureLighting(T,renderer,scene){
 const [{RectAreaLightUniformsLib},sky]=await Promise.all([import('three/addons/lights/RectAreaLightUniformsLib.js'),makeSky(T,renderer,{garden:true})]);
 RectAreaLightUniformsLib.init();
 const group=new T.Group(),sun=new T.DirectionalLight(0xfff2dc,0),hemi=new T.HemisphereLight(0xe9f2ff,0xd4c0a3,0);
 sun.position.copy(sky.sunDirection.clone().multiplyScalar(12));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:28});sun.shadow.normalBias=.009;sun.shadow.bias=-.00018;sun.shadow.radius=3;
 group.add(sun,hemi);
 const windows=Array.from({length:6},()=>new T.RectAreaLight(0xe8f2ff,0,1,1));
 group.add(...windows);
 const living=new T.RectAreaLight(0xfff4e3,0,2.5,1.7),bedroom=new T.RectAreaLight(0xfff5e8,0,.83,2),wc=new T.RectAreaLight(0xffedd7,0,.83,2),stairwell=new T.RectAreaLight(0xeaf0ff,0,1.6,.65);
 group.add(living,bedroom,wc,stairwell);
 const fixtures=createFixtures(T),garden=createGarden(T,sky.grass);group.add(fixtures.group,garden.group);
 const day=new T.Color('#d7e9f7'),night=new T.Color('#182536');
 const power=id=>Math.max(0,Math.min(1,Number($(id).value)/100));
 function update(){
  const natural=power('naturalLight'),art=power('artificialLight'),room=$('room').checked&&!$('stairOnly').checked,ext=extendedContext();
  const dx=1.97+val('gap'),dw=val('doorWidth'),right=Math.max(dx+dw+.25,stairEnd()+.35),opp=.82+val('corridor'),w=wcOpening(right,opp,val('wc'),val('wcWidth'));
  const outside=room&&ext&&$('outdoorEnvironment').checked&&$('view').value==='wcExit';
  garden.update(groundBounds(),outside);
  scene.environmentIntensity=.32*natural;scene.background=outside&&natural>.03?sky.environment:new T.Color().copy(night).lerp(day,natural);
  scene.backgroundIntensity=Math.max(.08,natural);
  // Global diffuse approximation, kept deliberately restrained to retain depth.
  hemi.intensity=.52*natural+.60*art;sun.intensity=1.35*natural;
  for(let i=0;i<windows.length;i++){
   const l=windows[i],o=state.windows[i];l.visible=!!o;
   if(!o)continue;
   l.position.set(o.x,o.y,o.z);l.width=o.width;l.height=o.height;l.lookAt(o.x+o.nx,o.y,o.z+o.nz);l.intensity=1.8*natural;
  }
  // The cutaway local view has no exterior apertures; this emitter approximates
  // the living-room continuation. In full context it becomes a weaker bounce fill.
  living.position.set(1.05,1.28,opp+.06);living.rotation.set(0,0,0);living.intensity=room?(ext?.35:1.1)*natural:0;
  bedroom.width=dw-.06;bedroom.position.set(dx+dw/2,1.02,-.14);bedroom.rotation.set(0,Math.PI,0);bedroom.intensity=room?(.75*natural+.25*art)*Math.sin(doorAngle('bedroom')):0;
  wc.width=w.width-.06;wc.position.set(right+.12,1.02,w.centre);wc.rotation.set(0,Math.PI/2,0);wc.intensity=room?.30*art*Math.sin(doorAngle('wc')):0;
  stairwell.position.set(1.22,2.42,val('stairWidth')*.5);stairwell.rotation.set(-Math.PI/2,0,0);stairwell.intensity=room&&$('stairs').checked?.45*natural:0;
  fixtures.update(art);
 }
 return {group,environment:sky.environment,exposure:.92,environmentIntensity:.32,update,dispose(){sun.shadow.dispose();garden.dispose();sky.dispose()}};
}
