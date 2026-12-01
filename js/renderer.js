import {$,stage,status,state,colors} from './core.js';
import {stairMaterials} from './staircase.js';
import {floorBounds,floorBoards} from './floor.js';
import {createPBRMaterials,applyMaterialUV} from './materials/pbr.js';
import {drawCamera} from './camera.js';
import {createLighting} from './lighting/index.js';
import {createGIController} from './lighting/gi.js';
import {isAnimating,relativeTransform} from './motion.js';
import {createArchitecturePost} from './lighting/post.js';
export async function createRenderer(){
 const T=await import('three'),scene=new T.Scene();scene.background=new T.Color('#eae7e0');
 const camera=new T.PerspectiveCamera(36,1,.08,25),ortho=new T.OrthographicCamera(-1,1,1,-1,.08,25);
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 const group=new T.Group();scene.add(group);
 let gi=null,mode='studio',serial=0,giPending=null,post=null,postPending=null,postError=false,idle=0,stillRequested=false,lastStillKey=null;
 const lighting=createLighting(T,renderer,scene,$('lightingStatus'));
 function cameraKey(cam){cam.updateMatrixWorld(true);return [...cam.matrixWorld.elements,...cam.projectionMatrix.elements,renderer.domElement.width,renderer.domElement.height].map(v=>Math.round(v*1e7)).join(',')}
 const draw3=(interactive=false)=>{
  clearTimeout(idle);
  const cam=drawCamera({renderer,scene,camera,ortho,render:false});if(!cam)return;
  const moving=isAnimating()||interactive,key=cameraKey(cam);
  if(stillRequested&&(moving||key!==lastStillKey)){gi?.suspend();stillRequested=false}
  if(stillRequested&&!moving)return;
  const ao=['architecture','rt','gi'].includes(mode)&&$('ambientOcclusion').checked&&post&&!postError&&!moving&&$('view').value!=='top';
  if(ao){try{post.render(cam)}catch(e){postError=true;console.warn('AO fallback',e);scene.overrideMaterial=null;renderer.setRenderTarget(null);renderer.render(scene,cam)}}
  else {renderer.setRenderTarget(null);renderer.render(scene,cam)}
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
 function updateLighting(){gi?.invalidate();stillRequested=false;lighting.update();draw3()}
 function restartGI(){if(!['rt','gi'].includes(mode)||!gi||isAnimating())return;clearTimeout(idle);const cam=drawCamera({renderer,scene,camera,ortho,render:false});if(!cam)return;lastStillKey=cameraKey(cam);stillRequested=true;gi.start(cam,lastStillKey)}
 function refineGI(){if(stillRequested)gi?.refine()}
 function resetGI(){gi?.invalidate();stillRequested=false;draw3()}
 function exposureGI(){if(stillRequested)restartGI();else draw3()}
 function pauseGI(){if(['rt','gi'].includes(mode)&&gi)gi.togglePause()}

const {materials,boardMaterial}=createPBRMaterials(T,renderer,colors);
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
function rebuild3(){gi?.invalidate();stillRequested=false;lighting.update();for(const o of [...group.children]){group.remove(o);o.geometry.dispose()}for(const k in materials)materials[k].color.set(k==='floor'?'#89623d':colors[k]);const seen=new Set();for(const o of state.objects){const signature=o.mat+'|'+(o.pick||'')+'|'+o.pts.map(([x,z])=>[x,z,o.lo(x,z),o.hi(x,z)].map(v=>Math.round(v*1e6)).join(',')).sort().join(';');if(seen.has(signature))continue;seen.add(signature);const sh=new T.Shape();o.pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false});g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=Math.max(0,Math.min(1,p.getY(i))),l=o.lo(x,z);p.setY(i,l+(o.hi(x,z)-l)*v)}p.needsUpdate=true;g.computeVertexNormals();
applyMaterialUV(g,o);
g.computeBoundingSphere();const m=new T.Mesh(g,materials[o.mat]);m.castShadow=!['floor','glass','doorPanel','metal','frame','skirting','wc'].includes(o.mat);m.receiveShadow=!['glass','doorPanel','metal','frame'].includes(o.mat);m.userData.noAO=o.mat==='glass';m.userData.part=o.pick;m.userData.motion=o.motion;group.add(m);if(o.mat==='floor')addParquet(o)}}
function updateMotion(){
 gi?.invalidate();stillRequested=false;lighting.update();
 for(const m of group.children){const motion=m.userData.motion;if(!motion)continue;const t=relativeTransform(motion);m.position.set(t.x,0,t.z);m.rotation.y=t.angle;m.updateMatrixWorld(true)}
}
rebuild3();draw3();stage.replaceChildren(renderer.domElement);const ray=new T.Raycaster(),ndc=new T.Vector2();const api={draw:draw3,rebuild:rebuild3,updateMotion,updateLighting,setLighting,restartGI,refineGI,resetGI,exposureGI,pauseGI,pick:(x,y)=>{const b=renderer.domElement.getBoundingClientRect();if(!b.width||!b.height)return null;ndc.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1);ray.setFromCamera(ndc,['persp','wcExit'].includes($('view').value)?camera:ortho);const hits=ray.intersectObjects(group.children,false);return hits[0]?.object.userData.part||null}};draw3();status.textContent='Live 3D · PBR material maps';return api;

}
