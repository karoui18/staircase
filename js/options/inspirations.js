import {H,state,rect,prism,box,partKey,registerPart,pickable,movePrism} from '../core.js';
import {motionValue} from '../motion.js';
import {cabinet,drawers,openShelves} from './custom-parts.js';
import {roundedShelfTower,mEffectiveWidth} from './M.js';
const make=(id,title,short,widths,depth,upperDepth,finish,source,principle)=>({id,title,short,use:short,widths,depth,upperDepth,finish,source,principle,drawers:2,shelves:0,inspiration:true});
export const inspirations=[
 make('N','Cannage & rounded oak','Woven fronts · curved open end',[420,470,650,300],780,780,'sandOak','https://www.lemailletbleu.com/agencement-sous-escalier-bois-sur-mesure-aix-en-provence','Rounded end shelves and woven cane inserts; inspired by Le Maillet Bleu and Pinterest rounded-edge joinery.'),
 make('O','Hidden oak slats','Continuous fluted fronts · concealed compartments',[400,440,500,500],740,600,'naturalOak','https://cheshirebespokejoinery.co.uk/projects/hidden-oak-slatted-under-stairs-storage/','Continuous vertical oak ribs disguise individual doors; shallow last bay reduces bulk.'),
 make('P','Double-access library','Front storage · end-facing shelves',[440,480,500,420],780,600,'inkOak','https://dessinetonmeuble.fr/gallery/meuble-sous-pente-et-bibliotheque-sous-escalier-avec-double-ouverture-1746?locale=fr-fr','Books accessible from the WC-facing end without a tall door swing there.'),
 make('Q','Arched gallery niche','Rounded display arch · deep base storage',[430,610,480,320],700,360,'clayOak','https://www.homesandgardens.com/ideas/under-stairs-pantry-ideas','Translate an architectural arch into a modest decorative niche, not a walk-in pantry.'),
 make('R','Illuminated mosaic','Staggered oak cubbies · coloured back panels',[460,520,460,400],650,380,'clayOak','https://www.lairdubois.fr/creations/29791-bibliotheque-en-chene-sous-escalier-premier-projet.html','Asymmetric illuminated compartments above concealed low drawers.'),
 make('S','Invisible fitted wall','Minimal handleless doors · recessed end',[420,460,480,480],700,450,'whiteSolid','https://csjoinery.co.uk/projects/nordique-understairs-storage-in-bromley/','Flush sloped fronts, narrow reveals and a recessed last bay, inspired by Nordique joinery.'),
 make('T','Long low sideboard','Continuous oak top · floating shelves',[460,460,460,460],720,380,'sageOak','https://bebymaman.fr/maison-rangement-sous-escalier-pinterest/','Low closed storage and long open ledges leave the upper stair volume visually clear.'),
 make('U','Boot & coat station','Shoe drawers · pull-out rack · tall coat storage',[400,480,480,480],760,500,'oliveOak','https://seagullbespokeinteriors.co.uk/projects/understairspullouts/','Deep pull-outs for shoes and supplies, coat cupboard and shallow open end.'),
 make('V','Sliding gallery','Two sliding doors · open stepped upper shelves',[400,400,520,520],650,450,'blueOak','https://ar.pinterest.com/patomercado/bajo-escalera/','Two-track rectangular sliding fronts below the slope eliminate swing in the right-hand storage bank.'),
 make('W','Olive Shaker','Framed panel fronts · oak recessed display',[430,460,500,450],740,520,'oliveOak','https://www.clifforddesignhouse.co.uk/post/trade-collaboration-bespoke-under-stairs-storage-unit-with-carpentry-creations','Muted olive framed fronts and a recessed oak display column reinterpret the curved-end project.')
];
const t=.018;
function LED(x,y,z,w){if(!state.thumbnailMode)state.conceptLEDs.push({x,y,z,w,rotation:0,power:4})}
function detailCabinet(x,w,d,lo,hi,type,shelves=null){
 const start=state.objects.length;
 cabinet(x,w,d,lo,hi,'wood',type==='shaker',shelves);
 const key=partKey('cabinet',x,lo),leaf=state.objects.slice(start).find(o=>o.pick===key&&o.motion);
 if(!leaf)return;
 const m=leaf.motion,top=typeof hi==='function'?hi:()=>hi,angle=m.radians*m.at;
 const panel=(a,b,z,low,high,mat)=>{if(b<=a||Math.min(typeof high==='function'?high(a):high,typeof high==='function'?high(b):high)<low+.001)return;
  movePrism(rect(a,b-a,z,.005),low,high,mat,m.x,m.z,angle)};
 pickable(key,()=>{
  if(type==='slat'){for(let a=x+.013;a<x+w-.019;a+=.029)panel(a,Math.min(a+.014,x+w-.009),d,lo+.012,q=>top(q)-.012,'accentWood')}
  else if(type==='cane'){
   panel(x+.045,x+w-.045,d,lo+.045,q=>top(q)-.045,'cane');
   panel(x+.008,x+.042,d,lo+.009,q=>top(q)-.009,'accentWood');
   panel(x+w-.042,x+w-.008,d,lo+.009,q=>top(q)-.009,'accentWood');
  }else if(type==='shaker'){
   const a=x+.009,b=x+w-.009,rail=Math.min(.045,w*.12);
   panel(a,a+rail,d,lo+.009,q=>top(q)-.009,'paint');
   panel(b-rail,b,d,lo+.009,q=>top(q)-.009,'paint');
   panel(a+rail,b-rail,d,lo+.009,lo+.009+rail,'paint');
   movePrism(rect(a+rail,b-a-2*rail,d,.005),q=>Math.max(lo+.01,top(q)-.009-rail),q=>top(q)-.009,'paint',m.x,m.z,angle);
   panel(a+rail,b-rail,d-.004,lo+.009+rail,q=>top(q)-.009-rail,'furnitureInset');
  }
 },m);
}
function endLibrary(x,w,d,levels){
 prism(rect(x,w,0,t),0,H,'accentWood');prism(rect(x,t,t,d-t),0,H,'accentWood');
 prism(rect(x+t,w-t,d-t,t),0,H,'accentWood');
 prism(rect(x+t,w-t,t,d-2*t),a=>H(a)-t,H,'accentWood');
 const flat=H(x+t)-t;
 for(let i=0;i<levels;i++)box(x+t,flat*i/levels,t,w-t,t,d-2*t,'accentWood');
 if(!state.thumbnailMode)state.storage.push({type:'Side-access shelves',litres:(w-t)*(d-2*t)*(flat-levels*t)*1000});
}
function archNiche(x,w,d,lo){
 const top=H(x)-.025,rad=Math.min((w-2*t)/2,(top-lo)*.43),centre=x+w/2,spring=top-rad-.055,front=d-.018;
 if(spring<=lo+.03){openShelves(x,w,d,lo,H,1);return}
 openShelves(x,w,d,lo,H,1);
 const left=centre-rad,right=centre+rad;
 if(left>x+t)prism(rect(x+t,left-x-t,front,.018),lo,H,'paint');
 if(right<x+w-t)prism(rect(right,x+w-t-right,front,.018),lo,H,'paint');
 for(let i=0;i<24;i++){const a=left+(right-left)*i/24,b=left+(right-left)*(i+1)/24;
  prism(rect(a,b-a,front,.018),q=>spring+Math.sqrt(Math.max(0,rad*rad-(q-centre)**2)),H,'paint')}
 LED(centre,top-.10,d-.09,w-.09);
}
function sliderPair(x,w,d,lo,top){
 const half=w/2,overlap=.012,front=d-.018;
 openShelves(x,w,d-.043,lo,top,2);
 for(let i=0;i<2;i++){
  const key=partKey('slider',x,lo,i),pose=motionValue(key),travel=(half-overlap)*(i===0?1:-1),px=x+i*half-(i?overlap/2:0)+travel*pose,z=front-i*.024;
  registerPart(key,'Sliding panel '+(i+1));
  pickable(key,()=>box(px+.002,lo+.006,z,half+overlap/2-.004,top-lo-.012,.018,'paint'),{key,kind:'slideX',distance:travel,at:pose});
 }
}
export function buildInspired(id,s,tallPullout){
 const w=s.widths.map(v=>v/1000);w[w.length-1]-=(1840-mEffectiveWidth())/1000;
 const d=s.depth/1000,u=s.upperDepth/1000,x=w.map((_,i)=>w.slice(0,i).reduce((a,b)=>a+b,0)),n=s.drawers,k=s.shelves||null;
 const c=(i,depth,lo=0,hi=H,handle=true)=>cabinet(x[i],w[i],depth,lo,hi,'wood',handle,k);
 const dr=(i,depth,lo=0,hi=H,count=n)=>drawers(x[i],w[i],depth,lo,hi,count);
 const op=(i,depth,lo=0,hi=H,count=3)=>openShelves(x[i],w[i],depth,lo,hi,s.shelves||count);
 const top=(i,depth,y)=>box(x[i],y-.026,0,w[i],.026,depth,'accentWood');
 if(id==='N'){
  dr(0,d);detailCabinet(x[1],w[1],d,0,H,'cane',k);detailCabinet(x[2],w[2],d,0,H,'cane',k);roundedShelfTower(x[3],w[3],d,s.shelves||5);
 }else if(id==='O'){
  for(let i=0;i<4;i++)detailCabinet(x[i],w[i],i===3?u:d,0,H,'slat',k);
 }else if(id==='P'){
  dr(0,d);c(1,d);c(2,d);endLibrary(x[3],w[3],u,s.shelves||5);
 }else if(id==='Q'){
  dr(0,d,0,.54);dr(1,d,0,.54);dr(2,d,0,.54);
  for(let i=0;i<3;i++)top(i,d,.566);
  op(1,u,.566,H,1);archNiche(x[2],w[2],u,.566);op(3,u,0,H,4);
 }else if(id==='R'){
  for(let i=0;i<4;i++){dr(i,d,0,.48);top(i,d,.506)}
  const cuts=[.72,.92,1.12,1.32];
  for(let i=1;i<4;i++){
   const h=Math.min(cuts[i],H(x[i])-.04);
   if(h>.56){op(i,u,.506,h,1);prism(rect(x[i]+t,w[i]-2*t,t,.008),.53,h-.025,'paint');LED(x[i]+w[i]/2,h-.04,u-.04,w[i]-.07);op(i,u,h,H,i===3?2:1)}
  }
 }else if(id==='S'){
  for(let i=0;i<4;i++)c(i,i===3?u:d,0,H,false);
 }else if(id==='T'){
  for(let i=0;i<4;i++)dr(i,d,0,.50,1);
  box(0,.50,0,w.reduce((a,b)=>a+b,0),.032,d,'accentWood');
  for(const [a,b,y] of [[1,3,.84],[2,3,1.15],[3,3,1.45]]){
   const span=x[b]+w[b]-x[a];if(H(x[a])>y+.04){box(x[a],y,0,span,.025,u,'accentWood');LED(x[a]+span/2,y-.01,u-.05,Math.max(.15,span-.08))}
  }
 }else if(id==='U'){
  dr(0,d,0,H,3);tallPullout(x[1],w[1],d,s);c(2,d);op(3,u,0,H,5);
 }else if(id==='V'){
  dr(0,d);c(1,d,0,H,false);
  const height=Math.min(.98,H(x[2])-.055);
  sliderPair(x[2],w[2]+w[3],d,0,height);
  op(2,u,height,H,1);op(3,u,height,H,3);
 }else if(id==='W'){
  for(let i=0;i<3;i++)detailCabinet(x[i],w[i],d,0,H,'shaker',k);
  op(3,u,0,H,4);LED(x[3]+w[3]/2,H(x[3])-.045,u-.05,w[3]-.08);
 }
}
