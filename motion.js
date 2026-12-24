function createGuide(anchor,play,names,select,stage,advance){
 const row=document.createElement('div');
 row.className='tour-guide';
 row.innerHTML='<span class="position"></span><div class="meter" aria-hidden="true"><i></i></div><button class="advance"></button>';
 anchor.after(row);
 const next=row.lastElementChild,bar=row.querySelector('i');
 let index=0,clock,previous;

 next.onclick=()=>select((index+1)%names.length);
 return (i,run,duration,visible,label)=>{
  index=i;
  row.firstElementChild.textContent=label||(String(i+1).padStart(2,'0')+' / '+String(names.length).padStart(2,'0'));
  next.textContent='Next · '+names[(i+1)%names.length]+' →';
  play.textContent=run?'Pause':'Resume';
  play.dataset.running=String(run);
  const key=i+'|'+(label||'');
  if(previous!==key){
   previous=key;
   if(clock)clock.cancel();
   for(const a of stage.getAnimations({subtree:true}))if(a.tourPaused){a.finish();delete a.tourPaused}
   clock=bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'forwards'});
   clock.onfinish=()=>{if(play.dataset.running==='true')advance()};
  }
  if(run&&visible&&!document.hidden){
   if(clock.playState!=='running')clock.play();
   freezeScene(stage,true);
  }else clock.pause();
 };
}
function freezeScene(stage,run){
 for(const a of stage.getAnimations({subtree:true})){
  if(!run&&a.playState==='running'){a.pause();a.tourPaused=true}
  if(run&&a.tourPaused){a.play();delete a.tourPaused}
 }
}
(()=>{
const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const orbit=$('.orbit'),cards=[...orbit.children],rail=$('.rail');
let grid=false,group=-1,playing=!reduced,visible=false;
rail.querySelector('span').remove();
rail.insertAdjacentHTML('afterbegin','<div class="configs"><button>Amalgam</button><button>Crown</button><button>Implant</button></div><button id="tour"></button>');
const tabs=[...rail.querySelectorAll('.configs button')];
orbit.before(rail);
const heroGuide=createGuide(rail,$('#tour'),tabs.map(t=>t.textContent),j=>tabs[j].click(),orbit,()=>{group=(group+1)%3;arrange()});
function schedule(){

 heroGuide(group,playing,group<0?3400:5100,visible,grid?'All 12 views':group<0?'Select a case':'');
}
function arrange(replay=false){
 const w=orbit.clientWidth,m=matchMedia("(max-width:730px)").matches,cols=m?2:4,cell=w/cols;
 const fan=group<0&&!grid;
 orbit.classList.toggle('gridview',grid);
 orbit.classList.toggle('spread',!grid&&!fan);
 orbit.style.height=grid?cell*12/cols+'px':'';
 $('#layout').textContent=grid?'Show orbit':'Compare in grid';
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(!grid&&group===i)));
 cards.forEach((c,i)=>{
 const u=(i-5.5)/5.5,j=i%4,row=Math.floor(i/4),active=grid||fan||row===group;
 let x=u*w*(m?.37:.405),y=(.5-u*u)*w*(m?.21:.10),z=-Math.abs(u)*95;
 let tilt='rotateY('+(-u*39)+'deg) rotateZ('+(-u*13)+'deg)';
 if(!fan){
 x=(i%cols+.5-cols/2)*cell;
 y=(grid?Math.floor(i/cols)+.5-6/cols:m?Math.floor(j/2)-.5:0)*cell;
 z=active?0:-430;
 tilt=active?'':'rotateX(54deg) rotateY('+((j-1.5)*18)+'deg)';
 if(!active)y-=cell*.48;
 }
 const transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) '+tilt;
 c.style.zIndex=fan?20-Math.round(Math.abs(i-5.5)*2):active?2:1;
 c.style.opacity=active?1:0;
 c.setAttribute('aria-hidden',String(!active));
 c.style.transitionDelay=active&&!fan&&!grid?j*65+'ms':'0ms';
 c.getAnimations().filter(a=>!('transitionProperty' in a)).forEach(a=>a.cancel());
 c.style.transform=transform;
 if(replay&&!reduced)c.animate([{transform:'translate(-50%,-50%) translateZ(-450px) rotateY(85deg)',opacity:0},{transform:'translate(-50%,-50%) translate3d('+Math.sin(i*.524)*w*.32+'px,'+Math.cos(i*.524)*w*.091+'px,-130px) rotateY(30deg)',opacity:1,offset:.48},{transform,opacity:1}],{duration:1650,delay:i*52,fill:'backwards',easing:'cubic-bezier(.22,.7,.3,1)'});
 });
 schedule();
}
tabs.forEach((t,i)=>t.onclick=()=>{playing=grid=false;group=i;arrange()});
$('#layout').onclick=()=>{playing=false;grid=!grid;group=-1;arrange()};
$('#replay').onclick=()=>{grid=false;playing=!reduced;group=-1;arrange(true)};
$('#tour').onclick=()=>{playing=!playing;freezeScene(orbit,playing);if(grid){grid=false;group=0;arrange()}else schedule()};
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(orbit);
document.addEventListener('visibilitychange',schedule);
let lastWidth=orbit.clientWidth;
new ResizeObserver(()=>{if(lastWidth!==orbit.clientWidth){lastWidth=orbit.clientWidth;arrange()}}).observe(orbit);
arrange(true);
const story=[
 ['Metal input','A bright restoration obscures the local boundary. Follow the outlined crown on the right.'],
 ['After restoration','PSNR rises from 6.05 to 27.31 dB in Figure 1. Look closely at the contour inside the red outline.'],
 ['Clean reference','Compare the margin with the reference. The clinical crown boundary score fell from 4.67 to 3.33 despite the PSNR gain.']
];
const stages=[
 ['Localize','Locate the crown and neighboring anatomy. Ask five questions about each region.',14.5,13.8,23.4,59],
 ['Lock','Commit the initial observations before any retrieved answers become visible.',38.5,14,12,58.8],
 ['Retrieve','Use the image embedding to retrieve three precedents while keeping the initial answers frozen.',51.2,14,25.3,58.8],
 ['Review','Keep or revise each answer. A failed parse falls back to the locked observation. The audit log retains both decisions.',77,14,21,85]
];
function timeline(root,buttons,copy,control,items,paint){
 let i=0,run=!reduced,inside=false;
 function show(){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));copy.innerHTML='<strong>'+items[i][0]+'</strong>'+items[i][1];paint(i)}
 const guide=createGuide(control.parentElement,control,items.map(a=>a[0]),j=>buttons[j].click(),root,()=>{i=(i+1)%items.length;show();sync()});
 function sync(){guide(i,run,4800,inside)}
 buttons.forEach((b,j)=>b.onclick=()=>{i=j;run=false;show();sync()});
 control.onclick=()=>{run=!run;freezeScene(root,run);sync()};
 new IntersectionObserver(([e])=>{inside=e.isIntersecting;sync()},{threshold:.25}).observe(root);
 document.addEventListener('visibilitychange',sync);show();sync();
}
const trip=$('.triptych');
story.forEach(([title],i)=>{
 const b=document.createElement('button');b.className='focus';
 b.innerHTML=title+'<span class="crop"><img alt="" src="assets/paper-f1.webp" style="left:-'+[11.2,166.4,328][i]+'%;--x:'+ [17,52.3,89][i]+'%"></span>';trip.append(b)
});
timeline(trip,[...trip.children],$('#story'),$('#storyPlay'),story,i=>trip.classList.toggle('zoom',i>0));
const routes=['M178 245V268 M205 290H220 M252 264V243','M301 140H311 M341 140H352 M342 140V270H359V290H375','M424 290H475V170H501 M561 170H578','M791 182V191 M791 219V232H733V246 M791 232H838V246 M838 262V278 M838 304V316'];
$('.halo').insertAdjacentHTML('beforebegin','<svg class="route" aria-hidden="true" viewBox="0 0 900 459"><path fill="none" stroke="#1368ee" stroke-width="2.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>');
const route=$('.route path');
const steps=$('.steps');
stages.forEach(([name],i)=>{const b=document.createElement('button');b.textContent='0'+(i+1)+'  '+name;steps.append(b)});
timeline($('#overview>.plate'),[...steps.children],$('#explain'),$('#stepPlay'),stages,i=>{
 route.setAttribute('d',routes[i]);
 if(!reduced)route.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1450,delay:350,fill:'backwards'});
 const [,,x,y,w,h]=stages[i];Object.assign($('.halo').style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
});
})();



