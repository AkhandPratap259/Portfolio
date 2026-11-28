/* Falling tools with bounded chaos and a definitive, readable resting layout.
   Uses the existing shared animation scheduler; no additional RAF loop. */
(function(){
'use strict';
const A=window.AK,E=A.engine;
const world=document.getElementById('physics-world');
const status=document.getElementById('physics-status');
const magnet=document.getElementById('attract');
const zeroButton=document.getElementById('zerog');
const core=document.getElementById('gravity-core');
const tiles=A.data.physicsTiles;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const random=i=>{const x=Math.sin(i*94.7+11.3)*41758.2;return x-Math.floor(x)};
const bodies=[];
let width=0,height=0,initialized=false,visible=false,phase='rest';
let chaosAge=0,settleAge=0,mode='gravity',drag=null,acc=0;
let magnetX=0,magnetY=0,lastMove=0;
const CHAOS_DURATION=3.6,SETTLE_LIMIT=2.0;
function dimensions(){width=world.clientWidth;height=world.clientHeight;magnetX ||=width/2;magnetY ||=height*.48;}
function paint(b){b.el.style.transform=`translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) rotate(${b.angle.toFixed(2)}deg)`}
function pressed(){magnet.setAttribute('aria-pressed',String(mode==='attract'));zeroButton.setAttribute('aria-pressed',String(mode==='zerog'));world.classList.toggle('is-attracting',mode==='attract')}
function stateLabel(s){status.textContent=s;}
function calculateGoals(){
 dimensions();
 // Pack original 16 skills into compact rows. Work within the existing panel size.
 const gap=8,pad=10,maxW=Math.max(width-pad*2,1);
 let row=[],rows=[],used=0,rowHeight=0;
 bodies.forEach(b=>{
  if(row.length&&used+gap+b.w>maxW){rows.push({items:row,width:used,height:rowHeight});row=[];used=0;rowHeight=0;}
  if(row.length)used+=gap;
  row.push(b);used+=b.w;rowHeight=Math.max(rowHeight,b.h);
 });
 if(row.length)rows.push({items:row,width:used,height:rowHeight});
 const natural=rows.reduce((a,r)=>a+r.height,0)+gap*(rows.length-1);
 const y0=Math.max(8,(height-natural)/2);
 let y=y0;
 rows.forEach(r=>{let x=Math.max(pad,(width-r.width)/2);r.items.forEach(b=>{b.goalX=clamp(x,0,Math.max(0,width-b.w));b.goalY=y+(r.height-b.h)*.5;x+=b.w+gap});y+=r.height+gap});
 // Tiny screens can scroll the settled panel, without overlapping or hiding tools.
 world.style.overflowY=natural>height-16?'auto':'hidden';
 world.style.setProperty('--settled-height',`${Math.max(height,y+8)}px`);
}
function finish(){
 phase='rest';mode='gravity';pressed();
 bodies.forEach(b=>{b.x=b.goalX;b.y=b.goalY;b.angle=0;b.vx=b.vy=b.va=0;paint(b)});
 world.classList.add('is-settled');stateLabel('GRAVITY: ON · SETTLED');
}
function settle(immediate=false){
 calculateGoals();phase='settling';settleAge=0;mode='gravity';pressed();
 stateLabel(immediate?'GRAVITY: ON · SETTLED':'SETTLING INTO PLACE…');
 if(immediate||!A.motion.enabled){finish();return}
 E.wake();
}
function begin(kind='rain'){
 if(!initialized)return;
 dimensions();world.classList.remove('is-settled');world.style.overflowY='hidden';
 if(!A.motion.enabled){settle(true);A.toast?.('Motion is off: tools arranged in their settled positions.');return}
 phase='chaos';chaosAge=0;settleAge=0;acc=0;
 if(kind==='rain'){
  bodies.forEach((b,i)=>{b.x=clamp(9+random(i+1)*Math.max(2,width-b.w-18),0,Math.max(0,width-b.w));b.y=-b.h-i*38;b.vx=(random(i+30)-.5)*120;b.vy=0;b.angle=(random(i+70)-.5)*30;b.va=(random(i+23)-.5)*180;paint(b)});
 } else if(kind==='explode'){
  bodies.forEach((b,i)=>{const dx=b.x+b.w/2-width/2,dy=b.y+b.h/2-height/2,r=Math.hypot(dx,dy)||1;const force=320+random(i+100)*310;b.vx=dx/r*force;b.vy=dy/r*force-200;b.va=(random(i+50)-.5)*220});
 }
 if(kind==='zerog'){
  bodies.forEach((b,i)=>{b.vx=(random(i+41)-.5)*160;b.vy=(random(i+17)-.5)*160;b.va=(random(i+8)-.5)*65});
 }
 if(kind==='attract'){
  bodies.forEach((b,i)=>{b.vx=(random(i+24)-.5)*70;b.vy=(random(i+44)-.5)*70;b.va=(random(i+29)-.5)*65});
 }
 stateLabel(kind==='zerog'?'ZERO-G · SETTLES AUTOMATICALLY':kind==='attract'?'MAGNET · SETTLES AUTOMATICALLY':'GRAVITY: ON · CHAOS → REST');
 E.wake();
}
function reset(){if(!initialized)return;mode='gravity';pressed();settle(true);E.wake()}
function create(){
 if(initialized)return;initialized=true;
 tiles.forEach((name,i)=>{
  const el=document.createElement('button');el.type='button';el.className='physics-tile';
  const icon=document.createElement('span');icon.className='tile-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=['✳','◈','◆','⌘'][i%4];
  const caption=document.createElement('span');caption.textContent=name;el.append(icon,caption);
  el.setAttribute('aria-label',`${name}. Drag to move; activate to see related projects.`);
  world.appendChild(el);
  const b={el,name,w:el.offsetWidth,h:el.offsetHeight,x:0,y:0,vx:0,vy:0,angle:0,va:0,goalX:0,goalY:0};bodies.push(b);
  el.addEventListener('click',()=>{
   if(el.dataset.dragged==='1'){delete el.dataset.dragged;return}
   const key=name.replace(' (Basic)','');
   document.dispatchEvent(new CustomEvent('ak:skill-select',{detail:{skill:name}}));
   const selected={ 'React.js':'chatwave','Express.js':'shopkart','MongoDB':'fairshare','Node.js':'flowboard','Socket.io':'chatwave','JavaScript':'shooter','Mongoose':'shopkart','JWT':'shopkart' }[key];
   const project=A.data.projects.find(p=>p.id===selected)||(A.data.projects.find(p=>p.tech.includes(key)));
   A.toast?.(project?`${name} → ${project.name}. See Where It Lives.`:`${name} · listed in my toolkit`);
  });
  el.addEventListener('pointerdown',e=>{
   if(!A.motion.enabled||e.button>0)return;
   drag={b,id:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};
   try{el.setPointerCapture(e.pointerId)}catch(_){}
   b.vx=b.vy=b.va=0;lastMove=performance.now();el.classList.add('dragged');E.wake();
  });
  el.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||drag.b!==b)return;
   const r=world.getBoundingClientRect();
   const tx=clamp(e.clientX-r.left-b.w/2,0,Math.max(0,width-b.w));
   const ty=clamp(e.clientY-r.top-b.h/2,0,Math.max(0,height-b.h));
   const seconds=Math.max(.016,(performance.now()-lastMove)/1000);
   b.vx=clamp((tx-b.x)/seconds,-680,680);b.vy=clamp((ty-b.y)/seconds,-680,680);
   b.x=tx;b.y=ty;b.angle=clamp(b.angle,-22,22);
   lastMove=performance.now();
   if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>7){drag.moved=true;el.dataset.dragged='1'}
   paint(b);E.wake();
  });
  const release=e=>{
   if(!drag||drag.b!==b||drag.id!==e.pointerId)return;
   const wasMoved=drag.moved;drag=null;el.classList.remove('dragged');
   if(wasMoved){phase='chaos';chaosAge=CHAOS_DURATION-0.6;world.classList.remove('is-settled');stateLabel('RELEASED · SETTLING…');E.wake()}
  };
  el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);
 });
 dimensions();if(A.motion.enabled)begin('rain');else settle(true);
}
function integrate(dt){
 const gravity=mode==='gravity'?1030:0;
 let moving=false;
 for(let i=0;i<bodies.length;i++){
  const b=bodies[i];if(drag?.b===b)continue;
  if(mode==='attract'){
   const dx=magnetX-(b.x+b.w/2),dy=magnetY-(b.y+b.h/2),r=Math.max(1,Math.hypot(dx,dy));
   const force=clamp((r-60)*4,-400,560),spin=mode==='attract'?95:0;
   b.vx+=(dx/r*force-dy/r*spin)*dt;b.vy+=(dy/r*force+dx/r*spin)*dt;
  }else if(mode==='zerog'){b.vx*=.987;b.vy*=.987}
  b.vy+=gravity*dt;
  b.vx*=Math.exp(-1.25*dt);b.vy*=Math.exp(-.38*dt);
  b.va*=Math.exp(-2.9*dt); // dissipate angular momentum: no perpetual spinning.
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.va*dt;
  if(b.x<0){b.x=0;b.vx=Math.abs(b.vx)*.36}
  if(b.x+b.w>width){b.x=Math.max(0,width-b.w);b.vx=-Math.abs(b.vx)*.36}
  if(b.y<0&&b.vy<0){b.y=0;b.vy=Math.abs(b.vy)*.24}
  if(b.y+b.h>height-8){b.y=Math.max(0,height-8-b.h);b.vy=b.vy>65?-b.vy*.21:0;b.vx*=.82;b.va*=.58}
  if(Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.va)>3)moving=true;
 }
 // Resolve visible collisions without adding torque to already-resting objects.
 for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
  const a=bodies[i],b=bodies[j];if(a===drag?.b||b===drag?.b)continue;
  const dx=a.x+a.w/2-b.x-b.w/2,dy=a.y+a.h/2-b.y-b.h/2;
  const ox=(a.w+b.w)/2-Math.abs(dx),oy=(a.h+b.h)/2-Math.abs(dy);
  if(ox<=.3||oy<=.3)continue;
  if(oy<ox){const dir=dy>0?1:-1;a.y+=oy*.5*dir;b.y-=oy*.5*dir;const dv=a.vy-b.vy;if(Math.abs(dv)>20){a.vy-=dv*.38;b.vy+=dv*.38}}
  else{const dir=dx>0?1:-1;a.x+=ox*.5*dir;b.x-=ox*.5*dir;const dv=a.vx-b.vx;if(Math.abs(dv)>20){a.vx-=dv*.38;b.vx+=dv*.38}}
 }
 return moving;
}
function settleStep(dt){let moving=false;
 for(const b of bodies){
  if(b===drag?.b)continue;
  const sx=E.spring({get x(){return b.x},set x(v){b.x=v},get v(){return b.vx},set v(v){b.vx=v}},b.goalX,dt,180,29);
  const sy=E.spring({get x(){return b.y},set x(v){b.y=v},get v(){return b.vy},set v(v){b.vy=v}},b.goalY,dt,180,29);
  const sa=E.spring({get x(){return b.angle},set x(v){b.angle=v},get v(){return b.va},set v(v){b.va=v}},0,dt,200,32);
  moving ||=sx||sy||sa;
 }
 return moving;
}
E.addTask('bounded skills physics',(dt)=>{
 if(!A.motion.enabled||!initialized||!visible)return false;
 if(width!==world.clientWidth||height!==world.clientHeight){dimensions();calculateGoals()}
 if(phase==='rest')return false;
 if(phase==='chaos'){
  chaosAge+=dt;acc+=Math.min(.034,dt);let n=0;
  while(acc>=1/90&&n++<4){integrate(1/90);acc-=1/90}
  if(chaosAge>=CHAOS_DURATION&&!drag){settle()}
 }else if(phase==='settling'){
  settleAge+=dt;const moving=settleStep(dt);
  if((!moving&&settleAge>.35)||settleAge>SETTLE_LIMIT)finish();
 }
 for(const b of bodies)paint(b);
 return phase!=='rest'||!!drag;
});
function motionAction(action){return()=>{if(!initialized)create();action()}}
document.getElementById('rain').addEventListener('click',motionAction(()=>{mode='gravity';pressed();begin('rain')}));
document.getElementById('explode').addEventListener('click',motionAction(()=>{mode='gravity';pressed();begin('explode')}));
zeroButton.addEventListener('click',motionAction(()=>{
 if(!A.motion.enabled){settle(true);A.toast?.('Enable motion to use Zero-G.');return}
 if(mode==='zerog'){mode='gravity';pressed();settle();return}
 mode='zerog';pressed();begin('zerog');
}));
magnet.addEventListener('click',motionAction(()=>{
 if(!A.motion.enabled){settle(true);A.toast?.('Enable motion to use Attract.');return}
 if(mode==='attract'){mode='gravity';pressed();settle();return}
 mode='attract';pressed();magnetX=width/2;magnetY=height*.48;begin('attract');
}));
function moveAttractor(x,y){magnetX=clamp(x,30,Math.max(30,width-30));magnetY=clamp(y,30,Math.max(30,height-30));core.style.left=magnetX+'px';core.style.top=magnetY+'px';world.style.setProperty('--mx',magnetX/width*100+'%');world.style.setProperty('--my',magnetY/height*100+'%')}
world.addEventListener('pointermove',e=>{if(mode==='attract'&&!drag){const r=world.getBoundingClientRect();moveAttractor(e.clientX-r.left,e.clientY-r.top)}},{passive:true});
document.getElementById('physics-reset').addEventListener('click',motionAction(reset));
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){if(!initialized)create();E.wake()}},{rootMargin:'240px'}).observe(world);
window.addEventListener('resize',()=>{if(initialized){dimensions();calculateGoals();settle(true)}},{passive:true});
document.addEventListener('ak:motion',e=>{if(!e.detail.enabled&&initialized){drag=null;settle(true)}else if(initialized){settle(true)} });
A.physics={get phase(){return phase},get mode(){return mode},get bodies(){return bodies.length},reset};
})();
