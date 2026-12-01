import {$,stage,status,state,colors} from './core.js';
import {stairMaterials} from './staircase.js';
import {parquetAtlas,parquetPeriod} from './floor.js';
import {createContactCache,attachContactUV} from './lighting/contact-cache.js';
import {createBakedLighting} from './lighting/baked.js';
import {createPBRMaterials,applyMaterialUV} from './materials/pbr.js';
import {drawCamera} from './camera.js';
import {createLighting} from './lighting/index.js';
import {createGIController} from './lighting/gi.js';
import {isAnimating,relativeTransform} from './motion.js';
import {createArchitecturePost} from './lighting/post.js';
export async function createRenderer(){
 const [T,{mergeGeometries}]=await Promise.all([import('three'),import('three/addons/utils/BufferGeometryUtils.js')]),scene=new T.Scene();scene.background=new T.Color('#eae7e0');
 const camera=new T.PerspectiveCamera(36,1,.06,60),ortho=new T.OrthographicCamera(-1,1,1,-1,.08,25);
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 const maxRatio=Math.min(devicePixelRatio||1,1.5);renderer.setPixelRatio(maxRatio);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 const group=new T.Group();scene.add(group);
 let gi=null,mode='studio',serial=0,giPending=null,post=null,postPending=null,postError=false,idle=0,stillRequested=false,lastStillKey=null;
 const meshCache=new Map(),batchCache=new Map(),contactCache=createContactCache(T),baked=createBakedLighting(T);let contactMap=null;
 const lighting=createLighting(T,renderer,scene,$('lightingStatus'));
 function cameraKey(cam){cam.updateMatrixWorld(true);return [...cam.matrixWorld.elements,...cam.projectionMatrix.elements,renderer.domElement.width,renderer.domElement.height].map(v=>Math.round(v*1e7)).join(',')}
 const draw3=(interactive=false)=>{
  clearTimeout(idle);
  const cam=drawCamera({renderer,scene,camera,ortho,render:false});if(!cam)return;
  const moving=isAnimating()||interactive,key=cameraKey(cam);
  if(stillRequested&&(moving||key!==lastStillKey)){gi?.suspend();stillRequested=false}
  if(stillRequested&&!moving)return;
  const fast=$('realtimeQuality').value==='speed';
  const ratio=moving?Math.min(maxRatio,.85):fast?Math.min(maxRatio,1):maxRatio;
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  materials.floor.aoMapIntensity=$('ambientOcclusion').checked&&['architecture','rt','gi'].includes(mode)?1:0;
  materials.floor.lightMapIntensity=$('bakedLighting').checked&&['architecture','rt','gi'].includes(mode)?1:0;
  const ao=['architecture','rt','gi'].includes(mode)&&$('ambientOcclusion').checked&&post&&!postError&&!moving&&!fast&&$('view').value!=='top';
  if(ao){try{post.render(cam)}catch(e){postError=true;console.warn('AO fallback',e);scene.overrideMaterial=null;renderer.setRenderTarget(null);renderer.render(scene,cam)}}
  else {renderer.setRenderTarget(null);renderer.render(scene,cam)}
  $('renderStats').textContent=renderer.info.render.calls+' draw calls · '+meshCache.size+' cached geometries · '+contactCache.size()+' contact maps · '+baked.size()+' baked fields';
  if(mode==='architecture')$('lightingStatus').textContent='Architecture · real-time PBR'+(postError?' · AO unavailable':ao?' + GTAO':moving?' · interactive':'');
  if(['rt','gi'].includes(mode))$('lightingStatus').textContent='Interactive PBR · refine still manually';
  if(interactive&&!isAnimating())idle=setTimeout(()=>draw3(false),150);
 };
 async function fallback(error,token){
  if(token!==serial)return;
  console.warn('GI fallback',error);gi?.stop();mode='studio';await lighting.set('studio');
  if(token!==serial)return;$('lightingMode').value='studio';$('giSettings').classList.add('hidden');
  $('lightingStatus').textContent='Ray tracing unavailable on this GPU · studio fallback';draw3();
 }
 async function setLighting(next){
  const token=++serial;gi?.stop();stillRequested=false;mode='studio';
  const ok=await lighting.set(next);if(token!==serial)return;
  if(!ok){$('lightingMode').value='studio';$('giSettings').classList.add('hidden');draw3();return}
  if(['rt','gi'].includes(next)){
   try{giPending??=createGIController(T,renderer,scene,t=>{$('lightingStatus').textContent=t});gi=await giPending;if(token!==serial)return;gi.enable(e=>fallback(e,token),next);mode=next;}
   catch(e){giPending=null;await fallback(e,token);return}
  }else mode=next;
  if(['architecture','rt','gi'].includes(next)){
   if(!post&&!postError){
    try{postPending??=createArchitecturePost(T,renderer,scene,camera);post=await postPending;if(token!==serial)return}
    catch(e){postError=true;console.warn('AO unavailable',e)}
   }
  }
  if(token===serial)draw3();
 }
 function updateLighting(){gi?.invalidate();stillRequested=false;lighting.update();baked.mix();draw3()}
 $('realtimeQuality').addEventListener('change',()=>{gi?.suspend();stillRequested=false;draw3()});
 function restartGI(){if(!['rt','gi'].includes(mode)||!gi||isAnimating())return;clearTimeout(idle);renderer.setPixelRatio($('realtimeQuality').value==='speed'?Math.min(maxRatio,1):maxRatio);const cam=drawCamera({renderer,scene,camera,ortho,render:false});if(!cam)return;lastStillKey=cameraKey(cam);stillRequested=true;gi.start(cam,lastStillKey)}
 function refineGI(){if(stillRequested)gi?.refine()}
 function resetGI(){gi?.invalidate();stillRequested=false;draw3()}
 function exposureGI(){if(stillRequested)restartGI();else draw3()}
 function pauseGI(){if(['rt','gi'].includes(mode)&&gi)gi.togglePause()}

const {materials}=createPBRMaterials(T,renderer,colors);
materials.floor.map=parquetAtlas(T,renderer);materials.floor.color.set(0xffffff);materials.floor.roughness=.57;materials.floor.lightMap=baked.texture;materials.floor.lightMapIntensity=0;
function cached(cache,key,make){if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v}const v=make();cache.set(key,v);return v}
function trim(cache,limit,live){for(const [k,g] of cache){if(cache.size<=limit)break;if(!live.has(g)){g.dispose();cache.delete(k)}}}
function geometry(o){
 const sh=new T.Shape();o.pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();
 const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=Math.max(0,Math.min(1,p.getY(i))),l=o.lo(x,z);p.setY(i,l+(o.hi(x,z)-l)*v)}
 p.needsUpdate=true;g.computeVertexNormals();applyMaterialUV(g,o);
 if(o.mat==='floor'){
  const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/parquetPeriod,p.getZ(i)/parquetPeriod);
  uv.needsUpdate=true;attachContactUV(T,g,contactMap);
 }
 g.computeBoundingSphere();return g;
}
function rebuild3(){
 gi?.invalidate();stillRequested=false;lighting.update();group.clear();
 contactMap=contactCache.get(state.objects);baked.prepare(contactMap?.b);
 const oldAO=materials.floor.aoMap;
 materials.floor.aoMap=contactMap?.texture||null;
 if(!!oldAO!==!!materials.floor.aoMap)materials.floor.needsUpdate=true;
 for(const k in materials)materials[k].color.set(k==='floor'?0xffffff:colors[k]);
 const seen=new Set(),batches=new Map(),live=new Set();
 const create=(g,mat,cast,receive,object=null)=>{
  const m=new T.Mesh(g,materials[mat]);m.castShadow=cast;m.receiveShadow=receive;
  m.userData.noAO=mat==='glass';m.userData.part=object?.pick||null;m.userData.motion=object?.motion||null;
  if(!m.userData.motion){m.updateMatrix();m.matrixAutoUpdate=false}
  group.add(m);live.add(g);
 };
 for(const o of state.objects){
  const signature=o.mat+'|'+(o.pick||'')+'|'+o.pts.map(([x,z])=>[x,z,o.lo(x,z),o.hi(x,z)].map(v=>Math.round(v*1e6)).join(',')).join(';')+(o.mat==='floor'?'|'+(contactMap?.b.join(',')||''):'');
  if(seen.has(signature))continue;seen.add(signature);
  const g=cached(meshCache,signature,()=>geometry(o));
  const cast=!['floor','glass','doorPanel','metal','frame','skirting','wc'].includes(o.mat),receive=!['glass','doorPanel','metal','frame'].includes(o.mat);
  // Keep transparent and moving parts independent. Merge only static
  // opaque surfaces in local zones to retain frustum culling and picking.
  if(o.pick||o.motion||o.mat==='glass'||o.mat==='floor'){create(g,o.mat,cast,receive,o);continue}
  const x=o.pts.reduce((a,p)=>a+p[0],0)/o.pts.length,z=o.pts.reduce((a,p)=>a+p[1],0)/o.pts.length;
  const key=o.mat+'|'+cast+'|'+receive+'|'+Math.floor(x/3)+'|'+Math.floor(z/3);
  if(!batches.has(key))batches.set(key,{mat:o.mat,cast,receive,items:[]});
  batches.get(key).items.push({g,signature});
 }
 for(const [key,b] of batches){
  if(b.items.length===1){create(b.items[0].g,b.mat,b.cast,b.receive);continue}
  const sig=key+'|'+b.items.map(v=>v.signature).join('||');
  const g=cached(batchCache,sig,()=>mergeGeometries(b.items.map(v=>v.g),false));
  if(g){g.computeBoundingSphere();create(g,b.mat,b.cast,b.receive)}
  else for(const i of b.items)create(i.g,b.mat,b.cast,b.receive);
 }
 trim(meshCache,1100,live);trim(batchCache,180,live);
}
function updateMotion(){
 gi?.invalidate();stillRequested=false;lighting.update();
 for(const m of group.children){const motion=m.userData.motion;if(!motion)continue;const t=relativeTransform(motion);m.position.set(t.x,0,t.z);m.rotation.y=t.angle;m.updateMatrixWorld(true)}
}
rebuild3();draw3();stage.replaceChildren(renderer.domElement);const ray=new T.Raycaster(),ndc=new T.Vector2();const api={draw:draw3,rebuild:rebuild3,updateMotion,updateLighting,setLighting,restartGI,refineGI,resetGI,exposureGI,pauseGI,pick:(x,y)=>{const b=renderer.domElement.getBoundingClientRect();if(!b.width||!b.height)return null;ndc.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1);ray.setFromCamera(ndc,['persp','wcExit'].includes($('view').value)?camera:ortho);const hits=ray.intersectObjects(group.children,false);return hits[0]?.object.userData.part||null}};draw3();status.textContent='Live 3D · PBR material maps';return api;

}
