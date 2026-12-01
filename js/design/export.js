import {$,state,colors,H,parts} from '../core.js';
import {closedFurniture,storageSummary,clearance} from './analysis.js';
import {activeStudy} from './study.js';
const mm=v=>Math.round(v*1000);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
const prefix=()=> 'staircase-'+state.active+(activeStudy()?'-study':'');
export function panelRows(){
 return closedFurniture().filter(p=>['furnitureWood','furniturePaint','furnitureInset','cane','tread'].includes(p.o.mat)).map((p,i)=>{
  const xs=p.pts.map(q=>q[0]),zs=p.pts.map(q=>q[1]);
  const heights=p.pts.map(q=>{const h=p.height(q);return h[1]-h[0]});
  const w=mm(Math.max(...xs)-Math.min(...xs)),d=mm(Math.max(...zs)-Math.min(...zs)),h=mm(p.hi-p.lo);
  const irregular=p.pts.length!==4||Math.max(...heights)-Math.min(...heights)>.001||p.pts.some((q,i)=>{const n=p.pts[(i+1)%p.pts.length];return Math.abs(q[0]-n[0])>.001&&Math.abs(q[1]-n[1])>.001});
  return {id:i+1,part:parts.get(p.o.pick)||'Fixed panel',material:p.o.mat,width:w,depth:d,height:h,shape:irregular?'Profile/curved - template needed':'Rectangular',profile:p.pts.map(q=>q.map(mm).join(':')).join(' ')}
 });
}
export function exportPanels(){
 const header=['ID','Part','Material','Bounding width mm','Bounding depth mm','Bounding height mm','Shape','Closed XZ outline mm'];
 const csv=v=>'"'+String(v).replaceAll('"','""')+'"';
 download(prefix()+'-panel-inventory.csv',[header.map(csv).join(','),...panelRows().map(r=>Object.values(r).map(csv).join(','))].join('\r\n'),'text/csv;charset=utf-8');
}
export function exportSVG(){
 const all=closedFurniture(),width=all.length?Math.max(...all.map(p=>mm(p.maxX))):1970,depth=Math.max(820,...all.map(p=>mm(p.maxZ))),x0=70,y0=2150,z0=2320,end=x0+width;
 const fill=p=>colors[p.o.mat]||'#aaa',poly=(pts,f)=>'<polygon points="'+pts.map(q=>q.join(',')).join(' ')+'" fill="'+f+'" fill-opacity=".72" stroke="#334155" stroke-width="1.5"/>';
 let markup='<svg xmlns="http://www.w3.org/2000/svg" width="2110mm" height="'+(z0+depth+100)+'mm" viewBox="0 0 2110 '+(z0+depth+100)+'"><rect width="100%" height="100%" fill="white"/><g font-family="sans-serif" font-size="24" fill="#24332b"><text x="70" y="36">Option '+esc(state.active)+(activeStudy()?' - editable study':' - original')+' | Concept drawing, mm</text>';
 const sorted=all.slice().sort((a,b)=>a.maxZ-b.maxZ);
 for(const p of sorted){const outline=p.pts.flatMap(q=>{const [lo,hi]=p.height(q);return [[x0+mm(q[0]),y0-mm(lo)],[x0+mm(q[0]),y0-mm(hi)]]});const lo=Math.min(...outline.map(q=>q[0])),hi=Math.max(...outline.map(q=>q[0]));const left=outline.filter(q=>q[0]===lo),right=outline.filter(q=>q[0]===hi);markup+=poly([[lo,Math.max(...left.map(q=>q[1]))],[hi,Math.max(...right.map(q=>q[1]))],[hi,Math.min(...right.map(q=>q[1]))],[lo,Math.min(...left.map(q=>q[1]))]],fill(p))}
 markup+='<path d="M70 '+(y0-635)+' L'+end+' '+(y0-mm(H(width/1000)))+'" fill="none" stroke="#64748b" stroke-dasharray="8 8"/><path d="M70 2190 H'+end+' M70 2178 V2202 M'+end+' 2178 V2202" stroke="#334155"/><text x="950" y="2220">'+width+' mm</text><text x="70" y="2290">Plan - closed parts</text>';
 for(const p of all)markup+=poly(p.pts.map(([x,z])=>[x0+mm(x),z0+mm(z)]),fill(p));
 markup+='<text x="70" y="'+(z0+depth+45)+'">Modeled depth '+depth+' mm - verify site and hardware before cutting</text></g></svg>';
 download(prefix()+'-concept.svg',markup,'image/svg+xml');
}
export function exportDXF(){
 const d=['0','SECTION','2','HEADER','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];
 for(const p of closedFurniture()){
  const layer=p.o.pick?'MOVING':'FIXED';
  for(let i=0;i<p.pts.length;i++){const a=p.pts[i],b=p.pts[(i+1)%p.pts.length];d.push('0','LINE','8',layer,'10',String(mm(a[0])),'20',String(mm(a[1])),'30','0','11',String(mm(b[0])),'21',String(mm(b[1])),'31','0')}
 }
 d.push('0','ENDSEC','0','EOF');download(prefix()+'-closed-plan.dxf',d.join('\r\n'),'application/dxf');
}
export function exportStudy(){
 download(prefix()+'-study.json',JSON.stringify({option:state.active,custom:activeStudy()||null,finish:$('finish').value,radius:Number($('radius').value),niche:$('niche').checked,corridor:Number($('corridor').value),storage:storageSummary(),clearance:clearance(),note:'Concept geometry, not production drawings'},null,2),'application/json');
}
