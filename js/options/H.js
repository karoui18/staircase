import {H,box,prism,rect} from '../core.js';
import {ikeaUnit} from './ikea-parts.js';
// NORDLI complete chests, 470 mm deep incl. front; upper rail carries METOD independently.
export function buildH(){
 ikeaUnit({key:'H:nordli40',label:'NORDLI 40',x:.085,y:0,z:.018,w:.4,d:.47,h:.54,drawers:2,nordli:true,front:'paint'});
 ikeaUnit({key:'H:nordli80',label:'NORDLI 80',x:.485,y:0,z:.018,w:.8,d:.47,h:.54,drawers:2,nordli:true,front:'paint'});
 box(.085,.541,.018,1.2,.025,.51,'wood');
 ikeaUnit({key:'H:metod',label:'METOD 60×37×40 · custom oak',x:.685,y:.595,z:.020,w:.6,d:.366,h:.4,shelves:[.19],front:'wood'});
 // Sloping trim is non-storage, not a cut IKEA carcass.
 prism(rect(.685,.6,.020,.384),.997,x=>H(x)-.025,'wood');
 ikeaUnit({key:'H:platsa',label:'PLATSA 60×40×120 · custom oak',x:1.285,y:.011,z:.018,w:.6,d:.40,h:1.2,shelves:[.30,.60,.90],feet:.011,left:true,front:'wood'});
}
