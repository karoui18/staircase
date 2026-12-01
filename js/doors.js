import {$,val,rect,prism,box,segment,pickable,registerPart,state} from './core.js';
import {architecture} from './staircase.js';
import {doorAngle,rotationMotion} from './motion.js';
function doorGeometry(dx,dr,theta,intoRoom){
 const sign=intoRoom?-1:1,hx=dr-.021,hz=intoRoom?-.091:.026,l=dr-dx-.042;
 const along=[-Math.cos(theta),sign*Math.sin(theta)],normal=[Math.sin(theta),sign*Math.cos(theta)];
 const at=(u,v)=>[hx+u*along[0]+v*normal[0],hz+u*along[1]+v*normal[1]];
 return {hx,hz,l,sign,at};
}
function addPaneledDoor(dx,dr,theta,intoRoom,transform=p=>p,key='bedroom',orientation=1){
 const d=doorGeometry(dx,dr,theta,intoRoom);const at=(u,v)=>transform(d.at(u,v));
 const [px,pz]=transform([d.hx,d.hz]),motion=rotationMotion(key,px,pz,-d.sign*orientation*Math.PI/2,theta/(Math.PI/2));
 const leaf=(u,w,y,h,v,th,mat)=>{if(w>0&&h>0)pickable(key,()=>prism([at(u,v),at(u+w,v),at(u+w,v+th),at(u,v+th)],y,y+h,mat),motion)};
 leaf(0,d.l,.012,2.016,-.019,.038,'door');
 for(const side of [-1,1]){
  const v=side===1?.019:-.023;
  for(const [y,h] of [[.18,.58],[.90,.94]]){
   const u=.105,w=d.l-.21,t=.018;
   leaf(u,w,y,t,v,.004,'doorPanel');leaf(u,w,y+h-t,t,v,.004,'doorPanel');
   leaf(u,t,y+t,h-2*t,v,.004,'doorPanel');leaf(u+w-t,t,y+t,h-2*t,v,.004,'doorPanel');
  }
  const spindle=d.l-.085;
  leaf(spindle-.017,.034,.94,.13,v,.009,'metal');
  leaf(spindle-.009,.018,1.018,.020,side===1?.024:-.046,.022,'metal');
  leaf(spindle-.105,.114,1.018,.018,side===1?.041:-.058,.017,'metal');
 }
 return d;
}
// WC wall is perpendicular to the rear wall: local door X maps to world Z,
// local door Z maps to -world X. The hinge can be reversed independently.
function wcOpening(right,opp,requested,width){
 const w=Math.min(width,opp-.20),c=Math.max(.10+w/2,Math.min(opp+.12-w/2,requested));
 return {right,lo:c-w/2,hi:c+w/2,width:w,centre:c};
}
function addWC(right,opp,top,showGuides,bounds=null){
 const w=wcOpening(right,opp,val('wc'),val('wcWidth')),h=2.04,ceil=architecture.ceilingY;
 const hinge=$('wcHinge').value,into=$('wcDirection').value==='room',theta=doorAngle('wc');
 // Wall spans along Z. Jambs and lintel bound a real opening.
 const start=bounds?.start??-.12,end=bounds?.end??(opp+.18);
 box(right,0,start,.10,ceil,w.lo-start,'wall');
 box(right,0,w.hi,.10,ceil,end-w.hi,'wall');
 box(right,h,w.lo,.10,ceil-h,w.width,'wall');
 box(right-.035,0,w.lo-.038,.17,h+.038,.038,'frame');
 box(right-.035,0,w.hi,.17,h+.038,.038,'frame');
 box(right-.035,h,w.lo-.038,.17,.038,w.width+.076,'frame');
 const transform=([u,v])=>[right-v,hinge==='far'?w.lo+u:w.hi-u];
 registerPart('wc','WC door');const d=addPaneledDoor(0,w.width,theta,into,transform,'wc',hinge==='far'?1:-1);
 // Tiny threshold and independent swing arc, visible only in plan/guide mode.
 box(right-.018,.001,w.lo,.136,.008,w.width,'frame');
 if(top||showGuides){
  const base=doorGeometry(0,w.width,0,into);
  for(let i=0;i<24;i++){
   const a=i*Math.PI/48,b=(i+1)*Math.PI/48;
   const point=t=>transform([base.hx-base.l*Math.cos(t),base.hz+base.sign*base.l*Math.sin(t)]);
   const p=point(a),q=point(b);segment(p[0],p[1],q[0],q[1],.006,.002,.006,'wc');
  }
  state.marks.push({p:[right-.15,.05,w.centre],t:'WC · 90° wall'});
 }
 $('wcV').value=Math.round(w.centre*1000)+' mm';$('wcSwingV').value=$('wcSwing').value+'°';
 return w;
}

export {doorGeometry,addPaneledDoor,wcOpening,addWC};
