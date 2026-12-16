'use strict'
const $=id=>document.getElementById(id)
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
const stamp=t=>fmt.format(t)
const duration=t=>Math.floor(t/60)+'m '+t%60+'s'
const names=['Main screen','Launch checklist','Owner questions']
const sum=a=>a.reduce((x,y)=>x+y,0)
function add(p,tag,t){const n=document.createElement(tag);n.textContent=t;p.append(n);return n}
let secret='',data,busy=false
function draw(){
 const open=new Set([...document.querySelectorAll('details[open]')].map(n=>n.dataset.id))
 for(const id of ['cards','topics','visitors'])$(id).replaceChildren()
 const visits=data.rows.filter(v=>data.now-v.seen<=Number($('range').value)*86400000&&v.counts?.length===3)
 const period=names.map((_,i)=>sum(visits.map(v=>v.time[i])))
 const counts=names.map((_,i)=>sum(visits.map(v=>v.counts[i])))
 const recent=v=>data.now-v.seen<60000
 const total=visits.length
 for(const [label,n] of [['Visits',total],['Return visits',visits.filter(v=>v.returning).length],['Last minute',visits.filter(recent).length],['Avg. active time',total?duration(Math.round(sum(period)/total)):'—'],['Checkbox changes',sum(visits.map(v=>v.checks))]]){
  const card=add($('cards'),'article','');add(card,'span',label);add(card,'strong',n)
 }
 if(!total){add($('topics'),'p','No main screen visits recorded in this period.');return}
 for(const [i,label] of names.entries()){
  const row=add($('topics'),'div','');row.className='row';add(row,'b',label)
  add(row,'span',counts[i]+(i===0?' visits':' opens')+' · '+duration(period[i]))
  const bar=add($('topics'),'progress','');bar.max=Math.max(1,...period);bar.value=period[i];bar.setAttribute('aria-label',label)
 }
 for(const v of visits){
  const d=add($('visitors'),'details','');d.dataset.id=String(v.started);d.open=open.has(d.dataset.id)
  const title=add(d,'summary',stamp(v.started)+' · '+(v.returning?'Returning':'First recorded')+' · '+duration(sum(v.time))+' active')
  add(title,'span',v.device+' / '+v.browser+' · Last signal '+stamp(v.seen)+' · '+names[v.page])
  add(d,'p','Scroll depth '+(v.depth?v.depth+'%':'unrecorded')+' · Checkbox changes '+v.checks)
  for(const [i,label] of names.entries())add(d,'p',label+' · '+v.counts[i]+(i?' opens':' visit')+' · '+duration(v.time[i]))
 }
}
async function refresh(){
 if(busy||!secret)return
 busy=true;$('status').textContent='Checking activity…'
 try{
  const r=await fetch('https://mediterra-activity.sidefxmayvary.chatgpt.site/report',{method:'POST',credentials:'omit',referrerPolicy:'origin',cache:'no-store',body:JSON.stringify({key:secret}),signal:AbortSignal.timeout(12000)})
  if(r.status===403){secret='';data=null;$('status').textContent='Access denied. Enter your private owner key.';$('auth').hidden=false;$('reports').hidden=true;return}
  if(!r.ok)throw Error()
  data=await r.json();draw();$('auth').hidden=true;$('reports').hidden=false;$('lock').hidden=false;$('status').textContent='Updated '+stamp(data.now)
 }catch{$('status').textContent='Could not update the report. Check your connection and try again.'}finally{busy=false}
}
$('auth').onsubmit=e=>{e.preventDefault();secret=$('key').value.trim();$('key').value='';refresh()}
$('lock').onclick=()=>location.reload()
$('range').onchange=draw;$('refresh').onclick=refresh
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
setInterval(()=>{if(data&&!document.hidden)refresh()},30000)
