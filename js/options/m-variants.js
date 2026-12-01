import {H,state,box} from '../core.js';
import {cabinet,drawers,openShelves} from './custom-parts.js';
import {roundedShelfTower,mEffectiveWidth} from './M.js';

// Independent M-family reference options. The original M builder is untouched.
// openShelves(levels=2) gives a bottom and one divider: two open compartments.
const make=(id,title,short,principle,extra={})=>({id,title,short,use:short,
 widths:[450,450,400,320,220],depth:820,upperDepth:820,drawers:3,shelves:0,
 mVariant:true,finish:'sageOak',principle,...extra});
export const mVariants=[
 make('X','M · Airy shelves','Two open compartments · rounded oak end','Replace M’s second open shelving bay (400 mm) with two larger compartments instead of four; retain its other modules.'),
 make('Y','M · Concealed middle','Hinged middle cupboard · rounded oak end','Replace the second open bay with a 400 mm animated hinged door and two internal shelves; retain the rounded open end.'),
 make('Z','M · Utility cupboard','Door instead of drawers · generous open bays','Replace the second module’s three drawers with a 450 mm cupboard with one internal shelf. The second open bay has two compartments.',{finish:'white'}),
 make('AA','M · Wide curved gallery','320 mm rounded end · generous display','Redistribute the module widths to increase the rounded end from 220 to 320 mm; use three intermediate curved shelves and two open middle compartments.',{widths:[400,400,440,280,320],finish:'sandOak'}),
 make('AB','M · Display and drawers','Low drawers · tall illuminated niche','Split the second open bay into two lower drawers and a single large open display above, while retaining the rounded end.',{finish:'sageOak'}),
 make('AC','M · Slim circulation','700 mm depth · fewer shelves','Reduce every bay to 700 mm depth, including the full-depth rounded end; keep two open middle compartments and three curved shelves.',{depth:700,upperDepth:700,finish:'blueOak'})
];
export function buildMVariant(id,s){
 const w=s.widths.map(v=>v/1000),d=s.depth/1000;
 // Same switch rule as M: retain 30 mm modeled clearance, trim only the
 // adjacent closed cupboard, never the open rounded shelves.
 w[3]-=(1840-mEffectiveWidth())/1000;
 const x=w.map((_,i)=>w.slice(0,i).reduce((a,b)=>a+b,0));
 const k=s.shelves||null;
 openShelves(x[0],w[0],d,0,H,k??3);
 if(id==='Z')cabinet(x[1],w[1],d,0,H,'wood',true,k??1);
 else drawers(x[1],w[1],d,0,H,s.drawers);
 if(id==='Y')cabinet(x[2],w[2],d,0,H,'wood',true,k??2);
 else if(id==='AB'){
  const height=Math.min(.60,H(x[2])-.15);
  drawers(x[2],w[2],d,0,height-.032,2);
  box(x[2],height-.032,0,w[2],.032,d,'accentWood');
  openShelves(x[2],w[2],d,height,H,k??1);
  if(!state.thumbnailMode)state.conceptLEDs.push({x:x[2]+w[2]/2,y:H(x[2])-.05,z:d-.10,w:w[2]-.08,rotation:0,power:4});
 }else openShelves(x[2],w[2],d,0,H,k??2);
 cabinet(x[3],w[3],d,0,H,'wood',true,k);
 roundedShelfTower(x[4],w[4],d,k??(['AA','AC'].includes(id)?3:5));
}
