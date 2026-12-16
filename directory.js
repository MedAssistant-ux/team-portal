'use strict';
(()=>{
// IDs come from this original order. Append new entries to preserve saved contact links.
const directory=[
["Start here", "Healthcare counsel · Samantha M. Hults", "https://www.rodey.com/attorney/samantha-m-hults/", "505-766-7519", "shults@rodey.com", "Rodey · Albuquerque office", "Ask about a conflict check, fees, ownership, the operating entity and any franchise agreement. One option for independent review."],
["Start here", "NM Board of Pharmacy · Irlanda Torres", "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/", "505-222-9833", "irlanda.torres@rld.nm.gov", "5500 San Antonio Dr NE, Suite C, Albuquerque, NM 87109", "Describe ownership, staffing and drug storage. Ask for written guidance on clinic classification, pharmacist oversight and registrations."],
["Start here", "Health Care Authority · Facility licensing", "https://www.hsd.state.nm.us/division-of-health-improvement/", "", "facility.license@hca.nm.gov", "", "Ask whether the proposed outpatient service needs a separate facility license or a change to an existing license."],
["Start here", "Address verification · Albuquerque AGIS", "https://www.cabq.gov/planning/planning-faqs/agis-faqs", "505-924-3816", "", "600 Second St NW, Albuquerque, NM 87102", "Confirm city limits and the legal site address. For county mapping call 505-848-1500."],
["Clinical oversight", "New Mexico Medical Board", "https://www.nm.gov/contact", "505-476-7220", "nm.medicalboard@nmmb.nm.gov", "2055 S Pacheco St, Building 400, Santa Fe, NM 87505", "Ask which current office IV policies apply to physician evaluation, supervision and emergency readiness."],
["Clinical oversight", "Board of Nursing · Practice", "https://www.bon.nm.gov/about/", "505-841-8340", "EducationPractice.De@bon.nm.gov", "6301 Indian School Rd NE, Suite 710, Albuquerque, NM 87110", "Confirm NP and RN responsibilities, scope, competencies and delegation for the planned service."],
["Clinical oversight", "HCA · Behavioral health", "https://www.hsd.state.nm.us/division-of-health-improvement/", "", "BH.qualityteam@hca.nm.gov", "", "Ask whether additional program certification applies to the planned services or payer model."],
["Medication oversight", "Pharmacy Board · Main office", "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/", "505-222-9830", "pharmacy.board@rld.nm.gov", "5500 San Antonio Dr NE, Suite C, Albuquerque, NM 87109", "Request the inspector for your address and the current application checklist."],
["Medication oversight", "Drug inspections · Cheranne McCracken, RPh", "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/", "505-222-9841", "cheranne.mccracken@rld.nm.gov", "5500 San Antonio Dr NE, Suite C, Albuquerque, NM 87109", "Ask about inspection scheduling, records, storage and disposal policies."],
["Medication oversight", "PMP registration · Maria Gonzales", "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/", "505-222-9847", "maria.gonzales@rld.nm.gov", "5500 San Antonio Dr NE, Suite C, Albuquerque, NM 87109", "Confirm prescriber enrollment, delegate access and account support."],
["Medication oversight", "PMP policy · Michael VanWagenen, RPh", "https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/", "505-222-9818", "michael.vanwagenen@rld.nm.gov", "5500 San Antonio Dr NE, Suite C, Albuquerque, NM 87109", "Ask about monitoring and reporting requirements for on-site administration."],
["Medication oversight", "DEA · Registration support", "https://www.deadiversion.usdoj.gov/pubs/docs/cs_plan.html", "800-882-9539", "DEA.Registration.Help@dea.gov", "", "Confirm the registrant and location requirements. Ask for the local diversion office if needed."],
["Premises", "Albuquerque Planning Department", "https://www.cabq.gov/planning/department-contact-information", "505-924-3860", "", "600 Second St NW, Albuquerque, NM 87102", "If inside city limits, request zoning and occupancy review before committing to a build-out."],
["Premises", "Bernalillo County · Planning", "https://www.cabq.gov/airquality/documents/3470-m1_898th-muns-modification_redacted.pdf#page=34", "505-314-0350", "", "415 Silver Ave SW, 2nd floor, Albuquerque, NM 87102", "If outside city limits, confirm the county zoning route. Contact from 2024 county correspondence. Confirm before visiting."],
["Premises", "Albuquerque · Business licensing", "https://www.cabq.gov/planning/business-registration-information", "505-924-3890", "", "600 Second St NW, Albuquerque, NM 87102", "Ask about adding a service, changing the operating entity and license renewals."],
["Premises", "Albuquerque · Fire Prevention Bureau", "https://www.cabq.gov/fire/our-department/support-division-contact-information", "505-764-6300", "", "724 Silver SW, Albuquerque, NM 87102", "Ask about inspection, emergency access and oxygen storage. For plan review call 505-924-3611."],
["Safety & labs", "NM Occupational Health and Safety Bureau", "https://www.env.nm.gov/occupational_health_safety/", "505-222-9500", "", "121 Tijeras Ave NE, Suite 1000, Albuquerque, NM 87102", "Ask about workplace safety consultation, exposure control and sharps procedures. State office 505-476-8700."],
["Safety & labs", "UNM · BATCAVE simulation training", "https://hsc.unm.edu/medicine/education/batcave/", "505-272-5998", "batcave@salud.unm.edu", "2211 Lomas Blvd NE, Room B-50, Albuquerque, NM 87106", "Ask about external staff eligibility, life support training and team simulation dates."],
["Safety & labs", "New Mexico CLIA program", "https://www.cms.gov/regulations-and-guidance/legislation/clia/downloads/cliasa.pdf#page=7", "505-222-8646", "CLIA.DHI@hca.nm.gov", "5300 Homestead Rd NE, Suite 300, Albuquerque, NM 87110", "If testing on site, describe each proposed test and confirm applicable certification."],
["Safety & labs", "TriCore · Client engagement", "https://www.tricore.org/contact/", "505-938-8922", "", "Headquarters · 1001 Woodward Place NE, Albuquerque, NM 87102", "Ask about outside laboratory accounts, specimen pickup, results and pricing."],
["Business", "Secretary of State · Business Services", "https://www.sos.nm.gov/contact-us/", "505-827-3600", "Business.Services@sos.nm.gov", "325 Don Gaspar, Suite 300, Santa Fe, NM 87501", "Confirm entity filings, registered agent and copies of records."],
["Business", "NM Taxation and Revenue", "https://www.tax.newmexico.gov/businesses/wp-content/uploads/sites/4/2024/03/B-300.24.pdf#page=2", "866-285-2996", "", "", "Ask about registration and gross receipts tax treatment with your accountant."],
["Business", "New Mexico Medicaid · Customer service", "https://nmmedicaid.portal.conduent.com/static/PDFs/24-11-Supplement-Provider-Full-Transition-to-Electronic-Enrollment-Requirements.pdf#page=1", "800-299-7304", "", "", "If considering Medicaid billing, request current enrollment and coverage contacts. Verify benefits in writing."],
["Business", "McKesson Medical-Surgical", "https://mms.mckesson.com/catalog?node=20072199", "855-571-2100", "", "", "Ask about outpatient equipment, new account documentation and service terms."]
].map(([category,name,source,phone,email,address,why],i)=>({id:'office-'+i,category,name,source,phone,email,address,why}))
const methods=['Call','Email','Meeting','Note']
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'})
const dateLabel=date=>dateFormat.format(new Date(date+'T12:00:00'))
function today(){
 const t=new Date()
 return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')
}
function make(parent,tag,text='',className=''){
 const node=document.createElement(tag)
 if(className)node.className=className
 node.textContent=text
 parent.append(node)
 return node
}
function button(parent,text,action,cls='btn'){
 const node=make(parent,'button',text,cls)
 node.type='button'
 node.onclick=action
 return node
}
function option(select,text,value=text){
 make(select,'option',text).value=value
}
function link(parent,text,href){
 const a=make(parent,'a',text)
 a.href=href
 if(href.startsWith('https://')){
  a.target='_blank'
  a.rel='noopener noreferrer'
 }
}
const pending=entry=>!entry.done&&!!(entry.next||entry.due)

window.mountDirectory=(root,api)=>{
 const state=api.state.contacts
 if(!Array.isArray(state.custom))state.custom=[]
 if(!Array.isArray(state.log))state.log=[]
 const contacts=()=>[...directory,...state.custom]
 const byId=id=>contacts().find(c=>c.id===id)
 const wrap=make(root,'div','','mt-directory')
 const bar=make(wrap,'div','','mt-buttons mt-topline')
 const tabs=make(bar,'div','','mt-buttons mt-switch')
 const browse=button(tabs,'Directory',()=>showDirectory())
 const journal=button(tabs,'Contact log',()=>showLog())
 const actions=make(bar,'div','','mt-buttons')
 const addContact=button(actions,'+ Add contact',()=>editContact())
 const addNote=button(actions,'+ Log contact',()=>editEntry(), 'btn primary')
 const notice=make(wrap,'div','','mt-reminder')
 const tools=make(wrap,'div','','mt-controls')
 const search=make(tools,'input')
 search.type='search'
 search.placeholder='Search all contacts'
 search.setAttribute('aria-label','Search all contacts')
 const topic=make(tools,'select')
 topic.setAttribute('aria-label','Filter contacts by topic')
 option(topic,'Start here','Start here')
 option(topic,'All contacts','')
 option(topic,'Team contacts','Mine')
 for(const name of new Set(directory.map(d=>d.category)))if(name!=='Start here')option(topic,name)
 const person=make(tools,'select')
 person.setAttribute('aria-label','Filter history by contact')
 const status=make(tools,'select')
 status.setAttribute('aria-label','Filter by follow-up status')
 option(status,'All entries','all')
 option(status,'Open follow-ups','open')
 option(status,'Completed follow-ups','done')
 const print=button(tools,'Print list',()=>window.print())
 const info=make(wrap,'div','','mt-buttons mt-info')
 const total=make(info,'span','','muted')
 total.setAttribute('role','status')
 const more=button(info,'Show all contacts',()=>{search.value='';topic.value='';draw()})
 const results=make(wrap,'div','','mt-results')
 const footer=make(wrap,'div','','mt-foot muted')
 const tip=make(wrap,'details')
 make(tip,'summary','Preparing for calls')
 make(tip,'p','Have the legal entity, address, proposed services and clinical roles ready. Ask for written guidance before committing funds. Use official channels for sensitive information.')
 make(tip,'p','Add the clinical lead, insurer, landlord, emergency transfer contact, waste contractor, accountant and any franchise representative as you identify them.')
 let logging=false
 function showDirectory(){
  logging=false
  draw()
 }
 function showLog(id='',filter='all'){
  logging=true
  status.value=filter
  populateNames(person,'All contacts',id)
  draw()
  browse.focus()
 }
 function populateNames(node,first,chosen){
  node.replaceChildren()
  option(node,first,'')
  for(const c of contacts())option(node,c.name,c.id)
  node.value=chosen||''
 }
 function sync(){
  if(logging){
   populateNames(person,'All contacts',person.value)
   if(person.selectedIndex<0)person.value=''
  }
  draw()
 }
 function draw(){
  const all=contacts(),outstanding=state.log.filter(pending)
  browse.setAttribute('aria-pressed',String(!logging))
  journal.setAttribute('aria-pressed',String(logging))
  journal.textContent=state.log.length?'Contact log ('+state.log.length+')':'Contact log'
  addContact.hidden=search.hidden=topic.hidden=tip.hidden=logging
  addNote.hidden=person.hidden=status.hidden=!logging
  notice.replaceChildren()
  notice.hidden=logging||!outstanding.length
  if(!notice.hidden){
   const count=outstanding.filter(l=>l.due&&l.due<=today()).length
   make(notice,'strong',outstanding.length+' open follow-up'+(outstanding.length===1?'':'s')+(count?' · '+count+' due now':''))
   button(notice,'Review',()=>showLog('','open'))
  }
  results.replaceChildren()
  results.classList.toggle('is-log',logging)
  more.hidden=true
  if(logging){
   const items=state.log.filter(l=>(!person.value||person.value===l.contact)&&
    (status.value==='all'||(status.value==='open'?pending(l):l.done)))
   items.sort((a,b)=>status.value==='open'?((a.due||'9999').localeCompare(b.due||'9999')||b.date.localeCompare(a.date)):b.date.localeCompare(a.date))
   total.textContent=items.length+' '+(items.length===1?'entry':'entries')
   for(const l of items)renderEntry(l)
   if(!items.length)make(results,'p',state.log.length?'No entries match these filters.':'Log a call, meeting or email to keep the response and next step together.','card')
   footer.textContent='Follow-up dates are shown here. No reminders or messages are sent.'
   print.textContent='Print log'
   print.hidden=!items.length
   return
  }
  const term=search.value.trim().toLowerCase()
  const items=all.filter(c=>(!topic.value||(c.category||'Mine')===topic.value)&&
   [c.category,c.name,c.email,c.phone,c.address,c.why].join(' ').toLowerCase().includes(term))
  for(const c of items)renderContact(c)
  total.textContent=(topic.value==='Start here'?'Who to call first · ':'')+items.length+' of '+all.length+' contacts'
  more.hidden=items.length===all.length
  if(!items.length)make(results,'p',topic.value==='Mine'&&!term?'Use Add contact to save contacts for the team.':'No matches. Try another name or topic.','card')
  print.textContent='Print list'
  print.hidden=!items.length
  footer.textContent='Public contacts checked December 15, 2026. Confirm details before visiting. Private firms are examples.'
 }
 search.oninput=()=>{topic.value='';draw()}
 topic.onchange=person.onchange=status.onchange=draw
 function renderContact(c){
  const card=make(results,'section','','card mt-contact')
  const top=make(card,'div','','mt-buttons mt-topline')
  make(top,'small',c.category||'Team contacts','eyebrow')
  if(directory.includes(c))link(top,'Source ↗',c.source)
  make(card,'h3',c.name)
  if(c.why)make(card,'p',c.why)
  const lines=make(card,'div','','mt-lines')
  if(c.phone){
   const number=c.phone.replace(/\D/g,'')
   if(number)link(lines,c.phone,'tel:'+(number.length===10?'+1':c.phone.startsWith('+')?'+':'')+number)
   else make(lines,'span',c.phone)
  }
  if(c.email)link(lines,c.email,'mailto:'+encodeURIComponent(c.email).replace('%40','@'))
  if(c.address)make(lines,'span',c.address,'muted')
  const buttons=make(card,'div','','mt-buttons mt-actions')
  button(buttons,'Log contact',()=>editEntry(c.id))
  const count=state.log.filter(l=>l.contact===c.id).length
  if(count)button(buttons,'History ('+count+')',()=>showLog(c.id))
  if(!c.category)button(buttons,'Edit',()=>editContact(c))
 }
 function renderEntry(l){
  const card=make(results,'section','','card mt-entry')
  make(card,'small',dateLabel(l.date)+' · '+l.method,'eyebrow')
  make(card,'h3',byId(l.contact)?.name||'Saved contact')
  if(l.note)make(card,'p',l.note,'mt-copy')
  if(l.next||l.due){
   const due=l.due?dateLabel(l.due):''
   const label=l.done?'Completed':!due?'Follow up':l.due<today()?'Overdue · '+due:'Due '+due
   make(card,'p',label+(l.next?' — '+l.next:''),'mt-next')
  }
  const row=make(card,'div','','mt-buttons mt-actions')
  if(l.next||l.due)button(row,l.done?'Reopen':'Mark done',()=>{l.done=!l.done;api.save();draw()})
  button(row,'Edit',()=>editEntry(l.contact,l))
  button(row,'Delete',()=>{
   if(!confirm('Delete this log entry and its follow-up for everyone?'))return
   state.log=state.log.filter(x=>x.id!==l.id);api.save();draw()
  })
 }
 function editor(title){
  const modal=make(wrap,'dialog','','mt-editor')
  modal.setAttribute('aria-label',title)
  const form=make(modal,'form')
  form.autocomplete='off'
  make(form,'h2',title)
  make(form,'p','Business details only. Keep patient information, credentials and license numbers out of this log.','muted')
  function field(label,type,value='',required=false){
   const holder=make(form,'label',label)
   const node=make(holder,type==='select'||type==='textarea'?type:'input')
   if(node.tagName==='INPUT')node.type=type
   if(type==='textarea')node.rows=3
   if(type!=='select')node.maxLength=type==='textarea'?1500:250
   node.required=required
   node.value=value||''
   node.oninput=()=>node.setCustomValidity('')
   return node
  }
  function present(callback,remove){
   const row=make(form,'div','','mt-buttons mt-actions')
   make(row,'button','Save','btn primary').type='submit'
   button(row,'Cancel',()=>modal.close())
   if(remove)button(row,'Delete contact',()=>{if(remove())modal.close()})
   form.onsubmit=e=>{
    e.preventDefault()
    if(callback()===false)return
    modal.close()
   }
   modal.onclose=()=>modal.remove()
   modal.showModal()
  }
  return {field,present}
 }
 function editContact(c){
  const {field,present}=editor(c?'Edit contact':'Add contact')
  const name=field('Name or organization (required)','text',c?.name,true)
  const phone=field('Phone','tel',c?.phone)
  const email=field('Email','email',c?.email)
  const address=field('Address','text',c?.address)
  const why=field('What to ask','textarea',c?.why)
  present(()=>{
   if(!name.value.trim()){name.setCustomValidity('Enter a name or organization.');name.reportValidity();return false}
   const item={id:c?.id||crypto.randomUUID(),name:name.value.trim(),phone:phone.value.trim(),email:email.value.trim(),address:address.value.trim(),why:why.value.trim()}
   if(c)Object.assign(c,item)
   else state.custom.unshift(item)
   topic.value='Mine';search.value='';api.save();draw();browse.focus()
  },c?()=>{
   const n=state.log.filter(l=>l.contact===c.id).length
   if(!confirm('Delete '+c.name+' from the shared plan'+(n?' and '+n+' linked log '+(n===1?'entry':'entries'):'')+'?'))return false
   state.custom=state.custom.filter(x=>x.id!==c.id)
   state.log=state.log.filter(l=>l.contact!==c.id)
   api.save();draw();return true
  }:null)
 }
 function editEntry(id,entry){
  const {field,present}=editor(entry?'Edit log entry':'Log contact')
  const contact=field('Contact','select','',true)
  populateNames(contact,'Choose a contact',id||person.value)
  const date=field('Contact date','date',entry?.date||today(),true)
  const method=field('Method','select','',true)
  for(const m of methods)option(method,m)
  method.value=entry?.method||methods[0]
  const note=field('Notes or response (optional)','textarea',entry?.note)
  const next=field('Next step (optional)','text',entry?.next)
  const due=field('Follow-up date (optional)','date',entry?.due)
  present(()=>{
   const item={id:entry?.id||crypto.randomUUID(),contact:contact.value,date:date.value,method:method.value,note:note.value.trim(),next:next.value.trim(),due:due.value,done:!!entry?.done&&!!(next.value.trim()||due.value)}
   if(entry)Object.assign(entry,item)
   else state.log.unshift(item)
   api.save()
   showLog(contact.value)
  })
 }
 draw()
 return {showLog,showDirectory,sync}
}
})()
