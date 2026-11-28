/* V4.2: connected Skills panel + kinetic footer. No new animation loop; shared spring engine. */
(function(){
'use strict';
const A=window.AK,E=A.engine,projects=A.data.projects;
const $=id=>document.getElementById(id);
// The mappings below refer to technologies actually tagged in src data.js.
// Prefer a representative project with a distinctive screenshot, not invented integration claims.
const showcase={
 'React.js':'chatwave','Express.js':'shopkart','MongoDB':'fairshare','Node.js':'flowboard',
 'Socket.io':'chatwave','JavaScript':'shooter','Mongoose':'shopkart','JWT':'shopkart'
};
const techButtons=[...document.querySelectorAll('.skill-tech-track [data-skill]')];
const useImage=$('skill-use-image'),useProject=$('skill-use-project'),useFeature=$('skill-use-feature'),useLabel=$('skill-use-current');
const useSource=$('skill-use-source'),useFile=$('skill-use-file'),useCaption=$('skill-use-caption');
const useButton=$('skill-use-view'),useFrame=useImage.closest('.skill-use-frame');
let useId='chatwave',imageToken=0;
function skillMatch(skill){
 const key=String(skill).replace(' (Basic)','').trim();
 const pinned=showcase[key];
 if(pinned){const p=projects.find(x=>x.id===pinned);if(p)return p}
 return projects.find(p=>p.tech.includes(key))||null;
}
function useSkill(skill){
 const match=skillMatch(skill),key=String(skill).toUpperCase();
 techButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skill===skill)));
 useLabel.textContent=key+' → '+(match?match.name.toUpperCase():'PROJECT COLLECTION');
 useCaption.textContent=match?'ACTUAL APP SCREENSHOT · SEEDED TEST DATA':'SKILL IN THE TOOLKIT · NO PROJECT-SPECIFIC TAG RECORDED';
 if(match){
  useId=match.id;useProject.textContent=match.name;useFeature.textContent=match.features[0]||match.description;
  useSource.hidden=false;useSource.href=match.github;useSource.setAttribute('aria-label',match.name+' source code on GitHub');
  useFile.textContent='/'+match.folder;
  useButton.setAttribute('aria-label','Open '+match.name+' project details');
  const token=++imageToken,src=match.screenshot;
  if(useImage.getAttribute('src')!==src){
   const preloaded=new Image();preloaded.src=src;
   preloaded.onload=()=>{if(token!==imageToken)return;useImage.src=src;useImage.alt='Real '+match.name+' screen captured with seeded test data';if(A.motion.enabled){useFrame.classList.remove('is-changing');void useFrame.offsetWidth;useFrame.classList.add('is-changing')}};
   preloaded.onerror=()=>{if(token!==imageToken)return;useImage.src=src;useImage.alt=match.name+' project screenshot';};
  }else useImage.alt='Real '+match.name+' screen captured with seeded test data';
 }else{
  // Preserve the representative image but do not falsely attribute an untagged skill to it.
  useId='';useProject.textContent='Project collection';useFeature.textContent='See the skills index and full project archive for verified details.';
  useFile.textContent='/nightmarish-casket';useSource.hidden=false;useSource.href=A.data.profile.repo;useSource.setAttribute('aria-label','Browse the complete project repository');
  useButton.setAttribute('aria-label','Browse the project archive');
 }
}
techButtons.forEach(b=>b.addEventListener('click',()=>useSkill(b.dataset.skill)));
document.addEventListener('ak:skill-select',e=>{if(e.detail?.skill)useSkill(e.detail.skill)});
useButton.addEventListener('click',()=>{if(useId)A.projects.show(useId,useButton);else document.getElementById('work').scrollIntoView({behavior:A.motion.enabled?'smooth':'instant'})});
useSkill('React.js');

