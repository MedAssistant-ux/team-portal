'use strict';
(()=>{
 const options={
  owner:['private','mixed','unknown'],
  permits:['copies','none','unknown'],
  lead:['md','np','team','unknown'],
  registration:['both','gap','unknown'],
  operations:['site','other','unknown']
 }
 const records=['entity','licenses','staff','insurance','funds']
 // A changed answer can leave an earlier checklist item saved but hidden.
 for(const [key,choices] of Object.entries(options)){
  for(const choice of choices)records.push('guide-'+key+'-'+choice)
 }
 const finance=['visits','price','variable','fixed','startup','fee','monthly','royalty','ads','independent','otherVisits']
 const tasks=Array.from({length:34},(_,i)=>String(i))
 function check(ok){if(!ok)throw Error('Invalid plan data')}
 function shape(obj,keys){
  check(obj!==null&&typeof obj==='object'&&!Array.isArray(obj))
  const proto=Object.getPrototypeOf(obj)
  check(proto===null||Object.getPrototypeOf(proto)===null)
  for(const k of Object.keys(obj))check(keys.includes(k))
 }
 function text(s,max){check(typeof s==='string'&&s.length<=max&&!/[\uD800-\uDFFF]/u.test(s))}
 function day(s){
  text(s,10)
  check(/^\d{4}-\d\d-\d\d$/.test(s)&&s>='0001-01-01')
  const d=new Date(s+'T00:00:00Z')
  check(Number.isFinite(+d)&&d.toISOString().slice(0,10)===s)
 }
 function unique(id,ids){
  text(id,36)
  check(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)&&!ids.has(id))
  ids.add(id)
 }
 function directory(c){
  shape(c,['custom','log'])
  check(Array.isArray(c.custom)&&Array.isArray(c.log))
  const people=new Set(Array.from({length:24},(_,i)=>'office-'+i)),entries=new Set()
  for(const p of c.custom){
   shape(p,['id','name','phone','email','address','why'])
   unique(p.id,people)
   for(const k of ['name','phone','email','address'])text(p[k],250)
   check(p.name.trim().length>0)
   text(p.why,1500)
  }
  for(const e of c.log){
   shape(e,['id','contact','date','method','note','next','due','done'])
   unique(e.id,entries)
   check(people.has(e.contact)&&['Call','Email','Meeting','Note'].includes(e.method))
   day(e.date)
   if(e.due!=='')day(e.due)
   text(e.note,1500)
   text(e.next,250)
   check(typeof e.done==='boolean')
  }
 }
 window.validatePlan=v=>{
  shape(v,['version','start','weeks','review','decision','tasks','records','guide','finance','contacts','advanced','updated'])
  check(v.version===1&&typeof v.review==='boolean')
  if(Object.hasOwn(v,'advanced'))check(typeof v.advanced==='boolean')
  if(Object.hasOwn(v,'updated')){
   text(v.updated,24)
   const d=new Date(v.updated)
   check(Number.isFinite(+d)&&d.toISOString()===v.updated)
  }
  if(Object.hasOwn(v,'decision'))check(['Undecided','Independent','Franchise','Defer','Stop'].includes(v.decision))
  day(v.start)
  check(v.start>='2020-01-01'&&v.start<='2099-01-01')
  check(Array.isArray(v.weeks)&&v.weeks.length===4)
  for(const n of v.weeks)check(Number.isInteger(n)&&n>=1&&n<=104)
  shape(v.tasks,tasks)
  shape(v.records,records)
  for(const val of [...Object.values(v.tasks),...Object.values(v.records)])check(typeof val==='boolean')
  shape(v.guide,Object.keys(options))
  for(const [key,val] of Object.entries(v.guide))check(options[key].includes(val))
  shape(v.finance,finance)
  // Financial inputs save on every keystroke, even halfway through a number.
  for(const value of Object.values(v.finance)){
   if(typeof value==='number')check(Number.isFinite(value)&&value>=0&&value<=100000000)
   else {text(value,14);check(!/[\r\n]/.test(value))}
  }
  directory(v.contacts)
  return v
 }
})()
