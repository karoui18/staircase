import {buildA} from './A.js';
import {buildB} from './B.js';
import {buildC} from './C.js';
import {buildD} from './D.js';
import {buildE} from './E.js';
import {buildF} from './F.js';
import {buildG} from './G.js';
import {buildH} from './H.js';
import {buildI} from './I.js';
const designs=[
{id:'A',title:'Vertical compartments',short:'5 vertical units',use:'Shoes · accessories · shelves · cleaning · coats',widths:[400,350,420,350,450]},
{id:'B',title:'Continuous drawers',short:'10 drawers + upper cabinets',use:'Shoes · accessories · linen · supplies · short coats',widths:[400,400,400,400,370]},
{id:'C',title:'Hybrid storage',short:'6 drawers + tall wardrobe',use:'Shoes · tools · linen · baskets · full-height coats',widths:[450,450,470,600]},
{id:'D',title:'End bench',short:'4 drawers + 920 mm seat',use:'Deep storage · upper cupboards · shoes · hooks · seating',widths:[525,525,920]},
{id:'E',title:'Rounded + bench',short:'4 drawers + central seat',use:'Deep storage · 770 mm bench · shoe shelves · curved column',widths:[325,325,770,550],radius:400},
{id:'F',title:'Rounded hybrid',short:'6 drawers + curved column',use:'Shoes · tools · linen · open niche · full-height storage',widths:[450,450,470,600],radius:300},
{id:'G',title:'IKEA PLATSA',short:'4 standard frames · 3 columns',use:'FONNES white fronts · shallow right column · 1800 mm wide',widths:[600,600,600]},
{id:'H',title:'IKEA · custom joinery',short:'NORDLI drawers + METOD + oak fronts',use:'4 real drawers · mixed carcasses · shallow right column',widths:[400,800,600]},
{id:'I',title:'IKEA · deep hybrid',short:'6 HJÄLPA drawers + side-access rear bay',use:'Forward drawer bases · two depth zones · custom fronts',widths:[600,600,600]}
];
const builders={A:buildA,B:buildB,C:buildC,D:buildD,E:buildE,F:buildF,G:buildG,H:buildH,I:buildI};
function buildFurniture(id,r,niche){const f=builders[id];if(!f)throw Error('Unknown option '+id);f(r,niche)}
// Closed modeled right-column depths, including rear offset and hardware allowance.
function rightDepth(id){return id==='G'?.452:id==='H'?.438:id==='I'?.81:.82}

export {designs,builders,buildFurniture,rightDepth};
