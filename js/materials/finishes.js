import {$,colors} from '../core.js';
// Design-study colours inspired by Scandinavian matte fronts; not manufacturer colour codes.
export const finishes=Object.freeze({
 oak:{wood:'#c9b492',paint:'#a7a49c',mode:'legacy',swatch:'#c9b492'},
 walnut:{wood:'#846043',paint:'#75685c',mode:'legacy',swatch:'#846043'},
 whiteSolid:{wood:'#c9b492',paint:'#eeeae1',mode:'solid',swatch:'#eeeae1'},
 white:{wood:'#c9b492',paint:'#eeeae1',mode:'mixed',swatch:'#eeeae1'},
 sage:{wood:'#c9b492',paint:'#a7b3a0',mode:'solid',swatch:'#a7b3a0'},
 sageOak:{wood:'#c9b492',paint:'#a7b3a0',mode:'mixed',swatch:'#a7b3a0'},
 blue:{wood:'#c9b492',paint:'#a1b3bf',mode:'solid',swatch:'#a1b3bf'},
 sandOak:{wood:'#c9b492',paint:'#c9bca8',mode:'mixed',swatch:'#c9bca8'},
 clayOak:{wood:'#c9b492',paint:'#b08068',mode:'mixed',swatch:'#b08068'},
 oliveOak:{wood:'#c9b492',paint:'#74816a',mode:'mixed',swatch:'#74816a'},
 inkOak:{wood:'#c9b492',paint:'#455a69',mode:'mixed',swatch:'#455a69'},
 naturalOak:{wood:'#c9b492',paint:'#c9b492',mode:'allWood',swatch:'#c9b492'},
 blueOak:{wood:'#c9b492',paint:'#a1b3bf',mode:'mixed',swatch:'#a1b3bf'}
});
export function currentFinish(){return finishes[$('finish')?.value]||finishes.oak}
export function applyFinish(f=currentFinish()){
 colors.furnitureWood=f.wood;colors.furniturePaint=f.paint;colors.furnitureInset='#'+[1,3,5].map(i=>Math.round(parseInt(f.paint.slice(i,i+2),16)*.90).toString(16).padStart(2,'0')).join('');
 return f;
}
// Only called for furniture-builder objects, never the room, stairs or parquet.
// Explicit accent roles identify the worktop, open storage and slatted niche.
export function furnitureMaterial(mat,f){
 if(mat==='paint')return f.mode==='allWood'?'furnitureWood':'furniturePaint';
 if(mat==='wood')return ['legacy','allWood'].includes(f.mode)?'furnitureWood':'furniturePaint';
 if(mat==='accentWood')return f.mode==='solid'?'furniturePaint':'furnitureWood';
 if(mat==='tread')return f.mode==='legacy'?'tread':f.mode==='solid'?'furniturePaint':'furnitureWood';
 return mat;
}
