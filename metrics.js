(()=>{
 const pages=['Overview','Checklist','Questions','Guide','Questionnaire','Calculator','Review','Resources']
 const viewer=el('viewer'),frame=el('frame'),pref='mtp-consent-v1',identity='mtp-visitor-v1'
 function get(k){try{return localStorage.getItem(k)}catch{return null}}
 function put(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch{}}
 let stat=null,start,last,lastInput,lastSend,view='Overview',lastAction=0
 function section(){
  if(viewer.open)return view
  if(!el('directory').hidden)return 'Resources'
  for(const id of ['questions','tasks']){
   const b=el(id).getBoundingClientRect()
   if(el(id).open&&b.top<innerHeight*.65&&b.bottom>0)return id==='tasks'?'Checklist':'Questions'
  }
  return 'Overview'
 }
 function tick(){
  if(!stat)return
  const t=Date.now(),dt=t-last;last=t
  if(dt<0||t-start>86400000){stat=null;return}
  if(!document.hidden&&t-lastInput<60000&&dt<6500)stat.time[pages.indexOf(stat.page)]+=dt/1000
 }
 function send(){
  if(!stat)return
  lastSend=Date.now();stat.seq++
  const body=JSON.stringify({...stat,time:stat.time.map(Math.floor)})
  fetch('https://mediterra-activity.sidefxmayvary.chatgpt.site/collect',{method:'POST',body,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
 }
 function event(action,where=section()){
  if(!stat)return
  tick();if(!stat)return
  stat.page=where
  if(stat.log.length>=120)stat.log.shift()
  stat.log.push([Math.floor((Date.now()-start)/1000),action,where]);send()
 }
 function enable(){
  if(stat)return
  let vid=get(identity)
  if(!vid||!/^[-0-9a-f]{36}$/.test(vid))vid=crypto.randomUUID()
  put(identity,vid)
  const ua=navigator.userAgent
  start=last=lastInput=Date.now()
  stat={vid,sid:crypto.randomUUID(),seq:0,log:[],page:section(),time:pages.map(()=>0),depth:0,
   device:/iPad|Tablet/.test(ua)?'Tablet':/Mobile|Android/.test(ua)?'Mobile':'Desktop',
   browser:/Firefox|FxiOS/.test(ua)?'Firefox':/Edg/.test(ua)?'Edge':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other'}
  event('Visit')
 }
 function choice(allow){
  el('choice').hidden=true;put(pref,allow?'yes':'no')
  if(allow)enable();else{stat=null;put(identity,null)}
  el('privacy').textContent='Analytics '+(allow?'on':'off')+' · Change'
 }
 el('privacy').onclick=()=>{el('choice').hidden=false;el('choice').scrollIntoView()}
 el('yes').onclick=()=>choice(true);el('no').onclick=()=>choice(false)
 window.addEventListener('storage',e=>{if(e.key===pref&&e.newValue!=='yes'){stat=null;el('privacy').textContent='Analytics off · Change'}})
 new MutationObserver(()=>{
  if(el('gate').hidden){route();el('privacy').hidden=false
   if(!get(pref))el('choice').hidden=false;else choice(get(pref)==='yes')
  }
 }).observe(el('gate'),{attributes:true,attributeFilter:['hidden']})
 function active(){lastInput=Date.now()}
 for(const kind of ['pointerdown','scroll','keydown','mousemove','touchstart'])window.addEventListener(kind,active,{passive:true})
 window.addEventListener('scroll',()=>{if(stat&&!viewer.open)stat.depth=Math.max(stat.depth,Math.min(100,Math.round(100*(scrollY+innerHeight)/document.documentElement.scrollHeight)))},{passive:true})
 el('docs').addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return
  const page=['Guide','Questionnaire','Questionnaire','Calculator','Calculator','Review'][[...el('docs').children].indexOf(a)]
  if(a.download||e.ctrlKey||e.metaKey){event(a.download?'Download':'Open',page);return}
  e.preventDefault();view=page;el('full').href=a.href;frame.src=a.href;viewer.showModal();event('Open',page)
 })
 frame.onload=()=>{if(view==='Calculator'&&viewer.open){try{
  const doc=frame.contentDocument
  doc.addEventListener('scroll',active);doc.addEventListener('keydown',active)
  doc.addEventListener('click',()=>{active();if(Date.now()-lastAction>1200){lastAction=Date.now();event('Interact','Calculator')}})
 }catch{}}}
 el('full').onclick=()=>event('Open',view)
 el('close').onclick=()=>viewer.close()
 viewer.onclose=()=>{frame.removeAttribute('src');event('Close',view);view='Overview';event('View')}
 for(const id of ['questions','tasks'])el(id).ontoggle=()=>event(el(id).open?'Open':'Close',id==='tasks'?'Checklist':'Questions')
 el('tasks').onchange=e=>event(e.target.checked?'Check':'Uncheck','Checklist')
 el('contacts').onclick=e=>{if(e.target.closest('a'))event('Interact','Resources')}
 window.addEventListener('hashchange',()=>event('View'))
 el('lock').addEventListener('click',()=>{event('Lock');stat=null},true)
 document.addEventListener('visibilitychange',()=>{if(stat){last=Date.now();if(document.hidden)send();else{active();send()}}})
 window.addEventListener('pagehide',send)
 setInterval(()=>{if(!stat||document.hidden)return;tick();if(!stat)return
  if(section()!==stat.page)event('View')
  else if(Date.now()-lastSend>19500&&Date.now()-lastInput<80000)send()
 },2000)
})()
