export function studio(T,renderer){
 const group=new T.Group();
 group.add(new T.HemisphereLight(0xfffaf4,0xc3b9ab,2.1));
 const sun=new T.DirectionalLight(0xfff8ee,1.25);sun.position.set(-2.2,4,5.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:16});sun.shadow.normalBias=.007;sun.shadow.bias=-.00015;sun.shadow.radius=3;group.add(sun);
 const fill=new T.DirectionalLight(0xf1f4ff,.65);fill.position.set(3,2.5,4);group.add(fill);
 return {group,environment:null,exposure:1.03,update(){},dispose(){sun.shadow.dispose()}};
}
