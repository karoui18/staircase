// Original deterministic grass texture; no panorama download or private imagery.
export function grassTexture(T){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 let seed=8129;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 ctx.fillStyle='#80965c';ctx.fillRect(0,0,256,256);
 for(let i=0;i<12000;i++){const x=rand()*256,y=rand()*256,v=rand();ctx.fillStyle=v<.3?'#5e7944':v<.7?'#8ca363':'#9faf72';ctx.globalAlpha=.18+rand()*.28;ctx.fillRect(x,y,1+rand()*2,2+rand()*4)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
export function createGarden(T,texture){
 const group=new T.Group(),material=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:1});
 // Four disjoint strips stay outside the building; no grass intersects flooring.
 const strips=Array.from({length:4},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),material);m.rotation.x=-Math.PI/2;m.receiveShadow=true;m.userData.noAO=true;group.add(m);return m});
 let key='';
 function update(bounds,visible){
  group.visible=visible;if(!visible)return;
  const {minX,maxX,minZ,maxZ}=bounds,k=[minX,maxX,minZ,maxZ].join(',');if(key===k)return;key=k;
  const pad=.38,extent=18,a=minX-pad,b=maxX+pad,c=minZ-pad,d=maxZ+pad;
  const regions=[[a-extent,a,c-extent,d+extent],[b,b+extent,c-extent,d+extent],[a,b,c-extent,c],[a,b,d,d+extent]];
  for(let i=0;i<4;i++){const [x0,x1,z0,z1]=regions[i],m=strips[i];m.geometry.dispose();m.geometry=new T.PlaneGeometry(x1-x0,z1-z0);const uv=m.geometry.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,(x0+uv.getX(j)*(x1-x0))/.8,(z0+uv.getY(j)*(z1-z0))/.8);m.position.set((x0+x1)/2,-.045,(z0+z1)/2)}
 }
 return {group,update,dispose(){for(const m of strips)m.geometry.dispose();material.dispose()}};
}
