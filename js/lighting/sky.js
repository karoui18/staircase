// Physically based analytic atmospheric sky. The raw floating-point cube map
// is used by the path tracer, not the prefiltered PMREM atlas.
export async function makeSky(T,renderer){
 const {Sky}=await import('three/addons/objects/Sky.js');
 const scene=new T.Scene(),sky=new Sky();
 sky.scale.setScalar(100);
 const sunDirection=new T.Vector3(-.55,.65,.52).normalize(),u=sky.material.uniforms;
 u.turbidity.value=3.0;u.rayleigh.value=2.0;u.mieCoefficient.value=.005;u.mieDirectionalG.value=.8;u.sunPosition.value.copy(sunDirection);
 scene.add(sky);
 const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const cube=new T.CubeCamera(.1,200,target);cube.update(renderer,scene);
 sky.geometry.dispose();sky.material.dispose();
 return {environment:target.texture,sunDirection,dispose:()=>target.dispose()};
}
