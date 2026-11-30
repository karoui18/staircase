import {H,box,prism,rect} from '../core.js';
import {ikeaUnit} from './ikea-parts.js';
// Deep layout: two drawer bases forward on a supported platform; right bay has
// separately accessible front and side-facing rear carcasses (NOT blocked storage).
export function buildI(){
 for(const x of [.085,.685])ikeaUnit({key:'I:platsa:'+x,label:'PLATSA/HJÄLPA 60×55×60',x,y:.011,z:.226,w:.6,d:.55,h:.6,drawers:3,feet:.011,front:'paint'});
 // Rear void behind the left bases is a service void, not advertised as usable storage.
 box(.085,.612,.018,1.2,.025,.786,'wood');
 ikeaUnit({key:'I:upper',label:'METOD 60×37×40 · custom oak',x:.685,y:.65,z:.018,w:.6,d:.366,h:.4,shelves:[.19],front:'wood'});
 // Independent rear unit opens towards the exposed right side, nominal 400 mm wide.
 // No swinging leaf: pull removable bins from the side. Secure to independent support.
 ikeaUnit({key:'I:rear',label:'METOD 40×37×80 · side-access rear',x:1.519,y:.025,z:.018,w:.4,d:.366,h:.8,side:true,door:false,shelves:[.26,.53]});
 // Front unit set forward beyond the rear zone; custom plinth/partition supports mounting.
 box(1.285,0,.424,.6,.025,.386,'wood');
 ikeaUnit({key:'I:front',label:'METOD 60×37×100 · front cupboard',x:1.285,y:.025,z:.424,w:.6,d:.366,h:1.0,shelves:[.25,.50,.75],front:'wood',left:true});
 // Custom oak cover above both zones; retains a 30 mm clearance beneath slope.
 box(1.285,1.027,.018,.6,.025,.792,'wood');
}
