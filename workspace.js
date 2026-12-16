'use strict';
const el=id=>document.getElementById(id)
function add(parent,tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;parent.append(n);return n}
;(()=>{
 const go=el('go'),pw=el('pw'),msg=el('msg'),storeKey='mediterra.plan.v1',enc=new TextEncoder()
 const urls=[],labels=['Planning guide','Owner questionnaire','Financial calculator','Owner review']
 const pages={
  home:['Start Here','Start','M3 10L12 3l9 7v11h-6v-7H9v7H3z'],
  progress:['My Progress','Progress','M3 5h5v5H3z M12 7h9 M3 15h5v5H3z M12 17h9'],
  finance:['Financial Planning','Finances','M3 3v18h18 M7 16v-4m6 4V5m6 11V9'],
  resources:['Resources & Contacts','Contacts','M4 3h16v18H4z M2 8h4M2 16h4 M15 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M9 17a3.5 3.5 0 0 1 7 0'],
  research:['Research & Documents','Library','M3 4h7l2 3h9v13H3z M7 12h10 M7 16h6']
 }
 const links={}
 let state,secret,initial=null,rev=0,writing=Promise.resolve(),busy=false,unsafe=false,conflict=false,pendingImport=null
 let progress,contacts,current='',ready=false
 const localDay=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
 const empty=()=>({version:1,advanced:false,start:localDay(),review:false,guide:{},tasks:{},records:{},contacts:{custom:[],log:[]},weeks:[1,3,6,2],finance:{}})
 const b64=b=>{let out='';for(let i=0;i<b.length;i+=8192)out+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(out)}
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const extra=enc.encode('Mediterra planner backup v1')
 async function seal(s){
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:extra},secret,enc.encode(s)))
  return JSON.stringify({format:'mediterra-1',iv:b64(iv),data:b64(data)})
 }
 async function unseal(text){
  const f=JSON.parse(text)
  if(f?.format!=='mediterra-1')throw Error('format')
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(f.iv),additionalData:extra},secret,bytes(f.data))
  const v=JSON.parse(new TextDecoder().decode(raw))
  if(v?.version!==1||!Array.isArray(v.weeks)||v.weeks.length!==4||v.weeks.some(n=>!Number.isInteger(n)||n<1||n>104)||
    !['guide','tasks','records','contacts','finance'].every(k=>v[k]&&typeof v[k]==='object'&&!Array.isArray(v[k]))||
    !Array.isArray(v.contacts.custom)||!Array.isArray(v.contacts.log))throw Error('invalid data')
  return v
 }
 function status(text,warning=''){
  el('saved').textContent=text;el('saved').classList.toggle('problem',!!warning)
  el('warning').hidden=!warning;el('warning').textContent=warning
 }
 function protect(reason){
  conflict=true
  status('Save a backup',reason+' Saving here is paused. Download a backup to keep your changes.')
 }
 async function load(){
  state=empty()
  try{initial=localStorage.getItem(storeKey);if(initial)state=await unseal(initial)
   status(initial?'Saved here':'Auto-save on')
  }catch{protect(initial?'The existing plan could not be opened.':'This browser has blocked local storage.')}
 }
 function save(){
  state.updated=new Date().toISOString()
  const id=++rev;unsafe=true
  if(ready)refresh()
  if(conflict)return
  status('Saving…')
  const copy=JSON.stringify(state)
  writing=writing.then(async()=>{
   if(id!==rev||conflict)return
   const encrypted=await seal(copy)
   if(id!==rev||conflict)return
   if(localStorage.getItem(storeKey)!==initial){protect('Another tab has changed this plan.');return}
   localStorage.setItem(storeKey,encrypted);initial=encrypted;unsafe=false;status('Saved here')
  }).catch(()=>protect('Local storage is unavailable or full.'))
 }
 window.addEventListener('storage',e=>{
  if(ready&&(e.key===storeKey||e.key===null)&&e.newValue!==initial)protect('This plan changed in another tab. Reload to see the newer copy.')
 })
 window.addEventListener('beforeunload',e=>{if(unsafe){e.preventDefault();e.returnValue=''}})
 const dialog=el('storage')
 function transfers(){
  pendingImport=null;el('apply').hidden=true;el('import').value='';el('importInfo').textContent=''
  el('saveInfo').textContent=conflict?el('warning').textContent:'Progress saves automatically in this browser. Download a backup before clearing browser data or switching devices. Backups include your answers, checklists, estimates and saved contact notes. Offline files save separately.'
  dialog.showModal()
 }
 el('backup').onclick=el('saved').onclick=transfers
 el('dismiss').onclick=()=>dialog.close()
 el('export').onclick=async()=>{
  try{
   const data=await seal(JSON.stringify(state))
   const a=add(dialog,'a','')
   const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
   a.href=url;a.download='Mediterra-'+localDay()+'.mediterra';a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
   el('importInfo').textContent='Check your downloads for the encrypted backup.'
  }catch{el('importInfo').textContent='Download failed. Try again before closing.'}
 }
 el('import').onchange=async()=>{
  const file=el('import').files[0]
  el('apply').hidden=true;pendingImport=null
  if(!file)return
  try{
   if(file.size>10000000)throw Error()
   const v=await unseal(await file.text())
   if(el('import').files[0]!==file)return
   pendingImport=v
   el('importInfo').textContent='Backup contains '+Object.values(v.tasks).filter(Boolean).length+' checked tasks and '+v.contacts.log.length+' contact entries. Replacing this browser’s plan cannot be undone. Save a backup first.'
   el('apply').hidden=false
  }catch{el('importInfo').textContent='This file does not match this planner and password. Your progress is unchanged.'}
 }
 el('apply').onclick=async()=>{
  if(!pendingImport||busy||!confirm('Replace the plan saved in this browser with the selected backup?'))return
  busy=true
  try{
   await writing
   const text=await seal(JSON.stringify(pendingImport))
   if(localStorage.getItem(storeKey)!==initial)throw Error()
   localStorage.setItem(storeKey,text);unsafe=false;location.reload()
  }catch{el('importInfo').textContent='Restore paused. Check storage space or reload if another tab has changed the plan.'}
  finally{busy=false}
 }
 function doc(i,label,download=false){
  const a=document.createElement('a');a.textContent=label;a.href=urls[i].url
  if(download)a.download=urls[i].name
  else{a.target='_blank';a.rel='noopener noreferrer'}
  return a
 }
 function materials(data){
  for(const d of data.docs){
   const type=d.name.endsWith('.pdf')?'application/pdf':'text/html'
   urls.push({name:d.name,url:URL.createObjectURL(new Blob([bytes(d.content)],{type}))})
  }
  const guide=doc(0,'Download full guide · PDF, 62 pages',true)
  guide.className='btn'
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const path=document.createElementNS(icon.namespaceURI,'path')
  for(const [k,v] of Object.entries({width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))icon.setAttribute(k,v)
  path.setAttribute('d','M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')
  icon.append(path);guide.prepend(icon)
  el('home').prepend(guide)
  const desc=['62 pages · Full launch research and sources','8 pages · Fillable meeting worksheet','Offline tool · Detailed projections','5 pages · Read this first']
  for(const i of [3,1,0,2]){
   const row=add(el('docs'),'div')
   row.append(doc(i,labels[i]+' ↗'));add(row,'p',desc[i]);row.append(doc(i,i===2?'Download HTML':'Download PDF',true))
  }
  function questions(){
   const q=el('qfilter').value.trim().toLowerCase(),bank=el('qbank')
   bank.replaceChildren()
   const groups=new Map()
   data.questions.forEach(([group,text,evidence,why],i)=>{
    if(![group,text,evidence,why].join(' ').toLowerCase().includes(q))return
    if(!groups.has(group)){
     const d=add(bank,'details');add(d,'summary',group);d.open=!!q;groups.set(group,d)
    }
    const row=add(groups.get(group),'section')
    add(row,'strong',(i+1)+'. '+text)
    add(row,'p',evidence,'advanced-only');add(row,'p',why,'advanced-only')
   })
   if(!groups.size)add(bank,'p','No matches. Clear the search to see all topics.')
  }
  el('qfilter').oninput=questions;questions()
 }
 function route(){
  if(!ready)return
  const k=location.hash.slice(1)
  current=Object.hasOwn(pages,k)?k:'home'
  for(const name of Object.keys(pages)){
   el(name).hidden=name!==current
   if(current===name)links[name].setAttribute('aria-current','page')
   else links[name].removeAttribute('aria-current')
  }
  el('panel').hidden=!['home','progress'].includes(current)
  el('heading').textContent=pages[current][0]
  document.title=pages[current][0]+' · Mediterra'
  if(current==='progress'){progress.sync();progress.reveal()}
  if(current!=='home')el('guide').hidden=true
  refresh()
  window.scrollTo(0,0);el('heading').focus({preventScroll:true})
  window.dispatchEvent(new Event('planner-route'))
 }
 function nav(name){
  if(location.hash!=='#'+name)history.pushState(null,'','#'+name)
  route()
 }
 function openGuide(){
  if(current!=='home')nav('home')
  el('guide').hidden=false;window.guideResume();window.dispatchEvent(new Event('planner-guide'))
  el('guide').scrollIntoView({block:'start'})
 }
 function button(parent,text,fn,cls='btn'){
  const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b
 }
 function readReview(){
  const a=doc(3,'Open owner review ↗')
  a.className='btn primary'
  return a
 }
 function refresh(){
  const guide=window.guideCount(state.guide),docs=progress.docSummary(),steps=[
   ['Read the owner review','Start with five pages. Decide what to investigate before committing money.',state.review,()=>{el('nextTitle').scrollIntoView()}],
   ['Answer five questions','Use what you know about the practice. You can choose “Unsure” and come back later.',guide===5,openGuide],
   ['Gather the records','Use your answers to identify the records to request. Keep the originals in your own files.',docs.count===docs.total,()=>{nav('progress');progress.openDocs()}],
   ['Confirm the clinical team','Identify the lead, agree on coverage and document who will provide backup.',!!state.tasks[30],()=>{nav('progress');progress.jump(30)}],
   ['Compare launch options','Compare an independent launch with the actual franchise offer. Record the decision in My Progress.',!!state.tasks[32]&&!!state.tasks[33],()=>nav('finance')]
  ]
  
  const next=steps.findIndex(s=>!s[2]),done=steps.filter(s=>s[2]).length
  const n=next<0?5:next
  el('badge').textContent=state.advanced?'Advanced view':current==='home'&&guide?guide+' of 5 questions answered':''
  el('step').textContent=n<5?'Next step · '+(n+1)+' of 5':'First steps complete'
  el('nextTitle').textContent=steps[n]?.[0]||'Review your launch plan'
  el('hint').textContent=steps[n]?.[1]||'Check the remaining tasks and written approvals with your team.'
  const actions=el('startButtons');actions.replaceChildren()
  if(n===0){
   actions.append(readReview())
   button(actions,'Mark as read',()=>{state.review=true;save()})
  }else{
   button(actions,['',guide?'Continue questions →':'Begin questions →','View checklist →','Review team task →','Compare costs →','My progress →'][n],steps[n]?.[3]||(()=>nav('progress')),'btn primary')
   if(n===4)button(actions,'Record decision',()=>{nav('progress');progress.jump(state.tasks[32]?33:32)})
  }
  const list=el('checkpoints');list.replaceChildren()
  el('stepCount').textContent=done+' of 5 complete'
  steps.forEach(([name,_,complete,fn],i)=>{
   const row=button(list,'',i===0?()=>{if(!state.review){window.scrollTo(0,0);el('startButtons').firstElementChild.focus()}else{nav('research')}}:fn,complete?'done':'')
   add(row,'span',complete?'✓':String(i+1),'disc')
   add(row,'span',i===1&&guide===5?'Review licensing priorities':i===2?name+' · '+docs.count+' / '+docs.total:name)
   if(complete)row.setAttribute('aria-label',name+', completed. Review')
  })
  const follow=el('followup'),todo=state.contacts.log.filter(v=>!v.done&&(v.due||v.next))
  follow.replaceChildren();follow.hidden=!todo.length
  if(todo.length)button(follow,'Open follow-ups · '+todo.length+' →',()=>{nav('resources');contacts.showLog('','open')})
 }
 function mode(){
  document.body.classList.toggle('advanced',state.advanced)
  el('mode').textContent=state.advanced?'Simple view':'Advanced view'
  el('mode').title=state.advanced?'Hide extra task and research details':'Show supporting evidence and task details'
  el('mode').setAttribute('aria-pressed',String(state.advanced))
  progress.mode()
 }
 function show(data){
  const api={state,save,go:nav,doc,openGuide}
  materials(data)
  window.mountGuide(el('guide'),api)
  progress=window.mountProgress(api,data.actions)
  contacts=window.mountDirectory(el('resources'),api)
  window.mountFinance(el('finance'),api)
  window.mountGlossary(el('glossary'),api)
  for(const [name,[title,short,path]] of Object.entries(pages)){
   const a=add(el('navigation'),'a');links[name]=a;a.href='#'+name;a.setAttribute('aria-label',title)
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path')
   for(const [k,v] of Object.entries({viewBox:'0 0 24 24',stroke:'currentColor',fill:'none','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v)
   p.setAttribute('d',path);svg.append(p);a.append(svg);add(a,'span',title,'desktop');add(a,'span',short,'mobile')
  }
  el('mode').onclick=()=>{state.advanced=!state.advanced;mode();save()}
  mode()
  el('home').querySelector('.vista').append(el('welcome').querySelector('svg'))
  ready=true
  el('gate').hidden=el('welcome').hidden=true;el('app').hidden=false
  route()
 }
 window.addEventListener('hashchange',route)
 el('lock').onclick=async()=>{
  await writing
  if(unsafe&&!confirm('Some progress is unsaved. Lock and discard unsaved changes?'))return
  unsafe=false;urls.forEach(u=>URL.revokeObjectURL(u.url));location.reload()
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 el('reveal').onclick=()=>{pw.type=pw.type==='password'?'text':'password';el('reveal').textContent=pw.type==='text'?'Show':'Hide'}
 el('gate').onsubmit=async e=>{
  e.preventDefault();if(go.disabled)return
  go.disabled=true;go.textContent='Unlocking…';msg.textContent=''
  try{
   const raw=enc.encode(pw.value);pw.value='';pw.type='password';el('reveal').textContent='Show'
   const parts=await Promise.all([0,1,2].map(async i=>{const r=await fetch('plan'+i+'.bin');if(!r.ok)throw Error();return r.arrayBuffer()}))
   const b=new Uint8Array(await new Blob(parts).arrayBuffer())
   const c=crypto.subtle
   const material=await c.importKey('raw',raw,'PBKDF2',false,['deriveKey']);raw.fill(0)
   const derive=(salt,use)=>c.deriveKey({name:'PBKDF2',salt,iterations:1000000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,use)
   const key=await derive(b.slice(0,16),['decrypt'])
   const plain=await c.decrypt({name:'AES-GCM',iv:b.slice(16,28)},key,b.slice(28))
   const stream=new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))
   const data=await new Response(stream).json()
   secret=await derive(extra,['encrypt','decrypt'])
   await load()
   show(data)
  }catch(err){
   msg.textContent=err.name==='OperationError'?'Incorrect password. Try again.':'Could not open the planner. Refresh in a current browser and try again.'
   pw.focus()
  }finally{go.disabled=false;go.textContent='Open workspace →'}
 }
 go.disabled=false
})()
