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

export async function createGIController(T,renderer,scene,report){
 const {WebGLPathTracer}=await import('three-gpu-pathtracer');
 if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('Floating-point WebGL render targets unavailable');
 const tracer=new WebGLPathTracer(renderer);
 tracer.renderDelay=0;tracer.minSamples=1;tracer.fadeDuration=0;tracer.dynamicLowRes=false;
 tracer.rasterizeScene=false;tracer.textureSize.set(512,512);tracer.multipleImportanceSampling=true;tracer.filterGlossyFactor=.15;
 let timer=0,frame=0,active=false,dirty=true,lastCamera=null,limit=32,version=0,failed=null,paused=false,tickFn=null,lastReport='',mode='gi';
 const show=t=>{lastReport=t;report(t)};
 const pauseButton=(disabled=false)=>{$('giPause').textContent=paused?'Resume':'Pause';$('giPause').disabled=disabled};
 const cancel=()=>{clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0;version++};
 function stop(){active=false;cancel();tickFn=null;paused=false;pauseButton(true)}
 function invalidate(){dirty=true;cancel()}
 function start(camera){
  if(!active||!camera)return;
  cancel();tickFn=null;paused=false;pauseButton();const run=version;
  const quality=$('giQuality').value,preview=mode==='rt',label=preview?'RT':'RT-GI';
  const q=preview?(quality==='final'?{scale:1,bounces:2,samples:64}:quality==='high'?{scale:.65,bounces:2,samples:32}:{scale:.35,bounces:2,samples:16}):(quality==='final'?{scale:1,bounces:12,samples:256}:quality==='high'?{scale:.75,bounces:8,samples:128}:{scale:.35,bounces:6,samples:32});
  tracer.renderScale=q.scale;tracer.bounces=q.bounces;tracer.transmissiveBounces=4;limit=q.samples;
  renderer.toneMappingExposure=+$('giExposure').value/100;
  show(label+' · preparing light transport…');
  // Wait for input to settle. Rebuild BVH only for geometry/light changes.
  timer=setTimeout(()=>{
   if(!active||run!==version)return;
   try{
    if(dirty){tracer.setScene(scene,camera);dirty=false;}else if(lastCamera!==camera)tracer.setCamera(camera);else tracer.updateCamera();
    lastCamera=camera;
    let last=-1,started=performance.now();
    const tick=()=>{
     if(!active||run!==version||paused)return;
     try{
      tracer.renderSample();
      const n=Math.floor(tracer.samples);
      if(n!==last){last=n;show(label+' · '+n+' / '+limit+' samples · '+q.bounces+' bounces')}
      if(n>=limit){tickFn=null;pauseButton(true);return}
      if(n===0&&performance.now()-started>60000)throw Error('Path-tracing shader did not produce samples');
      timer=setTimeout(()=>{if(!paused&&active&&run===version)frame=requestAnimationFrame(tick)},80);
     }catch(e){stop();failed?.(e)}
    };tickFn=tick;if(!paused)frame=requestAnimationFrame(tick);
   }catch(e){stop();failed?.(e)}
  },180);
 }
 return {enable(onError,renderMode='gi'){failed=onError;mode=renderMode;active=true;dirty=true},stop,invalidate,start,togglePause(){if(!active)return;paused=!paused;pauseButton();if(paused){cancelAnimationFrame(frame);frame=0;report(lastReport+' · paused')}else{report(lastReport);if(tickFn){clearTimeout(timer);frame=requestAnimationFrame(tickFn)}}},get samples(){return tracer.samples}};
}
