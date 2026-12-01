// Physically based material library. Original, deterministic, seamless procedural
// maps: no external image requests and no changes to the underlying geometry.
// Albedo is sRGB; normals and roughness are linear non-colour data.
import {stairMaterials} from '../staircase.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const fract=x=>x-Math.floor(x);
const hash=(x,y,seed)=>fract(Math.sin(x*127.1+y*311.7+seed*19.13)*43758.5453);
const wrap=(x,n)=>(x%n+n)%n;
function noise(u,v,nx,ny,seed){
 const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y);
 const sx=fract(x),sy=fract(y),a=sx*sx*(3-2*sx),b=sy*sy*(3-2*sy);
 const q=(i,j)=>hash(wrap(i,nx),wrap(j,ny),seed);
 return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;
}
function canvas(w,h,fill){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=fill(x,y);
  im.data[i]=v[0];im.data[i+1]=v[1];im.data[i+2]=v[2];im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);return c;
}
function maps(T,renderer,kind){
 const w=256,h=512,field=new Float32Array(w*h),variation=new Float32Array(w*h),wood=kind==='oak',brushed=kind==='metal';
 const baseR={oak:.48,plaster:.88,lacquer:.46,metal:.33,tile:.37}[kind];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=y*w+x;
  if(wood){
   const warp=.018*(noise(u,v,4,3,7)-.5)+.004*Math.sin(2*Math.PI*v);
   const vein=noise(u+warp,v,57,3,12),fine=noise(u+warp,v,117,7,17),growth=.5+.5*Math.sin(2*Math.PI*(u*12+1.6*noise(u,v,5,3,4)));
   field[i]=.53*vein+.27*fine+.20*growth;
   variation[i]=.55*noise(u+warp,v,18,2,3)+.45*field[i];
  }else if(brushed){
   field[i]=noise(u,v,110,4,21);variation[i]=noise(u,v,44,2,22);
  }else{
   field[i]=.62*noise(u,v,83,151,31)+.38*noise(u,v,32,55,32);
   variation[i]=noise(u,v,28,47,38);
  }
 }
 const tex=(c,srgb=false)=>{const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
 const sample=(x,y)=>field[wrap(y,h)*w+wrap(x,w)];
 const normal=tex(canvas(w,h,(x,y)=>{
  const strength=wood?1.35:brushed?.85:.30,dx=(sample(x+1,y)-sample(x-1,y))*strength,dy=(sample(x,y+1)-sample(x,y-1))*strength;
  const l=Math.hypot(dx,dy,1);
  return [127.5*(1-dx/l),127.5*(1+dy/l),127.5*(1+1/l)];
 }));
 const rough=tex(canvas(w,h,(x,y)=>{
  const i=y*w+x,r=255*clamp(baseR+(variation[i]-.5)*(wood?.25:.12),.10,.98);return [r,r,r];
 }));
 const albedo=wood?tex(canvas(w,h,(x,y)=>{
  const i=y*w+x,n=variation[i],grain=field[i],a=clamp(.88+.18*n-.06*(1-grain),.76,1);
  return [255*a,253*a,249*a];
 }),true):null;
 return {normal,rough,albedo};
}
export function createPBRMaterials(T,renderer,colors){
 const oak=maps(T,renderer,'oak'),plaster=maps(T,renderer,'plaster'),lacquer=maps(T,renderer,'lacquer'),metal=maps(T,renderer,'metal'),tile=maps(T,renderer,'tile');
 const physical=(cfg)=>new T.MeshPhysicalMaterial({metalness:0,roughness:1,ior:1.48,...cfg});
 const oakCfg={map:oak.albedo,normalMap:oak.normal,roughnessMap:oak.rough,normalScale:new T.Vector2(.42,.42),clearcoat:.13,clearcoatRoughness:.44};
 const boardMaterial=physical({...oakCfg,color:0xffffff,vertexColors:true,clearcoat:.24,clearcoatRoughness:.32,normalScale:new T.Vector2(.38,.38)});
 const weave=document.createElement('canvas');weave.width=weave.height=128;const ctx=weave.getContext('2d');ctx.fillStyle='#695b45';ctx.fillRect(0,0,128,128);
 for(let y=0;y<128;y+=16)for(let x=0;x<128;x+=16){ctx.fillStyle='#ead4ad';ctx.fillRect(x+2,y,7,16);ctx.fillStyle='#c9a779';ctx.fillRect(x,y+3,16,6);ctx.fillStyle='#f0ddba';if((x+y)%32===0)ctx.fillRect(x+2,y+2,7,8)}
 const caneMap=new T.CanvasTexture(weave);caneMap.colorSpace=T.SRGBColorSpace;caneMap.wrapS=caneMap.wrapT=T.RepeatWrapping;
 const materials={};
 for(const k of Object.keys(colors)){
  let cfg={color:colors[k],roughness:.72};
  if(['wood','furnitureWood','tread','landing',...stairMaterials].includes(k))cfg={...cfg,...oakCfg,roughness:1};
  else if(['wall','ceiling','slabEdge'].includes(k))cfg={...cfg,roughness:1,roughnessMap:plaster.rough,normalMap:plaster.normal,normalScale:new T.Vector2(.20,.20)};
  else if(['paint','furniturePaint','furnitureInset','door','doorPanel','frame','skirting'].includes(k))cfg={...cfg,roughness:1,roughnessMap:lacquer.rough,normalMap:lacquer.normal,normalScale:new T.Vector2(.13,.13),clearcoat:.12,clearcoatRoughness:.36};
  else if(k==='cane')cfg={...cfg,map:caneMap,roughness:.88};
  else if(k==='metal')cfg={...cfg,roughness:1,metalness:1,roughnessMap:metal.rough,normalMap:metal.normal,normalScale:new T.Vector2(.22,.22)};
  else if(k==='roomTile')cfg={...cfg,roughness:1,roughnessMap:tile.rough,normalMap:tile.normal,normalScale:new T.Vector2(.12,.12),clearcoat:.20,clearcoatRoughness:.25};
  else if(k==='glass')cfg={...cfg,color:colors[k],roughness:.12,ior:1.50,transparent:true,opacity:.085,depthWrite:false,clearcoat:1,clearcoatRoughness:.10};
  else if(k==='windowFrame')cfg={...cfg,roughness:.46};
  else if(k==='floor')cfg={...cfg,color:'#89623d',roughness:.76};
  if(['doorPanel','frame','skirting','wc'].includes(k))Object.assign(cfg,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  materials[k]=physical(cfg);
  // Ray-traced shadows must use opaque surfaces even when raster cutaway lights
  // intentionally suppress some mesh shadow casting.
  materials[k].castShadow=k!=='glass';
 }
 boardMaterial.castShadow=true;
 return {materials,boardMaterial};
}
// Orthogonal face-projected UVs, measured in metres. The grain follows the
// long direction of timber, not stretched over the entire extruded profile.
export function applyMaterialUV(g,o){
 const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
 if(!uv||!n)return;
 const wood=['wood','furnitureWood','tread','landing',...stairMaterials].includes(o.mat),xs=o.pts.map(q=>q[0]),zs=o.pts.map(q=>q[1]);
 const lower=Math.max(...xs)-Math.min(...xs)<Math.max(...zs)-Math.min(...zs);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
  if(!wood){
   const scale=o.mat==='metal'?.055:o.mat==='cane'?.064:.30;
   if(Math.abs(ny)>.6)uv.setXY(i,x/scale,z/scale);
   else if(Math.abs(nx)>.6)uv.setXY(i,z/scale,y/scale);
   else uv.setXY(i,x/scale,y/scale);
   continue;
  }
  let a=0,b=1,c=0; // vertical cabinet and newel grain
  if(o.mat==='stairStringer'||o.mat==='stairRail'){a=lower?0:1;b=lower?-.55:.709;c=lower?1:0;}
  else if(['stairTread','stairRiser','tread','landing'].includes(o.mat)){a=0;b=0;c=1;}
  // Project preferred grain axis into the tangent plane.
  let dot=a*nx+b*ny+c*nz;a-=dot*nx;b-=dot*ny;c-=dot*nz;
  let l=Math.hypot(a,b,c);
  if(l<.05){a=1;b=0;c=0;dot=nx;a-=dot*nx;b-=dot*ny;c-=dot*nz;l=Math.hypot(a,b,c);}
  if(l<.05){a=0;b=0;c=1;dot=nz;a-=dot*nx;b-=dot*ny;c-=dot*nz;l=Math.hypot(a,b,c);}
  if(l<1e-8)continue;
  a/=l;b/=l;c/=l;
  const ux=b*nz-c*ny,uy=c*nx-a*nz,uz=a*ny-b*nx;
  uv.setXY(i,(x*ux+y*uy+z*uz)/.24,(x*a+y*b+z*c)/1.10);
 }
 uv.needsUpdate=true;
}
