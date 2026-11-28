/* Centralised requestAnimationFrame scheduler, pointer tracker and damped spring. */
(function(){
'use strict';
const A=window.AK=window.AK||{};
let stored=null;try{stored=localStorage.getItem('ak-motion')}catch(e){}
let prefersOff=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let enabled=!prefersOff&&stored!=='off';
if(!enabled)document.documentElement.classList.add('motion-off');
const params={magnet:{k:260,c:32},release:{k:290,c:28},cursor:{k:185,c:26},stage:{k:150,c:23},orbit:{k:120,c:22},field:{k:105,c:20},tiles:{k:180,c:26}};
function spring(o,target,dt,k=260,c=32){let t=Math.min(dt,.034);o.v+=(target-o.x)*k*t;o.v*=Math.exp(-c*t);o.x+=o.v*t;return Math.abs(o.v)>.015||Math.abs(target-o.x)>.08}
const pointer={x:-1000,y:-1000,vx:0,vy:0,down:false,type:'mouse',target:null,active:false};
const tasks=[];let frameId=0;let last=0;let hidden=document.hidden;let restFrames=0;let magnets=[];let magneticDirty=true;let scrollTimer=0;
function wake(){if(hidden||!enabled||frameId)return;frameId=requestAnimationFrame(tick)}
function tick(now){frameId=0;if(hidden||!enabled){last=0;return}const dt=last?Math.min((now-last)/1000,.033):.016;last=now;let need=false;
 for(const m of magnets){if(!m.el.isConnected)continue;const r=m.rect;if(!r)continue;let offX=0,offY=0;const dx=pointer.x-(r.left+r.width/2),dy=pointer.y-(r.top+r.height/2);const bound=Math.max(48,Math.hypot(r.width,r.height)*.7)*1.4;const dist=Math.hypot(Math.max(Math.abs(dx)-r.width/2,0),Math.max(Math.abs(dy)-r.height/2,0));if(pointer.active&&dist<bound){const f=Math.pow(1-dist/bound,2);offX=Math.max(-18,Math.min(18,dx*m.strength*f));offY=Math.max(-18,Math.min(18,dy*m.strength*f))}if(m.el.matches(':focus-visible')){offX=0;offY=-3}const k=(offX||offY)?params.magnet:params.release;need=spring(m.sx,offX,dt,k.k,k.c)||need;need=spring(m.sy,offY,dt,k.k,k.c)||need;m.el.style.transform=`translate3d(${m.sx.x.toFixed(2)}px,${m.sy.x.toFixed(2)}px,0)`;}
 for(const task of tasks){try{if(task.fn(dt,now/1000))need=true}catch(err){console.error('Animation task:',task.name,err)}}
 if(need){restFrames=0;wake()}else if(restFrames++<2){wake()}else{last=0;restFrames=0}
}
function refresh(){magneticDirty=false;for(const m of magnets){m.rect=m.el.getBoundingClientRect()}}
function register(el,strength){if(!el||magnets.some(x=>x.el===el))return;const m={el,strength:strength||Number(el.dataset.strength)||.24,sx:{x:0,v:0},sy:{x:0,v:0},rect:null};magnets.push(m);m.rect=el.getBoundingClientRect();el.addEventListener('pointerenter',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--bx',Math.round((e.clientX-r.left)/r.width*100)+'%');el.style.setProperty('--by',Math.round((e.clientY-r.top)/r.height*100)+'%');wake()});el.addEventListener('focus',wake);el.addEventListener('blur',wake)}
function addTask(name,fn){tasks.push({name,fn});wake()}
function pointerUpdate(e){let px=e.clientX,py=e.clientY;pointer.vx=px-pointer.x;pointer.vy=py-pointer.y;pointer.x=px;pointer.y=py;pointer.active=true;pointer.type=e.pointerType;pointer.target=e.target;wake()}
window.addEventListener('pointermove',pointerUpdate,{passive:true});window.addEventListener('pointerdown',e=>{pointer.down=true;pointerUpdate(e)},{passive:true});window.addEventListener('pointerup',()=>{pointer.down=false;wake()},{passive:true});window.addEventListener('pointercancel',()=>{pointer.down=false;wake()},{passive:true});window.addEventListener('pointerleave',()=>{pointer.active=false;wake()});
window.addEventListener('resize',()=>{refresh();wake()},{passive:true});window.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{refresh();wake()},120);wake()},{passive:true});document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden){cancelAnimationFrame(frameId);frameId=0;last=0}else wake()});
function setMotion(on){enabled=!!on&&!prefersOff;document.documentElement.classList.toggle('motion-off',!enabled);try{localStorage.setItem('ak-motion',enabled?'on':'off')}catch(e){};if(!enabled){cancelAnimationFrame(frameId);frameId=0;last=0;for(const m of magnets){m.el.style.transform='';m.sx.x=m.sy.x=m.sx.v=m.sy.v=0}}else{refresh();wake()}document.dispatchEvent(new CustomEvent('ak:motion',{detail:{enabled}}));}
A.motion={get enabled(){return enabled},set:setMotion,settings:params};
A.engine={addTask,register,refresh,wake,pointer,spring,get enabled(){return enabled}};
})();
