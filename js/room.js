import {$,val,state,parts,colors,box,segment,registerPart} from './core.js';
import {architecture,stairEnd,stairMaterials,buildPhotoStair,sectionStair,buildUpperStructure} from './staircase.js';
import {doorGeometry,addPaneledDoor,addWC,wcOpening} from './doors.js';
import {extendedContext,groundBounds,groundWCBounds,buildGroundFloor} from './ground-floor.js';
import {buildFurniture,rightDepth} from './options/index.js';
function build(){state.objects=[];state.marks=[];parts.clear();const r=val('radius'),corr=val('corridor'),gap=val('gap'),dw=val('doorWidth'),theta=+ $('swing').value*Math.PI/180,wc=val('wc'),opp=.82+corr,dx=1.97+gap,dr=dx+dw;
for(const id of ['radius','corridor','doorWidth','gap','wc','stairWidth','projection','wcWidth'])$(id+'V').value=$(id).value+' mm';$('swingV').value=$('swing').value+'°';
const f=$('finish').value;colors.wood=f==='walnut'?'#846043':'#c9b492';colors.paint=f==='white'?'#eeeae1':f==='walnut'?'#75685c':'#a7a49c';
if(!$('stairOnly').checked)buildFurniture(state.active,r,$('niche').checked);
if($('stairs').checked){
 const top=$('view').value==='top',sd=val('stairWidth');
 buildPhotoStair(sd,top,val('projection'),$('fullPlan').checked||$('stairOnly').checked);
 if(!$('stairOnly').checked&&$('room').checked&&$('ceiling').checked&&!top)state.objects=state.objects.flatMap(o=>stairMaterials.includes(o.mat)?sectionStair(o,architecture.ceilingY):[o]);
}
const extended=extendedContext(),bounds=groundBounds();
const left=extended?bounds.minX:($('stairs').checked?-val('stairWidth')-.15:-.2);
if($('stairOnly').checked){if($('view').value!=='top')buildUpperStructure(left,stairEnd()+.35,val('stairWidth'),1.8,false);return;}
if($('room').checked){
 const right=Math.max(dr+.25,stairEnd()+.35),intoRoom=$('doorDirection').value==='room';
 const top=$('view').value==='top',overview=$('view').value==='roomOverview',showCeiling=$('ceiling').checked&&!top&&!overview;
 const opening=wcOpening(right,opp,wc,val('wcWidth')),wb=extended?groundWCBounds(opening):null;
 if(extended){
  buildGroundFloor(bounds,right,opening,wb);
  if(showCeiling){
   if($('stairs').checked)buildUpperStructure(left,bounds.maxX,val('stairWidth'),bounds.maxZ-.18,true);
   else box(left,architecture.ceilingY,-.12,bounds.maxX-left,architecture.upperFloorY-architecture.ceilingY,bounds.maxZ+.12,'ceiling');
   box(left,architecture.ceilingY,bounds.minZ,bounds.maxX-left,architecture.upperFloorY-architecture.ceilingY,-.12-bounds.minZ,'ceiling');
  }else if(!top&&$('stairs').checked)buildUpperStructure(left,right,val('stairWidth'),opp,false);
 }else{
  if(!top&&$('stairs').checked)buildUpperStructure(left,right,val('stairWidth'),opp,showCeiling);
  else if(showCeiling)box(left,architecture.ceilingY,-.12,right-left,architecture.upperFloorY-architecture.ceilingY,opp+.30,'ceiling');
  box(left,-.032,-1.12,right+.10-left,.03,Math.max(opp+.18,val('stairWidth')+val('projection')+.12)+1.12,'floor');
 }
 box(left,0,-.12,dx-left,architecture.ceilingY,.12,'wall');box(dr,0,-.12,right-dr,architecture.ceilingY,.12,'wall');box(dx,2.04,-.12,dw,architecture.ceilingY-2.04,.12,'wall');
 // Left return wall, matching the enclosure at the lower quarter-turn.
 if(!extended&&$('view').value!=='right'&&$('view').value!=='persp')box(left-.10,0,-.12,.10,architecture.ceilingY,opp+.30,'wall');
 const wcDoor=addWC(right,opp,top,$('cutaway').checked,wb);
 if(!extended){
 // Indicative shallow WC interior beyond the door, revealed by opening the leaf.
 // No fixtures or unseen dimensions are asserted.
 box(right+.10,-.032,wcDoor.lo-.10,.95,.03,wcDoor.width+.20,'roomTile');
 box(right+1.05,0,wcDoor.lo-.10,.07,2.44,wcDoor.width+.20,'wall');
 box(right+.10,0,wcDoor.lo-.17,.95,2.44,.07,'wall');
 box(right+.10,0,wcDoor.hi+.10,.95,2.44,.07,'wall');
 }
 box(left,0,0,dx-left,.075,.016,'skirting');box(dr,0,0,.25,.075,.016,'skirting');
 box(dx-.038,0,-.12,.038,2.078,.17,'frame');box(dr,0,-.12,.038,2.078,.17,'frame');box(dx-.038,2.04,-.12,dw+.076,.038,.17,'frame');
 registerPart('bedroom','Bedroom door');addPaneledDoor(dx,dr,theta,intoRoom);
 if(!extended)box(dx-.10,0,-1.12,dw+.20,2.44,.07,'wall');
 box(dx-.17,1.03,.004,.079,.079,.009,'frame');box(dx-.15,1.05,.013,.039,.039,.003,'doorPanel');box(dx-.17,.20,.004,.075,.075,.008,'frame');
 state.marks.push({p:[dx+dw/2,2.15,.07],t:'Right hinge · '+(intoRoom?'opens into room':'opens into hall')});
 if(!extended)state.marks.push({p:[1.2,.015,.82+corr/2],t:Math.round((opp-rightDepth(state.active))*1000)+' mm right-column passage (assumed)'});
 if(extended&&top){state.marks.push({p:[(bounds.minX+right)/2,.02,bounds.minZ+1.4],t:'Bedroom / dressing'},{p:[right+.60,.02,(wb.start+wb.end)/2],t:'WC'},{p:[bounds.maxX-1.6,.02,-.25],t:'Kitchen'},{p:[bounds.minX+2.3,.02,3.8],t:'Living / dining'},{p:[bounds.maxX-1.2,.02,bounds.minZ+.8],t:'Utility'});}
 const d=doorGeometry(dx,dr,0,intoRoom);
 if(top||$('cutaway').checked)for(let i=0;i<24;i++){const a=i*Math.PI/48,b=(i+1)*Math.PI/48;segment(d.hx-d.l*Math.cos(a),d.hz+d.sign*d.l*Math.sin(a),d.hx-d.l*Math.cos(b),d.hz+d.sign*d.l*Math.sin(b),.006,.002,.006,'wc')}
}else box(left,-.032,-.1,2.70-left,.03,Math.max(1.3,val('stairWidth')+val('projection')+.20),'floor');
}

export {build};
