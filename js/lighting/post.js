// GTAO is evaluated at reduced resolution, then composited with the PBR image.
// Clear glazing and emissive fixture lenses do not enter the normal/depth pass.
export async function createArchitecturePost(T,renderer,scene,camera){
 const [{EffectComposer},{RenderPass},{GTAOPass},{OutputPass}]=await Promise.all([
  import('three/addons/postprocessing/EffectComposer.js'),
  import('three/addons/postprocessing/RenderPass.js'),
  import('three/addons/postprocessing/GTAOPass.js'),
  import('three/addons/postprocessing/OutputPass.js')
 ]);
 if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('Float render targets unavailable');
 class ArchitectureAO extends GTAOPass{
  setSize(w,h){super.setSize(Math.max(1,Math.floor(w*.6)),Math.max(1,Math.floor(h*.6)))}
  _overrideVisibility(){
   super._overrideVisibility();
   this.scene.traverse(o=>{if(o.visible&&o.userData.noAO){o.visible=false;this._visibilityCache.push(o)}});
  }
 }
 const composer=new EffectComposer(renderer);composer.setPixelRatio(1);
 const base=new RenderPass(scene,camera),ao=new ArchitectureAO(scene,camera,64,64),output=new OutputPass();
 ao.output=GTAOPass.OUTPUT.Default;ao.blendIntensity=.42;
 ao.updateGtaoMaterial({radius:.32,thickness:.12,samples:8,scale:1.0});
 ao.updatePdMaterial({radius:3,samples:8});
 composer.addPass(base);composer.addPass(ao);composer.addPass(output);
 let width=0,height=0,lastPerspective=camera.isPerspectiveCamera;
 return {render(cam){
  const size=renderer.getSize(new T.Vector2());
  base.camera=ao.camera=cam;
  if(lastPerspective!==cam.isPerspectiveCamera){lastPerspective=cam.isPerspectiveCamera;ao.gtaoMaterial.defines.PERSPECTIVE_CAMERA=cam.isPerspectiveCamera?1:0;ao.gtaoMaterial.needsUpdate=true}
  if(width!==size.x||height!==size.y){width=size.x;height=size.y;composer.setSize(width,height)}
  composer.render();
 },dispose(){composer.dispose();ao.dispose();output.dispose()}};
}
