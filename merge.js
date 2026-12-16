'use strict';
(()=>{
 // The planner stores flat scalar fields, four phase lengths, and two lists of
 // contact records. Undefined represents an absent field, including deletion.
 const get=(obj,key)=>obj && Object.hasOwn(obj,key) ? obj[key] : undefined
 const safe=key=>key!=='updated' && key!=='prototype' && !Object.hasOwn(Object.prototype,key)
 const scalar=v=>v===undefined||v===null||typeof v==='string'||typeof v==='boolean'||Number.isFinite(v)
 function check(valid){if(!valid)throw Error('Invalid plan data')}
 function fields(obj){
  if(obj===undefined)return {}
  check(obj!==null&&typeof obj==='object'&&!Array.isArray(obj))
  const result={}
  for(const key of Object.keys(obj)){
   if(!safe(key))continue
   check(scalar(obj[key]))
   result[key]=obj[key]
  }
  return result
 }
 function indexed(list){
  if(list===undefined)return new Map()
  check(Array.isArray(list))
  const rows=new Map()
  for(const item of list){
   const row=fields(item)
   check(typeof row.id==='string' && row.id.length && !rows.has(row.id))
   rows.set(row.id,row)
  }
  return rows
 }
 const same=(a,b)=>Object.keys(a).length===Object.keys(b).length &&
  Object.keys(a).every(key=>a[key]===get(b,key))

 // New entries are prepended by the editor. Keep their order on each device,
 // placing incoming rows just before the next row present on both devices.
 function ordered(rows,local,remote){
  const out=[],placed=new Set(),incoming=remote.keys()
  function append(id){
   if(rows.has(id)&&!placed.has(id)){out.push(rows.get(id));placed.add(id)}
  }
  for(const id of local.keys()){
   if(remote.has(id)&&!placed.has(id)){
    for(let next=incoming.next();!next.done;next=incoming.next()){
     append(next.value)
     if(next.value===id)break
    }
   }
   append(id)
  }
  for(const id of incoming)append(id)
  return out
 }
 window.mergePlans=(base,local,remote)=>{
  const plans=[base,local,remote],merged={},conflicts=new Set()
  const values=key=>plans.map(p=>get(p,key))
  function choose(group,b,l,r){
   check(scalar(b)&&scalar(l)&&scalar(r))
   if(l===b)return r
   if(r!==b&&r!==l)conflicts.add(group)
   return l
  }
  function combine(group,b,l,r){
   const result={}
   for(const key of new Set([...Object.keys(r),...Object.keys(l)])){
    const value=choose(group,get(b,key),get(l,key),get(r,key))
    if(value!==undefined)result[key]=value
   }
   return result
  }
  function mergeRows(group,b,l,r){
   const rows=new Map()
   for(const id of new Set([...l.keys(),...r.keys()])){
    const before=b.get(id),here=l.get(id),there=r.get(id)
    if(here&&there)rows.set(id,combine(group,before,here,there))
    else if(!before)rows.set(id,here||there)
    else if(!same(before,here||there)){
     // Deletion against an edit needs confirmation, even for a single field.
     conflicts.add(group)
     if(here)rows.set(id,here)
    }
   }
   return rows
  }
  for(const [key,group] of Object.entries({
   version:'Plan version',start:'Start date',decision:'Launch decision',review:'Owner review'
  })){
   const value=choose(group,...values(key))
   if(value!==undefined)merged[key]=value
  }
  const weeks=values('weeks')
  if(weeks.some(v=>v!==undefined)){
   for(const w of weeks)check(w===undefined||Array.isArray(w)&&w.length===4)
   merged.weeks=Array.from({length:4},(_,i)=>choose('Phase lengths',...weeks.map(w=>get(w,i))))
   check(merged.weeks.every(n=>Number.isInteger(n)&&n>=1&&n<=104))
  }
  for(const [key,group] of Object.entries({
   tasks:'Project tasks',records:'Document checklist',guide:'Planning questions',finance:'Financial planning'
  })){
   const parts=values(key)
   if(parts.some(v=>v!==undefined))merged[key]=combine(group,...parts.map(fields))
  }
  const contacts=values('contacts')
  if(contacts.some(v=>v!==undefined)){
   const lists=key=>contacts.map(c=>indexed(get(c,key)))
   const people=lists('custom'),logs=lists('log')
   const custom=mergeRows('Contacts',...people),log=mergeRows('Contact log',...logs)
   // Built-in IDs come from directory.js. A concurrent contact deletion may
   // leave a new or reassigned log entry without its parent. In that case
   // preserve the local relationship in the draft and require confirmation.
   const known=id=>custom.has(id)||typeof id==='string'&&/^office-(?:[0-9]|1[0-9]|2[0-3])$/.test(id)
   for(const [id,row] of log){
    if(known(row.contact))continue
    conflicts.add('Contacts and linked log entries')
    const here=logs[1].get(id)
    if(!here){log.delete(id);continue}
    row.contact=here.contact
    if(!known(row.contact)){
     const parent=people[1].get(row.contact)
     check(parent)
     custom.set(parent.id,parent)
    }
   }
   merged.contacts={custom:ordered(custom,people[1],people[2]),log:ordered(log,logs[1],logs[2])}
  }
  return {merged,conflicts:[...conflicts]}
 }
})()
