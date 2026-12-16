'use strict';
(()=>{
 const phases=[
  ['Discovery','Confirm the operator, the site and the team.',[0,1,3,2,30,4,28]],
  ['Feasibility','Check demand, costs and insurance. Set a limit before investing.',[29,9,10,8,11,32,12,33]],
  ['Licensing','Ask for written guidance early. Confirm the filing order before making commitments.',[5,6,7,31,13,15,19]],
  ['Preparation','Verify staffing, the space, documentation and emergency readiness.',[14,16,17,18,20,21,22]],
  ['Launch','Complete the final review before opening, then monitor the pilot and renewals.',[23,24,25,26,27]]
 ]
 const labels=[
 'Set a research budget and decision date','Confirm ownership, billing and contracts','Define the patients the service would support','Collect licenses, leases and prior inspections','Map medication handling and responsibility','Confirm clinic permit and pharmacist requirements','Request facility, zoning and fire guidance','Confirm IV practice and reporting rules','Get written liability coverage terms','Compare staffing quotes and displaced TMS revenue','Check local prices and referral interest','Review tax, insurance and payment rules','Review the investment with the owners','Submit required filings in the confirmed order','Check training, licenses and backup coverage','Obtain applicable medication approvals','Prepare the rooms and equipment','Set up consent, records and intake','Approve clinical and emergency procedures','Confirm registrations, suppliers and waste handling','Review storage and inventory before receiving stock','Rehearse emergencies and transport issues','Run a mock inventory and recall check','Verify approvals and coverage before the first visit','Review each of the first ten visits','Review the pilot at 30, 60 and 90 days','Reassess readiness before expanding','Schedule renewals, audits and ongoing oversight','Obtain the written franchise offer if applicable','Reconcile a year of practice finances','Agree on the clinical lead, duties and backup','Check meeting deadlines and inspection availability','Compare the independent and franchise routes','Choose a route, pause or stop'
 ]
 const basics=[
  ['entity','Business and site records','Operating agreement, authorized signers, lease and floor plan for the exact suite.'],
  ['licenses','Existing licenses and inspection history','Gather the current permits, renewals and inspection reports. Confirm any missing records with the issuing office.'],
  ['staff','Team qualifications','Current professional licenses, training records and proposed lead and backup assignments.'],
  ['insurance','Insurance terms','Ask the broker for written confirmation covering the entity, clinicians and proposed service.'],
  ['funds','Cost and revenue evidence','Collect actual collections, staffing quotes and a written franchise offer if applicable.']
 ]
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const display=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
 window.mountProgress=(api,items)=>{
  const {state,save}=api, boxes=[],sections=[],phaseCounts=[],order=phases.flatMap(p=>p[2])
  const completed=i=>state.tasks[i]===true
  const focus=n=>{n.scrollIntoView({block:'start'});n.focus({preventScroll:true})}
  let lastRecords='',choiceSelect
  const recordBoxes=new Map()
  function docs(){return [...basics,...window.guideChecklist(state.guide)]}
  function docSummary(){
   const rows=docs(),count=rows.filter(([k])=>state.records[k]===true).length
   return {count,total:rows.length}
  }
  function updateDocs(){
   const {count,total}=docSummary()
   el('docCount').textContent='Document checklist · '+count+' of '+total+' located'
   const rows=docs(),signature=JSON.stringify(rows)
   if(signature===lastRecords){
    for(const [key,box] of recordBoxes)box.checked=state.records[key]===true
    return
   }
   lastRecords=signature
   recordBoxes.clear()
   const root=el('records');root.replaceChildren()
   add(root,'p','Track which records you have located or confirmed do not apply. Keep the files and registration numbers in your own secure records.','muted')
   if(window.guideCount(state.guide)<5){
    const link=add(root,'button','Finish the five questions to tailor this list')
    link.onclick=()=>api.openGuide()
   }
   for(const [key,title,hint] of rows){
    const row=add(root,'div','','record'),l=add(row,'label'),box=add(l,'input')
    box.type='checkbox';box.checked=state.records[key]===true
    recordBoxes.set(key,box)
    add(l,'span',title);add(row,'p',hint)
    box.onchange=()=>{state.records[key]=box.checked;updateDocs();save()}
   }
  }
  const target=el('targetLabel'),start=add(el('timing'),'label','Start date'),date=add(start,'input')
  date.type='date';date.value=state.start||day(new Date());date.min='2020-01-01';date.max='2099-01-01'
  const lengths=[]
  const breakdown=add(el('timing'),'div')
  function estimate(){
   const d=new Date(date.value+'T12:00:00')
   if(!date.value||date.validity?.valid===false||!Number.isFinite(+d)||lengths.some(n=>!n.value||n.validity?.valid===false)){
    target.textContent='Check the date and phase lengths';return
   }
   const weeks=lengths.map(n=>Number(n.value))
   breakdown.replaceChildren()
   weeks.forEach((w,i)=>{
    d.setDate(d.getDate()+w*7)
    add(breakdown,'p',phases[i][0]+' review · '+display(d),'fine')
   })
   target.textContent='Estimated launch review · '+display(d)
  }
  add(el('timing'),'p','Adjust the weeks below. The review date adds four consecutive planning phases. The fifth phase covers the decision to open and follow-up after opening. Agency timelines vary. This estimate gives no permission to open.','muted')
  for(const [i,base] of [1,3,6,2].entries()){
   const label=add(el('timing'),'label',phases[i][0]+' (weeks)'),n=add(label,'input')
   n.type='number';n.min='1';n.max='104';n.step='1';n.required=true;n.value=String(state.weeks[i]||base);lengths.push(n)
  }
  el('timing').append(breakdown)
  for(const input of [date,...lengths])input.oninput=()=>{
   estimate()
   if(input.validity?.valid!==false&&input.value){
    if(input===date)state.start=date.value
    else state.weeks[lengths.indexOf(input)]=Number(input.value)
    save()
   }
  }
  estimate()
  function jump(i){
   const ph=phases.findIndex(p=>p[2].includes(i))
   if(ph<0)return
   sections[ph].open=true
   focus(boxes[i])
  }
  function sync(shared=false){
   if(shared){
    date.value=state.start||day(new Date())
    lengths.forEach((n,i)=>{n.value=String(state.weeks[i])})
    choiceSelect.value=state.decision||'Undecided'
    estimate()
   }
   const count=order.filter(completed).length,next=order.find(i=>!completed(i))
   el('workCount').textContent=count+' of '+order.length+' tasks complete'
   el('completion').value=count
   el('upNext').textContent=next===undefined?'All planning tasks are marked complete. Confirm outstanding approvals independently.':'Next · '+labels[next]
   el('continue').hidden=next===undefined
   el('continue').onclick=()=>jump(next)
   phases.forEach(([name,desc,ids],k)=>{
    phaseCounts[k].textContent=ids.filter(completed).length+' / '+ids.length
    ids.forEach(i=>{boxes[i].checked=completed(i)})
   })
   updateDocs()
  }
  phases.forEach(([name,desc,ids],k)=>{
   const d=add(el('tasks'),'details','','phase card');sections.push(d)
   const summary=add(d,'summary',(k+1)+'. '+name)
   phaseCounts.push(add(summary,'span'))
   add(d,'p',desc,'muted')
   if(k===1){const a=add(d,'a','Compare the two routes →');a.href='#finance'}
   if(k===2){const a=add(d,'a','Find the right contact →');a.href='#resources'}
   for(const i of ids){
    const [when,role,action,proof]=items[i],row=add(d,'div','','task')
    const label=add(row,'label'),box=add(label,'input')
    boxes[i]=box;box.type='checkbox';box.id='task-'+i
    add(label,'span',labels[i]);add(row,'p',role+' · '+when)
    const more=add(row,'details')
    add(more,'summary','What to check');add(more,'p',action);add(more,'p',proof)
    if(i===33){
     const choice=add(row,'label','Current decision','choice')
     const select=add(choice,'select');select.id='routeChoice';choiceSelect=select
     for(const name of ['Undecided','Independent','Franchise','Defer','Stop'])add(select,'option',name)
     select.value=state.decision||'Undecided'
     select.onchange=()=>{state.decision=select.value;save()}
    }
    box.onchange=()=>{state.tasks[i]=box.checked;sync();save()}
   }
  })
  function mode(){
   for(const d of el('tasks').querySelectorAll('.task details'))d.open=state.advanced
  }
  function reveal(){
   if(!sections.some(n=>n.open)){
    const first=phases.findIndex(p=>p[2].some(i=>!completed(i)))
    if(first>=0)sections[first].open=true
   }
  }
  mode();sync()
  return {jump,sync,mode,reveal,docSummary,openDocs(){updateDocs();el('evidence').open=true;focus(el('docCount'))}}
 }
})()
