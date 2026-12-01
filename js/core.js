const $=id=>document.getElementById(id),stage=$('stage'),status=$('status');
const H=x=>.635+1.395*x/1.97;
const measured=[.657,1.011,1.366,1.728,2.075];
const S=x=>{const t=(x+.015)/.5,i=Math.max(0,Math.min(3,Math.floor(t)));return measured[i]+(measured[i+1]-measured[i])*(t-i)};

const radii={E:400,F:300,L:250};
const rect=(x,w,z,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
const val=id=>Number($(id).value)/1000;
const fn=a=>typeof a==='function'?a:()=>a;


const opened=new Set(),parts=new Map();
const partKey=(type,x,lo,j=0)=>state.active+':'+type+':'+Math.round(x*1000)+':'+Math.round(lo*1000)+':'+j;
const isOpen=key=>!state.thumbnailMode&&opened.has(key);
function registerPart(key,label){if(!state.thumbnailMode)parts.set(key,label)}
function pickable(key,callback,motion=null){const before=state.pickKey,previousMotion=state.pickMotion;state.pickKey=key;state.pickMotion=motion;try{return callback()}finally{state.pickKey=before;state.pickMotion=previousMotion}}
function movePrism(pts,lo,hi,mat,px,pz,angle){
 const c=Math.cos(angle),s=Math.sin(angle),at=([x,z])=>[px+(x-px)*c-(z-pz)*s,pz+(x-px)*s+(z-pz)*c];
 const inv=(x,z)=>px+(x-px)*c+(z-pz)*s;
 prism(pts.map(at),(x,z)=>fn(lo)(inv(x,z)),(x,z)=>fn(hi)(inv(x,z)),mat);
}

const colors={wood:'#c9b492',paint:'#a7a49c',furnitureWood:'#c9b492',furniturePaint:'#a7a49c',furnitureInset:'#a7a49c',cane:'#d3b58a',dark:'#514b43',stair:'#d3c7b5',tread:'#a98d69',stairStringer:'#cdb18c',stairTread:'#c3a17c',stairRiser:'#c1a17f',stairPost:'#c9ae8a',stairRail:'#cdb18c',ceiling:'#f5f4f0',slabEdge:'#e8e5de',landing:'#c4a582',wall:'#f1efea',door:'#f4f1ea',doorPanel:'#e6e2d9',frame:'#e9e5dc',skirting:'#f4f2ed',metal:'#aaa9a1',floor:'#c69958',wc:'#7295a0',plant:'#809568',pot:'#b2a38e',line:'#807768',fabric:'#929e86',roomTile:'#d9d5ce',glass:'#e1f1f5',windowFrame:'#d3d5d3'};
// Eliminate degenerate edges at source; retain meaningful profile vertices.
function prism(pts,lo,hi,mat){
 const clean=[],eps=1e-8;
 for(const p of pts)if(!clean.length||Math.hypot(p[0]-clean.at(-1)[0],p[1]-clean.at(-1)[1])>eps)clean.push(p);
 if(clean.length>1&&Math.hypot(clean[0][0]-clean.at(-1)[0],clean[0][1]-clean.at(-1)[1])<=eps)clean.pop();
 if(clean.length<3||polygonArea(clean)<1e-12)return;
 state.objects.push({pts:clean,lo:fn(lo),hi:fn(hi),mat,pick:state.pickKey,motion:state.pickMotion})
}
function box(x,y,z,w,h,d,m){if(w>0&&h>0&&d>0)prism(rect(x,w,z,d),y,y+h,m)}
function segment(x,z,X,Z,width,lo,hi,mat){const l=Math.hypot(X-x,Z-z);if(l<1e-8)return;const u=-(Z-z)*width/(2*l),v=(X-x)*width/(2*l);prism([[x+u,z+v],[X+u,Z+v],[X-u,Z-v],[x-u,z-v]],lo,hi,mat)}

const state={active:'F',objects:[],marks:[],windows:[],storage:[],conceptLEDs:[],az:-.48,el:.10,zoom:1,three:null,pickKey:null,pickMotion:null,thumbnailMode:false};
function faces(o){const bottom=o.pts.map(([x,z])=>[x,o.lo(x,z),z]),top=o.pts.map(([x,z])=>[x,o.hi(x,z),z]);return [{v:top,k:1.13},{v:bottom,k:.7},...o.pts.map((_,i)=>({v:[bottom[i],bottom[(i+1)%bottom.length],top[(i+1)%top.length],top[i]],k:.84+.16*Math.abs((top[(i+1)%top.length][0]-top[i][0])/(Math.hypot(top[(i+1)%top.length][0]-top[i][0],top[(i+1)%top.length][2]-top[i][2])||1))}))]}
function shade(hex,k){return '#'+[1,3,5].map(i=>Math.round(Math.min(255,parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('')}
function polygonArea(p){return Math.abs(p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[1]-w[0]*v[1]},0))/2}

export {$,stage,status,H,measured,S,radii,rect,val,fn,state,opened,parts,partKey,isOpen,registerPart,pickable,movePrism,colors,prism,box,segment,faces,shade,polygonArea};
