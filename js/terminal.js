/* Real portfolio commands only. No shell execution or fictitious server status. */
(function(){
'use strict';const A=window.AK, output=document.getElementById('terminal-output'), form=document.getElementById('terminal-form'),input=document.getElementById('terminal-command');let history=[],histIndex=0,matrixUntil=0,matTick=0;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const commands=['help','about','skills','projects','open','github','linkedin','contact','resume','clear','theme','matrix'];
function line(s,cls='terminal-response'){const p=document.createElement('p');p.className=cls;p.innerHTML=s;output.appendChild(p);while(output.children.length>90)output.removeChild(output.firstChild);output.scrollTop=output.scrollHeight}
function run(command){const full=command.trim(),c=full.toLowerCase(),[head,...tail]=c.split(/\s+/);if(!full)return;line(`visitor@akhand:~$ ${escape(full)}`,'terminal-muted');
 switch(head){
 case 'help':line(`COMMANDS<br>help · about · skills · projects · open [project] · github · linkedin · contact · resume · clear · theme · matrix<br>Tip: use ↑ / ↓ for command history, Tab for completion.`);break;
 case 'about':line('Akhand Pratap · MERN Stack Developer · B.Tech Information Technology, Rajkiya Engineering College Azamgarh (AKTU), 2023–2027. Based in Unnao, India.');break;
 case 'skills':line(Object.entries(A.data.skills).map(([k,v])=>`<b>${escape(k)}</b>: ${escape(v.join(' · '))}`).join('<br>'));break;
 case 'projects':line(A.data.projects.map((p,i)=>`${String(i+1).padStart(2,'0')} / ${escape(p.name)} · ${escape(p.category)}`).join('<br>')+'<br>Use: open chatwave');break;
 case 'open':{const name=tail.join(' ');const matches=A.data.projects.filter(p=>p.name.toLowerCase()===name||p.id===name||p.name.toLowerCase().startsWith(name));if(!name){line('Usage: open [project-name]');break}if(matches.length===1){line('Opening '+escape(matches[0].name)+' project details…');A.projects.show(matches[0].id,input)}else line(matches.length?'Multiple matches: '+escape(matches.map(p=>p.name).join(', ')):'No project found. Use projects for the index.');break}
 case 'github':line('Opening the GitHub profile…');window.open(A.data.profile.github,'_blank','noopener,noreferrer');break;
 case 'linkedin':line('Opening the LinkedIn profile…');window.open(A.data.profile.linkedin,'_blank','noopener,noreferrer');break;
 case 'contact':line(`Email: <a href="mailto:${A.data.profile.email}">${A.data.profile.email}</a>`);break;
 case 'resume':{const a=document.createElement('a');a.href=A.data.profile.resume;a.download='Akhand_Pratap_Resume.pdf';a.click();line('Requested the local résumé PDF download.');break}
 case 'clear':output.innerHTML='';break;
 case 'theme':{document.querySelector('.terminal-window').classList.toggle('alt-terminal');line('Terminal-only appearance switched.');break}
 case 'matrix':matrixUntil=performance.now()+1800;A.engine.wake();line('Decorative code rain started.');break;
 default:line(`Unknown command: ${escape(head)}. Try help.`)
 }
}
form.addEventListener('submit',e=>{e.preventDefault();const cmd=input.value;history.push(cmd);histIndex=history.length;input.value='';run(cmd)});
input.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();histIndex=Math.max(0,histIndex-1);input.value=history[histIndex]||''}else if(e.key==='ArrowDown'){e.preventDefault();histIndex=Math.min(history.length,histIndex+1);input.value=history[histIndex]||''}else if(e.key==='Tab'){const match=commands.filter(x=>x.startsWith(input.value.trim().toLowerCase()));if(match.length===1){e.preventDefault();input.value=match[0]}}});
document.querySelectorAll('[data-command]').forEach(el=>el.addEventListener('click',()=>{run(el.dataset.command);input.focus()}));
A.engine.addTask('terminal matrix',(dt,now)=>{if(!A.motion.enabled||performance.now()>matrixUntil)return false;matTick+=dt;if(matTick>.13){matTick=0;const chars='01<>/{}[]';const txt=Array.from({length:60},()=>chars[Math.floor(Math.random()*chars.length)]).join('');line(`<span style="color:#9ed3a2">${txt}</span>`)}return true});
})();
