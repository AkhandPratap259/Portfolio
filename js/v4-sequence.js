/* V4: a SINGLE pinned scroll narrative. Dispersed particles become a wireframe,
   component modules, then the actual Neon Space Shooter capture. Native scrolling is never hijacked. */
(function(){
'use strict';
const A=window.AK, E=A.engine;
const runway=document.getElementById('sequence-runway');
const sticky=document.getElementById('sequence-sticky');
const display=document.querySelector('.seq-display');
const monitor=document.getElementById('seq-monitor');
const real=document.querySelector('.seq-real');
const wire=document.querySelector('.seq-wire');
const modules=document.querySelector('.seq-modules');
const bits=[...document.querySelectorAll('.seq-orbit-bit')];
const modEls=[...modules.querySelectorAll('i')];
const canvas=document.getElementById('sequence-particles');
const ctx=canvas.getContext('2d',{alpha:true});
const range=document.getElementById('seq-scrub');
const state=document.getElementById('seq-label');
const stateCopy=document.getElementById('seq-copy');
const stateHeading=document.getElementById('seq-heading');
const chromeName=document.getElementById('seq-chrome-label');
const stageSignal=document.getElementById('seq-status');
const percent=document.getElementById('seq-percent');
const chromePercent=document.getElementById('seq-chrome-percent');
const play=document.getElementById('seq-play');
const steps=[...document.querySelectorAll('[data-seq-step]')];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const stages=[
 {label:'00 — A SPARK',heading:'Everything<br>starts with<br><em>an idea.</em>',copy:'Small fragments find a direction. Nothing is in place — yet.',status:'DISPERSED / EXPLORING',file:'untitled-component / sketch'},
 {label:'01 — THE BLUEPRINT',heading:'Lines find<br><em>their places.</em>',copy:'A structure emerges. Every region has a purpose.',status:'STRUCTURE / CALIBRATING',file:'layout.blueprint / structure'},
 {label:'02 — THE COMPONENTS',heading:'Parts start<br>to <em>connect.</em>',copy:'Navigation, content and cards move into a shared system.',status:'COMPONENTS / LINKED',file:'ui.modules / assembling'},
 {label:'03 — THE REAL THING',heading:'Built to<br>actually <em>work.</em>',copy:'The final frame is a genuine Neon Space Shooter gameplay screenshot, captured with seeded demo data.',status:'SCREENSHOT / AUTHENTIC',file:'neon-space-shooter / captured game'}
];
let visible=false,playing=false,override=false,lastScroll=window.scrollY;
let goal=0,shown={x:0,v:0},lastStage=-1,dirty=true;
let W=0,H=0,DPR=1,particles=[],realRect={x:0,y:0,w:100,h:100};
const rand=i=>{let v=Math.sin(i*124.718+7.39)*13578.294;return v-Math.floor(v)};
function resize(){
 const r=sticky.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));DPR=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);
 const mr=monitor.getBoundingClientRect();realRect={x:mr.left-r.left,y:mr.top-r.top,w:mr.width,h:mr.height};
 const n=W<500?110:W<900?155:235;
 particles=Array.from({length:n},(_,i)=>{
   let side=i%4,frac=(i*0.618034)%1;
   const x=realRect.x+((side===0||side===2)?frac*realRect.w:(side===1?realRect.w:0));
   const y=realRect.y+((side===1||side===3)?frac*realRect.h:(side===2?realRect.h:0));
   return {ox:W*(.03+.94*rand(i*3+1)),oy:H*(.05+.88*rand(i*3+2)), wx:x,wy:y, mx:realRect.x+realRect.w*(.1+.8*rand(i+37)),my:realRect.y+realRect.h*(.15+.7*rand(i+66)),x:W*rand(i*3+1),y:H*rand(i*3+2),vx:0,vy:0,th:rand(i+16)};
 });
 dirty=true;E.wake();
}
function scrollProgress(){const box=runway.getBoundingClientRect();return clamp(-box.top/Math.max(1,box.height-innerHeight));}
function onScroll(){lastScroll=window.scrollY;if(!override)goal=scrollProgress();dirty=true;E.wake()}
// A hand-controlled scrub is not cancelled by the smooth scroll the browser performs
// while bringing the slider into view. Only actual wheel/touch/key intent returns
// the camera to document-scroll control.
function yieldToScroll(){if(!override)return;override=false;playing=false;updatePlay();goal=scrollProgress();E.wake()}
window.addEventListener('wheel',yieldToScroll,{passive:true});
window.addEventListener('touchmove',e=>{if(e.target!==range)yieldToScroll()},{passive:true});
window.addEventListener('keydown',e=>{if(!e.target.closest('input,button,textarea,select,[contenteditable=true]')&&['PageDown','PageUp','ArrowDown','ArrowUp',' ','Home','End'].includes(e.key))yieldToScroll()});
function updatePlay(){play.textContent=playing?'❚❚ PAUSE':'▶ PLAY';play.setAttribute('aria-pressed',String(playing))}
range.addEventListener('input',()=>{override=true;playing=false;updatePlay();goal=Number(range.value)/100;dirty=true;E.wake()});
play.addEventListener('click',()=>{if(!A.motion.enabled)return;playing=!playing;override=true;updatePlay();E.wake()});
function reset(){playing=false;override=true;updatePlay();goal=0;shown.x=0;shown.v=0;setStage(-1);dirty=true;runway.scrollIntoView({behavior:A.motion.enabled?'smooth':'auto',block:'start'});E.wake()}
document.getElementById('seq-restart').addEventListener('click',reset);
document.getElementById('instrument-replay')?.addEventListener('click',reset);
function setStage(i){if(i===lastStage)return;lastStage=i;if(i<0)return;const item=stages[i];state.textContent=item.label;stateHeading.innerHTML=item.heading;stateCopy.textContent=item.copy;stageSignal.textContent=item.status;chromeName.textContent=item.file;steps.forEach((x,n)=>x.classList.toggle('active',n<=i))}
const offsets=[[-180,-70],[140,-90],[-210,80],[180,120],[-170,145],[215,-140],[0,160]];
function paint(t,dt){
 const p=clamp(t);
 const appear=smooth((p-.08)/.26),blue=smooth((p-.2)/.16)*(1-smooth((p-.53)/.18));
 const mod=smooth((p-.44)/.16)*(1-smooth((p-.74)/.15));
 const photo=smooth((p-.72)/.22);
 monitor.style.opacity=String(appear);
 monitor.style.transform=`translate3d(0,${(1-appear)*40}px,0) rotateX(${(1-p)*8}deg) rotateY(${(1-p)*-12}deg) scale(${.84+.16*appear})`;
 wire.style.opacity=String(blue);modules.style.opacity=String(mod);
 real.style.opacity=String(photo);
 real.style.transform=`translate3d(0,${(1-photo)*20}px,0) scale(${1.05-.05*photo})`;
 modEls.forEach((el,i)=>{const off=offsets[i];const settle=smooth((p-.42)/.30);el.style.transform=`translate3d(${off[0]*(1-settle)}px,${off[1]*(1-settle)}px,0) rotate(${((i%2)?-1:1)*20*(1-settle)}deg)`});
 bits.forEach((el,i)=>{el.style.transform=`translate3d(${Math.sin(p*7+i)*24*(1-photo)}px,${Math.cos(p*5+i)*22*(1-photo)}px,0) rotate(${p*42*(i%2?-1:1)}deg)`;el.style.opacity=String(.2+.6*appear*(1-photo))});
 const a=Math.round(p*100);percent.textContent=String(a).padStart(2,'0')+'%';chromePercent.textContent=String(a).padStart(2,'0')+'%';range.value=String(a);
 setStage(p<.24?0:p<.49?1:p<.74?2:3);
 // The field is a transitional medium, not an infinite animation hiding the actual work.
 ctx.clearRect(0,0,W,H);if(!A.motion.enabled)return;
 const align=smooth((p-.1)/.40),assemble=smooth((p-.49)/.36),fade=1-smooth((p-.72)/.22);
 if(fade<.012)return;
 for(let i=0;i<particles.length;i++){
  const q=particles[i];const x=mix(mix(q.ox,q.wx,align),q.mx,assemble),y=mix(mix(q.oy,q.wy,align),q.my,assemble);
  const tx=x+Math.sin(p*8+i*.7)*3*(1-align),ty=y+Math.cos(p*6+i*.85)*3*(1-align);
  q.vx+=(tx-q.x)*Math.min(.19,dt*13);q.vy+=(ty-q.y)*Math.min(.19,dt*13);q.vx*=.83;q.vy*=.83;q.x+=q.vx;q.y+=q.vy;
  const alpha=(.22+q.th*.55)*fade;ctx.fillStyle=`rgba(217,255,101,${alpha.toFixed(3)})`;
  const speed=Math.hypot(q.vx,q.vy);const width=1.2+Math.min(5,speed*.16);ctx.fillRect(q.x,q.y,width,1.4);
 }
}
function frame(dt){
 if(!visible&&!playing)return false;
 if(!A.motion.enabled){shown.x=1;shown.v=0;paint(1,dt);return false}
 if(playing){goal=clamp(goal+dt*.18);if(goal>=1){playing=false;updatePlay()}}
 const moving=E.spring(shown,goal,dt,190,27);
 if(dirty||moving||playing){paint(shown.x,dt);dirty=false}
 return moving||playing;
}
E.addTask('v4 unified scroll sequence',frame);
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){dirty=true;resize();goal=override?goal:scrollProgress();E.wake()}else if(!playing){override=false}},{rootMargin:'100px'});observer.observe(sticky);
window.addEventListener('resize',resize,{passive:true});window.addEventListener('scroll',onScroll,{passive:true});
document.addEventListener('ak:motion',e=>{playing=false;updatePlay();if(!e.detail.enabled){goal=shown.x=1;shown.v=0;paint(1,.016)}else{goal=scrollProgress();dirty=true;E.wake()}});
// Fixed system rail follows actual sections without a second animation loop.
const rail=document.getElementById('rail-chapter');const chapter=[['home','01 / INTRO'],['about','02 / STORY'],['assembly','03 / ASSEMBLE'],['skills','04 / GRAVITY'],['work','05 / THE WORK'],['beyond','06 / BEYOND'],['terminal','07 / TERMINAL'],['experience','08 / JOURNEY'],['education','09 / EDUCATION'],['contact','10 / CONTACT']];
const chapObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)rail.textContent=chapter.find(x=>x[0]===e.target.id)?.[1]||'AKHAND / V4'},{rootMargin:'-25% 0px -65% 0px',threshold:0});chapter.forEach(([id])=>{const el=document.getElementById(id);if(el)chapObserver.observe(el)});
resize();goal=scrollProgress();shown.x=A.motion.enabled?goal:1;paint(shown.x,.016);
})();
