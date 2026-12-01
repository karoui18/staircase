import {$,stage,status,state,opened,parts,radii} from './core.js';
import {designs} from './options/index.js';
import {build} from './room.js';
import {svgRender,thumbnail} from './vector.js';
import {currentFinish} from './materials/finishes.js';
import {createRenderer} from './renderer.js';
import {animateParts,cancelMotion} from './motion.js';
import {initDesignPanel,syncDesignPanel,updateDesignMetrics} from './design/panel.js';
import {activeStudy} from './design/study.js';
import {installWalk,resetWalk} from './walk.js';
function updateSidebar(){
 for(const d of designs){
  const b=$('opt'+d.id);b.setAttribute('aria-pressed',String(d.id===state.active));
  b.querySelector('.snapshot').innerHTML=thumbnail(d.id,(radii[d.id]||0)/1000,$('niche').checked);
 }
 const d=designs.find(d=>d.id===state.active);
 $('selectionKicker').textContent='Option '+d.id+' / '+designs.length;$('activeSummary').textContent=d.title;$('activeUse').textContent=d.use;const finish=currentFinish();$('materialDot').style.background=finish.mode==='mixed'?'linear-gradient(90deg, '+finish.swatch+' 0 50%, '+finish.wood+' 50% 100%)':finish.swatch;
}
function selectOption(id){
 state.active=id;const d=designs.find(d=>d.id===id);if(d.finish)$('finish').value=d.finish;
 $('radius').disabled=!d.radius;$('radius').max=id==='L'?420:id==='E'?550:600;$('radius').value=d.radius?radii[id]:0;
 $('niche').disabled=id!=='F';$('finish').disabled=false;syncDesignPanel();refresh();updateSidebar();
}
function initSidebar(){
 $('layoutCount').textContent=designs.length+' layouts';
 $('optionList').innerHTML=designs.map(d=>(d.id==='A'||d.id==='G'||d.id==='M'||d.id==='N'||d.id==='X'?'<div class="design-group-label">'+(d.id==='A'?'Original designs A–F':d.id==='G'?'New concepts G–L':d.id==='M'?'A variation · rounded shelves':d.id==='N'?'Web & Pinterest inspiration · N–W':'M collection · X–AC')+'</div>':'')+'<button type="button" class="option-card" id="opt'+d.id+'" aria-pressed="false"><span class="snapshot"></span><span class="option-text"><span class="option-index">OPTION '+d.id+'</span><strong>'+d.title+'</strong><small>'+d.short+'</small></span></button>').join('');
 for(const d of designs)$('opt'+d.id).addEventListener('click',()=>selectOption(d.id));
}
function render(interactive=false){if(state.three)state.three.draw(interactive===true);else svgRender()}
function refresh(){build();syncPartControl();updateDesignMetrics();if(state.three)state.three.rebuild();render()}
function partIsOpen(key){return key==='bedroom'?+$('swing').value>0:key==='wc'?+$('wcSwing').value>0:opened.has(key)}
function syncPartControl(){
 const sel=$('partSelect'),prev=sel.value;
 sel.replaceChildren(...Array.from(parts,([key,label])=>{const o=document.createElement('option');o.value=key;o.textContent=label;return o}));
 if(parts.has(prev))sel.value=prev;
 $('partToggle').disabled=!parts.size;
 $('partToggle').textContent=partIsOpen(sel.value)?'Close':'Open';
}
function motionFrame(moving){
 // Reuse static meshes during motion; rebuild once at the final pose for RT/GI.
 if(!moving){refresh();return}
 if(state.three){state.three.updateMotion();render()}else{build();render()}
}
function togglePart(key){
 if(!parts.has(key))return;
 animateParts([key],()=>{
  if(key==='bedroom'||key==='wc'){const input=$(key==='bedroom'?'swing':'wcSwing');input.value=+input.value>0?0:85;$(input.id+'V').value=input.value+'°'}
  else if(opened.has(key))opened.delete(key);else opened.add(key);
 },motionFrame);
 if(parts.has(key)){$('partSelect').value=key;$('partToggle').textContent=partIsOpen(key)?'Close':'Open'}
}
function pickAt(e){
 if(state.three)return state.three.pick(e.clientX,e.clientY);
 return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-part]')?.getAttribute('data-part')||null;
}
function setView(){let v=$('view').value;walking.stop();if(v==='wcExit'){resetWalk();$('room').checked=true;$('stairOnly').checked=false;if(+$('wcSwing').value<70){cancelMotion('wc');$('wcSwing').value=85;}}if(v==='roomOverview'){$('room').checked=true;$('stairOnly').checked=false;$('groundFloor').checked=true;} $('wcCameraSettings').classList.toggle('hidden',v!=='wcExit');$('sceneHelp').textContent=v==='wcExit'?'WC walk · WASD / ZQSD / arrows · drag or capture mouse · E to interact':'Tap doors / drawers · Drag to orbit · Pinch to zoom';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));[state.az,state.el]=v==='top'?[0,Math.PI/2-.001]:v==='front'?[0,.03]:v==='right'?[-1.05,.20]:v==='wcExit'?[0,0]:v==='roomOverview'?[-.55,.86]:[-.48,.10];state.zoom=1;refresh();if(v==='wcExit')stage.focus({preventScroll:true})}
const setZoom=factor=>{state.zoom=Math.max(.55,Math.min(2.5,state.zoom*factor));render(true);};
const rotate=(dx,dy)=>{if($('view').value==='wcExit'){state.az=(state.az-dx*.004+Math.PI*3)%(Math.PI*2)-Math.PI;state.el=Math.max(-1.20,Math.min(1.20,state.el-dy*.004));}else{state.az=Math.max(-1.35,Math.min(1.35,state.az-dx*.009));state.el=Math.max(.02,Math.min(Math.PI/2-.001,state.el+dy*.009));}render(true);};
const pointers=new Map();let gestureMoved=false,press=null;
const pinchDist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
stage.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if($('view').value==='wcExit'){stage.focus({preventScroll:true});if(walking.locked()){walkInteract();return}}
 if(!pointers.size){gestureMoved=false;press=[e.clientX,e.clientY]}
 else gestureMoved=true;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)){if(e.pointerType==='mouse')stage.style.cursor=pickAt(e)?'pointer':'grab';return}
 const prev=pointers.get(e.pointerId),before=pointers.size===2?pinchDist():0;pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){gestureMoved=true;if(before>1)setZoom(pinchDist()/before)}
 else if(pointers.size===1){if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>5)gestureMoved=true;if(gestureMoved)rotate(e.clientX-prev[0],e.clientY-prev[1])}
});
stage.addEventListener('pointerup',e=>{
 const tap=pointers.has(e.pointerId)&&pointers.size===1&&!gestureMoved&&press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<=5;
 pointers.delete(e.pointerId);if(tap){const key=pickAt(e);if(key)togglePart(key)}
 if(!pointers.size)press=null;
});
for(const ev of ['pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{pointers.delete(e.pointerId);if(!pointers.size)press=null});
$('partSelect').onchange=()=>{$('partToggle').textContent=partIsOpen($('partSelect').value)?'Close':'Open'};
$('partToggle').onclick=()=>togglePart($('partSelect').value);
$('closeParts').onclick=()=>{animateParts([...opened,...parts.keys(),'bedroom','wc'],()=>{opened.clear();$('swing').value=0;$('wcSwing').value=0;$('swingV').value='0°';$('wcSwingV').value='0°'},motionFrame);$('partToggle').textContent='Open'};
stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(Math.exp(-e.deltaY*.001))},{passive:false});
stage.addEventListener('keydown',e=>{if($('view').value==='wcExit'&&e.key.startsWith('Arrow'))return;const keys={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,20],ArrowDown:[0,-20]};if(keys[e.key]){e.preventDefault();rotate(...keys[e.key])}else if(['+','=','-'].includes(e.key)){e.preventDefault();setZoom(e.key==='-'?1/1.15:1.15)}});
function walkInteract(){const b=stage.getBoundingClientRect(),key=pickAt({clientX:b.left+b.width/2,clientY:b.top+b.height/2});if(key)togglePart(key)}
const walking=installWalk({render,look:rotate,interact:walkInteract});
$('view').onchange=setView;for(const id of ['eyeHeight','exitStep'])$(id).addEventListener('input',()=>{const v=+$(id).value;if(id==='exitStep')resetWalk();$(id+'V').value=id==='eyeHeight'?v+' mm':v<0?(-v)+' mm inside WC':v===0?'At threshold':v+' mm into hall';render()});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{$('view').value=b.dataset.view;setView()}));
$('reset').onclick=()=>{$('view').value='persp';setView()};
$('zoomIn').onclick=()=>setZoom(1.15);$('zoomOut').onclick=()=>setZoom(1/1.15);
$('referenceButton').onclick=()=>{$('reference').open=true;$('reference').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$('reference').querySelector('summary').focus({preventScroll:true})};
// Flowbite's declarative Collapse is used when available. If its CDN fails,
// preserve the room-controls disclosure using the same DOM contract.
window.addEventListener('load',()=>{
 if(typeof window.Collapse==='function'||window.FlowbiteInstances?.getInstance?.('Collapse','roomFields'))return;
 $('roomToggle').addEventListener('click',()=>{const open=$('roomToggle').getAttribute('aria-expanded')==='true';$('roomToggle').setAttribute('aria-expanded',String(!open));$('roomFields').classList.toggle('hidden',open)});
},{once:true});
for(const id of ['stairs','room','groundFloor','ceiling','cutaway','fullPlan','stairOnly','corridor','doorWidth','gap','wc','stairWidth','doorDirection','projection','wcWidth','wcHinge','wcDirection'])$(id).addEventListener('input',refresh);for(const [id,key] of [['swing','bedroom'],['wcSwing','wc']])$(id).addEventListener('input',()=>{cancelMotion(key);refresh()});for(const id of ['finish','niche'])$(id).addEventListener('input',()=>{refresh();updateSidebar()});$('radius').addEventListener('input',()=>{if(designs.find(d=>d.id===state.active)?.radius){const study=activeStudy();if(study)study.radius=+$('radius').value;else radii[state.active]=+$('radius').value;}refresh();updateSidebar()});initSidebar();initDesignPanel(()=>{refresh();updateSidebar()});new ResizeObserver(render).observe(stage);selectOption(designs.some(d=>d.id===new URLSearchParams(location.search).get('option'))?new URLSearchParams(location.search).get('option'):'F');status.textContent='Preparing 3D rendering · Vector preview active';

