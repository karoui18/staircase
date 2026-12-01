import {$,val,state,stage} from './core.js';
import {stairEnd} from './staircase.js';
import {wcOpening} from './doors.js';
import {relativeTransform,motionValue} from './motion.js';
import {extendedContext,groundBounds} from './ground-floor.js';
const radius=.18;
const enabled=()=>$('view').value==='wcExit';
export function walkSpawn(){
 const right=Math.max(1.97+val('gap')+val('doorWidth')+.25,stairEnd()+.35),wc=wcOpening(right,.82+val('corridor'),val('wc'),val('wcWidth'));
 return [right-val('exitStep'),wc.centre];
}
export function resetWalk(){state.walkPosition=walkSpawn()}
export function walkPosition(){return state.walkPosition??walkSpawn()}
function distanceToPolygon(x,z,pts){
 let inside=false,best=Infinity;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const a=pts[j],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  best=Math.min(best,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside?-best:best;
}
export function walkObstacles(objects=state.objects,eye=val('eyeHeight')){
 return objects.filter(o=>!['floor','roomTile','wc','line','plant','pot','skirting'].includes(o.mat)).flatMap(o=>{
  const lo=Math.min(...o.pts.map(([x,z])=>o.lo(x,z))),hi=Math.max(...o.pts.map(([x,z])=>o.hi(x,z)));
  if(lo>eye+.08||hi<.10)return [];
  const t=o.motion?relativeTransform(o.motion,motionValue(o.motion.key)):{angle:0,x:0,z:0},c=Math.cos(-t.angle),s=Math.sin(-t.angle);
  const pts=o.pts.map(([x,z])=>[c*x-s*z+t.x,s*x+c*z+t.z]);
  return [{pts,minX:Math.min(...pts.map(p=>p[0]))-radius,maxX:Math.max(...pts.map(p=>p[0]))+radius,minZ:Math.min(...pts.map(p=>p[1]))-radius,maxZ:Math.max(...pts.map(p=>p[1]))+radius}];
 });
}
export function walkStep(pos,dx,dz,obstacles,bounds){
 const overlap=(x,z)=>{let hit=0;for(const b of obstacles)if(x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ)hit+=Math.max(0,radius-distanceToPolygon(x,z,b.pts));return hit};
 const within=(x,z)=>x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ;
 let [x,z]=pos;const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
 for(let i=0;i<n;i++){const ax=x+dx/n,az=z+dz/n;
  // Axis sliding allows walking along walls. If geometry changes around the
  // observer, permit escape from an existing overlap, never deeper entry.
  if(within(ax,z)&&overlap(ax,z)<=overlap(x,z)+1e-6)x=ax;
  if(within(x,az)&&overlap(x,az)<=overlap(x,z)+1e-6)z=az;
 }
 return [x,z];
}
function bounds(){
 if(extendedContext())return groundBounds();
 const right=Math.max(1.97+val('gap')+val('doorWidth')+.25,stairEnd()+.35);
 return {minX:-val('stairWidth')-.15,maxX:right+1.04,minZ:-1.1,maxZ:Math.max(.82+val('corridor'),val('stairWidth')+val('projection')+.12)};
}
export function installWalk({render,look,interact}){
 const keys=new Set();let frame=0,last=0;
 const mapping={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 function stop(){keys.clear();if(frame)cancelAnimationFrame(frame);frame=0;last=0;render(false)}
 function tick(now){
  frame=0;if(!enabled()||!keys.size){last=0;return}
  const dt=last?Math.min(.045,(now-last)/1000):.016;last=now;
  let f=Number(keys.has('forward'))-Number(keys.has('back')),r=Number(keys.has('right'))-Number(keys.has('left'));
  const len=Math.hypot(f,r)||1,speed=keys.has('run')?2:1.25,dx=(-Math.cos(state.az)*f-Math.sin(state.az)*r)*speed*dt/len,dz=(Math.sin(state.az)*f-Math.cos(state.az)*r)*speed*dt/len;
  if(f||r){state.walkPosition=walkStep(walkPosition(),dx,dz,walkObstacles(),bounds());render(true)}
  if(keys.size)frame=requestAnimationFrame(tick);
 }
 function press(k){keys.add(k);if(!frame)frame=requestAnimationFrame(tick)}
 const focused=()=>document.pointerLockElement===stage||document.activeElement===stage;
 window.addEventListener('keydown',e=>{if(!enabled()||!focused())return;if(mapping[e.code]){e.preventDefault();press(mapping[e.code])}else if(e.key==='Shift'){press('run')}else if(e.code==='KeyE'&&!e.repeat){e.preventDefault();interact()}});
 window.addEventListener('keyup',e=>{const k=mapping[e.code]||(e.key==='Shift'?'run':null);if(k){keys.delete(k);if(!keys.size)stop()}});
 window.addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 $('walkLock').onclick=()=>{stage.focus({preventScroll:true});if(document.pointerLockElement===stage){document.exitPointerLock();return}if(stage.requestPointerLock){try{const p=stage.requestPointerLock();p?.catch(()=>{$('walkHint').textContent='Pointer lock unavailable; drag to look and use WASD / arrows.'})}catch(e){$('walkHint').textContent='Drag to look; use WASD / arrows.'}}};
 document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===stage;stage.classList.toggle('walk-locked',locked);$('walkLock').textContent=locked?'Release mouse (Esc)':'Capture mouse';stop()});
 document.addEventListener('mousemove',e=>{if(enabled()&&document.pointerLockElement===stage)look(e.movementX,e.movementY)});
 $('walkReset').onclick=()=>{resetWalk();state.az=state.el=0;state.zoom=1;stage.focus({preventScroll:true});render(false)};
 for(const btn of document.querySelectorAll('[data-walk]')){
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(btn.dataset.walk)});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>{keys.delete(btn.dataset.walk);if(!keys.size)stop()});
 }
 return {stop(){stop();if(document.pointerLockElement===stage)document.exitPointerLock()},locked:()=>document.pointerLockElement===stage};
}
