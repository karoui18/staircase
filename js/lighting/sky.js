// Physically based analytic atmospheric sky. The raw floating-point cube map
// is used by the path tracer, not the prefiltered PMREM atlas.
import {grassTexture} from './garden.js';
export async function makeSky(T,renderer,{garden=false}={}){
 const {Sky}=await import('three/addons/objects/Sky.js');
 const scene=new T.Scene(),sky=new Sky();
 sky.scale.setScalar(100);
 const sunDirection=new T.Vector3(-.55,.65,.52).normalize(),u=sky.material.uniforms;
 u.turbidity.value=3.0;u.rayleigh.value=2.0;u.mieCoefficient.value=.005;u.mieDirectionalG.value=.8;u.sunPosition.value.copy(sunDirection);
 scene.add(sky);
 let grass=null,ground=null;
 if(garden){grass=grassTexture(T);const tex=grass.clone();tex.repeat.set(100,100);tex.needsUpdate=true;ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial({map:tex,color:0xaebda0}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.65;scene.add(ground)}
 const target=new T.WebGLCubeRenderTarget(garden?256:128,{type:T.HalfFloatType,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const cube=new T.CubeCamera(.1,200,target);cube.update(renderer,scene);
 sky.geometry.dispose();sky.material.dispose();
 if(ground){ground.geometry.dispose();ground.material.map.dispose();ground.material.dispose()}
 return {environment:target.texture,sunDirection,grass,dispose(){target.dispose();grass?.dispose()}};
}
