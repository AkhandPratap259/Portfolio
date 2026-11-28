/* Project Theatre + Two archive browsing modes.
   No invented demos: previews are actual seeded local project screenshots from the supplied PDF. */
(function(){
'use strict';
const A=window.AK, E=A.engine, all=A.data.projects;
const selected=A.data.featured.map(id=>all.find(p=>p.id===id));
const $=id=>document.getElementById(id);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const theatre=$('project-theatre'),display=$('theatre-display'),browser=theatre.querySelector('.theatre-browser');
const image=$('theatre-image'),compare=$('theatre-compare'),compareImage=$('theatre-compare-image');
const divider=$('compare-divider'),compareControl=$('theatre-compare-control'),compareSlider=$('theatre-split');
const compareButton=$('theatre-compare-toggle');
const dots=$('theatre-pagination');
let index=0,compareEnabled=false,visible=false,drag=null,tiltX={x:0,v:0},tiltY={x:0,v:0};
let targetX=0,targetY=0,focusBefore=null;
const fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
function projectImage(p){return p.screenshot}
// Directional page slide: a whole screenshot leaves while the next enters.
// Two layers keep a sharp, real image visible throughout; no fragments or mosaic.
const photo=$('theatre-photo'),sweep=photo.querySelector('.theatre-film-sweep');
let filmToken=0,filmAnimations=[],filmLayer=null;
function cancelFilm(){
 filmToken++;
 filmAnimations.forEach(a=>{try{a.cancel()}catch(_){}});filmAnimations=[];
 if(filmLayer){filmLayer.remove();filmLayer=null}
 image.getAnimations().forEach(a=>{try{a.cancel()}catch(_){}});
 image.style.removeProperty('transform');image.style.removeProperty('opacity');
 sweep.classList.remove('playing');
 photo.classList.remove('is-page-sliding');
}
function filmTo(src,alt,dir){
 cancelFilm();const token=filmToken;
 const previous=image.getAttribute('src')||image.src;
 if(!A.motion.enabled||typeof image.animate!=='function'){
  image.src=src;image.alt=alt;return;
 }
 const preloaded=new Image();preloaded.decoding='async';
 let started=false;
 const reveal=()=>{
  if(token!==filmToken||started)return;
  started=true;
  const outgoing=document.createElement('img');
  outgoing.className='theatre-page-outgoing';
  outgoing.src=previous;outgoing.alt='';outgoing.setAttribute('aria-hidden','true');
  photo.appendChild(outgoing);filmLayer=outgoing;
  image.src=src;image.alt=alt;
  photo.classList.add('is-page-sliding');
  const direction=dir<0?-1:1,duration=620;
  filmAnimations.push(outgoing.animate([
   {transform:'translate3d(0,0,0)',opacity:1},
   {transform:`translate3d(${-direction*102}%,0,0)`,opacity:.85}
  ],{duration,easing:'cubic-bezier(.65,0,.22,1)',fill:'forwards'}));
  filmAnimations.push(image.animate([
   {transform:`translate3d(${direction*102}%,0,0)`,opacity:1},
   {transform:'translate3d(0,0,0)',opacity:1}
  ],{duration,easing:'cubic-bezier(.65,0,.22,1)',fill:'forwards'}));
  Promise.allSettled(filmAnimations.map(animation=>animation.finished)).then(()=>{
   if(token===filmToken)cancelFilm();
  });
 };
 preloaded.addEventListener('load',reveal,{once:true});
 preloaded.addEventListener('error',()=>{if(token!==filmToken)return;image.src=src;image.alt=alt;cancelFilm()},{once:true});
 preloaded.src=src;
 if(preloaded.complete&&preloaded.naturalWidth)reveal();
}
function paint(animated=false,dir=1){
 const p=selected[index],next=selected[(index+1)%selected.length];
 $('theatre-index').textContent=`${String(index+1).padStart(2,'0')} / ${String(selected.length).padStart(2,'0')}`;
 const head=$('theatre-heading');head.textContent=p.name;const dot=document.createElement('span');dot.textContent='.';head.append(dot);
 $('theatre-summary').textContent=p.description;
 $('theatre-tech').innerHTML=p.tech.map(x=>`<span>${escape(x)}</span>`).join('');
 $('theatre-source').href=p.github;
 $('theatre-filename').textContent=p.id;
 const alt=`Real screenshot of ${p.name} captured locally with seeded test data`;
 if(animated&&!compareEnabled&&A.motion.enabled){filmTo(projectImage(p),alt,dir)}
 else{cancelFilm();image.src=projectImage(p);image.alt=alt}
 compareImage.src=projectImage(next);compareImage.alt=`Real screenshot of ${next.name} for comparison`;
 dots.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index))});
 $('theatre-announcement').textContent=`Featured project ${index+1} of ${selected.length}: ${p.name}`;
}
function setFeatured(idOrIndex,dir){
 const idx=typeof idOrIndex==='number'?idOrIndex:selected.findIndex(p=>p.id===idOrIndex);
 if(idx<0||idx===index)return;
 const prev=index;index=(idx+selected.length)%selected.length;
 paint(true,dir||((index-prev+selected.length)%selected.length<=selected.length/2?1:-1));
}
function change(delta){setFeatured((index+delta+selected.length)%selected.length,delta)}
dots.innerHTML=selected.map((p,i)=>`<button type="button" class="theatre-filmthumb" aria-label="Show ${escape(p.name)} screenshot" aria-pressed="false" data-theatre-dot="${i}"><img src="${escape(projectImage(p))}" alt="" aria-hidden="true" width="1280" height="800" loading="lazy" decoding="async"><span>${String(i+1).padStart(2,'0')} / ${escape(p.name)}</span></button>`).join('');
dots.addEventListener('click',e=>{const btn=e.target.closest('[data-theatre-dot]');if(btn)setFeatured(Number(btn.dataset.theatreDot))});
$('theatre-prev').addEventListener('click',()=>change(-1));$('theatre-next').addEventListener('click',()=>change(1));
$('theatre-details').addEventListener('click',()=>A.projects.show(selected[index].id,$('theatre-details')));
$('theatre-fullscreen').addEventListener('click',()=>A.projects.showShot(selected[index].id,$('theatre-fullscreen')));
function setCompare(on){if(on){cancelFilm();image.src=projectImage(selected[index]);image.alt=`Real screenshot of ${selected[index].name} captured locally with seeded test data`}compareEnabled=on;compareButton.setAttribute('aria-pressed',String(on));compareButton.textContent=on?'× CLOSE COMPARE':'⇄ COMPARE';compare.hidden=!on;divider.hidden=!on;compareControl.hidden=!on;if(on){compareSlider.value='50';syncSplit()}}
function syncSplit(){display.style.setProperty('--split',compareSlider.value+'%')}
function splitFromPointer(e){const r=theatre.querySelector('.theatre-photo').getBoundingClientRect();compareSlider.value=String(Math.max(10,Math.min(90,Math.round((e.clientX-r.left)/r.width*100))));syncSplit()}
compareButton.addEventListener('click',()=>setCompare(!compareEnabled));compareSlider.addEventListener('input',syncSplit);
display.addEventListener('pointerenter',()=>{visible=true;E.wake()});
display.addEventListener('pointerleave',()=>{targetX=targetY=0;E.wake()});
display.addEventListener('pointermove',e=>{
 if(compareEnabled&&drag){splitFromPointer(e);return}if(!fine||!A.motion.enabled||drag)return;
 const r=display.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 targetY=(x-.5)*10;targetX=(.5-y)*9;
 theatre.style.setProperty('--px',Math.round(x*100)+'%');theatre.style.setProperty('--py',Math.round(y*100)+'%');E.wake();
});
display.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};if(compareEnabled)splitFromPointer(e);display.classList.add('dragging');if(display.setPointerCapture)display.setPointerCapture(e.pointerId)});
display.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const diff=e.clientX-drag.x;drag=null;display.classList.remove('dragging');if(!compareEnabled&&Math.abs(diff)>50)change(diff<0?1:-1);targetX=targetY=0;E.wake()});
display.addEventListener('pointercancel',()=>{drag=null;display.classList.remove('dragging');targetX=targetY=0});
theatre.addEventListener('keydown',e=>{if(e.target.matches('input,button,a'))return;if(e.key==='ArrowLeft'){e.preventDefault();change(-1)}else if(e.key==='ArrowRight'){e.preventDefault();change(1)}});
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)E.wake()},{rootMargin:'100px'}).observe(theatre);
E.addTask('v4 theatre depth',(dt)=>{
 if(!visible||!A.motion.enabled)return false;
 const mx=E.spring(tiltX,targetX,dt,165,27),my=E.spring(tiltY,targetY,dt,165,27);
 browser.style.transform=`rotateX(${tiltX.x.toFixed(2)}deg) rotateY(${tiltY.x.toFixed(2)}deg)`;
 return mx||my;
});
document.addEventListener('ak:motion',e=>{if(!e.detail.enabled){browser.style.transform='none';targetX=targetY=0;tiltX.x=tiltY.x=0;tiltX.v=tiltY.v=0}else E.wake()});
// Archive: the same 21 honest project records drive visual and editorial views.
const visual=$('project-visual-grid'),list=$('project-index'),search=$('project-search'),filters=[...document.querySelectorAll('[data-filter]')];
const visualMode=$('mode-visual'),indexMode=$('mode-index');let mode='visual';
function classify(p){if(p.category==='Game')return 'Game';if(['chatwave','bidsphere'].includes(p.id))return 'Real-time';if(['orbit','resumeforge','lingualeap','learnloop'].includes(p.id))return 'Frontend';return 'Full-stack'}
function matches(p,q,f){return (!q||[p.name,p.description,p.category,...p.features].join(' ').toLowerCase().includes(q))&&(f==='All'||classify(p)===f)}
function paintGrid(){
 const q=search.value.toLowerCase().trim(),f=filters.find(b=>b.classList.contains('active'))?.dataset.filter||'All';
 const projects=all.filter(p=>matches(p,q,f));
 visual.innerHTML=projects.length?projects.map((p,i)=>`<article class="visual-project" data-id="${escape(p.id)}"><button type="button" class="visual-project-thumb" data-project-open="${escape(p.id)}" aria-label="Open ${escape(p.name)} case study"><img src="${escape(p.screenshot)}" loading="lazy" decoding="async" width="1280" height="800" alt="${escape(p.name)} actual project screenshot with seeded sample data"></button><div class="visual-project-info"><div><h4>${escape(p.name)}</h4><p>${escape(p.category.toUpperCase())}${p.id==='shooter'?' / STANDALONE GAME':''}</p></div><a href="${escape(p.github)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escape(p.name)} source code on GitHub">↗</a></div></article>`).join(''):'<p>No projects match the selected filter or search.</p>';
}
function setMode(next){mode=next;visual.hidden=mode!=='visual';list.hidden=mode!=='index';visualMode.setAttribute('aria-pressed',String(mode==='visual'));indexMode.setAttribute('aria-pressed',String(mode==='index'));if(mode==='visual')paintGrid();E.refresh()}
visualMode.addEventListener('click',()=>setMode('visual'));indexMode.addEventListener('click',()=>setMode('index'));
search.addEventListener('input',paintGrid);filters.forEach(b=>b.addEventListener('click',paintGrid));
// Temporarily fold away the floating X-ray dock over full-frame interactive controls.
const immersiveTargets=[document.getElementById('home'),document.getElementById('sequence-sticky'),theatre];
const immersiveState=new Map(immersiveTargets.map(x=>[x,false]));
const immersiveObserver=new IntersectionObserver(entries=>{entries.forEach(x=>immersiveState.set(x.target,x.isIntersecting));document.body.classList.toggle('v4-immersive',[...immersiveState.values()].some(Boolean))},{rootMargin:'-85px 0px -75px 0px'});
immersiveTargets.forEach(x=>x&&immersiveObserver.observe(x));
A.v4Explorer={setFeatured,change,setMode,setCompare,paintGrid};
paint();setMode('visual');
})();
