import {H,rect,fn,state,partKey,isOpen,registerPart,pickable,movePrism,prism,box,segment} from '../core.js';
// IKEA France catalogue dimensions; original interactive meshes, not copied IKEA GLB.
const ikeaLayout={rear:.018,feet:.011,door:.016,frame:.018,width:.6,modules:[
 {x:.085,y:.011,d:.55,h:.6,shelves:[.29],sku:'10330972',doorSku:'40331060',name:'Shoes · lower left'},
 {x:.685,y:.011,d:.55,h:.6,shelves:[.29],sku:'10330972',doorSku:'40331060',name:'Accessories · middle lower'},
 {x:.685,y:.611,d:.55,h:.4,shelves:[],sku:'90330949',doorSku:'00331062',name:'Bags · middle upper'},
 {x:1.285,y:.011,d:.40,h:1.20,shelves:[.30,.60,.90],sku:'30330947',doorSku:'80331058',name:'Shallow cupboard · right'}
]};
function ikeaFrontDepth(m){return ikeaLayout.rear+m.d+ikeaLayout.door+.018}
function buildG(){
 const {rear:z,feet,frame:t,width:w,door:dt,modules}=ikeaLayout;
 for(const m of modules){
  const {x,y,d,h}=m,front=z+d,key='G:platsa:'+m.sku+':'+Math.round(x*1000)+':'+Math.round(y*1000);
  registerPart(key,'PLATSA · '+m.name);
  if(y===feet)for(const fx of [x+.035,x+w-.075])for(const fz of [z+.035,front-.075])box(fx,0,fz,.04,feet,.04,'ikeaFoot');
  box(x,y,z,w,t,d,'ikeaFrame');box(x,y+h-t,z,w,t,d,'ikeaFrame');
  box(x,y+t,z,t,h-2*t,d,'ikeaFrame');box(x+w-t,y+t,z,t,h-2*t,d,'ikeaFrame');
  box(x+t,y+t,z,w-2*t,h-2*t,.006,'ikeaFrame');
  for(const yy of m.shelves)box(x+t,y+yy,z+.008,w-2*t,t,d-.025,'ikeaFrame');
  const left=m.x>1,px=left?x+.002:x+w-.002,pz=front+dt/2,angle=isOpen(key)?(left?1:-1)*Math.PI*85/180:0;
  pickable(key,()=>{
   movePrism(rect(x+.002,w-.004,front,dt),y+.002,y+h-.002,'ikeaDoor',px,pz,angle);
   const hx=left?x+w-.004:x+.004,hy=y+h*.50;
   movePrism(rect(left?hx-.008:hx,.008,front+dt,.018),hy-.02,hy+.02,'dark',px,pz,angle);
  });
 }
}

export {buildG,ikeaLayout,ikeaFrontDepth};
