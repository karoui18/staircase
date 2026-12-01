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
 blueOak:{wood:'#c9b492',paint:'#a1b3bf',mode:'mixed',swatch:'#a1b3bf'}
});
export function currentFinish(){return finishes[$('finish')?.value]||finishes.oak}
export function applyFinish(f=currentFinish()){
 colors.furnitureWood=f.wood;colors.furniturePaint=f.paint;
 return f;
}
// Only called for furniture-builder objects, never the room, stairs or parquet.
// Explicit accent roles identify the worktop, open storage and slatted niche.
export function furnitureMaterial(mat,f){
 if(mat==='paint')return 'furniturePaint';
 if(mat==='wood')return f.mode==='legacy'?'furnitureWood':'furniturePaint';
 if(mat==='accentWood')return f.mode==='solid'?'furniturePaint':'furnitureWood';
 if(mat==='tread')return f.mode==='legacy'?'tread':f.mode==='solid'?'furniturePaint':'furnitureWood';
 return mat;
}
