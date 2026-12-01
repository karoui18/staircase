import {H,state,rect,prism,box,partKey,registerPart,pickable} from '../core.js';
import {motionValue,slideMotion} from '../motion.js';
import {cabinet,openShelves,drawers,base,bench,roundedColumn} from './custom-parts.js';
import {mConcept,buildM} from './M.js';
import {inspirations,buildInspired} from './inspirations.js';
import {mVariants,buildMVariant} from './m-variants.js';
export const concepts=[
 {id:'G',title:'Recessed gallery',short:'Deep base · recessed display',use:'Deep drawers · coat storage · shallow display at WC end',widths:[450,450,520,550],depth:820,upperDepth:360,drawers:2,shelves:0,principle:'Keep deep storage low and recess the tall end to open the view from the WC.'},
 {id:'H',title:'Arrival station',short:'Tall-end seating · coat hooks',use:'Shoe drawers · cleaning cupboard · seated entry at high end',widths:[400,500,450,620],depth:650,upperDepth:450,drawers:2,shelves:0,principle:'Place seating where the stair is highest, with a shallower approach to the doorway.'},
 {id:'I',title:'Floating Japandi',short:'Raised console · open wall',use:'Raised drawers · display ledge · shallow end storage',widths:[600,650,720],depth:650,upperDepth:350,drawers:2,shelves:0,principle:'Use visible floor and negative space above a low console to reduce apparent bulk.'},
 {id:'J',title:'Vertical pull-out pantry',short:'Tall sliding storage · slim end',use:'Shoe drawers · full-height pull-out racks · shallow utility cupboard',widths:[420,420,430,700],depth:650,upperDepth:400,drawers:2,shelves:0,principle:'Bring deep contents to the user on sliding racks instead of requiring a deep reach.'},
 {id:'K',title:'Asymmetric library',short:'Alternating open / closed bays',use:'Books · display · concealed drawers · shallow closed storage',widths:[420,650,450,450],depth:650,upperDepth:350,drawers:2,shelves:0,principle:'Alternate solid and open volumes, with display shelves progressively shallower toward the door.'},
 {id:'L',title:'Soft stepped return',short:'Deep drawers · slim rounded end',use:'Deep storage · staggered oak niches · curved shallow cupboard',widths:[450,450,520,550],depth:820,upperDepth:420,drawers:2,shelves:0,radius:250,principle:'Combine a stepped depth profile and rounded last column to reduce the corridor effect.'},
 mConcept,...inspirations,...mVariants
];
export const conceptById=id=>concepts.find(c=>c.id===id);
export function conceptStudy(id,radius){const c=conceptById(id);return {widths:[...c.widths],depth:c.depth,upperDepth:c.upperDepth,drawers:c.drawers,shelves:c.shelves,radius:radius??c.radius??0}}
const shelfOverride=(s,n)=>s.shelves||n;
function LED(x,y,z,w){if(!state.thumbnailMode)state.conceptLEDs.push({x,y,z,w,rotation:0,power:4})}
function legs(x,w,d,lo){const h=lo-.008;if(h<=0)return;for(const a of [x+.035,x+w-.075])for(const z of [.04,d-.10])box(a,.008,z,.04,h,.04,'dark')}
function tallPullout(x,w,d,s){
 const t=.018,lo=.045,top=H,flat=H(x),front=d-.026,travel=Math.min(.43,d*.62),key=partKey('drawer',x,0,0),pose=motionValue(key),pull=travel*pose;
 box(x,0,0,w,.045,d-.035,'dark');prism(rect(x,w,0,t),lo,top,'wood');
 prism(rect(x,t,t,front-t),lo,top,'wood');prism(rect(x+w-t,t,t,front-t),lo,top,'wood');prism(rect(x+t,w-2*t,t,front-t),a=>top(a)-t,top,'wood');
 registerPart(key,'Tall pull-out rack · '+Math.round(x*1000)+' mm');
 const tw=w-2*t-.014,tx=x+t+.007,tz=t+.008+pull,td=front-t-.014;
 const levels=shelfOverride(s,3),rackH=flat-lo-.11,spacing=rackH/levels;
 pickable(key,()=>{
  prism(rect(x+.003,w-.006,front+pull,.026),lo+.003,a=>top(a)-.003,'paint');
  box(x+.035,Math.min(.86,flat-.19),d+pull,.012,.14,.012,'dark');
  for(const a of [tx,tx+tw-.016])box(a,lo+.018,tz,.016,rackH,.016,'wood');
  for(let i=0;i<levels;i++){const y=lo+.018+i*spacing;box(tx,y,tz,tw,.018,td,'wood');box(tx,y+.018,tz,.012,.06,td,'wood');box(tx+tw-.012,y+.018,tz,.012,.06,td,'wood');box(tx+.012,y+.018,tz+td-.012,tw-.024,.06,.012,'wood')}
 },slideMotion(key,travel,pose));
 if(!state.thumbnailMode)state.storage.push({type:'Pull-out rack',x,w:tw-.024,depth:td-.012,height:rackH-levels*.018,litres:Math.max(0,(tw-.024)*(td-.012)*(rackH-levels*.018)*1000)});
}
export function buildConcept(id,r,niche,study=null){
 const s=study||conceptStudy(id);if(id==='M'){buildM(s);return}if(conceptById(id)?.mVariant){buildMVariant(id,s);return}if(conceptById(id)?.inspiration){buildInspired(id,s,tallPullout);return}const w=s.widths.map(v=>v/1000),d=s.depth/1000,u=s.upperDepth/1000,x=w.map((_,i)=>w.slice(0,i).reduce((a,b)=>a+b,0));
 const count=s.drawers,shelves=s.shelves||null,config={depth:d,count,shelves},small=Math.min(d,u+.20);
 const drawer=(i,depth,lo,hi)=>drawers(x[i],w[i],depth,lo,hi,count);
 const closed=(i,depth,lo=0,hi=H)=>cabinet(x[i],w[i],depth,lo,hi,'wood',true,shelves);
 const open=(i,depth,lo=0,hi=H,n=3)=>openShelves(x[i],w[i],depth,lo,hi,shelfOverride(s,n));
 if(id==='G'){base(w.slice(0,2),u,false,config);closed(2,small);open(3,u,0,H,5);LED(x[3]+w[3]/2,H(x[3])-.045,u-.06,w[3]-.08)}
 else if(id==='H'){drawer(0,d,0,H);drawer(1,d,0,.587);box(x[1],.587,0,w[1],.033,d,'accentWood');closed(1,u,.62);closed(2,small);bench(x[3],w[3],u);LED(x[3]+w[3]/2,H(x[3])-.05,.14,w[3]-.08)}
 else if(id==='I'){const lo=.14,hi=.55;for(let i=0;i<2;i++){legs(x[i],w[i],d,lo);drawer(i,d,lo,hi)}box(0,hi,0,w[0]+w[1],.033,d,'accentWood');box(x[1]+.025,.87,0,w[1]-.05,.032,u,'accentWood');closed(2,u,.14,H);legs(x[2],w[2],u,.14);LED(x[1]+w[1]/2,.863,u-.035,w[1]-.10)}
 else if(id==='J'){drawer(0,d,0,H);tallPullout(x[1],w[1],d,s);tallPullout(x[2],w[2],d,s);closed(3,u,0,H)}
 else if(id==='K'){open(0,d,0,H,3);drawer(1,d,0,.587);box(x[1],.587,0,w[1],.033,d,'accentWood');open(1,small,.62,H,1);open(2,u,0,H,4);closed(3,u);LED(x[1]+w[1]/2,H(x[1])-.045,small-.05,w[1]-.08)}
 else if(id==='L'){for(let i=0;i<2;i++){drawer(i,d,0,.587);open(i,u,.62,H,2)}box(0,.587,0,w[0]+w[1],.033,d,'accentWood');closed(2,small);roundedColumn(x[3],r,u);LED(x[1]+w[1]/2,H(x[1])-.045,u-.05,w[1]-.08)}
}
