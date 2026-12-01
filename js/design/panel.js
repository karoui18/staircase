import {$,state,opened,parts,radii} from '../core.js';
import {designs} from '../options/index.js';
import {mEffectiveWidth,switchLeft} from '../options/M.js';
import {studies,makeStudy,validateStudy,activeStudy} from './study.js';
import {clearance,storageSummary,analyze} from './analysis.js';
import {exportPanels,exportSVG,exportDXF,exportStudy} from './export.js';
import {cancelMotion} from '../motion.js';
let refreshScene=()=>{};
function resetOpen(){for(const key of new Set([...opened,...parts.keys()]))if(key.includes(':'))cancelMotion(key);opened.clear()}
function field(label,id,value,min,max){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='number';i.id=id;i.value=value;i.min=min;i.max=max;i.step=1;i.required=true;l.append(i);return l}
export function syncDesignPanel(){
 const d=designs.find(d=>d.id===state.active),s=activeStudy(),form=$('studyFields');
 $('studyBadge').textContent=s?'Editable study of '+d.id:'Original '+d.id+' preserved';
 $('designPrinciple').textContent=d.principle||'Original bespoke layout';
 const link=$('inspirationSource');link.hidden=!d.source;if(d.source)link.href=d.source; const finish=$('inspirationFinish');finish.hidden=!d.finish;if(d.finish)finish.onclick=()=>{$('finish').value=d.finish;$('finish').dispatchEvent(new Event('input',{bubbles:true}))};$('studyCopy').disabled=!!s;$('studyReset').disabled=!s;$('studyError').textContent='';
 if(d.radius){const max=s?Math.min(s.widths.at(-1),d.id==='L'?s.upperDepth:s.depth):(d.id==='L'?Math.min(d.widths.at(-1),d.upperDepth):d.id==='E'?550:600);$('radius').max=max;$('radius').value=Math.min(max,s?s.radius:radii[d.id]);}
 form.replaceChildren();if(!s){form.classList.add('hidden');return}
 form.classList.remove('hidden');
 s.widths.forEach((w,i)=>form.append(field('Module '+(i+1)+' width (mm)','studyW'+i,w,(d.id==='M'||d.mVariant)&&i===s.widths.length-1?150:250,1100)));
 form.append(field('Cabinet depth (mm)','studyD',s.depth,450,820),...((d.id==='M'||d.mVariant)?[]:[field('Upper depth (mm)','studyU',s.upperDepth,250,820)]),field('Drawers per bank','studyN',s.drawers,1,3),field('Shelves (0 = original)','studyS',s.shelves,0,5));
 const btn=document.createElement('button');btn.className='quiet-btn';btn.type='submit';btn.textContent='Apply to copy';form.append(btn);
}
export function updateDesignMetrics(){
 const c=clearance(),s=storageSummary();
 $('designClearance').textContent=c?c.closed+' mm closed / '+c.current+' mm current':'Furniture hidden';
 $('designVolume').textContent=c?s.total+' L estimated':'—';
 $('switchClearance').textContent=(state.active==='M'||designs.some(d=>d.id===state.active&&(d.inspiration||d.mVariant)))&&c?'Modeled width: '+mEffectiveWidth()+' mm · switch clearance: '+(switchLeft()-mEffectiveWidth())+' mm. Verify actual switch position on site.':'';
 $('designBreakdown').textContent=Object.entries(s.groups).filter(([,v])=>v>0).map(([k,v])=>k+': '+Math.round(v)+' L').join(' · ');
 $('designAudit').textContent='Run sweep analysis after changing the design or door position.';
 $('designAudit').classList.remove('audit-warning');
 $('analyzeDesign').disabled=!c;for(const id of ['exportSVG','exportDXF','exportPanels','exportStudy'])$(id).disabled=!c;
}
export function initDesignPanel(refresh){
 refreshScene=refresh;
 $('studyCopy').onclick=()=>{const d=designs.find(d=>d.id===state.active);studies.set(d.id,makeStudy(d));resetOpen();syncDesignPanel();refreshScene()};
 $('studyReset').onclick=()=>{studies.delete(state.active);resetOpen();syncDesignPanel();refreshScene()};
 $('studyFields').onsubmit=e=>{
  e.preventDefault();const d=designs.find(d=>d.id===state.active),n=d.widths.length;
  const s={widths:Array.from({length:n},(_,i)=>Number($('studyW'+i).value)),depth:Number($('studyD').value),upperDepth:(d.id==='M'||d.mVariant)?Number($('studyD').value):Number($('studyU').value),drawers:Number($('studyN').value),shelves:Number($('studyS').value),radius:activeStudy().radius};
  if(!validateStudy(s,n,d.id)){$('studyError').textContent='Module widths must total '+(d.id==='M'||d.inspiration||d.mVariant?1840:1970)+' mm. Upper depth cannot exceed cabinet depth; check the input ranges.';return}
  $('studyError').textContent='';s.radius=Math.min(s.radius,d.id==='L'?s.upperDepth:s.depth,s.widths.at(-1));studies.set(d.id,s);resetOpen();syncDesignPanel();refreshScene();
 };
 $('analyzeDesign').onclick=()=>{
  const r=analyze(),out=$('designAudit');out.replaceChildren();
  const summary=document.createElement('p');summary.textContent='Minimum sampled furniture passage: '+r.min+' mm. '+r.findings.length+' potential interference(s) across 12 opening increments.';out.append(summary);
  if(r.min<700){const warning=document.createElement('p');warning.textContent='Below the 700 mm study target; verify circulation and accessibility.';out.append(warning)}
  for(const f of r.findings.slice(0,12)){const p=document.createElement('p');p.textContent=f.kind+': '+f.part+' / '+f.against+' at '+f.pose+'% open';out.append(p)}
  if(r.findings.length>12){const p=document.createElement('p');p.textContent='Additional findings: '+(r.findings.length-12);out.append(p)}
  const note=document.createElement('p');note.textContent='Advisory only: sampled polygon checks against modeled geometry; closed joints, hidden hardware and continuous collision certification are excluded.';out.append(note);
  out.classList.toggle('audit-warning',r.findings.length>0||r.min<700);
 };
 $('exportSVG').onclick=exportSVG;$('exportDXF').onclick=exportDXF;$('exportPanels').onclick=exportPanels;$('exportStudy').onclick=exportStudy;
}
