/* Targeted V4.3 control repairs: no new features, only existing intended actions. */
(function(){
'use strict';
const A=window.AK;
const $$=(selector)=>document.querySelectorAll(selector);
function randomProject(){A.projects.random()}
for(const id of ['project-roulette','dock-random']){
 const button=document.getElementById(id);button?.addEventListener('click',randomProject);
}
const xray=document.getElementById('xray-toggle');
if(xray)xray.addEventListener('click',()=>{
 const active=document.body.classList.toggle('is-xray');
 xray.setAttribute('aria-pressed',String(active));
 const label=xray.querySelector('span');if(label)label.textContent=`X-RAY: ${active?'ON':'OFF'}`;
 A.toast?.(active?'Layout guides on':'Layout guides off');
});
$$('[data-instrument]').forEach(el=>el.addEventListener('click',()=>A.projects.show(el.dataset.instrument,el)));
// Existing controls must also respond when reduced-motion is active.
document.querySelectorAll('[data-stage]').forEach(el=>el.addEventListener('click',()=>{
 if(!A.motion.enabled)A.projects.show(el.dataset.stage,el);
}));
// Avoid silent no-op when motion has been disabled by preference or the visitor.
for(const id of ['seq-play','hero-shuffle','road-play']){
 const b=document.getElementById(id);
 b?.addEventListener('click',()=>{
  if(!A.motion.enabled)A.toast?.('Motion is off. Use the footer Motion control to enable this animation.');
 });
}
// Give the visitor immediate confirmation if they activate an already-selected view.
const visual=document.getElementById('mode-visual'),index=document.getElementById('mode-index');
for(const [button,name] of [[visual,'Visual explorer'],[index,'Editorial index']]){
 button?.addEventListener('click',()=>{if(button.getAttribute('aria-pressed')==='true'){
  const root=document.getElementById('project-visual-grid');
  if(root)A.toast?.(`${name} selected`);
 }});
}
})();
