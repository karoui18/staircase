import {S,measured,rect,box,prism,polygonArea} from './core.js';
// Photo-derived appearance, anchored to the prior measured underside.
// Sketch annotation dimensions deliberately not imported.
// Ceiling and upper-floor levels are estimates from the photograph, not sketch dimensions.
const architecture={ceilingY:2.44,upperFloorY:2.70};
// Same coordinated tread plan as staircase_geometry_study.json (millimetres converted
// to metres and translated by -15 mm to retain the centred cabinet envelope).
// Dimensions in this study are illustrative except the prior measured underside.
const stairSpec={start:-.015,stepCount:10,rise:.180,going:.254,entryProjection:.250,stringerHeight:.275,stringerThickness:.042,treadThickness:.032,railHeight:.743,baluster:.024,spacing:.145};
const stairEnd=()=>stairSpec.start+stairSpec.stepCount*stairSpec.going;
const stairMaterials=['stairStringer','stairTread','stairRiser','stairPost','stairRail'];
function stairPlan(sd,projection=stairSpec.entryProjection){
 const x0=stairSpec.start,sp=stairSpec,pivot=[x0,sd];
 const outer=a=>{const q=sd/Math.max(Math.cos(a),Math.sin(a));return [x0-q*Math.cos(a),sd-q*Math.sin(a)]};
 const out=[{n:1,kind:'entry',pts:rect(x0-sd,sd,sd,projection),edge:[[x0-sd,sd+projection],[x0,sd+projection]],y:sp.rise}];
 for(let i=0;i<3;i++){
  const a=i*Math.PI/6,b=(i+1)*Math.PI/6,pts=[pivot,outer(a)];
  if(a<Math.PI/4&&b>Math.PI/4)pts.push(outer(Math.PI/4));pts.push(outer(b));
  out.push({n:i+2,kind:'winder',pts,edge:[pivot,outer(a)],y:(i+2)*sp.rise});
 }
 for(let i=0;i<sp.stepCount;i++){
  const x=x0+i*sp.going;
  out.push({n:i+5,kind:'straight',pts:rect(x,sp.going,0,sd),edge:[[x,0],[x,sd]],y:(i+5)*sp.rise});
 }
 return out;
}
// Keep the plan and all step levels unchanged. Recess just the concealed
// timber joints by 1.5 mm so tread/riser faces cannot coincide with the
// visible outer faces of the stringers or the entry fascia.
const stairJoint=.0015;
function clipStairEdge(poly,axis,edge,keepGreater){
 const out=[],inside=p=>keepGreater?p[axis]>=edge-1e-10:p[axis]<=edge+1e-10;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);
  if(ia)out.push(a);
  if(ia!==ib){const t=(edge-a[axis])/(b[axis]-a[axis]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}
 }
 return out;
}
function stairJoinFootprint(pts,t,sd){
 const x0=stairSpec.start,e=stairJoint;
 let p=clipStairEdge(pts,1,e,true);
 if(t.kind==='straight')return clipStairEdge(p,1,sd-e,false);
 p=clipStairEdge(p,0,x0-sd+e,true);
 // The inner entry skirt lies on x0. Only its hidden tread edge is recessed.
 return clipStairEdge(p,0,x0-e,false);
}
// Riser is a narrow vertical surface along the leading edge, not a solid block.
function treadRiser(t,sp,sd){
 const [a,b]=t.edge,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
 const cx=t.pts.reduce((v,p)=>v+p[0],0)/t.pts.length,cz=t.pts.reduce((v,p)=>v+p[1],0)/t.pts.length;
 let nx=-dz/l*.022,nz=dx/l*.022;
 if((cx-a[0])*nx+(cz-a[1])*nz<0){nx=-nx;nz=-nz}
 // The full edge terminates at the stringer; all thickness lies towards the tread.
 const strip=[a,b,[b[0]+nx,b[1]+nz],[a[0]+nx,a[1]+nz]];
 // Trim the ends of the radial riser to the same concealed joint envelope.
 prism(stairJoinFootprint(strip,t,sd),t.y-sp.rise,t.y-sp.treadThickness,'stairRiser');
}
function buildPhotoStair(sd,topView=false,projection=stairSpec.entryProjection,fullPlan=false){
 const sp=stairSpec,x0=sp.start,x1=stairEnd(),plan=stairPlan(sd,projection);
 const railBottom=x=>S(x)+sp.stringerHeight+sp.railHeight;
 for(const t of plan){
  if(topView&&t.kind==='straight'&&!fullPlan)continue;
  if(!topView)treadRiser(t,sp,sd);
  // Preserve the exact approved footprint in the technical plan view.
  prism(topView?t.pts:stairJoinFootprint(t.pts,t,sd),t.y-sp.treadThickness,t.y,'stairTread');
 }
 if(topView)return;
 // Lower turn: timber outer stringer along the entry leg and rear return, using
 // the same outer winder boundary stations as the tread plan.
 const outerX=x0-sd,breakZ=sd-sd*Math.tan(Math.PI/6),breakX=x0-sd*Math.tan(Math.PI/6);
 // Only the short entry-end segment changes: its underside now descends
 // diagonally from 200 mm to the floor at the nose of the first step.
 const outerProfile=[[0,.415],[breakZ,.355],[sd,.200],[sd+projection,0]];
 for(let i=0;i<outerProfile.length-1;i++){
  const [a,ha]=outerProfile[i],[b,hb]=outerProfile[i+1];
  const base=(x,z)=>ha+(hb-ha)*(z-a)/(b-a);
  prism(rect(outerX,.04,a,b-a),base,(x,z)=>base(x,z)+.275,'stairStringer');
 }
 // Butt the return board against the outer skirt instead of superimposing
 // two boards on the same exposed corner plane.
 const backStart=outerX+.04;
 const backProfile=[[backStart,.415+(.475-.415)*(backStart-outerX)/(breakX-outerX)],[breakX,.475],[x0,S(x0)]];
 for(let i=0;i<backProfile.length-1;i++){
  const [a,ha]=backProfile[i],[b,hb]=backProfile[i+1];
  const base=x=>ha+(hb-ha)*(x-a)/(b-a);
  prism(rect(a,b-a,0,.045),base,x=>base(x)+.275,'stairStringer');
 }
 // Main flight stringers follow measured underside, not the stair-step silhouette.
 const knots=[x0,.485,.985,1.485,1.985,x1-.254,x1];
 const stringerTop=x=>S(x)+sp.stringerHeight-Math.max(0,S(x1)+sp.stringerHeight-architecture.upperFloorY)*Math.max(0,Math.min(1,(x-(x1-.254))/.254));
 for(let i=0;i<knots.length-1;i++){
  const a=knots[i],w=knots[i+1]-a;
  prism(rect(a,w,sd-sp.stringerThickness,sp.stringerThickness),S,stringerTop,'stairStringer');
  prism(rect(a,w,0,sp.stringerThickness),S,stringerTop,'stairStringer');
 }
 // Final riser leads from tread 14 at 2520 to the landing at 2700.
 box(x1,14*sp.rise,sp.stringerThickness,.022,sp.rise,sd-2*sp.stringerThickness,'stairRiser');
 // Main corner newel and sloping balustrade.
 const postX=x0-.078,postZ=sd-.082;
 box(postX,0,postZ,.078,railBottom(x0)+.07,.078,'stairPost');
 for(let x=x0+.13;x<x1-.04;x+=sp.spacing){
  const y=stringerTop(x)-.005;
  box(x-sp.baluster/2,y,sd-.036-sp.baluster/2,sp.baluster,railBottom(x)-y,sp.baluster,'stairPost');
 }
 for(let i=0;i<knots.length-1;i++)prism(rect(knots[i],knots[i+1]-knots[i],sd-.067,.062),railBottom,x=>railBottom(x)+.058,'stairRail');
 box(x1,architecture.upperFloorY,sd-.077,.076,railBottom(x1)+.08-architecture.upperFloorY,.076,'stairPost');
 // Entry newel projects forward in Z, not leftwards in X. Rail and spindle
 // heights follow that perpendicular leg and meet the corner newel.
 const entryZ=sd+projection-.078,cornerZ=sd,lowY=1.00,highY=1.25;
 box(postX,0,entryZ,.078,1.065,.078,'stairPost');
 const fascia=(x,z)=>Math.max(0,.365-(z-cornerZ)*(.365-.205)/(entryZ-cornerZ));
 prism(rect(postX+.036,.042,cornerZ,entryZ-cornerZ),0,fascia,'stairStringer');
 const rail=(x,z)=>highY+(lowY-highY)*(z-cornerZ)/(entryZ-cornerZ);
 prism(rect(postX+.01,.058,cornerZ,entryZ-cornerZ),rail,(x,z)=>rail(x,z)+.05,'stairRail');
 for(const f of [.35,.67]){const z=cornerZ+(entryZ-cornerZ)*f;prism(rect(postX+.045,.026,z-.013,.026),fascia,rail,'stairPost');}
}
// Display section: with the ceiling enabled, omit the portion of the stair
// above the ceiling line, rather than exposing the upper-floor balustrade.
function clipX(poly,edge,keepLeft){
 const out=[],inside=p=>keepLeft?p[0]<=edge+1e-10:p[0]>=edge-1e-10;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);
  if(ia)out.push(a);
  if(ia!==ib){const t=(edge-a[0])/(b[0]-a[0]);out.push([edge,a[1]+t*(b[1]-a[1])]);}
 }
 return out;
}
function sectionStair(o,cap){
 // The lower-leg rail/stringer slope in Z; they are entirely below the ceiling.
 if(o.pts.every(([x,z])=>o.hi(x,z)<=cap+1e-9))return [o];
 const xs=o.pts.map(p=>p[0]),a=Math.min(...xs),b=Math.max(...xs);
 if(b-a<1e-10)return [];
 const loA=o.lo(a),loB=o.lo(b),hiA=o.hi(a),hiB=o.hi(b);
 if(Math.min(loA,loB)>=cap-1e-9)return [];
 if(Math.max(hiA,hiB)<=cap+1e-9)return [o];
 let cuts=[a,b];
 for(const [u,v] of [[loA,loB],[hiA,hiB]])if((u-cap)*(v-cap)<0)cuts.push(a+(cap-u)*(b-a)/(v-u));
 cuts=[...new Set(cuts)].sort((u,v)=>u-v);
 const out=[];
 for(let i=0;i<cuts.length-1;i++){
  const l=cuts[i],h=cuts[i+1],m=(l+h)/2;
  if(o.lo(m)>=cap-1e-9)continue;
  const pts=clipX(clipX(o.pts,l,false),h,true);
  if(pts.length<3||polygonArea(pts)<1e-10)continue;
  out.push({...o,pts,hi:x=>Math.max(o.lo(x),Math.min(cap,o.hi(x)))});
 }
 return out;
}
function buildUpperStructure(left,right,sd,opp,showCeiling){
 const end=stairEnd(),upper=architecture.upperFloorY,ceil=architecture.ceilingY;
 const xmax=Math.max(right,end+.35);
 // Upper landing is the fifteenth level, one rise above tread 14.
 // With the ceiling hidden it remains visible as a small structural landing.
 if(showCeiling){
  // Opening (trémie) is left open over the flight and lower turn.
  box(left-.10,ceil,sd+.018,xmax-left+.20,upper-ceil,Math.max(.06,opp+.18-sd-.018),'ceiling');
  box(end,ceil,-.12,xmax-end,upper-ceil-.018,sd+.138,'ceiling');
 }else{
  box(end,ceil,0,xmax-end,upper-ceil-.018,sd,'slabEdge');
 }
 // Separate finish layer flush with the upper floor level.
 box(end,upper-.018,0,xmax-end,.018,sd,'landing');
}

export {architecture,stairSpec,stairEnd,stairMaterials,stairPlan,buildPhotoStair,sectionStair,buildUpperStructure};
