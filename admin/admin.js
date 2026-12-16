'use strict'
const $=id=>document.getElementById(id)
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
const stamp=t=>fmt.format(t)
const duration=t=>Math.floor(t/60)+'m '+t%60+'s'
const names=['Overview','Checklist','Questions','Guide','Questionnaire','Calculator','Review','Resources']
const sum=a=>a.reduce((x,y)=>x+y,0)
function add(p,tag,t){const n=document.createElement(tag);n.textContent=t;p.append(n);return n}
let secret='',data,busy=false
function draw(){
 const open=new Set([...document.querySelectorAll('details[open]')].map(n=>n.dataset.id))
 for(const id of ['cards','topics','visitors'])$(id).replaceChildren()
 const visits=data.rows.filter(v=>data.now-v.seen<=Number($('range').value)*86400000)
 const groups=new Map()
 for(const v of visits){if(!groups.has(v.vid))groups.set(v.vid,[]);groups.get(v.vid).push(v)}
 const actions=visits.flatMap(v=>v.log)
 const recent=v=>data.now-v.seen<60000&&v.log.at(-1)?.[1]!=='Lock'
 const groupsList=[...groups.values()]
 const period=names.map((_,i)=>sum(visits.map(v=>v.time[i])))
 for(const [label,n] of [['Browsers',groups.size],['Visits',visits.length],['Repeat browsers',groupsList.filter(v=>v.length>1).length],['Recently active',groupsList.filter(v=>recent(v[0])).length],['Avg. active time',duration(Math.round(sum(period)/(visits.length||1)))],['Download clicks',actions.filter(a=>a[1]==='Download').length]]){
  const card=add($('cards'),'article','');add(card,'span',label);add(card,'strong',n)
 }
 if(!visits.length){add($('topics'),'p','No opted-in visits in this period.');return}
 for(const i of names.map((_,i)=>i).sort((a,b)=>period[b]-period[a])){
  const hits=actions.filter(a=>a[2]===names[i]&&['Open','View','Visit'].includes(a[1])).length
  const row=add($('topics'),'div','');row.className='row';add(row,'b',names[i]);add(row,'span',hits+' views · '+duration(period[i]))
  const bar=add($('topics'),'progress','');bar.max=Math.max(1,...period);bar.value=period[i];bar.setAttribute('aria-label',names[i])
 }
 for(const [id,vs] of groups){
  const first=vs[0],d=add($('visitors'),'details','');d.dataset.id=id;d.open=open.has(id)
  const title=add(d,'summary','Browser '+id.slice(0,8)+' · '+vs.length+(vs.length===1?' visit':' visits')+' · '+duration(sum(vs.map(v=>sum(v.time)))))
  add(title,'span',(recent(first)?'Recently active · ':'Last seen · ')+stamp(first.seen)+' · '+first.page+' · '+first.device+' / '+first.browser)
  for(const v of vs){
   const k=id+v.started,block=add(d,'details','');block.dataset.id=k;block.open=open.has(k)
   add(block,'summary',stamp(v.started)+' → '+stamp(v.seen)+' · '+duration(sum(v.time))+' active')
   add(block,'p','Portal scroll '+v.depth+'% · Last section '+v.page+' · '+v.log.length+' recorded events')
   add(block,'p',v.time.map((t,i)=>t?names[i]+' '+duration(t):'').filter(Boolean).join(' / '))
   const list=add(block,'ol','');for(const [t,a,p] of v.log)add(list,'li','+'+duration(t)+' · '+a+' · '+p)
  }
 }
}
async function refresh(){
 if(busy||!secret)return
 busy=true;$('status').textContent='Checking activity…'
 try{
  const r=await fetch('https://mediterra-activity.sidefxmayvary.chatgpt.site/report',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',body:JSON.stringify({key:secret}),signal:AbortSignal.timeout(12000)})
  if(r.status===403){secret='';$('status').textContent='Access denied. Enter your private owner key.';$('auth').hidden=false;$('reports').hidden=true;return}
  if(!r.ok)throw Error()
  data=await r.json();draw();$('auth').hidden=true;$('reports').hidden=false;$('lock').hidden=false;$('status').textContent='Updated '+stamp(data.now)
 }catch{$('status').textContent='Could not update the report. Check your connection and try again.'}finally{busy=false}
}
$('auth').onsubmit=e=>{e.preventDefault();secret=$('key').value.trim();$('key').value='';refresh()}
$('lock').onclick=()=>location.reload()
$('range').onchange=draw;$('refresh').onclick=refresh
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
setInterval(()=>{if(data&&!document.hidden)refresh()},30000)