;(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const figure=document.querySelector('#benchmark .plate a'),img=figure.querySelector('img');
 const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
 if(!entry.isIntersecting)continue;
 observer.unobserve(entry.target);
 if(entry.target===figure){
 if(!img.complete||!img.naturalWidth)continue;
 const pieces=['inset(0 86% 0 0)','inset(0 47% 0 14%)','inset(0 0 0 53%)'].map((clip,i)=>{
 const el=img.cloneNode(false);
 el.alt='';el.loading='eager';el.className='layer';
 Object.assign(el.style,{clipPath:clip,transformOrigin:[7,33,79][i]+'% 50%'});
 figure.append(el);
 return el;
 });
 img.style.opacity=0;
 const animations=pieces.map((el,i)=>el.animate([
 {opacity:0,transform:'perspective(950px) translate3d(-18px,28px,-160px) rotateY(-42deg)'},
 {opacity:1,transform:'perspective(950px) translate3d(0,0,0) rotateY(0deg)'}
 ],{duration:1050,delay:i*590,easing:'cubic-bezier(.2,.72,.25,1)',fill:'both'}));
 const finish=()=>{img.style.opacity='';pieces.forEach(el=>el.remove())};
 Promise.all(animations.map(a=>a.finished)).then(finish,finish);
 }else{
 [...entry.target.children].forEach((el,i)=>el.animate([
 {transform:'perspective(900px) translateY(20px) rotateY('+((1-i)*30)+'deg) translateZ(-80px)',opacity:.25},
 {transform:'none',opacity:1}
 ],{duration:860,delay:i*140,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'}));
 }
 }
 },{threshold:.2});
 observer.observe(document.querySelector('.triptych'));
 if(img.complete)observer.observe(figure);
 else img.addEventListener('load',()=>observer.observe(figure),{once:true});
})();

