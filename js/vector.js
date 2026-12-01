import {$,stage,state,faces,shade,colors} from './core.js';
import {cameraBasis,target,dot,sub} from './camera.js';
import {stairMaterials} from './staircase.js';
import {svgFloor} from './floor.js';
import {extendedContext} from './ground-floor.js';
import {buildFurniture} from './options/index.js';
function svgRender(){if($('view').value==='wcExit'){stage.innerHTML='<div style="padding:24px;color:var(--ink)">First-person view requires WebGL. Use Front or Top for the vector preview.</div>';return;}const W=stage.clientWidth||800,Hh=stage.clientHeight||450,sc=(extendedContext()&&['top','roomOverview'].includes($('view').value)?Math.min(W/11.8,Hh/9.6):Math.min(W/($('stairs').checked?5.3:4.35),Hh/($('stairs').checked&&$('view').value!=='top'&&!($('room').checked&&$('ceiling').checked)?4.5:3.1))*($('room').checked?1:1.22))*state.zoom,b=cameraBasis(),t=target(),project=p=>{let q=sub(p,t);return [W/2+sc*dot(q,b.right),Hh/2-sc*dot(q,b.up)]};let fs=[];for(const o of state.objects)for(const f of (o.mat==='floor'?[faces(o)[0]]:faces(o))){const depth=f.v.reduce((s,p)=>s+dot(p,b.view),0)/f.v.length;fs.push({...f,depth,mat:o.mat,object:o})}fs.sort((a,b)=>(a.mat==='floor'?-100:a.depth)-(b.mat==='floor'?-100:b.depth));let markup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" aria-label="Interactive vector perspective"><defs><pattern id="grain" width="7" height="60" patternUnits="userSpaceOnUse"><path d="M1 0 Q4 30 1 60 M5 0 Q3 30 5 60" stroke="#5d4025" opacity=".11" stroke-width=".45" fill="none"/></pattern></defs>`;for(const f of fs){if(f.mat==='floor'){markup+=svgFloor(f.object,project);continue;}const p=f.v.map(v=>project(v).map(n=>n.toFixed(2)).join(',')).join(' ');markup+=`<polygon points="${p}" fill="${shade(colors[f.mat],f.k)}" stroke="${shade(colors[f.mat],.76)}" stroke-width=".45" stroke-linejoin="round"${f.mat==='glass'?' fill-opacity=".10" stroke-opacity=".20"':''}${f.object.pick?` data-part="${f.object.pick}" style="cursor:pointer"`:''}/>`;if(f.mat==='wood'||f.mat==='furnitureWood'||f.mat==='tread'||stairMaterials.includes(f.mat))markup+=`<polygon points="${p}" fill="url(#grain)" pointer-events="none"/>`}for(const m of state.marks){let [x,y]=project(m.p);markup+=`<text x="${x}" y="${y}" font-size="11" text-anchor="middle" fill="#43565a" stroke="#f2efe9" stroke-width="3" paint-order="stroke" font-family="system-ui">${m.t}</text>`}stage.innerHTML=markup+'</svg>'}
function thumbnail(id,r,niche){
 const saved=state.objects,prevThumbnail=state.thumbnailMode;state.objects=[];state.thumbnailMode=true;
 try{
  buildFurniture(id,r,niche);
  const a=.58,e=.28,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),right=[ca,0,-sa],up=[-sa*se,ce,-ca*se],view=[sa*ce,se,ca*ce],t=[.985,.99,.41];
  const project=p=>{const q=sub(p,t);return [60+41*dot(q,right),60-41*dot(q,up)]};
  const fs=state.objects.flatMap(o=>faces(o).map(f=>({...f,mat:o.mat,depth:f.v.reduce((s,p)=>s+dot(p,view),0)/f.v.length}))).sort((a,b)=>a.depth-b.depth);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true">'+fs.map(f=>'<polygon points="'+f.v.map(p=>project(p).map(n=>n.toFixed(2)).join(',')).join(' ')+'" fill="'+shade(colors[f.mat],f.k)+'" stroke="'+shade(colors[f.mat],.76)+'" stroke-width=".34" stroke-linejoin="round"/>').join('')+'</svg>';
 }finally{state.objects=saved;state.thumbnailMode=prevThumbnail}
}

export {svgRender,thumbnail};
