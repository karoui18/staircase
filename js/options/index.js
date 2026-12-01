import {buildA} from './A.js';
import {concepts,conceptById,buildConcept} from './concepts.js';
import {state} from '../core.js';
import {activeStudy,buildStudy} from '../design/study.js';
import {applyFinish,furnitureMaterial} from '../materials/finishes.js';
import {buildB} from './B.js';
import {buildC} from './C.js';
import {buildD} from './D.js';
import {buildE} from './E.js';
import {buildF} from './F.js';
const designs=[
{id:'A',title:'Vertical compartments',short:'5 vertical units',use:'Shoes · accessories · shelves · cleaning · coats',widths:[400,350,420,350,450]},
{id:'B',title:'Continuous drawers',short:'10 drawers + upper cabinets',use:'Shoes · accessories · linen · supplies · short coats',widths:[400,400,400,400,370]},
{id:'C',title:'Hybrid storage',short:'6 drawers + tall wardrobe',use:'Shoes · tools · linen · baskets · full-height coats',widths:[450,450,470,600]},
{id:'D',title:'End bench',short:'4 drawers + 920 mm seat',use:'Deep storage · upper cupboards · shoes · hooks · seating',widths:[525,525,920]},
{id:'E',title:'Rounded + bench',short:'4 drawers + central seat',use:'Deep storage · 770 mm bench · shoe shelves · curved column',widths:[325,325,770,550],radius:400},
{id:'F',title:'Rounded hybrid',short:'6 drawers + curved column',use:'Shoes · tools · linen · open niche · full-height storage',widths:[450,450,470,600],radius:300},
...concepts
];
const builders={A:buildA,B:buildB,C:buildC,D:buildD,E:buildE,F:buildF,...Object.fromEntries(concepts.map(c=>[c.id,(r,niche)=>buildConcept(c.id,r,niche)]))};
function buildFurniture(id,r,niche){const f=builders[id];if(!f)throw Error('Unknown option '+id);const palette=applyFinish(),start=state.objects.length,study=activeStudy(id);if(!state.thumbnailMode){state.storage=[];state.conceptLEDs=[];}if(study&&!state.thumbnailMode)buildStudy(id,r,niche,study);else f(r,niche);for(let i=start;i<state.objects.length;i++){const o=state.objects[i];o.mat=furnitureMaterial(o.mat,palette);o.furniture=true}}
// Closed modeled right-column depths, including rear offset and hardware allowance.
function rightDepth(id){return (conceptById(id)?(activeStudy(id)?.upperDepth??conceptById(id).upperDepth):(activeStudy(id)?.depth??820))/1000}

export {designs,builders,buildFurniture,rightDepth};
