import {$,val,H,state,parts} from '../core.js';
import {architecture,stairEnd} from '../staircase.js';
import {extendedContext,groundBounds,groundWCBounds,groundSpec} from '../ground-floor.js';
import {wcOpening} from '../doors.js';
import {motionValue} from '../motion.js';

const cct={2700:0xffe1b5,3000:0xffe8c8,4000:0xfff3e7};
export const fixtureColour=()=>cct[$('lightTemperature').value]||cct[3000];
// Proposed layout, in the same world coordinates as the room builder. Positions
// are deliberately editable here; no electrical plan has been inferred.
export function fixtureLayout(){
 const dx=1.97+val('gap'),dw=val('doorWidth'),right=Math.max(dx+dw+.25,stairEnd()+.35),opp=.82+val('corridor'),wc=wcOpening(right,opp,val('wc'),val('wcWidth'));
 const ext=extendedContext(),b=groundBounds(),wb=groundWCBounds(wc);
 const hallZ=.82+val('corridor')*.55,y=architecture.ceilingY-.045;
 const result=[
  {name:'Hall downlight',x:.42,y,z:hallZ,lm:600,shadow:true},
  {name:'Hall / WC approach',x:2.12,y,z:hallZ,lm:620},
  {name:'WC downlight',x:right+.53,y,z:ext?(wb.start+wb.end)/2:wc.centre,lm:500},
  {name:'Bedroom ceiling light',x:ext?(b.minX+right)/2:dx+dw/2,y,z:ext?b.minZ+1.40:-.70,lm:850}
 ];
 if(ext){
  result.push(
   {name:'Living ceiling light',x:b.minX+2.1,y,z:b.maxZ-1.10,lm:1000},
   {name:'Dining pendant',x:b.minX+4.0,y:y-.32,z:b.maxZ-1.0,lm:900,pendant:true},
   {name:'Kitchen ceiling light',x:b.maxX-1.15,y,z:b.minZ+3.45,lm:1000},
   {name:'Kitchen task light',x:b.maxX-1.25,y,z:b.minZ+5.0,lm:800},
   {name:'Utility ceiling light',x:b.maxX-1.0,y,z:b.minZ+.75,lm:550},
   {name:'Dressing ceiling light',x:right+.45,y,z:b.minZ+.9,lm:500}
  );
 }
 return result;
}
export function createFixtures(T){
 const group=new T.Group(),slots=[];
 // Only one local spot casts a shadow; the others contribute direct light
 // without additional expensive shadow maps. Geometry always remains opaque.
 for(let i=0;i<10;i++){
  const spot=new T.SpotLight(0xffe8c8,0,8,Math.PI*.32,.72,2);
  spot.shadow.mapSize.set(512,512);spot.shadow.bias=-.0002;spot.shadow.normalBias=.012;
  const target=new T.Object3D();spot.target=target;
  const trim=new T.Mesh(new T.CylinderGeometry(.065,.065,.016,24),new T.MeshStandardMaterial({color:0xf0efea,roughness:.45}));
  const diffuser=new T.Mesh(new T.CylinderGeometry(.047,.047,.006,24),new T.MeshPhysicalMaterial({color:0xfff5e5,roughness:.45,emissive:0xffe8c8,emissiveIntensity:0}));
  trim.userData.noAO=diffuser.userData.noAO=true;
  const cable=new T.Mesh(new T.CylinderGeometry(.003,.003,1,6),new T.MeshStandardMaterial({color:0x57534e,roughness:.6}));cable.userData.noAO=true;
  const body=new T.Group();body.add(trim,diffuser,cable);group.add(spot,target,body);
  slots.push({spot,target,body,trim,diffuser,cable});
 }
 // Limited number of localized strip emitters, independent of render mode.
 const strips=[];
 for(let i=0;i<4;i++){
  const light=new T.RectAreaLight(0xffe8c8,0,.4,.035);
  const lens=new T.Mesh(new T.BoxGeometry(1,.008,.024),new T.MeshPhysicalMaterial({color:0xfff3e2,emissive:0xffe8c8,emissiveIntensity:0,roughness:.55}));
  lens.userData.noAO=true;group.add(light,lens);strips.push({light,lens});
 }
 function update(artificial){
  const room=$('room').checked&&!$('stairOnly').checked,layout=room?fixtureLayout():[],colour=fixtureColour();
  const showFixtures=room&&$('ceiling').checked&&!['top','roomOverview'].includes($('view').value);
  for(let i=0;i<slots.length;i++){
   const s=slots[i],f=layout[i];s.spot.visible=!!f;s.target.visible=!!f;s.body.visible=!!f&&showFixtures;
   if(!f)continue;
   s.spot.name=f.name;s.spot.position.set(f.x,f.y-.02,f.z);s.target.position.set(f.x,.2,f.z);
   s.spot.color.setHex(colour);// The proposed lumen labels are reference fixture sizes, not calibrated lux.
   // Scale luminous power to the renderer's exposure convention to prevent clipping.
   s.spot.power=f.lm*artificial*.055;s.spot.castShadow=!!f.shadow&&artificial>0;
   s.body.position.set(f.x,f.y,f.z);s.trim.scale.set(f.pendant?2.5:1,f.pendant?3:1,f.pendant?2.5:1);
   s.diffuser.position.y=f.pendant?-.025:-.010;s.diffuser.scale.set(f.pendant?2.2:1,1,f.pendant?2.2:1);
   s.diffuser.material.emissive.setHex(colour);s.diffuser.material.emissiveIntensity=artificial*2;
   s.cable.visible=!!f.pendant;if(f.pendant){const length=architecture.ceilingY-f.y;s.cable.scale.y=length;s.cable.position.y=length/2}
  }
  const specs=[];
  if(room&&extendedContext()) {const b=groundBounds();specs.push({x:b.maxX-.32,y:1.38,z:b.minZ+4.25,w:.52,rotation:Math.PI/2,power:4});}
  if($('furnitureLED').checked&&!$('stairOnly').checked){
   specs.push(...state.conceptLEDs.slice(0,Math.max(0,4-specs.length)));
   if(state.active==='F'&&$('niche').checked)specs.push({x:1.135,y:H(.92)-.055,z:.365,w:.40,rotation:0,power:6});
   if(state.active==='D'||state.active==='E'){const x=state.active==='D'?1.51:1.035;specs.push({x,y:Math.min(H(x-.25)-.05,1.25),z:.14,w:.46,rotation:0,power:4});}
   for(const [key] of parts){
    if(specs.length>=4)break;
    if(!key.includes(':cabinet:')&&!key.includes(':rounded:'))continue;
    const pose=motionValue(key);if(pose<=.02)continue;
    const x=Number(key.split(':')[2])/1000;
    specs.push({x:x+.12,y:H(x)-.055,z:.20,w:.18,rotation:0,power:4*pose});
   }
  }
  for(let i=0;i<strips.length;i++){
   const {light,lens}=strips[i],f=specs[i];light.visible=lens.visible=!!f;
   if(!f)continue;
   light.width=f.w;light.color.setHex(colour);light.position.set(f.x,f.y-.009,f.z);light.rotation.set(-Math.PI/2,0,f.rotation);light.intensity=f.power*artificial*.50;
   lens.position.set(f.x,f.y,f.z);lens.rotation.y=-f.rotation;lens.scale.x=f.w;lens.material.emissive.setHex(colour);lens.material.emissiveIntensity=2.5*artificial;
  }
 }
 return {group,update};
}
