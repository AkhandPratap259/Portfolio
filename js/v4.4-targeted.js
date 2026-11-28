/* V4.4: one theme switch, a copy of the existing animated AP seal, and pointer-following eyes. */
(function(){
'use strict';
const A=window.AK, E=A.engine, html=document.documentElement;
const toggle=document.getElementById('theme-toggle');
function applyTheme(theme){
 const light=theme==='light';html.setAttribute('data-theme',light?'light':'dark');
 toggle.setAttribute('aria-pressed',String(light));
 toggle.setAttribute('aria-label','Switch to '+(light?'dark':'light')+' mode');
 toggle.title='Switch to '+(light?'dark':'light')+' mode';
 toggle.querySelector('.theme-icon').textContent=light?'☾':'☼';
 toggle.querySelector('.theme-label').textContent=light?'DARK':'LIGHT';
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',light?'#f5f7ed':'#090b0e');
 E.refresh();E.wake();
}
let saved='dark';try{saved=localStorage.getItem('ak-theme')==='light'?'light':'dark'}catch(_){}
applyTheme(saved);
toggle.addEventListener('click',()=>{const next=html.getAttribute('data-theme')==='light'?'dark':'light';applyTheme(next);try{localStorage.setItem('ak-theme',next)}catch(_){}});

// Reuse the SAME AP SVG, with uniquely named gradient/filter ids to avoid collisions.
const source=document.querySelector('#about .ap-signature .ap-kinetic-mark');
const nav=document.querySelector('.nav-ap-signature');
if(source&&nav){
 let markup=source.outerHTML;
 markup=markup.replaceAll('id="ap43-', 'id="nav-ap43-').replaceAll('url(#ap43-', 'url(#nav-ap43-');
 nav.innerHTML=markup;
 const svg=nav.querySelector('svg');
 svg.removeAttribute('aria-label');svg.setAttribute('role','presentation');svg.setAttribute('aria-hidden','true');
}

// The eyes are decoration only: no interactive surface, no additional independent RAF loop.
const eyes=document.getElementById('watching-eyes');
const pupils=[...eyes.querySelectorAll('.eye-pupil')];
const states=pupils.map(()=>({x:{x:0,v:0},y:{x:0,v:0}}));
let centres=[];
function measure(){centres=[...eyes.querySelectorAll('.eye')].map(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})}
measure();window.addEventListener('resize',measure,{passive:true});
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
E.addTask('watching eyes',dt=>{
 if(!fine)return false;
 const ptr=E.pointer;
 let moving=false;
 states.forEach((s,i)=>{
  const center=centres[i];if(!center)return;
  const dx=ptr.x-center.x,dy=ptr.y-center.y;
  const length=Math.max(1,Math.hypot(dx,dy));
  const active=ptr.active&&A.motion.enabled;
  const tx=active?dx/length*Math.min(9,length*.065):0;
  const ty=active?dy/length*Math.min(6,length*.045):0;
  moving=E.spring(s.x,tx,dt,260,31)||moving;
  moving=E.spring(s.y,ty,dt,260,31)||moving;
  pupils[i].style.transform=`translate3d(${s.x.x.toFixed(2)}px,${s.y.x.toFixed(2)}px,0)`;
 });
 return moving;
});
document.addEventListener('ak:motion',e=>{if(!e.detail.enabled){pupils.forEach(p=>p.style.transform='none');states.forEach(s=>{s.x.x=s.x.v=s.y.x=s.y.v=0})}else E.wake()});
})();