$('lightingMode').addEventListener('change',()=>{
 const mode=$('lightingMode').value,rt=mode==='rt';
 $('giSettings').classList.toggle('hidden',!['rt','gi'].includes(mode));
 $('architectureSettings').classList.toggle('hidden',!['architecture','rt','gi'].includes(mode));$('aoRow').classList.toggle('hidden',mode!=='architecture');
 for(const [id,label] of [['draft','32 samples'],['high','128 samples'],['final','256 samples']]){
  $('giQuality').querySelector('[value="'+id+'"]').textContent=label;
 }
 state.three?.setLighting(mode);
});
function updateLightControls(){
 for(const id of ['naturalLight','artificialLight'])$(id+'V').value=$(id).value+'%';
 state.three?.updateLighting();
}
$('lightPreset').addEventListener('change',()=>{
 const values={day:[100,0],mixed:[80,65],night:[0,100]}[$('lightPreset').value];
 if(values){$('naturalLight').value=values[0];$('artificialLight').value=values[1];updateLightControls()}
});
for(const id of ['naturalLight','artificialLight'])$(id).addEventListener('input',()=>{$('lightPreset').value='custom';updateLightControls()});
for(const id of ['lightTemperature','furnitureLED','ambientOcclusion','bakedLighting','outdoorEnvironment'])$(id).addEventListener('input',updateLightControls);
$('giQuality').addEventListener('change',()=>state.three?.refineGI());
$('giScale').addEventListener('change',()=>state.three?.resetGI());
$('giExposure').addEventListener('input',()=>{$('giExposureV').value=(+$('giExposure').value/100).toFixed(2);state.three?.exposureGI()});
$('giRestart').addEventListener('click',()=>state.three?.restartGI());$('giPause').addEventListener('click',()=>state.three?.pauseGI());
try{state.three=await createRenderer();await state.three.setLighting($('lightingMode').value)}catch(e){status.textContent='Vector preview · WebGL unavailable';$('lightingStatus').textContent='WebGL required for lighting modes';console.warn(e)}
