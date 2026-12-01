import {$,H,state,prism,rect,polygonArea} from '../core.js';
import {cabinet,drawers,openShelves} from './custom-parts.js';

// The room builder places the switch's left edge at 1970 + gap - 170 mm.
// Keep a minimum 30 mm reserve, including at the smallest gap setting.
export const mWidth=1840;
export function switchLeft(){return 1800+Number($('gap').value||130)}
export function mEffectiveWidth(){return Math.min(mWidth,switchLeft()-30)}
export const mConcept={id:'M',title:'A · rounded end shelves',short:'Narrow tall cupboard · full-depth curved shelves',use:'Open storage · drawers · closed cupboard · rounded oak display',widths:[450,450,400,320,220],depth:820,upperDepth:820,drawers:3,shelves:0,principle:'Option A-inspired layout with a 320 mm cupboard and 220 mm rounded open end. Nominal width 1840 mm; retains 30 mm minimum modeled switch clearance.'};
export function roundedShelfTower(x,w,d,levels){
 const t=.018;
 // Open toward the corridor and right-hand door, with no solid outer side.
 // The back and left support span the depth; the shelf's front-right corner
 // is a true quarter circle, tangent to the right edge and front edge.
 const shape=(left,back)=>{
  const right=x+w,r=Math.min(right-left,d-back),cx=right-r,cz=d-r;
  const p=[[left,back],[right,back],[right,cz]];
  for(let i=1;i<=32;i++){const a=i*Math.PI/64;p.push([cx+r*Math.cos(a),cz+r*Math.sin(a)])}
  if(cx>left+1e-8)p.push([left,d]);
  return p;
 };
 const outer=shape(x,0),inside=shape(x+t,t),clearTop=H(x+t)-t;
 prism(outer,0,t,'accentWood');
 prism(rect(x,w,0,t),t,a=>H(a)-t,'accentWood');
 prism(rect(x,t,t,d-t),t,a=>H(a)-t,'accentWood');
 for(let i=1;i<=levels;i++){const y=t+(clearTop-t)*i/(levels+1);prism(inside,y,y+t,'accentWood')}
 prism(outer,a=>H(a)-t,H,'accentWood');
 if(!state.thumbnailMode)state.storage.push({type:'Rounded open shelves',x,w:w-t,depth:d-t,height:clearTop-t-levels*t,litres:polygonArea(inside)*(clearTop-t-levels*t)*1000});
}
export function buildM(study){
 const w=study.widths.map(v=>v/1000),d=study.depth/1000;
 // Only the adjacent cupboard changes width if the adjustable switch moves.
 // Preserve the shelf's nominal 220 mm width and full cabinet depth.
 w[3]-=(mWidth-mEffectiveWidth())/1000;
 let x=0;
 openShelves(x,w[0],d,0,H,study.shelves||3);x+=w[0];
 drawers(x,w[1],d,0,H,study.drawers);x+=w[1];
 openShelves(x,w[2],d,0,H,study.shelves||4);x+=w[2];
 cabinet(x,w[3],d,0,H,'wood',true,study.shelves||null);x+=w[3];
 roundedShelfTower(x,w[4],d,study.shelves||5);
}
