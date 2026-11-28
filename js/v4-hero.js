/* V4 Orbital instrument: perspective projection, physical node attraction,
   core connectors, and meaningful links to actual projects. One shared RAF. */
(function(){
'use strict';
const A=window.AK,E=A.engine,ptr=E.pointer;
const orbit=document.getElementById('orbit');const art=document.getElementById('hero-art');
const nodes=[...orbit.querySelectorAll('.orbit-node')];
const lines=[...orbit.querySelectorAll('.orbit-connectors line')];
const readout=document.getElementById('orbit-readout');
const tech=['MongoDB','Express.js','React.js','Node.js'];
const featured=['shopkart','medibook','orbit','chatwave'];
const projects=A.data.projects;
let visible=true,rect=null,orbitTime=0,selected=-1,paused=false;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const min=(v,a,b)=>Math.max(a,Math.min(b,v));
let pos={x:{x:0,v:0},y:{x:0,v:0}};
function measure(){rect=orbit.getBoundingClientRect()}
measure();window.addEventListener('resize',measure,{passive:true});
let scrollTimeout;window.addEventListener('scroll',()=>{clearTimeout(scrollTimeout);scrollTimeout=setTimeout(measure,100)},{passive:true});
new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible){measure();E.wake()}},{rootMargin:'140px'}).observe(art);
function describe(i){const matches=projects.filter(p=>p.tech.includes(tech[i]));const names=matches.slice(0,3).map(p=>p.name).join(' / ');
 readout.textContent=`${tech[i].toUpperCase()} · ${names}${matches.length>3?' + MORE':''} · OPEN FEATURED PROJECT ↗`;
 nodes.forEach((n,j)=>n.classList.toggle('is-active',i===j));
}
nodes.forEach((node,i)=>{
 node.style.pointerEvents='auto';node.setAttribute('role','button');node.tabIndex=0;
 node.setAttribute('aria-label',`Explore ${tech[i]} through ${projects.find(p=>p.id===featured[i]).name}`);
 node.addEventListener('pointerenter',()=>{selected=i;describe(i);E.wake()});
 node.addEventListener('pointerleave',()=>{selected=-1;nodes.forEach(n=>n.classList.remove('is-active'));readout.textContent='SELECT A TECHNOLOGY / EXPLORE ITS PROJECTS';E.wake()});
 function activate(){A.v4Explorer?.setFeatured(featured[i]);document.getElementById('project-theatre').scrollIntoView({behavior:A.motion.enabled?'smooth':'auto',block:'start'})}
 node.addEventListener('click',activate);
 node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
 node.addEventListener('focus',()=>{selected=i;describe(i)});
 node.addEventListener('blur',()=>{selected=-1;readout.textContent='SELECT A TECHNOLOGY / EXPLORE ITS PROJECTS';nodes.forEach(n=>n.classList.remove('is-active'))});
});
// Leave orbital parent non-interactive, while explicitly restoring target nodes.
orbit.style.pointerEvents='none';
document.getElementById('hero-shuffle').addEventListener('click',()=>A.heroStage?.shuffle());
document.getElementById('hero-reset').addEventListener('click',()=>{orbitTime=0;selected=-1;pos.x.v=pos.y.v=0;A.heroStage?.reset();readout.textContent='ORBIT RESET / READY TO EXPLORE';nodes.forEach(n=>n.classList.remove('is-active'));E.wake()});
E.addTask('v4 orbital field',(dt,time)=>{
 if(!visible||!A.motion.enabled)return false;
 if(!rect)return false;
 orbitTime+=dt*.38;
 const mx=(ptr.x-(rect.left+rect.width*.5)),my=ptr.y-(rect.top+rect.height*.5);
 const near=fine&&ptr.active&&Math.abs(mx)<rect.width*.8&&Math.abs(my)<rect.height*.8;
 E.spring(pos.x,near?min(mx/rect.width,-.5,.5)*12:0,dt,135,23);
 E.spring(pos.y,near?min(my/rect.height,-.5,.5)*12:0,dt,135,23);
 orbit.style.translate=`${pos.x.x.toFixed(2)}px ${pos.y.x.toFixed(2)}px`;
 nodes.forEach((node,i)=>{
   const a=orbitTime+(Math.PI/2)*i-1.05;
   const depth=Math.sin(a),x=50+Math.cos(a)*28,y=50+Math.sin(a)*18.5;
   let nudgeX=0,nudgeY=0;
   if(near){const dx=mx/rect.width*100-(x-50),dy=my/rect.height*100-(y-50);
    const d=Math.hypot(dx,dy);if(d<40){const f=Math.pow(1-d/40,2);nudgeX=min(dx*f*.22,-5,5);nudgeY=min(dy*f*.22,-5,5)}}
   const XX=x+nudgeX,YY=y+nudgeY;
   node.style.left=XX+'%';node.style.top=YY+'%';
   const scale=.83+(depth+1)*.13;
   node.style.transform=`translate(-50%,-50%) scale(${scale.toFixed(3)}) rotate(${(depth*2).toFixed(2)}deg)`;
   node.style.opacity=(.78+.22*(depth+1)/2).toFixed(3);
   node.style.zIndex=depth>0?'6':'2';
   const line=lines[i];if(line){line.setAttribute('x1','50');line.setAttribute('y1','50');line.setAttribute('x2',XX.toFixed(2));line.setAttribute('y2',YY.toFixed(2));line.style.opacity=(.2+.6*(depth+1)/2).toFixed(2)}
 });
 return true;
});
document.addEventListener('ak:motion',e=>{if(!e.detail.enabled){orbit.style.translate='0px 0px';nodes.forEach((n,i)=>{n.style.left=(i%2?76:24)+'%';n.style.top=(i<2?29:73)+'%';n.style.transform='translate(-50%,-50%)'})}else E.wake()});
})();
