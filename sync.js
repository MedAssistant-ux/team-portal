'use strict';
(()=>{
 const endpoint='https://mediterra-activity.sidefxmayvary.chatgpt.site/plan'
 const cache='mediterra.shared.v1',prefix=cache+'.pending.'
 const clone=value=>JSON.parse(JSON.stringify(value))
 const sorted=(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v
 const same=(a,b)=>JSON.stringify(a,sorted)===JSON.stringify(b,sorted)
 const validRev=n=>Number.isSafeInteger(n)&&n>=0
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const set=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch{return false}}
 // A tab can recover its interrupted save after a restart. Separate draft keys
 // keep two open tabs from ever replacing each other's in-flight edits.
 async function claim(id){
  if(!navigator.locks)return true
  return new Promise(resolve=>{
   navigator.locks.request(id,{ifAvailable:true},lock=>{
    resolve(!!lock)
    if(lock)return new Promise(()=>{})
   }).catch(()=>resolve(false))
  })
 }
 const plan=data=>{
  const {updated,advanced,...shared}=window.validatePlan(data)
  return clone(shared)
 }
 window.teamPlan=({state,seal,unseal,key,apply,status})=>{
  const waiting=[]
  let base=plan(state),rev=0,draft='',dirty=false,unsafe=false,edit=0,checkpoint=0
  let connected=false,running=null,later,conflict=null,held=false,started=false
  let disk=Promise.resolve(),retry=false,damaged=false
  const compare=el('compare')
  const delayed=()=>{
   const active=document.activeElement
   return !!document.querySelector('dialog[open]')||!!(active&&
     (active.tagName==='TEXTAREA'||active.tagName==='SELECT'||(active.tagName==='INPUT'&&!['radio','checkbox','button'].includes(active.type))))
  }
  function notice(title,message=''){
   if(damaged)message=(message?message+' ':'')+'An earlier unsent copy could not be opened. It has been left on this device.'
   status(title,message)
   el('reviewConflict').hidden=!conflict
  }
  function persist(){
   const id=++checkpoint
   if(!dirty){unsafe=false;set(draft,null);return}
   unsafe=true
   const data=JSON.stringify({rev,base,current:plan(state)})
   disk=disk.then(async()=>{
    if(id!==checkpoint)return
    const text=await seal(data)
    if(id!==checkpoint)return
    if(!set(draft,text))throw Error()
    unsafe=false
   }).catch(()=>{if(id===checkpoint)notice('Waiting to save','This browser cannot keep a draft. Stay here until you see “Shared · Synced” or download a backup.')})
  }
  async function recover(){
   let ids=[]
   try{ids=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k?.startsWith(prefix))}catch{}
   for(const id of ids){
    if(!await claim(id))continue
    const text=get(id)
    if(!text)continue
    try{
     const d=await unseal(text)
     if(!validRev(d.rev))throw Error()
     waiting.push({id,rev:d.rev,prior:plan(d.base),current:plan(d.current)})
    }catch{damaged=true}
   }
   if(waiting.length){nextDraft();return}
   draft=prefix+crypto.randomUUID()
   await claim(draft)
   try{
    const cached=JSON.parse(get(cache))
    if(validRev(cached?.rev)&&cached.rev>0){
     const saved=plan(await unseal(cached.payload))
     base=saved;rev=cached.rev;apply(clone(base))
    }
   }catch{} // A clean cache is only a fallback. The server is authoritative.
  }
  function nextDraft(){
   const d=waiting.shift()
   draft=d.id;rev=d.rev;base=d.prior;dirty=true;apply(d.current)
  }
  async function request(payload){
   const body=JSON.stringify({key,rev,payload})
   if(body.length>800000)throw Error('full')
   const timer=new AbortController(),stop=setTimeout(()=>timer.abort(),10000)
   try{
    const response=await fetch(endpoint,{method:'POST',referrerPolicy:'origin',credentials:'omit',cache:'no-store',redirect:'error',signal:timer.signal,body})
    if(!response.ok&&response.status!==409)throw Error('connection')
    const result=await response.json()
    if(!validRev(result.rev)||result.rev<rev)throw Error('revision')
    const accepted=payload!==undefined&&response.ok
    if(accepted&&result.rev!==rev+1)throw Error('revision')
    return {...result,accepted}
   }finally{clearTimeout(stop)}
  }
  function remember(payload){
   if(payload)set(cache,JSON.stringify({rev,payload}))
  }
  function install(latest,data,value){
   base=latest;rev=data.rev
   remember(data.payload)
   if(!same(plan(state),value))apply(clone(value))
   dirty=!same(value,base)
   persist()
  }
  function showDifferences(){
   if(!conflict||compare.open||document.querySelector('dialog[open]'))return
   const {ours,theirs,groups}=conflict
   el('groups').textContent=groups.join(' · ')
   const rows=el('versions');rows.replaceChildren()
   // Only values that need a choice are shown. Common edits survive either choice.
   const label=k=>k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
   const describe=v=>v===undefined?'Removed or blank':v===true?'Complete':v===false?'Incomplete':String(v)||'Blank'
   function diff(a,b,name){
    if(same(a,b))return
    if((a&&typeof a==='object')||(b&&typeof b==='object')){
     if(Array.isArray(a||b)){
      if(name==='Weeks'){for(let i=0;i<4;i++)diff(a[i],b[i],'Phase '+(i+1)+' weeks');return}
      const dict=list=>new Map((list||[]).map(e=>[e.id,e])),x=dict(a),y=dict(b)
      for(const id of new Set([...x.keys(),...y.keys()])){
       const item=x.get(id)||y.get(id)
       diff(x.get(id),y.get(id),item.name||item.date||'Contact')
      }
      return
     }
     for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){
      if(k==='id')continue
      diff(a?.[k],b?.[k],name==='Tasks'?'Task '+(Number(k)+1):[name,label(k)].filter(Boolean).join(' · '))
     }
     return
    }
    const row=add(rows,'p')
    add(row,'strong',name)
    add(row,'div','This device · '+describe(a))
    add(row,'div','Shared · '+describe(b))
   }
   diff(ours,theirs,'')
   compare.showModal()
  }
  function resolve(useMine){
   const c=conflict
   if(!c)return
   conflict=null;compare.close()
   install(c.remote,c.data,useMine?c.ours:c.theirs)
   run()
  }
  el('keepLocal').onclick=()=>resolve(true)
  el('keepShared').onclick=()=>resolve(false)
  el('reviewConflict').onclick=showDifferences
  el('defer').onclick=()=>compare.close()
  function schedule(ms=350){
   clearTimeout(later);later=setTimeout(run,ms)
  }
  async function cycle(){
   for(let attempt=0;attempt<4;attempt++){
    const sent=edit,snapshot=dirty?plan(state):null
    const payload=snapshot?await seal(JSON.stringify(snapshot)):undefined
    const data=await request(payload)
    connected=true
    if(data.accepted){
     rev=data.rev;base=snapshot;remember(payload)
     dirty=edit!==sent;persist()
     if(dirty)continue
    }else if(data.rev!==rev){
     const remote=plan(await unseal(data.payload))
     if(started&&delayed()){
      held=true
      notice('Update pending',dirty?'Another device saved changes. Finish editing or close the dialog to sync.':'')
      return
     }
     held=false
     if(!dirty)install(remote,data,remote)
     else{
      const here=plan(state)
      const {merged,conflicts}=window.mergePlans(base,here,remote)
      if(conflicts.length){
       const other=window.mergePlans(base,remote,here).merged
       conflict={ours:plan(merged),theirs:plan(other),groups:conflicts,remote,data}
       notice('Review changes','Two devices changed the same item. Choose which version to keep. Other edits will be combined.')
       if(started)showDifferences()
       return
      }
      install(remote,data,plan(merged))
      if(dirty)continue
     }
    }else if(dirty)continue
    if(waiting.length){
     if(started&&delayed()){
      held=true;notice('Recovery pending','Finish editing to recover another tab’s unsent changes.')
      return
     }
     held=false;nextDraft();continue
    }
    notice('Shared · Synced')
    return
   }
   notice('Syncing…');schedule(900)
  }
  function run(){
   clearTimeout(later)
   if(conflict)return Promise.resolve()
   if(running){retry=true;return running}
   running=cycle().catch(async error=>{
    connected=false
    await disk
    if(error.message==='full')notice('Plan too large','Download a backup, then shorten the contact log to resume sharing.')
    else if(dirty)notice('Not synced',unsafe?'Unable to save. Stay here or download a backup before leaving.':'Changes are saved on this device only. We’ll retry automatically when connected.')
    else notice('Not connected',rev?'Showing the last shared copy saved on this device. Updates will resume automatically.':'The shared plan is unavailable. This view may be missing progress. We’ll retry automatically.')
   }).finally(()=>{
    running=null
    if(retry){retry=false;schedule(100)}
   })
   return running
  }
  function save(){
   if(conflict){conflict=null;compare.close()}
   dirty=true;edit++
   try{persist()}catch{unsafe=true;notice('Unable to save','Check the latest entry and download a backup before leaving.');return}
   notice('Saving…');schedule()
  }
  async function restore(v){
   // Never publish a restore against a different revision from the one reviewed.
   if(!connected||dirty||conflict||running||held)return false
   const incoming=plan(v),startRev=rev
   let ok=false
   running=(async()=>{
    const payload=await seal(JSON.stringify(incoming))
    if(startRev!==rev||dirty)return
    const result=await request(payload)
    if(!result.accepted)return
    if(dirty)return
    install(incoming,{rev:result.rev,payload},incoming)
    notice('Shared · Synced');ok=true
   })().catch(()=>{}).finally(()=>{running=null;retry=false;if(!ok)schedule(250)})
   await running
   return ok
  }
  return {
   async load(){await recover();await run()},
   start(){
    started=true
    if(conflict)showDifferences()
    const resume=()=>{if(!document.hidden&&!conflict)run()}
    const check=()=>{if(held&&!delayed())schedule(50)}
    document.addEventListener('focusout',()=>setTimeout(check,20))
    document.addEventListener('close',()=>setTimeout(check,20),true)
    window.addEventListener('focus',resume)
    window.addEventListener('online',resume)
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)run()}else resume()})
    setInterval(()=>{if(!document.hidden&&!conflict&&!running&&!(held&&delayed()))run()},20000)
    window.addEventListener('beforeunload',e=>{if(unsafe||dirty){e.preventDefault();e.returnValue=''}})
   },
   save,restore,
   async flush(){await run();await disk;return !dirty},
   hasSharedPlan:()=>rev>0,
   canRestore:()=>connected&&!dirty&&!conflict&&!running&&!held&&!waiting.length,
   discard(){dirty=unsafe=false}
  }
 }
})()
