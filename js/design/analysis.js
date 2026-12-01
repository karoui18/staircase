import {$,val,state,parts,H} from '../core.js';
import {relativeTransform,motionValue} from '../motion.js';
const eps=.001;
function posed(o,t){
 const m=o.motion,q=m?relativeTransform(m,t):{x:0,z:0,angle:0},c=Math.cos(-q.angle),s=Math.sin(-q.angle);
 const pts=o.pts.map(([x,z])=>[c*x-s*z+q.x,s*x+c*z+q.z]);
 const inv=([x,z])=>[c*(x-q.x)+s*(z-q.z),-s*(x-q.x)+c*(z-q.z)];
 const ys=o.pts.flatMap(([x,z])=>[o.lo(x,z),o.hi(x,z)]);
 return {o,pts,minX:Math.min(...pts.map(p=>p[0])),maxX:Math.max(...pts.map(p=>p[0])),minZ:Math.min(...pts.map(p=>p[1])),maxZ:Math.max(...pts.map(p=>p[1])),lo:Math.min(...ys),hi:Math.max(...ys),height:p=>{const [x,z]=inv(p);return [o.lo(x,z),o.hi(x,z)]}};
}
function cross(a,b){return a[0]*b[1]-a[1]*b[0]}
function sub(a,b){return [a[0]-b[0],a[1]-b[1]]}
function inside(p,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j],v=sub(b,a),d=sub(p,a);
  if(Math.abs(cross(v,d))<eps*Math.hypot(...v)&&p[0]>=Math.min(a[0],b[0])-eps&&p[0]<=Math.max(a[0],b[0])+eps&&p[1]>=Math.min(a[1],b[1])-eps&&p[1]<=Math.max(a[1],b[1])+eps)return false;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }return hit;
}
function intersect(a,b,c,d){
 const u=sub(b,a),v=sub(d,c),den=cross(u,v);if(Math.abs(den)<1e-10)return null;
 const t=cross(sub(c,a),v)/den,r=cross(sub(c,a),u)/den;
 if(t<=0||t>=1||r<=0||r>=1)return null;
 return [a[0]+t*u[0],a[1]+t*u[1]];
}
// Conservative screen: broad-phase bounds, then polygon interior/edge samples
// with local vertical overlap. No blanket AABB collision claims.
export function overlaps(a,b){
 if(Math.min(a.maxX,b.maxX)-Math.max(a.minX,b.minX)<=eps||Math.min(a.maxZ,b.maxZ)-Math.max(a.minZ,b.minZ)<=eps||Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)<=eps)return false;
 const candidates=[];
 for(const p of a.pts)if(inside(p,b.pts))candidates.push(p);
 for(const p of b.pts)if(inside(p,a.pts))candidates.push(p);
 for(let i=0;i<a.pts.length;i++)for(let j=0;j<b.pts.length;j++){const p=intersect(a.pts[i],a.pts[(i+1)%a.pts.length],b.pts[j],b.pts[(j+1)%b.pts.length]);if(p)candidates.push(p)}
 const center=[(Math.max(a.minX,b.minX)+Math.min(a.maxX,b.maxX))/2,(Math.max(a.minZ,b.minZ)+Math.min(a.maxZ,b.maxZ))/2];
 if(inside(center,a.pts)&&inside(center,b.pts))candidates.push(center);
 return candidates.some(p=>{const A=a.height(p),B=b.height(p);return Math.min(A[1],B[1])-Math.max(A[0],B[0])>eps});
}
const eligible=o=>!['floor','roomTile','wc','glass','plant','pot','fabric'].includes(o.mat);
const label=o=>parts.get(o.pick)|| (o.furniture?'Fixed cabinet panel':o.mat.startsWith('stair')?'Staircase':o.mat==='wall'?'Wall':o.mat);
export function clearance(objects=state.objects){
 const furniture=objects.filter(o=>o.furniture),corridor=.82+val('corridor');
 if(!furniture.length)return null;
 const now=furniture.map(o=>posed(o,o.motion?motionValue(o.motion.key):0));
 const closed=furniture.map(o=>posed(o,0));
 return {closed:Math.round((corridor-Math.max(...closed.map(o=>o.maxZ)))*1000),current:Math.round((corridor-Math.max(...now.map(o=>o.maxZ)))*1000),depth:Math.round(Math.max(...closed.map(o=>o.maxZ))*1000)};
}
export function analyze(objects=state.objects){
 const all=objects.filter(eligible),closed=all.map(o=>posed(o,0)),moving=all.map((o,i)=>[o,i]).filter(([o])=>o.motion),findings=new Map();
 let min=clearance(objects)?.closed??0,checks=0;
 const add=(a,b,t,kind)=>{const key=a.pick+'|'+(b.pick||label(b))+'|'+kind;if(!findings.has(key))findings.set(key,{part:label(a),against:label(b),pose:Math.round(t*100),kind})};
 for(const [o,i] of moving){
  // Test single-part sweep against other closed parts; preexisting intentional
  // closed overlaps are excluded from the sweep, not called a clean bill of health.
  if(!o.furniture&&o.pick!=='bedroom'&&o.pick!=='wc')continue;
  const obstacles=closed.map((b,j)=>[b,j]).filter(([b,j])=>j!==i&&b.o.pick!==o.pick&&(o.furniture||b.o.furniture));
  const baseline=new Set(obstacles.filter(([b])=>overlaps(closed[i],b)).map(([,j])=>j));
  for(let k=1;k<=12;k++){
   const t=k/12,a=posed(o,t);
   if(o.furniture)min=Math.min(min,Math.round((.82+val('corridor')-a.maxZ)*1000));
   for(const [b,j] of obstacles){if(baseline.has(j))continue;checks++;if(overlaps(a,b))add(o,b.o,t,'Sweep')}
  }
 }
 // Also check simultaneously open parts in their actual poses.
 const now=all.map(o=>posed(o,o.motion?motionValue(o.motion.key):0));
 for(const [o,i] of moving){
  if(motionValue(o.pick)<=.01)continue;
  for(let j=0;j<all.length;j++){
   const b=all[j];if(j===i||b.pick===o.pick||(!o.furniture&&!b.furniture)||overlaps(closed[i],closed[j]))continue;
   if(overlaps(now[i],now[j]))add(o,b,motionValue(o.pick),'Current');
  }
 }
 return {min,checks,findings:[...findings.values()],samples:12};
}
export function storageSummary(){
 const result={Drawer:0,Cupboard:0,'Open shelves':0,'Rounded cupboard':0};
 if($('stairOnly').checked)return {total:0,groups:result};
 for(const s of state.storage)result[s.type]=(result[s.type]||0)+s.litres;
 return {total:Math.round(Object.values(result).reduce((a,b)=>a+b,0)),groups:result};
}
export function closedFurniture(){return state.objects.filter(o=>o.furniture).map(o=>posed(o,0))}
