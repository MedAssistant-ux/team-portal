'use strict';
(()=>{
 const pref='mtp-consent-v1',marker='mtp-last-visit-day',privacy=el('privacy')
 const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'
 function read(k){try{return localStorage.getItem(k)}catch{return null}}
 function write(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}}
 let enabled=!blocked&&read(pref)!=='no', visit=null
 let previous=0,activeUntil=0,sent=0,running=false
 const now=()=>performance.now()
 const home=()=>el('gate').hidden&&!el('panel').hidden&&['','#home','#progress'].includes(location.hash)
 const eligible=()=>enabled&&home()&&!document.hidden&&document.hasFocus()
 function updateControl(){
  privacy.hidden=!home()
  privacy.disabled=blocked
  privacy.textContent=blocked?'Statistics off · Browser preference':enabled?'Portal statistics on · Turn off':'Portal statistics off · Turn on'
 }
 function section(){
  if(!el('progress').hidden)return 1
  if(!el('guide').hidden){
   const r=el('guide').getBoundingClientRect()
   if(r.top<innerHeight*.75&&r.bottom>0)return 2
  }
  return 0
 }
 function post(){
  if(!visit||!eligible())return
  sent=now();visit.seq++
  const body=JSON.stringify({...visit,time:visit.time.map(Math.floor)})
  fetch('https://mediterra-activity.sidefxmayvary.chatgpt.site/collect',{
   method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,body
  }).catch(()=>{})
 }
 function start(){
  if(!eligible())return
  if(!running){
   previous=now();activeUntil=previous+60000;running=true
  }
  if(visit)return
  const today=Math.floor(Date.now()/86400000),prior=Number(read(marker))
  const ua=navigator.userAgent
  visit={sid:crypto.randomUUID(),seq:0,returning:prior>0&&prior<=today&&today-prior<90,
   device:/iPad|Tablet/.test(ua)?'Tablet':/Mobile|Android/.test(ua)?'Mobile':'Desktop',
   browser:/Firefox|FxiOS/.test(ua)?'Firefox':/Edg/.test(ua)?'Edge':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other',
   time:[0,0,0],counts:[1,el('progress').hidden?0:1,0],checks:0,depth:0,page:section()}
  write(marker,String(today))
  post()
 }
 function tick(){
  if(!eligible()){running=false;return}
  if(!running||!visit){start();return}
  const t=now(),delta=Math.min(activeUntil,t)-previous
  if(delta>0&&delta<=6000)visit.time[visit.page]+=delta/1000
  previous=t;visit.page=section()
  if(t-sent>=20000&&t<=activeUntil+20000)post()
 }
 function sync(){
  updateControl()
  if(eligible())start()
  else running=false
 }
 function setMode(value){
  enabled=!blocked&&value
  if(!enabled){running=false;visit=null;write(marker,null)}
  sync()
 }
 privacy.onclick=()=>{if(!blocked){write(pref,enabled?'no':'yes');setMode(!enabled)}}
 window.addEventListener('storage',e=>{if(e.key===pref)setMode(e.newValue!=='no')})
 write('mtp-visitor-v1',null)
 if(!enabled)write(marker,null)
 new MutationObserver(sync).observe(el('gate'),{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('hashchange',sync)
 window.addEventListener('focus',sync)
 window.addEventListener('blur',()=>{running=false})
 document.addEventListener('visibilitychange',sync)
 function activity(){
  if(!eligible()||!visit)return
  activeUntil=now()+60000
 }
 window.addEventListener('scroll',()=>{
  if(!eligible()||!visit)return
  activity()
  const height=document.documentElement.scrollHeight
  if(height>innerHeight)visit.depth=Math.max(visit.depth,Math.min(100,Math.round(100*(scrollY+innerHeight)/height)))
 },{passive:true})
 window.addEventListener('planner-route',()=>{
  const existing=visit
  sync()
  if(!eligible()||!existing||!visit)return
  activity();tick()
  if(!el('progress').hidden)visit.counts[1]++
  post()
 })
 window.addEventListener('planner-guide',()=>{
  if(!eligible()||!visit)return
  activity();tick();visit.counts[2]++;post()
 })
 el('tasks').addEventListener('pointerdown',activity,{passive:true})
 el('tasks').addEventListener('change',e=>{
  if(e.target.type!=='checkbox')return
  if(!eligible()||!visit)return
  activity();tick();visit.checks++;post()
 })
 el('lock').addEventListener('click',()=>{if(eligible()&&visit){tick();post()}running=false;visit=null},true)
 setInterval(tick,2000)
})()
