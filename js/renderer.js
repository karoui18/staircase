import {$,stage,status,state,colors} from './core.js';
import {stairMaterials} from './staircase.js';
import {floorBounds,floorBoards,parquetGrainCanvas} from './floor.js';
import {drawCamera} from './camera.js';
import {createLighting} from './lighting/index.js';
import {createGIController} from './lighting/gi.js';
export async function createRenderer(){
 const T=await import('three'),scene=new T.Scene();scene.background=new T.Color('#eae7e0');
 const camera=new T.PerspectiveCamera(36,1,.08,25),ortho=new T.OrthographicCamera(-1,1,1,-1,.08,25);
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 const group=new T.Group();scene.add(group);
 let gi=null,mode='studio',serial=0,giPending=null;
 const lighting=createLighting(T,renderer,scene,$('lightingStatus'));
 const draw3=()=>{const cam=drawCamera({renderer,scene,camera,ortho});if(mode==='gi'&&gi)gi.start(cam)};
 async function fallback(error,token){
  if(token!==serial)return;
  console.warn('GI fallback',error);gi?.stop();mode='studio';await lighting.set('studio');
  if(token!==serial)return;$('lightingMode').value='studio';$('giSettings').classList.add('hidden');
  $('lightingStatus').textContent='GI unavailable on this GPU · studio fallback';draw3();
 }
 async function setLighting(next){
  const token=++serial;gi?.stop();mode='studio';
  const ok=await lighting.set(next);if(token!==serial)return;
  if(!ok){$('lightingMode').value='studio';$('giSettings').classList.add('hidden');draw3();return}
  if(next==='gi'){
   try{giPending??=createGIController(T,renderer,scene,t=>{$('lightingStatus').textContent=t});gi=await giPending;if(token!==serial)return;gi.enable(e=>fallback(e,token));mode='gi';}
   catch(e){giPending=null;await fallback(e,token);return}
  }else mode=next;
  draw3();
 }
 function restartGI(){if(mode==='gi')draw3()}
 function pauseGI(){if(mode==='gi'&&gi)gi.togglePause()}

const c=document.createElement('canvas');c.width=256;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#f9f1e5';ctx.fillRect(0,0,256,512);let seed=12345;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<600;i++){let x=rnd()*256;ctx.strokeStyle=`rgba(92,54,22,${rnd()*.035})`;ctx.lineWidth=.35+rnd()*.85;ctx.beginPath();ctx.moveTo(x,0);for(let y=16;y<=512;y+=16)ctx.lineTo(x+2*Math.sin(y*.025+i)+Math.sin(y*.06+i),y);ctx.stroke()}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
const floorTex=new T.CanvasTexture(parquetGrainCanvas());floorTex.colorSpace=T.SRGBColorSpace;floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
const boardMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:floorTex,roughness:.72,metalness:0});
const materials=Object.fromEntries(Object.keys(colors).map(k=>[k,new T.MeshStandardMaterial({color:k==='floor'?'#89623d':colors[k],map:['wood','tread',...stairMaterials].includes(k)?tex:null,roughness:k==='metal'?.38:k==='floor'?.56:['wall','ceiling'].includes(k)?.94:stairMaterials.includes(k)?.66:.76,metalness:k==='metal'?.55:0,polygonOffset:['doorPanel','frame','skirting','wc'].includes(k),polygonOffsetFactor:-1,polygonOffsetUnits:-1})]));
function addParquet(o){
 const positions=[],uvs=[],cols=[],y=o.hi(0)+.001;
 for(const b of floorBoards(floorBounds(o))){
  const color=new T.Color(b.color);
  // Keep the wood from washing out under the bright scene lights.
  color.multiplyScalar(.92);
  const emit=([x,z])=>{
   const dx=x-b.x,dz=z-b.z;
   const across=(dx-b.dir*dz)/Math.SQRT2,along=(b.dir*dx+dz)/Math.SQRT2;
   positions.push(x,y,z);
   uvs.push(across/.12+b.seed*.013,along/.48+b.seed*.021);
   cols.push(color.r,color.g,color.b);
  };
  // XZ polygon winding reversed to give the board a +Y-facing normal.
  for(let i=1;i<b.pts.length-1;i++){emit(b.pts[0]);emit(b.pts[i+1]);emit(b.pts[i])}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const m=new T.Mesh(geo,boardMaterial);m.name='Honey oak chevron boards';m.receiveShadow=true;m.castShadow=false;group.add(m);
}
function rebuild3(){gi?.invalidate();lighting.update();for(const o of [...group.children]){group.remove(o);o.geometry.dispose()}for(const k in materials)materials[k].color.set(k==='floor'?'#89623d':colors[k]);const seen=new Set();for(const o of state.objects){const signature=o.mat+'|'+(o.pick||'')+'|'+o.pts.map(([x,z])=>[x,z,o.lo(x,z),o.hi(x,z)].map(v=>Math.round(v*1e6)).join(',')).sort().join(';');if(seen.has(signature))continue;seen.add(signature);const sh=new T.Shape();o.pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=Math.max(0,Math.min(1,p.getY(i))),l=o.lo(x,z);p.setY(i,l+(o.hi(x,z)-l)*v)}p.needsUpdate=true;g.computeVertexNormals();
if(stairMaterials.includes(o.mat)){
 const uv=g.attributes.uv,n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(o.mat==='stairStringer'||o.mat==='stairRail')uv.setXY(i,(y-.709*x)/.24+z/.24,(x+.709*y)/1.15);
  else if(o.mat==='stairPost')uv.setXY(i,(Math.abs(n.getX(i))>.5?z:x)/.24,y/1.15);
  else uv.setXY(i,(Math.abs(n.getY(i))>.5?z:y)/.24,x/1.15);
 }
 uv.needsUpdate=true;
}
g.computeBoundingSphere();const m=new T.Mesh(g,materials[o.mat]);m.castShadow=!['floor','ceiling','wall','slabEdge','doorPanel','metal','frame','skirting','wc'].includes(o.mat);m.receiveShadow=!['door','doorPanel','metal','frame','ceiling','slabEdge'].includes(o.mat);m.userData.part=o.pick;group.add(m);if(o.mat==='floor')addParquet(o)}}
rebuild3();draw3();stage.replaceChildren(renderer.domElement);const ray=new T.Raycaster(),ndc=new T.Vector2();const api={draw:draw3,rebuild:rebuild3,setLighting,restartGI,pauseGI,pick:(x,y)=>{const b=renderer.domElement.getBoundingClientRect();if(!b.width||!b.height)return null;ndc.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1);ray.setFromCamera(ndc,['persp','wcExit'].includes($('view').value)?camera:ortho);const hits=ray.intersectObjects(group.children,false);return hits[0]?.object.userData.part||null}};draw3();status.textContent='Live 3D · Physically based materials';return api;

}
