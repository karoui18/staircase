import {H,state,radii} from '../core.js';
import {conceptById,conceptStudy,buildConcept} from '../options/concepts.js';
import {cabinet,openShelves,drawers,base,bench,roundedColumn} from '../options/custom-parts.js';
export const studies=new Map();
export function makeStudy(design){if(conceptById(design.id))return conceptStudy(design.id,radii[design.id]);return {widths:[...design.widths],depth:820,upperDepth:design.id==='D'?400:450,drawers:design.id==='A'?3:2,shelves:0,radius:radii[design.id]||0}}
export function activeStudy(id=state.active){return studies.get(id)}
export function validateStudy(s,n,id=state.active){
 const concept=conceptById(id),mFamily=id==='M'||concept?.mVariant;
 return s.widths.length===n&&s.widths.every((w,i)=>Number.isInteger(w)&&w>=(mFamily&&i===n-1?150:250)&&w<=1100)&&s.widths.reduce((a,b)=>a+b,0)===(mFamily||concept?.inspiration?1840:1970)&&Number.isInteger(s.depth)&&s.depth>=450&&s.depth<=820&&Number.isInteger(s.upperDepth)&&s.upperDepth>=250&&s.upperDepth<=s.depth&&(!mFamily||s.upperDepth===s.depth)&&Number.isInteger(s.drawers)&&s.drawers>=1&&s.drawers<=3&&Number.isInteger(s.shelves)&&s.shelves>=0&&s.shelves<=5;
}
export function buildStudy(id,r,niche,s){
 if(conceptById(id)){buildConcept(id,r,niche,s);return}
 const w=s.widths.map(v=>v/1000),d=s.depth/1000,u=s.upperDepth/1000,config={depth:d,count:s.drawers,shelves:s.shelves||null};
 if(id==='A'){
  let x=0;w.forEach((v,i)=>{if(i===0||i===2)openShelves(x,v,d,0,H,s.shelves||(i===0?3:4));else if(i===1)drawers(x,v,d,0,H,s.drawers);else cabinet(x,v,d,0,H,'wood',true,s.shelves||null);x+=v});return;
 }
 const n=id==='B'?w.length:id==='C'||id==='F'?w.length-1:2;
 const left=w.slice(0,n),x=left.reduce((a,b)=>a+b,0);
 base(left,u,id==='F'&&niche,config);
 if(id==='C')cabinet(x,w[n],d,0,H,'wood',true,s.shelves||null);
 if(id==='D')bench(x,w[n],Math.min(d,.45));
 if(id==='E'){bench(x,w[n],Math.min(d,.48));roundedColumn(x+w[n],r,d)}
 if(id==='F')roundedColumn(x,r,d);
}
