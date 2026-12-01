import {$,val,box,state} from './core.js';
import {architecture} from './staircase.js';

// Interior shell dimensions and room topology read from the 2022 ground-floor
// construction drawing (1:50). Registration to the later photographed stair
// and bedroom doorway is approximate; the local measured stair is authoritative.
// No original plan, photographs, address or personal identifiers are distributed.
export const groundSpec=Object.freeze({length:8.04,width:8.24,bedroomDepth:2.80,exteriorWall:.38,partition:.07,wcWidth:2.07,wcDepth:1.00,utilityWidth:1.55,utilityLength:2.51});
export function groundBounds(){
 const minX=-val('stairWidth')-.15,minZ=-groundSpec.bedroomDepth-groundSpec.partition;
 return {minX,maxX:minX+groundSpec.length,minZ,maxZ:minZ+groundSpec.width};
}
export function extendedContext(){
 return $('room').checked&&$('groundFloor').checked&&!$('stairOnly').checked&&['top','roomOverview','wcExit'].includes($('view').value);
}
export function groundWCBounds(w){
 const end=Math.max(1.70,w.hi+.10);
 return {start:end-groundSpec.wcWidth,end,depth:groundSpec.wcDepth};
}
// Construct a wall in disjoint spans around genuine openings. Direction X
// denotes a wall of fixed X, running along Z; direction Z is the converse.
// Exterior glazing shares the actual opening geometry with daylight emitters.
// A thin clear pane is represented with alpha-blended PBR for fast interaction.
function apertureWall(axis,origin,start,end,thickness,height,openings=[],cut=false,inward=0){
 const cap=cut?Math.min(.26,height):height;
 const span=(a,b,y,h,mat='wall',normal=origin,t=thickness)=>{
  if(b-a<=1e-8||h<=1e-8)return;
  if(axis==='x')box(normal,y,a,t,h,b-a,mat);else box(a,y,normal,b-a,h,t,mat);
 };
 let cursor=start;
 for(const o of openings.slice().sort((a,b)=>a.a-b.a)){
  const a=Math.max(start,o.a),b=Math.min(end,o.b);
  if(b<=a||a<cursor-1e-8)continue;
  span(cursor,a,0,cap);
  const sill=Math.min(cap,o.sill),head=Math.min(cap,o.head);
  span(a,b,0,sill);span(a,b,head,cap-head);
  if(inward&&o.kind==='glazed'){
   const normal=origin+(inward>0?thickness+.025:-.025),centre=(a+b)/2,y=(o.sill+o.head)/2;
   state.windows.push({x:axis==='x'?normal:centre,y,z:axis==='x'?centre:normal,width:b-a-.076,height:o.head-o.sill-.076,nx:axis==='x'?inward:0,nz:axis==='z'?inward:0});
  }
  if(!cut){
   const f=.038,normal=origin+thickness*.5-.025,depth=.05,frameMat=o.kind==='glazed'?'windowFrame':'frame';
   span(a,a+f,o.sill,o.head-o.sill,frameMat,normal,depth);
   span(b-f,b,o.sill,o.head-o.sill,frameMat,normal,depth);
   span(a+f,b-f,o.head-f,f,frameMat,normal,depth);
   if(o.sill>0||o.kind==='glazed')span(a+f,b-f,o.sill,f,frameMat,normal,depth);
   if(o.kind==='glazed'&&b-a>1.0)span((a+b)/2-f/2,(a+b)/2+f/2,o.sill+f,o.head-o.sill-2*f,frameMat,normal,depth);
   if(o.kind==='glazed'){
    const paneNormal=origin+thickness*.5-.004,mid=(a+b)/2;
    if(b-a>1.0){span(a+f,mid-f/2,o.sill+f,o.head-o.sill-2*f,'glass',paneNormal,.008);span(mid+f/2,b-f,o.sill+f,o.head-o.sill-2*f,'glass',paneNormal,.008)}
    else span(a+f,b-f,o.sill+f,o.head-o.sill-2*f,'glass',paneNormal,.008);
   }
   if(o.kind==='entry')span(a+f,b-f,.012,o.head-f-.012,'door',normal+.006,.038);
  }
  cursor=b;
 }
 span(cursor,end,0,cap);
}
const opening=(a,b,sill,head,kind='glazed')=>({a,b,sill,head,kind});
function floor(x0,x1,z0,z1,mat='floor'){if(x1>x0&&z1>z0)box(x0,-.032,z0,x1-x0,.03,z1-z0,mat)}
function counter(x,z,w,d){
 if(w<=.04||d<=.04)return;
 box(x,.08,z,w,.80,d,'paint');box(x-.005,.881,z-.005,w+.010,.030,d+.010,'wood');
}
// Actual WC clear width/depth follow the plan. Door position stays adjustable,
// so its enclosing rectangle translates along Z if needed.
export function buildGroundFloor(b,right,w,wb){
 const {minX,maxX,minZ,maxZ}=b,h=architecture.ceilingY,ext=groundSpec.exteriorWall,t=groundSpec.partition;
 const overview=$('view').value==='roomOverview',wx=right+.10,far=wx+wb.depth;
 // Four nonoverlapping parquet regions surrounding the WC tile rectangle.
 floor(minX,wx,minZ,maxZ);floor(wx,far,minZ,wb.start);floor(wx,far,wb.end,maxZ);
 floor(far,maxX,minZ,maxZ);floor(wx,far,wb.start,wb.end,'roomTile');
 // Entry facade: bedroom French opening, 900 mm entrance, living French opening.
 // Opposite facade: utility window, kitchen French opening and 1600 mm slider.
 // Positions derived from the dimension chains, translated to the local axes.
 apertureWall('x',minX-ext,minZ,maxZ,ext,h,[
  opening(minZ+.90,minZ+2.10,0,2.15),
  opening(minZ+4.27,minZ+5.17,0,2.15,'entry'),
  opening(minZ+6.47,minZ+7.67,0,2.15)
 ],overview,1);
 apertureWall('x',maxX,minZ,maxZ,ext,h,[
  opening(minZ+.90,minZ+1.50,1.05,1.80),
  opening(minZ+2.78,minZ+3.98,0,2.15),
  opening(minZ+5.82,minZ+7.42,0,2.15)
 ],false,-1);
 // Dressing window shown on the side facade. The living-room side wall is
 // solid on the plan. Near exterior walls are cut only in the overview.
 apertureWall('z',minZ-ext,minX,maxX,ext,h,[
  opening(minX+4.13,minX+5.33,.90,2.15)
 ],false,1);
 apertureWall('z',maxZ,minX,maxX,ext,h,[],overview);
 // Bedroom / dressing transition. Preserve the photographed local bedroom
 // door; do not move it to the earlier construction-plan door location.
 apertureWall('x',right,minZ,wb.start,t,h,[
  opening(minZ+.75,minZ+1.55,0,2.04,'passage')
 ]);
 // WC back and returns; front wall and operable door are built by addWC.
 box(far,0,wb.start,t,h,wb.end-wb.start,'wall');
 box(wx,0,wb.start-t,wb.depth+t,h,t,'wall');
 box(wx,0,wb.end,wb.depth+t,h,t,'wall');
 // Utility room and the partition between the dressing and kitchen.
 const utilityZ=minZ+groundSpec.utilityWidth,utilityX=Math.max(maxX-groundSpec.utilityLength,far+t);
 if(utilityX<maxX-.4){
  apertureWall('x',utilityX-t,minZ,utilityZ,t,h,[]);
  apertureWall('z',utilityZ,utilityX,maxX,t,h,[
   opening(maxX-.90,maxX,0,2.04,'passage')
  ]);
 }
 // Plan shows a short divider along the dressing/shower area, next to the WC.
 // No unseen sanitary furniture or living-room furnishings are assumed.
 const dressingEnd=Math.min(utilityX,far+.60);
 if(dressingEnd>right)box(right,0,wb.start-t,dressingEnd-right,h,t,'wall');
 // Generic planned kitchen countertop runs. They indicate the plan's layout,
 // not a claim about the current appliances, cabinet fronts or decoration.
 const a=utilityZ+t,bz=minZ+2.78;
 counter(maxX-.60,a,.58,bz-a-.02);
 counter(maxX-.60,minZ+3.98+.03,.58,.58);
 const runStart=utilityZ+t,runEnd=Math.min(wb.end, maxZ-.30);
 if(far+t+.61<maxX-.70)counter(far+t+.02,runStart,.60,runEnd-runStart);
}
