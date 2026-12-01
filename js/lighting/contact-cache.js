// Camera-independent contact occlusion approximation (not irradiance GI).
export function createContactCache(T){
 const cache=new Map();
 const bounds=o=>{const x=o.pts.map(p=>p[0]),z=o.pts.map(p=>p[1]);return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]};
 function get(objects){
  const floors=objects.filter(o=>o.mat==='floor');if(!floors.length)return null;
  const bb=floors.map(bounds),b=[Math.min(...bb.map(v=>v[0])),Math.max(...bb.map(v=>v[1])),Math.min(...bb.map(v=>v[2])),Math.max(...bb.map(v=>v[3]))];
  const solids=objects.filter(o=>!o.pick&&!['floor','roomTile','glass','wc','metal','fabric','plant','pot','ceiling','slabEdge'].includes(o.mat)&&o.pts.some(([x,z])=>o.lo(x,z)<.06&&o.hi(x,z)>.10));
  const key=b.join(',')+'|'+solids.map(o=>o.pts.map(p=>p.map(v=>Math.round(v*1000)).join(',')).join(';')).sort().join('|');
  if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v}
  const dx=b[1]-b[0],dz=b[3]-b[2];if(dx<=0||dz<=0)return null;
  const w=Math.min(512,Math.max(64,Math.ceil(dx*84))),h=Math.min(512,Math.max(64,Math.ceil(dz*84)));
  const mask=document.createElement('canvas');mask.width=w;mask.height=h;
  const m=mask.getContext('2d');m.fillStyle='#000';for(const o of solids){
   m.beginPath();o.pts.forEach(([x,z],i)=>{const u=(x-b[0])/dx*w,v=(b[3]-z)/dz*h;i?m.lineTo(u,v):m.moveTo(u,v)});m.closePath();m.fill();
  }
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=.35;ctx.filter='blur('+Math.max(2,Math.round(.09*Math.min(w/dx,h/dz)))+'px)';ctx.drawImage(mask,0,0);
  ctx.filter='none';ctx.globalAlpha=.12;ctx.drawImage(mask,0,0);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.NoColorSpace;texture.channel=1;
  const value={texture,b,key};cache.set(key,value);
  if(cache.size>8){const first=cache.keys().next().value;cache.get(first).texture.dispose();cache.delete(first)}
  return value;
 }
 return {get,size:()=>cache.size};
}
export function attachContactUV(T,g,map){
 const a=g.attributes.position,b=map?.b,uv=[];
 for(let i=0;i<a.count;i++)uv.push(b?(a.getX(i)-b[0])/(b[1]-b[0]):0,b?(a.getZ(i)-b[2])/(b[3]-b[2]):0);
 g.setAttribute('uv1',new T.Float32BufferAttribute(uv,2));
}
