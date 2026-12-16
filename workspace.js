'use strict';
const el=id=>document.getElementById(id);
const go=el('go'),pw=el('pw'),msg=el('msg');
const urls=[];
function add(parent,tag,t){const n=document.createElement(tag);n.textContent=t;parent.append(n);return n}
function show(data){
 for(const [i,d] of data.docs.entries()){
  const pdf=d.name.endsWith('.pdf');
  const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(d.content),c=>c.charCodeAt(0))],{type:pdf?'application/pdf':'text/html'}));
  urls.push(url);
  const a=add(el('docs'),'a','');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  const label=['Planning guide','Owner questionnaire','Financial calculator','Owner review'][i];
  add(a,'b',label);add(a,'span',pdf?'Open PDF ↗':'Open calculator ↗');
  if(!pdf||i===1){const link=add(el('docs'),'a','');link.href=url;link.download=d.name;add(link,'b',pdf?'Save questionnaire':'Save calculator');add(link,'span',pdf?'Download fillable PDF':'Download offline HTML')}
 }
 const tasks=el('tasks'),qs=el('questions');
 function count(){tasks.firstElementChild.textContent='Launch checklist · '+tasks.querySelectorAll(':checked').length+' of '+data.actions.length}
 for(const [time,role,action,proof] of data.actions){
  const l=add(tasks,'label','');const box=add(l,'input','');box.type='checkbox';box.onchange=count;l.append(' '+action);add(l,'span',time+' · '+role+' · '+proof)
 }
 count();qs.firstElementChild.textContent='Owner questions · '+data.questions.length;
 let group;
 data.questions.forEach(([g,q,e,w],i)=>{if(group!==g)add(qs,'h3',group=g);const item=add(qs,'div','');add(item,'strong',(i+1)+'. '+q);add(item,'span',e);add(item,'span',w)});
 el('title').textContent='Mediterra launch';el('gate').hidden=true;el('panel').hidden=el('lock').hidden=false;el('lock').focus()
}
function lock(){urls.forEach(u=>URL.revokeObjectURL(u));pw.value='';location.reload()}
el('lock').onclick=lock;
window.addEventListener('pageshow',e=>{if(e.persisted)lock()});
el('gate').onsubmit=async e=>{
 e.preventDefault();if(go.disabled)return;
 go.disabled=true;go.textContent='Unlocking…';msg.textContent='';
 try{
  const raw=new TextEncoder().encode(pw.value);pw.value='';
  const parts=await Promise.all([0,1,2].map(async i=>{const r=await fetch('plan'+i+'.bin');if(!r.ok)throw Error();return r.arrayBuffer()}));
  const b=new Uint8Array(await new Blob(parts).arrayBuffer());
  const c=crypto.subtle;
  const material=await c.importKey('raw',raw,'PBKDF2',false,['deriveKey']);raw.fill(0);
  const key=await c.deriveKey({name:'PBKDF2',salt:b.slice(0,16),iterations:1000000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
  const plain=await c.decrypt({name:'AES-GCM',iv:b.slice(16,28)},key,b.slice(28));
  const stream=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
  show(await new Response(stream).json())
 }catch(err){msg.textContent=err.name==='OperationError'?'Incorrect password. Try again.':'Could not open the files. Refresh in a current browser and try again.';pw.focus()}
 finally{go.disabled=false;go.textContent='Open workspace'}
};
go.disabled=false;
