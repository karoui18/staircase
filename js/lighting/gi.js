import {doorAngle} from '../motion.js';
import {$,val} from '../core.js';
import {stairEnd} from '../staircase.js';
import {wcOpening} from '../doors.js';
import {makeSky} from './sky.js';

// Real multi-bounce light transport. Door and stairwell sources are area emitters,
// not sampling-only light portals. The cutaway is a conceptual room, not a survey.
export async function createGIRig(T,renderer){
 const [{RectAreaLightUniformsLib},sky]=await Promise.all([import('three/addons/lights/RectAreaLightUniformsLib.js'),makeSky(T,renderer)]);
 RectAreaLightUniformsLib.init();
 const group=new T.Group();
 const sun=new T.DirectionalLight(0xfff1de,1.4);sun.position.copy(sky.sunDirection.clone().multiplyScalar(9));sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});sun.shadow.normalBias=.007;sun.shadow.bias=-.00015;group.add(sun);
 // Only light entering the known openings. No ambient/hemisphere fill in GI.
 const bedroom=new T.RectAreaLight(0xfff1de,0,.83,2.0),wc=new T.RectAreaLight(0xf0f6ff,0,.83,2.0),upper=new T.RectAreaLight(0xe9f1ff,0,1.6,.65);
 group.add(bedroom,wc,upper);
 function update(){
 const dx=1.97+val('gap'),dw=val('doorWidth'),right=Math.max(dx+dw+.25,stairEnd()+.35),w=wcOpening(right,.82+val('corridor'),val('wc'),val('wcWidth')),room=$('room').checked&&!$('stairOnly').checked;
 bedroom.width=dw-.06;bedroom.position.set(dx+dw/2,1.02,-.16);bedroom.rotation.set(0,Math.PI,0);bedroom.intensity=room?1.4*Math.sin(doorAngle('bedroom')):0;
 wc.width=w.width-.06;wc.position.set(right+.14,1.02,w.centre);wc.rotation.set(0,Math.PI/2,0);wc.intensity=room?1.0*Math.sin(doorAngle('wc')):0;
 upper.position.set(1.30,2.65,val('stairWidth')*.5);upper.rotation.set(-Math.PI/2,0,0);upper.intensity=room&&$('stairs').checked?.8:0;
 }
 update();
 return {group,environment:sky.environment,exposure:1,environmentIntensity:.24,update,dispose(){sun.shadow.dispose();sky.dispose()}};
}

// Still-only renderer. An accumulation is valid for exactly one scene,
// camera, resolution and bounce budget. Sample target is not part of that key.
export async function createGIController(T,renderer,scene,report){
 const {WebGLPathTracer}=await import('three-gpu-pathtracer');
 if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('Floating-point WebGL render targets unavailable');
 const tracer=new WebGLPathTracer(renderer);
 tracer.renderDelay=0;tracer.minSamples=1;tracer.fadeDuration=0;tracer.dynamicLowRes=false;
 tracer.rasterizeScene=false;tracer.textureSize.set(512,512);tracer.multipleImportanceSampling=true;tracer.filterGlossyFactor=.35;
 tracer.tiles.set(2,2);
 let timer=0,frame=0,active=false,dirty=true,lastKey=null,lastCamera=null,version=0,failed=null,paused=false,running=false,mode='gi',lastReport='',limit=32;
 const label=()=>mode==='rt'?'RT':'RT-GI';
 const count=()=>Math.floor(tracer.samples);
 const target=()=>({draft:32,high:128,final:256}[$('giQuality').value]||32);
 const show=t=>{lastReport=t;report(t)};
 const button=(disabled=false)=>{$('giPause').textContent=paused?'Resume':'Pause';$('giPause').disabled=disabled};
 const cancel=()=>{clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0;version++;running=false};
 function suspend(){cancel();paused=false;button(true)}
 function stop(){active=false;suspend()}
 function invalidate(){dirty=true;lastKey=null;suspend()}
 function progress(){show(label()+' · '+count()+' / '+limit+' samples · '+tracer.bounces+' bounces')}
 function schedule(){
  cancel();paused=false;button();const run=version;
  if(count()>=limit){try{tracer.renderSample();progress();button(true)}catch(e){stop();failed?.(e)}return}
  running=true;let last=-1,started=performance.now();
  function tick(){
   if(!active||run!==version||paused)return;
   try{
    tracer.renderSample();const n=count();
    if(n!==last){last=n;progress()}
    if(n>=limit){running=false;button(true);return}
    if(n===0&&performance.now()-started>60000)throw Error('Path-tracing shader did not produce samples');
    timer=setTimeout(()=>{if(active&&run===version&&!paused)frame=requestAnimationFrame(tick)},16);
   }catch(e){stop();failed?.(e)}
  }
  frame=requestAnimationFrame(tick);
 }
 function start(camera,key){
  if(!active||!camera)return;
  suspend();limit=target();
  const scale=Number($('giScale').value)/100,bounces=mode==='rt'?2:6;
  const signature=key+'|'+mode+'|'+scale+'|'+bounces;
  renderer.toneMappingExposure=+$('giExposure').value/100;
  const reuse=!dirty&&lastKey===signature&&lastCamera===camera;
  if(reuse){show(label()+' · reusing '+count()+' samples');schedule();return}
  show(label()+' · preparing still…');
  const run=version;
  timer=setTimeout(()=>{
   if(!active||run!==version)return;
   try{
    tracer.renderScale=scale;tracer.bounces=bounces;tracer.transmissiveBounces=4;
    if(dirty){tracer.setScene(scene,camera);dirty=false}
    else if(lastCamera!==camera)tracer.setCamera(camera);
    else tracer.updateCamera();
    // Explicit reset only when the camera/integrator signature changed.
    tracer.reset();lastCamera=camera;lastKey=signature;schedule();
   }catch(e){stop();failed?.(e)}
  },32);
 }
 function refine(){limit=target();if(!active||dirty||!lastKey)return;if(paused){progress();button();return}schedule()}
 return {enable(onError,renderMode='gi'){failed=onError;mode=renderMode;active=true;dirty=true;lastKey=null},stop,suspend,invalidate,start,refine,
 togglePause(){if(!active||!lastKey||dirty)return;if(paused){schedule();return}if(!running)return;cancel();paused=true;button();report(lastReport+' · paused')},
 get samples(){return tracer.samples}};
}
