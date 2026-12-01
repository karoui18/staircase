import {H,rect,fn,state,partKey,registerPart,pickable,movePrism,prism,box,segment} from '../core.js';
import {motionValue,rotationMotion,slideMotion} from '../motion.js';
// Storage estimates use clear modeled voids, not external cabinet volume.
function storage(type,x,w,depth,height,litres){if(!state.thumbnailMode&&litres>0)state.storage.push({type,x,w,depth,height,litres})}
function cabinet(x,w,d,lo,hi,mat='wood',handle=true,shelfCount=null){
 const top=fn(hi),t=.018,flat=Math.min(top(x),top(x+w));if(flat<lo+.001)return;
 // Short wedge stays a fixed filler when a hinged opening cannot be useful.
 if(flat<lo+.10){prism(rect(x+.002,w-.004,0,d),lo,hi,mat);return}
 const key=partKey('cabinet',x,lo),pose=motionValue(key),front=d-.021,px=x+w-.004,pz=d-.0105,angle=-Math.PI*.42*pose;
 registerPart(key,lo>.1?'Upper cupboard '+Math.round(x*1000)+' mm':'Tall cupboard '+Math.round(x*1000)+' mm');
 // Carcass: back, two sides, bottom, sloped top. None blocks the opening.
 prism(rect(x,w,0,t),lo,hi,mat);
 prism(rect(x,t,t,front-t),lo,hi,mat);prism(rect(x+w-t,t,t,front-t),lo,hi,mat);
 box(x+t,lo,t,w-2*t,t,front-t,mat);
 prism(rect(x+t,w-2*t,t,front-t),a=>Math.max(lo+t,top(a)-t),hi,mat);
 const inner=flat-lo;
 if(shelfCount!==null){for(let i=1;i<=shelfCount;i++){const y=lo+t+(inner-2*t)*i/(shelfCount+1);box(x+t,y,t,w-2*t,t,front-t,mat)}}
 else if(lo>.1&&inner>.32)box(x+t,lo+inner*.52,t,w-2*t,t,front-t,mat);
 if(shelfCount===null&&lo===0&&w>=.40&&inner>1.0){
  box(x+t,lo+inner*.78,t,w-2*t,t,front-t,mat);
  box(x+t+.025,lo+inner*.72,front*.52,w-2*t-.05,.023,.023,'metal');
  box(x+t,lo+.21,t,w-2*t,t,front-t,mat);
 }
 const ns=shelfCount??(lo>.1&&inner>.32?1:lo===0&&w>=.40&&inner>1.0?2:0);
 const clearH=Math.max(0,(top(x+t)+top(x+w-t))/2-lo-2*t-ns*t);
 storage('Cupboard',x,w-2*t,front-t,clearH,(w-2*t)*(front-t)*clearH*1000);
 // Hinge at the high/right side; the latch/handle is on the free left edge.
 pickable(key,()=>{
  movePrism(rect(x+.002,w-.004,front,.021),lo+.002,a=>Math.max(lo+.003,top(a)-.002),mat,px,pz,angle);
  if(handle&&flat>lo+.19){const y=lo===0?Math.min(.85,flat-.16):lo+.09;
   movePrism(rect(x+.027,.012,d,.012),y,y+.12,'dark',px,pz,angle)}
 },rotationMotion(key,px,pz,-Math.PI*.42,pose));
}
function openShelves(x,w,d,lo,hi,levels){
 const top=fn(hi),t=.018;
 if(Math.min(top(x),top(x+w))<lo+t)return;
 prism(rect(x,w,0,t),lo,hi,'accentWood');
 prism(rect(x,t,t,d-t),lo,hi,'accentWood');prism(rect(x+w-t,t,t,d-t),lo,hi,'accentWood');
 // Top fits between side/back panels instead of overlapping their outer faces.
 prism(rect(x+t,w-2*t,t,d-t),a=>Math.max(lo,top(a)-t),hi,'accentWood');
 for(let i=0;i<levels;i++){const y=lo+i*(Math.min(top(x),top(x+w))-lo)/levels;box(x+t,y,t,w-2*t,t,d-t,'accentWood')}
 const clearH=Math.max(0,(top(x+t)+top(x+w-t))/2-lo-(levels+1)*t);storage('Open shelves',x,w-2*t,d-t,clearH,(w-2*t)*(d-t)*clearH*1000);
}
function drawers(x,w,d,lo,hi,count){
 const top=fn(hi),bottom=lo+.05,flat=Math.min(top(x),top(x+w)),step=(flat-bottom)/count,t=.018;
 box(x,lo,0,w,.05,d-.03,'dark');if(step<=.04)return;
 box(x,bottom,0,t,flat-bottom,d-.03,'wood');box(x+w-t,bottom,0,t,flat-bottom,d-.03,'wood');
 box(x+t,bottom,0,w-2*t,flat-bottom,t,'wood');
 for(let j=0;j<count;j++){
  const y=bottom+j*step,key=partKey('drawer',x,lo,j),pose=motionValue(key),travel=Math.min(.43,d*.62),pull=travel*pose;
  registerPart(key,'Drawer '+(j+1)+' · '+Math.round(x*1000)+' mm');
  const iw=w-2*t-.010-.024,idepth=d-.03-t-.006-.024,ih=Math.max(.025,step*.68);storage('Drawer',x,iw,idepth,ih,iw*idepth*ih*1000);
  pickable(key,()=>{
   box(x+.004,y+.003,d-.03+pull,w-.008,step-.006,.03,'paint');
   box(x+w*.33,y+step*.78,d+pull,w*.34,.012,.012,'dark');
   // The tray is hollow, with separate bottom and four sides.
   const tx=x+t+.005,tw=w-2*t-.010,tz=t+pull,td=d-.03-t-.006,th=Math.max(.025,step*.68),by=y+.009;
   box(tx,by,tz,tw,.012,td,'wood');
   box(tx,by+.012,tz,.012,th,td,'wood');box(tx+tw-.012,by+.012,tz,.012,th,td,'wood');
   box(tx+.012,by+.012,tz,tw-.024,th,.012,'wood');
   box(tx+.012,by+.012,tz+td-.012,tw-.024,th,.012,'wood');
  },slideMotion(key,travel,pose));
 }
 if(typeof hi==='function'&&top(x+w)>flat+.001)prism(rect(x,w,0,d),flat,hi,'wood');
}
function base(widths,upperDepth=.45,niche=false,config=null){
 const depth=config?.depth??.82,count=config?.count??2;
 let x=0;for(const w of widths){drawers(x,w,depth,0,.587,count);x+=w}
 box(0,.587,0,x,.033,depth,'accentWood');
 let a=0;
 widths.forEach((w,i)=>{
  if(niche&&i===widths.length-1){
   openShelves(a,w,upperDepth,.62,H,1);
   for(let q=a+.045;q<a+w-.025;q+=.045)prism(rect(q,.012,.022,.008),.64,q=>H(q)-.018,'tread');
   box(a+w*.34,.64,.18,.12,.13,.12,'pot');
   prism([[a+w*.32,.22],[a+w*.39,.15],[a+w*.55,.19],[a+w*.60,.27],[a+w*.42,.32]],.77,.95,'plant');
  }else cabinet(a,w,upperDepth,.62,H,'wood',i>0,config?.shelves??null);
  a+=w;
 });
}
function bench(x,w,d){
 openShelves(x,w,d,0,.41,2);
 box(x,.41,0,w,.04,d,'fabric');
 prism(rect(x,w,0,.022),.45,H,'accentWood');
 for(let q=x+.025;q<x+w-.015;q+=.055)prism(rect(q,.012,.022,.008),.45,H,'tread');
 for(const f of [.38,.64,.85]){const q=x+w*f,y=Math.min(1.34,H(q)-.12);box(q-.012,y,.032,.024,.025,.035,'dark')}
}
function roundedColumn(x,r,depth=.82){
 r=Math.max(0,Math.min(1.97-x,depth,r));
 const right=1.97,front=depth,t=.022,top=H,key=partKey('rounded',x,0);
 const outline=[[x,0],[right,0]],curve=[];
 if(r>0){for(let i=0;i<=36;i++){const a=i*Math.PI/72;curve.push([right-r+r*Math.cos(a),front-r+r*Math.sin(a)])}}
 else curve.push([right,front]);
 if(right-r>x+1e-8||r===0)curve.push([x,front]);
 outline.push(...curve);
 registerPart(key,'Rounded tall cupboard (concept door)');
 // Full carcass with the original footprint and sloping top.
 prism(outline,0,t,'wood');
 prism(outline,a=>top(a)-t,top,'wood');
 prism(rect(x,t,t,front-2*t-.001),t,a=>top(a)-t,'wood');
 prism(rect(x,right-x,0,t),t,a=>top(a)-t,'wood');
 if(front-r>t)prism(rect(right-t,t,t,front-r-t),t,a=>top(a)-t,'wood');
 const flat=H(x),shelfY=flat*.78;
 // Inset the shelves from all carcass faces, including the curved front.
 const inset=t+.001,rr=Math.max(0,r-inset),cx=right-r,cz=front-r;
 let inner=[[x+inset,inset],[right-inset,inset]];
 if(rr>0){for(let i=0;i<=36;i++){const a=i*Math.PI/72;inner.push([cx+rr*Math.cos(a),cz+rr*Math.sin(a)])}}else inner.push([right-inset,front-inset]);
 inner.push([x+inset,front-inset]);
 function clipLeft(poly,min){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=a[0]>=min,ib=b[0]>=min;if(ia)out.push(a);if(ia!==ib){const f=(min-a[0])/(b[0]-a[0]);out.push([min,a[1]+f*(b[1]-a[1])])}}return out}
 const shelf=clipLeft(inner,x+inset);
 prism(shelf,shelfY,shelfY+t,'wood');prism(shelf,.21,.21+t,'wood');
 // Conservative usable height under the slope and actual inset shelf footprint.
 const clearH=Math.max(0,H(x+inset)-4*t),area=Math.abs(shelf.reduce((sum,p,i)=>{const q=shelf[(i+1)%shelf.length];return sum+p[0]*q[1]-p[1]*q[0]},0))/2;
 storage('Rounded cupboard',x,right-x-2*t,front-2*t,clearH,area*clearH*1000);
 const barDepth=Math.max(.15,(front-r)*.5);
 box(x+.05,shelfY-.08,barDepth,right-x-.10,.025,.025,'metal');
 // Curved front is a single conceptual leaf, pivoted at the end of the arc.
 // The final opening hardware and collision clearance require maker validation.
 const px=right,pz=front-r,pose=motionValue(key),angle=-Math.PI*.40*pose;
 pickable(key,()=>{
  // One continuous curved leaf, rather than overlapping extruded strips.
  // This removes seam-face z-fighting while retaining the outer envelope.
  const inside=curve.map(([a,b],i)=>{
   if(r>0&&i<=36){const f=Math.max(.001,r-t)/r;return [right-r+(a-(right-r))*f,front-r+(b-(front-r))*f]}
   return [a,front-t];
  });
  const doorPolygon=[...curve,...inside.reverse()];
  movePrism(doorPolygon,t+.002,q=>H(q)-t-.002,'wood',px,pz,angle);
  const hx=x+.035,hz=hx<=right-r?front:front-r+Math.sqrt(Math.max(0,r*r-(hx-(right-r))**2));
  movePrism(rect(hx,.014,hz,.014),.83,1.04,'dark',px,pz,angle);
 },rotationMotion(key,px,pz,-Math.PI*.40,pose));
}

export {cabinet,openShelves,drawers,base,bench,roundedColumn};
