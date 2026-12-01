import {doorAngle} from '../motion.js';
import {$,val} from '../core.js';
import {stairEnd} from '../staircase.js';
import {wcOpening} from '../doors.js';
// Analytic sky + PMREM image-based lighting (not ray-traced GI) and area-light
// opening proxies. Door-angle-dependent emitters are not shadow-casting portals.
export async function daylight(T,renderer){
 const [{Sky},{RectAreaLightUniformsLib}]=await Promise.all([import('three/addons/objects/Sky.js'),import('three/addons/lights/RectAreaLightUniformsLib.js')]);
 RectAreaLightUniformsLib.init();
 const group=new T.Group(),envScene=new T.Scene(),sky=new Sky();
 sky.scale.setScalar(100);
 const direction=new T.Vector3(-.55,.65,.52).normalize(),u=sky.material.uniforms;
 u.turbidity.value=3.0;u.rayleigh.value=2.0;u.mieCoefficient.value=.005;u.mieDirectionalG.value=.8;u.sunPosition.value.copy(direction);
 envScene.add(sky);const pmrem=new T.PMREMGenerator(renderer);const env=pmrem.fromScene(envScene,0,.1,200,{size:128});
 sky.geometry.dispose();sky.material.dispose();pmrem.dispose();
 const sun=new T.DirectionalLight(0xfff5e9,.85);sun.position.copy(direction.clone().multiplyScalar(9));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});sun.shadow.normalBias=.007;sun.shadow.bias=-.00015;sun.shadow.radius=3;group.add(sun);
 group.add(new T.HemisphereLight(0xe6eefc,0xc7b19a,.65));
 const bedroom=new T.RectAreaLight(0xfff3e5,0,.83,2.04),wc=new T.RectAreaLight(0xf0f6ff,0,.83,2.04),opening=new T.RectAreaLight(0xeaf0ff,1.5,1.8,.65);
 group.add(bedroom,wc,opening);
 function update(){
  const dx=1.97+val('gap'),dw=val('doorWidth'),right=Math.max(dx+dw+.25,stairEnd()+.35),w=wcOpening(right,.82+val('corridor'),val('wc'),val('wcWidth')),room=$('room').checked&&!$('stairOnly').checked;
  bedroom.width=dw;bedroom.position.set(dx+dw/2,1.02,-.10);bedroom.rotation.set(0,Math.PI,0);bedroom.intensity=room?2.4*Math.sin(doorAngle('bedroom')):0;
  wc.width=w.width;wc.position.set(right+.08,1.02,w.centre);wc.rotation.set(0,Math.PI/2,0);wc.intensity=room?1.8*Math.sin(doorAngle('wc')):0;
  opening.position.set(1.15,2.43,val('stairWidth')*.5);opening.rotation.set(-Math.PI/2,0,0);opening.intensity=room&&$('stairs').checked?1.5:0;
 }
 update();
 return {group,environment:env.texture,exposure:1.04,environmentIntensity:.20,update,dispose(){sun.shadow.dispose();env.dispose()}};
}
