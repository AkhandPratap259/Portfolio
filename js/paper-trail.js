/* V4 paper scraps: one shared engine, no second RAF loop or CSS transform tween.
   The request contains no supplied sequence after “cycling through in order:”.
   This deliberately uses six verified portfolio disciplines as editable defaults. */
(function(){
'use strict';
const A=window.AK, E=A&&A.engine;
if(!E)return;
const media=window.matchMedia('(hover:hover) and (pointer:fine)');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const samples=[
 ['✳','MERN STACK'], ['⌘','FRONTEND'], ['⚙','BACKEND'],
 ['◈','REST APIs'], ['⟡','REAL-TIME'], ['↗','WEB DESIGN']
];
const layer=document.createElement('div');layer.id='paper-trail-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
let scraps=[],lastX=-1000,lastY=-1000,lastSpawn=-10,index=0,seed=1;
const lifetime=1.04,cap=18,random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function clear(){for(const o of scraps)o.el.remove();scraps=[];lastX=-1000;lastY=-1000;lastSpawn=-10;}
function spawn(x,y,now,dx,dy){
 if(scraps.length>=cap){scraps.shift().el.remove()}
 const [icon,label]=samples[index++%samples.length];
 const el=document.createElement('span');el.className='paper-scrap';
 const symbol=document.createElement('span');symbol.className='scrap-icon';symbol.textContent=icon;
 const text=document.createElement('span');text.className='scrap-text';text.textContent=label;
 el.append(symbol,text);layer.appendChild(el);
 // Chips appear a small distance behind the direction of travel.
 const magnitude=Math.hypot(dx,dy)||1;
 const angle=(random()-.5)*21;
 const side=(random()-.5)*18;
 const ox=x-(dx/magnitude)*18+(-dy/magnitude)*side;
 const oy=y-(dy/magnitude)*18+(dx/magnitude)*side;
 scraps.push({el,x:ox,y:oy,angle,time:now,wobble:(random()-.5)*9});
 lastSpawn=now;
}
E.addTask('mouse paper chips', (dt,now)=>{
 if(!A.motion.enabled||!media.matches||reduce.matches||!E.pointer.active||E.pointer.type!=='mouse'){
   if(scraps.length)clear();return false;
 }
 const p=E.pointer;
 if(lastX===-1000){lastX=p.x;lastY=p.y;}
 const dx=p.x-lastX,dy=p.y-lastY,distance=Math.hypot(dx,dy);
 if(distance>=36&&now-lastSpawn>.072){spawn(p.x,p.y,now,dx,dy);lastX=p.x;lastY=p.y;}
 for(let i=scraps.length-1;i>=0;i--){
  const o=scraps[i],t=(now-o.time)/lifetime;
  if(t>=1){o.el.remove();scraps.splice(i,1);continue;}
  const growth=Math.min(1,t/.13),fadeOut=Math.max(0,Math.min(1,(1-t)/.52));
  const alpha=Math.min(1,growth*1.9)*fadeOut;
  const scale=1.26-.27*Math.min(1,t/.23)+.05*Math.max(0,1-t/.28);
  const up=-26*(1-Math.pow(1-t,2));
  o.el.style.transform=`translate3d(${o.x.toFixed(1)}px,${(o.y+up).toFixed(1)}px,0) translate(-50%,-50%) rotate(${(o.angle+o.wobble*t).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
  o.el.style.opacity=alpha.toFixed(3);
 }
 return scraps.length>0;
});
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
document.addEventListener('ak:motion',event=>{if(!event.detail.enabled)clear()});
media.addEventListener?.('change',clear);reduce.addEventListener?.('change',clear);
})();
