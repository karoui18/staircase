import {$,state,opened} from './core.js';

// Target state remains in the existing controls; transient poses are independent.
// Reversing a moving leaf starts at its current position, never at an endpoint.
const transitions=new Map();
let frame=0,notify=()=>{};
const clamp=v=>Math.max(0,Math.min(1,v));
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export function targetPose(key){
 if(key==='bedroom'||key==='wc')return clamp(Number($(key==='bedroom'?'swing':'wcSwing').value)/90);
 return opened.has(key)?1:0;
}
export function motionValue(key){
 if(state.thumbnailMode&&key!=='bedroom'&&key!=='wc')return 0;
 return transitions.get(key)?.value??targetPose(key);
}
export const doorAngle=key=>motionValue(key)*Math.PI/2;
export const isAnimating=()=>transitions.size>0;
export function rotationMotion(key,x,z,radians,at=motionValue(key)){return {key,kind:'rotate',x,z,radians,at}}
export function slideMotion(key,distance,at=motionValue(key)){return {key,kind:'slide',distance,at}}
// Rigid transform relative to the pose at which this mesh was generated.
// XZ-positive angles correspond to negative Three.js Y rotations.
export function relativeTransform(m,pose=motionValue(m.key)){
 const delta=pose-m.at;
 if(m.kind==='slide')return {x:0,z:delta*m.distance,angle:0};
 if(m.kind==='slideX')return {x:delta*m.distance,z:0,angle:0};
 const a=m.radians*delta,c=Math.cos(a),s=Math.sin(a);
 return {x:m.x-c*m.x+s*m.z,z:m.z-s*m.x-c*m.z,angle:-a};
}
function tick(now){
 frame=0;
 for(const [key,m] of transitions){
  const t=clamp((now-m.start)/m.duration);
  m.value=m.from+(m.to-m.from)*ease(t);
  if(t===1)transitions.delete(key);
 }
 notify(isAnimating());
 if(isAnimating()&&!frame)frame=requestAnimationFrame(tick);
}
export function animateParts(keys,mutate,onFrame){
 const unique=[...new Set(keys)],from=new Map(unique.map(k=>[k,motionValue(k)]));
 mutate();notify=onFrame;
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const now=performance.now();
 if(reduced){transitions.clear();if(frame)cancelAnimationFrame(frame);frame=0;notify(false);return}
 for(const key of unique){
  const a=from.get(key),b=targetPose(key),distance=Math.abs(b-a);
  transitions.delete(key);
  if(distance<1e-6)continue;
  const drawer=key.includes(':drawer:'),base=drawer?(b>a?420:500):(b>a?560:650);
  transitions.set(key,{from:a,to:b,value:a,start:now,duration:Math.max(140,base*distance)});
 }
 notify(isAnimating());
 if(isAnimating()&&!frame)frame=requestAnimationFrame(tick);
}
export function cancelMotion(key){
 transitions.delete(key);
 if(!isAnimating()&&frame){cancelAnimationFrame(frame);frame=0}
}