// Magnetic wordmark. The AP monogram is made from SVG paths instead of a second fake identity.
const sign=$('footer-signature'),glyphs=[...sign.querySelectorAll('.footer-glyph')];
const monogram=sign.querySelector('.footer-ap-mark');
const footer=$('footer'),message=$('footer-signature-message');
const ptr=E.pointer;
const r=()=>sign.getBoundingClientRect();
let rect=null,visible=false,assembled=false;
const states=glyphs.map((el,i)=>({el,i,px:{x:0,v:0},py:{x:0,v:0},heat:{x:0,v:0}}));
const apProgress={x:0,v:0};
const impulses=[[-95,-38],[-65,55],[-18,-84],[35,79],[73,-55],[105,37],[140,-17]];
function measure(){rect=r()}
function drawInstant(){
 const active=assembled;
 sign.querySelector('.footer-word').style.opacity=active?'0':'1';
 states.forEach(s=>{s.el.style.transform='';s.el.style.opacity=active?'0':'1';s.el.querySelector('.footer-lit').style.opacity='0';s.px.x=s.py.x=s.heat.x=0;s.px.v=s.py.v=s.heat.v=0});
 apProgress.x=active?1:0;apProgress.v=0;monogram.style.opacity=active?'1':'0';monogram.style.transform=`translate(-50%,-50%) scale(${active?1:.84})`;
}
function toggle(){
 assembled=!assembled;
 sign.setAttribute('aria-pressed',String(assembled));
 sign.setAttribute('aria-label',assembled?'Transform AP monogram back into AKHAND':'Transform AKHAND into the AP monogram');
 message.textContent=assembled?'AP MONOGRAM / CLICK TO RETURN TO AKHAND':'HOVER TO ATTRACT · CLICK TO REASSEMBLE';
 if(!A.motion.enabled)drawInstant();else E.wake();
}
sign.addEventListener('click',toggle);
sign.addEventListener('pointerenter',()=>{measure();E.wake()});
sign.addEventListener('pointerleave',()=>E.wake());
sign.addEventListener('focus',()=>E.wake());
sign.addEventListener('blur',()=>E.wake());
const observe=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible){measure();E.wake()}},{threshold:0,rootMargin:'120px'});observe.observe(footer);
window.addEventListener('resize',measure,{passive:true});
let idleCount=0;
E.addTask('kinetic footer signature',(dt)=>{
 if(!visible||!A.motion.enabled)return false;
 const box=rect;if(!box)return false;
 const near=ptr.active&&ptr.type==='mouse'&&!assembled;
 const dx=ptr.x-(box.left+box.width/2),dy=ptr.y-(box.top+box.height/2);
 const spotlightX=Math.max(0,Math.min(100,(ptr.x-box.left)/Math.max(1,box.width)*100));
 const spotlightY=Math.max(0,Math.min(100,(ptr.y-box.top)/Math.max(1,box.height)*100));
 if(near&&Math.abs(dx)<box.width*.7&&Math.abs(dy)<box.height){footer.style.setProperty('--fx',spotlightX+'%');footer.style.setProperty('--fy',spotlightY+'%')}
 let moving=false;
 states.forEach((s,i)=>{
  const centerRatio=(i+0.5)/states.length;
  const lx=box.left+centerRatio*box.width,ly=box.top+box.height*.5;
  const ndx=ptr.x-lx,ndy=ptr.y-ly,dist=Math.hypot(ndx,ndy);
  const intensity=near?Math.pow(Math.max(0,1-dist/220),1.5):0;
  const tx=assembled?impulses[i][0]:Math.max(-15,Math.min(15,ndx*.13*intensity));
  const ty=assembled?impulses[i][1]:Math.max(-15,Math.min(15,ndy*.13*intensity));
  moving=E.spring(s.px,tx,dt,assembled?145:245,assembled?23:31)||moving;
  moving=E.spring(s.py,ty,dt,assembled?145:245,assembled?23:31)||moving;
  moving=E.spring(s.heat,assembled?0:intensity,dt,260,30)||moving;
  s.el.style.transform=`translate3d(${s.px.x.toFixed(2)}px,${s.py.x.toFixed(2)}px,0) rotate(${assembled?(i%2?-7:7)*Math.min(1,Math.abs(s.py.x)/85):s.px.x*.12}deg)`;
  s.el.querySelector('.footer-lit').style.opacity=Math.min(1,Math.max(0,s.heat.x)).toFixed(3);
 });
 moving=E.spring(apProgress,assembled?1:0,dt,145,24)||moving;
 const f=Math.max(0,Math.min(1,apProgress.x));
 monogram.style.opacity=f.toFixed(3);
 monogram.style.transform=`translate(-50%,-50%) scale(${(.84+.16*f).toFixed(3)})`;
 sign.querySelector('.footer-word').style.opacity=Math.max(0,1-f*1.42).toFixed(3);
 // The scheduler may sleep when the wordmark settles; it wakes on pointer movement.
 if(moving)idleCount=0;else idleCount++;
 return moving&&idleCount<120;
});
document.addEventListener('ak:motion',e=>{if(!e.detail.enabled)drawInstant();else{measure();E.wake()}});
drawInstant();
})();