;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const find=n=>document.querySelector('figure img[src$="paper-'+n+'.webp"]');
 const block=(tag,cls,parent,txt='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el
 };
 function scene(n,id,title,items,delay){
  const anchor=find(n).closest('.paired')||find(n).closest('figure');
  const root=document.createElement('div');root.className='evidence';root.id=id;
  anchor.before(root);
  block('h3','',root,title);
  const controls=block('div','choices',root),stage=block('div','theater',root);
  const info=block('div','cue',root),copy=block('div','',info),play=block('button','',info);
  let step=0,active=false,run=!reduce;
  const btns=items.map(([name],i)=>{
   const b=block('button','',controls,name);
   b.onclick=()=>{run=false;render(i)};return b
  });
  const guide=createGuide(info,play,items.map(a=>a[0].replace(/^0[1-3] +/,'')),j=>btns[j].click(),stage,()=>render((step+1)%items.length));
  function sync(){
   guide(step,run,delay,active);
  }
  function render(i){
   step=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   copy.textContent=items[i][1];root.dataset.step=i;sync()
  }
  play.onclick=()=>{run=!run;freezeScene(stage,run);sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([e])=>{active=e.isIntersecting;sync()},{threshold:0}).observe(stage);
  render(0);return {root,stage,controls,render}
 }
 const sources=['ToothFairy3',...'ABCDEFG'].map(x=>x.length===1?'Collection '+x:x);
 const metals=['Amalgam','Bracket','Crown','Crown + amalgam','Post & core','Implant'];
 const atlas=scene('f8','sources','How does metal appearance vary across sources?',[
 ['Slice','Figure 8 · Simulated amalgam in four sources. The small boxes mark the regions enlarged next.'],
 ['Local crop','Figure 8 · Each crop stays in the same column as its parent slice. Compare the streaks around the metal.'],
 ['Residual','Figure 8 · The residual maps show the spatial pattern of differences in each crop.'],
 ...metals.map(m=>[m,'Supplementary Figure 1 · '+m+' across eight sources. Each position keeps the same source as the configuration changes.'])
 ],3900);
 const split=block('span','break',atlas.controls,'8 sources');atlas.controls.insertBefore(split,atlas.controls.children[3]);
 atlas.controls.prepend(Object.assign(document.createElement('span'),{textContent:'4 sources'}));
 function crop(el,n,x,y,size,w,h){
  el.style.backgroundImage='url("'+find(n).src+'")';
  el.style.backgroundSize=w/size*100+'% '+h/size*100+'%';
  el.style.backgroundPosition=x/(w-size)*100+'% '+y/(h-size)*100+'%';
 }
 for(const count of [4,8]){
  const set=block('div','matrix m'+count,atlas.stage);
  for(let i=0;i<count;i++){
   const col=block('div','column',set);
   block('div','sourceName',col,sources[count===4?[0,1,4,7][i]:i]);
   if(count===8&&i)col.firstChild.dataset.short='Coll. '+sources[i].slice(-1);const box=block('div','box3',col);
   const rotor=block('div','rotor',box);
   const names=count===4?['Slice','Local crop','Residual']:metals;
   names.forEach((name,j)=>{
    const face=block('div','facet',rotor);
    face.style.setProperty('--angle',360*j/names.length+'deg');
    if(count===4)crop(face,'f8',[48,193,338,483][i],[38,190,342][j],138,626,490);
    else crop(face,'sf1',46+i*65.7,[16,95,174,252,331,410][j],62,574,490);
    face.title=name;
   });
  }
 }
 const sim=scene('f5','conflict','When do the two measures disagree?',[
 ['01   SSIM','Figure 5a · AMIFound, 3,048 masked pairs. Points to the right of zero gained global SSIM.'],
 ['02   Boundary F1','Below the horizontal threshold (ΔF1 < −0.011278), boundary quality declined. This occurred in 63.4% of masked pairs.'],
 ['03   Both','The orange intersection accounts for 17.7% of all masked pairs (95% CI 15.5–20.0%). SSIM rose while the boundary deteriorated.']
 ],5600);
 const plot=block('div','plot',sim.stage);
 for(const cls of ['base','lift']){
  const image=block('img',cls,plot);image.src=find('f5').src;image.alt=cls==='base'?'Figure 5a, change in boundary F1 versus global SSIM':'';
 }
 const clinical=scene('f6','clinical-tour','How does localization affect clinical agreement?',[
 ['Localization','Figure 6a · From R2 to R3, locking raises adjacent agreement from 60.8% to 62.8% while crown agreement falls from 48.6% to 42.5%.'],
 ['Library','Figure 6b · Across the tested nonzero library sizes, the two curves remain separated. Green denotes adjacent anatomy and orange denotes the crown.'],
 ['Direction','Figure 6c · Read each row against all 105 pairs. At R3, the direction is correct for 49 adjacent cases and 21 crown cases.'],
 ['Attributes','Figure 6d · At R3, density and texture have the highest plotted error rates. The labels show each attribute’s own denominator.']
 ],6800);
 const track=block('div','panels',clinical.stage);
 [0,179,292,494,660].slice(0,4).forEach((x,i)=>{
  const panel=block('button','panel3',track);
  panel.setAttribute('aria-label','Inspect Figure 6'+ 'abcd'[i]);
  panel.onclick=()=>clinical.controls.children[i].click();
  const end=[179,292,494,660][i],w=end-x;
  panel.style.backgroundImage='url("'+find('f6').src+'")';
  panel.style.backgroundSize=660/w*100+'% 112%';
  panel.style.backgroundPosition=x/(660-w)*100+'% 100%';
  panel.style.aspectRatio=w+'/185';
  panel.style.setProperty('--w',w/660*100+'%');
 });
 const legend=block('img','chart-key',clinical.stage);legend.src=find('f6').src;legend.alt='Original Figure 6 legend';

 // Keep the original plates available without repeating the animated views.
 for(const [n,scene,title] of [['f8',atlas,'Figure 8'],['sf1',atlas,'Supplementary Figure 1'],['f5',sim,'Figure 5 · All panels'],['f6',clinical,'Figure 6']]){
  const img=find(n),figure=img.closest('figure'),pair=figure.closest('.paired');
  const link=img.closest('a');
  link.textContent=title+' ↗';
  link.className='original-link';
  scene.root.append(link);
  if(n==='sf1')figure.closest('details').remove();
  else figure.remove();
  if(pair){
   const extra=document.createElement('details');
   extra.className='paper-extra';
   block('summary','',extra,n==='f8'?'Table 1 · Cohorts and simulation counts':'Table 2 · Compare all three restoration methods');
   pair.replaceWith(extra);
   extra.append(...pair.children);
  }
 }
})();
