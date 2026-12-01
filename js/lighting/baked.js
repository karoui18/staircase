// Camera-independent low-resolution diffuse floor lightmap. Two cached
// irradiance proxy fields (day / fixtures) are recombined when dimmers change.
// This is an analytical bake, not multi-bounce path-traced GI.
import {$,state} from '../core.js';
import {fixtureLayout} from './fixtures.js';
const clamp=v=>Math.max(0,Math.min(1,v));
const N=64;
function blocked(x,z,s,blocks){
 const dx=s.x-x,dz=s.z-z;
 // Low-resolution wall visibility, ignoring moving leaves and cabinetry.
 for(const b of blocks){
  let near=.015,far=.96;
  for(const [p,d,lo,hi] of [[x,dx,b[0],b[1]],[z,dz,b[2],b[3]]]){
   if(Math.abs(d)<1e-8){if(p<lo||p>hi){near=1;far=0;break}continue}
   let a=(lo-p)/d,c=(hi-p)/d;if(a>c)[a,c]=[c,a];near=Math.max(near,a);far=Math.min(far,c);
   if(near>=far)break;
  }
  if(near<far)return true;
 }
 return false;
}
export function bakeFields(bounds,windows,fixtures,blocks){
 const day=new Float32Array(N*N),night=new Float32Array(N*N);
 const [x0,x1,z0,z1]=bounds;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=x0+(x1-x0)*(i+.5)/N,z=z0+(z1-z0)*(j+.5)/N;
  let a=.045,b=.035;
  for(const s of windows){
   const dx=x-s.x,dz=z-s.z,dist=dx*dx+dz*dz+s.y*s.y+.35;
   const inward=Math.max(0,dx*s.nx+dz*s.nz);
   const v=blocked(x,z,s,blocks)?.16:1;
   a+=.65*s.width*s.height*(.18+inward)/Math.pow(dist,1.35)*v;
  }
  for(const s of fixtures){
   const dist=(x-s.x)**2+(z-s.z)**2+s.y*s.y;
   b+=.36*(s.lm/750)/(1+dist*.32)*(blocked(x,z,s,blocks)?.15:1);
  }
  day[j*N+i]=clamp(a);night[j*N+i]=clamp(b);
 }
 // A compact separable blur approximates soft diffuse bounce across texels.
 for(const a of [day,night]){
  for(let pass=0;pass<2;pass++){const src=a.slice();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;a[k]=(src[k]*4+src[j*N+Math.max(0,i-1)]+src[j*N+Math.min(N-1,i+1)]+src[Math.max(0,j-1)*N+i]+src[Math.min(N-1,j+1)*N+i])/8}}
 }
 return {day,night};
}
export function createBakedLighting(T){
 const cache=new Map(),data=new Uint8Array(N*N*4),texture=new T.DataTexture(data,N,N,T.RGBAFormat,T.UnsignedByteType);
 texture.colorSpace=T.NoColorSpace;texture.channel=1;texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
 let current=null,lastMix='',bakes=0;
 function prepare(bounds){
  if(!bounds){current=null;return}
  const windows=state.windows.map(s=>({...s})),fixtures=$('room').checked&&!$('stairOnly').checked?fixtureLayout():[];
  const blocks=state.objects.filter(o=>o.mat==='wall'&&!o.motion&&o.pts.some(([x,z])=>o.lo(x,z)<.85&&o.hi(x,z)>1.35)).map(o=>{
   const xs=o.pts.map(p=>p[0]),zs=o.pts.map(p=>p[1]);return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  }).sort((a,b)=>a.join(',').localeCompare(b.join(',')));
  // Local cutaway has no actual exterior windows: reuse a diffuse opening proxy.
  if(!windows.length&&$('room').checked)windows.push({x:1.05,y:1.3,z:.82+Number($('corridor').value)/1000+.06,nx:0,nz:-1,width:2.5,height:1.7});
  const key=JSON.stringify([bounds,windows,fixtures,blocks]);
  if(cache.has(key)){current=cache.get(key);cache.delete(key);cache.set(key,current)}
  else{current=bakeFields(bounds,windows,fixtures,blocks);cache.set(key,current);bakes++;if(cache.size>8)cache.delete(cache.keys().next().value)}
  lastMix='';mix();
 }
 function mix(){
  if(!current)return;
  const day=Number($('naturalLight').value)/100,art=Number($('artificialLight').value)/100,temp=Number($('lightTemperature').value),key=[day,art,temp].join('/');
  if(key===lastMix)return;lastMix=key;
  const tint=temp===2700?[1,.77,.53]:temp===4000?[1,.94,.83]:[1,.85,.67];
  for(let i=0;i<N*N;i++){const a=current.day[i]*day*.48,b=current.night[i]*art*.42;data[i*4]=Math.round(255*clamp(a*.92+b*tint[0]));data[i*4+1]=Math.round(255*clamp(a*.97+b*tint[1]));data[i*4+2]=Math.round(255*clamp(a+b*tint[2]));data[i*4+3]=255}
  texture.needsUpdate=true;
 }
 return {texture,prepare,mix,count:()=>bakes,size:()=>cache.size};
}
