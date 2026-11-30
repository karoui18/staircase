import {H,rect,fn,state,partKey,isOpen,registerPart,pickable,movePrism,prism,box,segment} from '../core.js';

// Original meshes matching catalogue dimensions. Local width/depth can be
// transformed to the exposed right side; all dimensions in metres.
export function ikeaUnit({key,label,x,y,z,w,d,h,side=false,drawers=0,shelves=[],front='wood',door=true,left=false,feet=0,nordli=false}){
 const t=.018,dt=.018,reveal=.0015,at=([u,v])=>side?[x+v,z+u]:[x+u,z+v];
 const p=(u,v,W,D,Y,H,mat)=>{if(W>0&&D>0&&H>0)prism(rect(u,W,v,D).map(at),y+Y,y+Y+H,mat)};
 const leaf=(u,v,W,D,Y,HH,mat,px,pz,angle)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  prism(rect(u,W,v,D).map(([a,b])=>at([px+(a-px)*c-(b-pz)*s,pz+(a-px)*s+(b-pz)*c])),y+Y,y+Y+HH,mat);
 };
 if(feet>0)for(const fx of [.04,w-.08])for(const fz of [.04,d-.08])p(fx,fz,.04,.04,-feet,feet,'ikeaFoot');
 // Closed panels leave a 1.5 mm reveal. NORDLI dimensions include its front/top/plinth.
 const carcass=nordli?d-dt:d,low=nordli?.07:0;
 if(nordli)p(.008,.008,w-.016,carcass-.016,0,low,'ikeaFrame');
 p(0,0,w,carcass,low,t,'ikeaFrame');p(0,0,w,d,h-t,t,'ikeaFrame');
 p(0,0,t,carcass,low+t,h-low-2*t,'ikeaFrame');p(w-t,0,t,carcass,low+t,h-low-2*t,'ikeaFrame');
 p(t,0,w-2*t,.006,low+t,h-low-2*t,'ikeaFrame');
 for(const yy of shelves)p(t,.008,w-2*t,carcass-.025,yy,t,'ikeaFrame');
 if(drawers){
  const step=(h-low-(nordli?t:0))/drawers;
  for(let j=0;j<drawers;j++){
   const k=key+':drawer:'+j,open=isOpen(k),pull=open?Math.min(.36,carcass*.72):0,yy=low+j*step,ty=yy+.018,th=Math.max(.035,step*.60),td=nordli?.37:carcass-.047,tw=w-2*t-.014;
   registerPart(k,label+' · drawer '+(j+1));
   pickable(k,()=>{
    p(reveal,carcass+pull,w-2*reveal,dt,yy+reveal,step-2*reveal,front);
    // Recessed handle represented as a dark narrow inset, never a protruding knob.
    p(w*.32,carcass+pull+dt+.0005,w*.36,.001,yy+step*.82,.008,'dark');
    p(t+.007,.021+pull,tw,td,ty,.012,'ikeaFrame');
    p(t+.007,.021+pull,.012,td,ty+.012,th,'ikeaFrame');p(w-t-.019,.021+pull,.012,td,ty+.012,th,'ikeaFrame');
    p(t+.019,.021+pull,tw-.024,.012,ty+.012,th,'ikeaFrame');p(t+.019,.021+pull+td-.012,tw-.024,.012,ty+.012,th,'ikeaFrame');
   });
  }
 }else if(door){
  registerPart(key,label);const px=left?reveal:w-reveal,pz=d+dt/2,angle=isOpen(key)?(left?1:-1)*85*Math.PI/180:0;
  pickable(key,()=>{
   leaf(reveal,d+.001,w-2*reveal,dt,low+reveal,h-low-2*reveal,front,px,pz,angle);
   leaf(left?w-.048:.035,d+dt+.0015,.013,.001,h*.47,.065,'dark',px,pz,angle);
  });
 }
}
