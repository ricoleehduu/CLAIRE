'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let metal='amalgam', method='amifound', loadVersion=0;
const names={amifound:'AMIFound',horuseye:'HorusEye',reference:'Clean reference'};
const slices={sts0011:'0180',sts0024:'0230',sts0007:'0197',tf3:'0052'};
const range=$('#compare-range');
function split(){ $('#compare').style.setProperty('--split',range.value+'%');range.setAttribute('aria-valuetext',range.value+' percent metal-affected image'); }
range.addEventListener('input',split);
async function changeImages(){
 const key=$('#compare-case').value, prefix=key==='tf3'?'':key+'-';
 const version=++loadVersion, before=`assets/${prefix}${metal}-before.webp`,after=`assets/${prefix}${metal}-${method}.webp`;
 $('#image-status').textContent='Loading comparison';
 try {
  await Promise.all([before,after].map(src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=src;})));
  if(version!==loadVersion)return;
  $('#before-image').src=before;$('#after-image').src=after;
  $('.scan-corner').textContent='AXIAL / '+slices[key];
  $('#before-image').alt=`${key==='tf3'?'ToothFairy3':'STS24'} slice with simulated ${metal} artifacts`;
  $('#after-image').alt=`${names[method]} of the same simulated ${metal} slice`;
  $('#after-label').textContent=method==='reference'?'CLEAN REFERENCE':'RESTORED';
  $('#image-status').textContent=`${metal} comparison ready, ${names[method]}`;
 }catch{if(version===loadVersion)$('#image-status').textContent='Could not load this comparison. Please try again.';}
}
$$('[data-metal]').forEach(b=>b.addEventListener('click',()=>{metal=b.dataset.metal;$$('[data-metal]').forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));});changeImages();}));
$('#compare-case').addEventListener('change',changeImages);
$('#method-select').addEventListener('change',e=>{method=e.target.value;changeImages();});
$('#expand-viewer').addEventListener('click',()=>{$('#modal-before').src=$('#before-image').src;$('#modal-after').src=$('#after-image').src;$('#modal-label').textContent=names[method];$('#image-dialog').showModal();});
$('#close-viewer').addEventListener('click',()=>$('#image-dialog').close());
$('#image-dialog').addEventListener('click',e=>{if(e.target===$('#image-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
$('.menu-toggle').addEventListener('click',()=>{const opened=$('.nav nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(opened));$('.menu-toggle').setAttribute('aria-label',opened?'Close navigation':'Open navigation');});
$$('.nav nav a').forEach(a=>a.addEventListener('click',()=>{$('.nav nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');}));
const rubric={
 crown:[['C1','Margin sharpness','Is the crown/bridge margin sharp and clearly traceable, without over-smoothing or over-sharpening?'],['C2','Geometric accuracy','Is the crown/bridge shape geometrically accurate with a recognizable contour?'],['C3','Contact clarity','Are the contact areas and connector boundaries distinct and distinguishable?'],['C4','Margin continuity','Can the crown/bridge margin be followed continuously without interruption?'],['C5','Internal density','Is the crown/bridge internal density relatively uniform, without abnormal dark bands or streaks?']],
 adjacent:[['N1','Tooth contour','Is the adjacent tooth contour intact and traceable?'],['N2','Anatomical visibility','Are the adjacent tooth anatomical structures recognizable?'],['N3','Interproximal space','Is the interproximal space clear and distinguishable?'],['N4','Edge sharpness','Is the adjacent tooth edge sharp and clear?'],['N5','Enamel–dentin junction','Is the enamel-dentin junction (DEJ) clear and identifiable?']]
};
let region='crown',answers={},locked=null,finalAnswers={},events=[],evidence={};
const answerNames={yes:'Yes',no:'No',uncertain:'Cannot determine'};
function renderRubric(){
 $('#rubric-items').innerHTML=rubric[region].map(([code,title,question])=>`<div class="rubric-row"><div class="rubric-item-name"><small>${code}</small><span title="${safe(question)}">${title}</span></div><div class="answer-options" role="group" aria-label="${safe(code+': '+question)}">${[['yes','Y','Yes'],['no','N','No'],['uncertain','?','Cannot determine']].map(([value,label,full])=>`<button type="button" data-item="${code}" data-answer="${value}" aria-label="${code}: ${full}" aria-pressed="false" title="${full}">${label}</button>`).join('')}</div></div>`).join('');
 $('#answer-progress').textContent='0 of 5 observations recorded';$('#lock-button').disabled=true;
}
$('#rubric-items').addEventListener('click',e=>{
 const b=e.target.closest('[data-answer]');if(!b||locked)return;
 answers[b.dataset.item]=b.dataset.answer;
 $$(`[data-item="${b.dataset.item}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const count=Object.keys(answers).length;$('#answer-progress').textContent=`${count} of 5 observations recorded`;$('#lock-button').disabled=count!==5;
});
$('#rubric-region').addEventListener('change',e=>{if(locked)return;region=e.target.value;answers={};renderRubric();});
function progress(n){$$('[data-step]').forEach(x=>x.classList.toggle('active',Number(x.dataset.step)<=n));}
function audit(){
 $('#audit-body').innerHTML=rubric[region].map(([code,title])=>`<tr><td>${code} · ${title}</td><td>${answerNames[locked.answers[code]]}</td><td>${answerNames[finalAnswers[code]]}</td><td>${safe(evidence[code]||'Original observation retained')}</td></tr>`).join('');
}
$('#lock-button').addEventListener('click',()=>{
 if(locked||Object.keys(answers).length!==5)return;
 locked=Object.freeze({answers:Object.freeze({...answers}),region,visualEvidence:$('#observation-note').value.trim(),lockedAt:new Date().toISOString()});
 finalAnswers={...answers};events=[{action:'LOCK',at:locked.lockedAt}];
 $$('[data-answer]').forEach(x=>x.disabled=true);$('#observation-note').disabled=true;$('#rubric-region').disabled=true;$('#lock-button').disabled=true;$('#lock-button').textContent='Observation locked ✓';$('#answer-progress').textContent='Original answers are immutable';
 $('#reference-stage').hidden=false;progress(2);
 const cards=[['0011','0180',230],['0024','0230',161],['0009','0163',161]];
 const panel=$('#precedent-cards');
 panel.innerHTML=cards.map(([id,z,width])=>`<article class="precedent-card"><button type="button" data-pair="${id}" aria-label="Compare restored and original STS24 case ${id}"><img src="assets/sts${id}-amalgam-amifound.webp" alt="AMIFound restoration of STS24 case ${id}"/><span>Compare pair ↗</span></button><h4>STS24 · ${id}</h4><p>Slice ${z} · ${width} mm across</p></article>`).join('');
 panel.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const id=b.dataset.pair;
  const dlg=$('#single-scan');
  const compare=document.createElement('div');
  compare.className='pair-view';
  compare.innerHTML=`<h3>STS24 · ${id} · Simulated amalgam</h3><div class="pair-columns">${['amifound','reference'].map((key,i)=>`<figure><img src="assets/sts${id}-amalgam-${key}.webp" alt="STS24 ${id} ${key}"><figcaption>${i?'Original slice':'AMIFound restoration'}</figcaption></figure>`).join('')}</div>`;
  dlg.querySelector('img').hidden=true;dlg.append(compare);dlg.classList.add('show-pair');
  dlg.addEventListener('close',()=>{compare.remove();dlg.classList.remove('show-pair');dlg.querySelector('img').hidden=false},{once:true});
  dlg.showModal();
 });
 $('#revise-item').innerHTML=rubric[region].map(([code,title])=>`<option value="${code}">${code} · ${title}</option>`).join('');audit();
 $('#reference-stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
});
$('#apply-revision').addEventListener('click',()=>{
 if(!locked)return;
 const item=$('#revise-item').value,value=$('#revise-answer').value,reason=$('#revision-reason').value.trim();
 if(!reason){events.push({action:'REJECT',item,reason:'Missing visual evidence',at:new Date().toISOString()});$('#revision-status').textContent='Revision rejected: add visual evidence from the query image. The current answer is unchanged.';return;}
 if(value===finalAnswers[item]){$('#revision-status').textContent='That is already the current answer. Choose another answer or keep the original.';return;}
 events.push({action:'REVISE',item,from:finalAnswers[item],to:value,reason,at:new Date().toISOString()});finalAnswers[item]=value;evidence[item]=reason;
 $('#revision-status').textContent=`${item} revised. The locked answer remains ${answerNames[locked.answers[item]]}.`;$('#revision-reason').value='';progress(3);audit();
});
$('#keep-original').addEventListener('click',()=>{if(!locked)return;const item=$('#revise-item').value;finalAnswers[item]=locked.answers[item];evidence[item]='Kept locked observation';events.push({action:'KEEP',item,at:new Date().toISOString()});$('#revision-status').textContent=`${item}: locked observation retained.`;progress(3);audit();});
$('#download-audit').addEventListener('click',()=>{
 if(!locked)return;
 const convert=a=>Object.fromEntries(Object.entries(a).map(([key,v])=>[key,v==='uncertain'?null:v==='yes']));
 const record={schema:'claire-walkthrough-v1',status:'visitor_demonstration_not_expert_ground_truth',sample:'STS24_Train_Labeled_0007_z0197_amalgam_amifound',region,original:{...locked,answers:convert(locked.answers)},final:{answers:convert(finalAnswers),evidence},events,precedents:{selection:'fixed_unscored_examples',cases:['STS24-0011','STS24-0024','STS24-0009']},modelInference:false};
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='claire-observation-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('#reset-protocol').addEventListener('click',()=>{locked=null;answers={};finalAnswers={};evidence={};events=[];$('#reference-stage').hidden=true;$('#observation-note').value='';$('#observation-note').disabled=false;$('#rubric-region').disabled=false;$('#lock-button').innerHTML='Lock observation <span>↗</span>';$('#revision-reason').value='';$('#revision-status').textContent='A revision needs visual evidence. Without it, the locked observation is retained.';progress(0);renderRubric();$('#rubric-region').focus();});
renderRubric();
})();
