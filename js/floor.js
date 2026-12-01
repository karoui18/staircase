import {polygonArea} from './core.js';
const parquet={pitch:.14,run:.28,tones:['#c48f4f','#d4a669','#b68143','#cc9958','#c18b4d','#d5aa6b','#be9259','#b98a50']};
const mod=(n,m)=>(n%m+m)%m;
function floorBounds(o){
 return {minX:Math.min(...o.pts.map(p=>p[0])),maxX:Math.max(...o.pts.map(p=>p[0])),minZ:Math.min(...o.pts.map(p=>p[1])),maxZ:Math.max(...o.pts.map(p=>p[1]))};
}
function clipBoard(poly,b){
 for(const [axis,edge,sign] of [[0,b.minX,1],[0,b.maxX,-1],[1,b.minZ,1],[1,b.maxZ,-1]]){
  const next=[];for(let i=0;i<poly.length;i++){
   const a=poly[i],c=poly[(i+1)%poly.length],inside=p=>sign*(p[axis]-edge)>=-1e-10,ia=inside(a),ic=inside(c);
   if(ia)next.push(a);
   if(ia!==ic){const t=(edge-a[axis])/(c[axis]-a[axis]);const p=a.map((v,k)=>v+t*(c[k]-v));p[axis]=edge;next.push(p)}
  }poly=next;if(!poly.length)break;
 }
 return poly;
}
function floorBoards(bounds){
 const {pitch,run,tones}=parquet,out=[];
 const joint=.002;
 for(let j=Math.floor(bounds.minZ/run);j<Math.ceil(bounds.maxZ/run);j++){
  const z=j*run,offset=mod(j,2)*run,dir=mod(j,2)===0?1:-1,delta=dir*run;
  for(let i=Math.floor((bounds.minX-offset-Math.max(0,delta))/pitch)-1;i<=Math.ceil((bounds.maxX-offset-Math.min(0,delta))/pitch)+1;i++){
   const x=i*pitch+offset;
   // Leave a narrow dark joint in both directions. Mitred board tips share the same seam.
   const point=(u,t)=>[x+u+delta*t,z+run*t];
   const lo=joint/(2*run),hi=1-lo,pad=joint/Math.sqrt(2);
   const raw=[point(pad,lo),point(pitch-pad,lo),point(pitch-pad,hi),point(pad,hi)];
   const pts=clipBoard(raw,bounds);
   if(pts.length<3||polygonArea(pts)<1e-9)continue;
   const hash=mod(i*37+j*19+i*j*7,tones.length);
   out.push({pts,color:tones[hash],seed:mod(i*137+j*97,1009),x,z,dir,delta});
  }
 }
 return out;
}
function boardGrain(b){
 const lines=[];
 for(let n=1;n<14;n++){
  const f=n/14,base=b.x+f*parquet.pitch,phase=(b.seed+n*17)*.13;
  lines.push(Array.from({length:13},(_,i)=>{const t=i/12;return [base+b.delta*t+.0028*Math.sin(t*8+phase)*Math.sin(Math.PI*t),b.z+parquet.run*t]}));
 }
 return lines;
}
function svgFloor(o,project){
 const y=o.hi(0),toPoints=pts=>pts.map(([x,z])=>project([x,y,z]).map(n=>n.toFixed(2)).join(',')).join(' ');
 const outline=toPoints(o.pts),bounds=floorBounds(o),boards=floorBoards(bounds),key=Object.values(bounds).map(v=>Math.round(v*1000)).join('_'),clipId='parquet-floor-'+key;
 let markup='<defs><clipPath id="'+clipId+'"><polygon points="'+outline+'"/></clipPath></defs><polygon points="'+outline+'" fill="#89623d"/><g clip-path="url(#'+clipId+')">';
 for(const b of boards){
  const p=toPoints(b.pts);
  markup+='<polygon points="'+p+'" fill="'+b.color+'"/>';
  // Grain strokes stay within the board: clip against its own polygon as well as the floor.
  if(boards.length>350)continue; // keep the expanded SVG plan responsive
  const id='parquet-board-'+key+'-'+b.seed+'-'+b.x.toFixed(4)+'-'+b.z.toFixed(4);
  markup+='<defs><clipPath id="'+id+'"><polygon points="'+p+'"/></clipPath></defs><g clip-path="url(#'+id+')">';
  for(const [i,l] of boardGrain(b).entries())markup+='<polyline points="'+toPoints(l)+'" fill="none" stroke="'+(i%4===0?'#f0c98e':'#825126')+'" stroke-opacity="'+(i%4===0?.48:.35)+'" stroke-width="'+(i%4===0?.62:.5)+'"/>';
  markup+='</g>';
 }
 return markup+'</g>';
}
function parquetGrainCanvas(){
 const c=document.createElement('canvas');c.width=512;c.height=1024;
 const ctx=c.getContext('2d');ctx.fillStyle='#efe2ca';ctx.fillRect(0,0,c.width,c.height);
 let state=83721;const random=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 // Broad longitudinal tone variation and curved, fine grain; grayscale-ish tint
 // multiplies each board's independent honey-oak colour.
 for(let i=0;i<85;i++){
  const x=random()*512,w=3+random()*30;
  ctx.fillStyle=i%3===0?'rgba(255,255,255,.17)':'rgba(115,89,61,.055)';ctx.fillRect(x,0,w,1024);
 }
 for(let i=0;i<850;i++){
  const x=random()*512,phase=random()*Math.PI*2,amp=1+random()*7;
  ctx.strokeStyle=i%5===0?'rgba(255,255,255,.17)':'rgba(92,64,36,'+(.035+random()*.065)+')';
  ctx.lineWidth=.55+random()*2.2;ctx.beginPath();
  for(let y=0;y<=1024;y+=8){const q=x+amp*Math.sin(y*.007+phase)+1.4*Math.sin(y*.022+phase);if(y===0)ctx.moveTo(q,y);else ctx.lineTo(q,y)}
  ctx.stroke();
 }
 return c;
}

export {parquet,floorBounds,floorBoards,svgFloor,parquetGrainCanvas};

// Bake the existing mitred plank pattern into a repeating 2.24m texture.
// 16 pitches and eight rows preserve the geometric pattern and join spacing.
export const parquetPeriod=2.24;
export function parquetAtlas(T,renderer){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const ctx=c.getContext('2d'),n=c.width/parquetPeriod;
 ctx.fillStyle='#89623d';ctx.fillRect(0,0,c.width,c.height);
 for(const b of floorBoards({minX:0,maxX:parquetPeriod,minZ:0,maxZ:parquetPeriod})){
  const point=([x,z])=>[x*n,(parquetPeriod-z)*n];
  ctx.beginPath();b.pts.forEach((p,i)=>{const [x,y]=point(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();
  ctx.fillStyle=b.color;ctx.fill();ctx.save();ctx.clip();
  for(const [i,l] of boardGrain(b).entries()){
   ctx.beginPath();l.forEach((p,j)=>{const [x,y]=point(p);j?ctx.lineTo(x,y):ctx.moveTo(x,y)});
   ctx.strokeStyle=i%4===0?'rgba(246,213,160,.28)':'rgba(111,71,34,.21)';ctx.lineWidth=i%4===0?.85:.6;ctx.stroke();
  }
  ctx.restore();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
}
