'use strict';
(()=>{
 const source={
  sos:['Business filings','https://www.sos.nm.gov/business-services/'],
  clinic:['Pharmacy clinic rules','https://www.srca.nm.gov/parts/title16/16.019.0010.pdf'],
  hca:['Outpatient facility rules','https://www.srca.nm.gov/parts/title08/08.370.0018.pdf'],
  forms:['Pharmacy Board forms','https://www.rld.nm.gov/boards-and-commissions/individual-boards-and-commissions/pharmacy/pharmacy-applications-and-forms/'],
  med:['Medical Board IV policy','https://www.nmmb.state.nm.us/wp-content/uploads/2025/01/Intravenous-IV-Therapy.pdf'],
  nurse:['Nursing Board guidance','https://www.bon.nm.gov/faq/'],
  dea:['DEA registration FAQ','https://www.deadiversion.usdoj.gov/faq/registration-faq.html'],
  sterile:['Sterile preparation rules','https://www.srca.nm.gov/parts/title16/16.019.0036.html'],
  fda:['FDA off-label guide','https://www.fda.gov/patients/learn-about-expanded-access-and-other-treatment-options/understanding-unapproved-use-approved-drugs-label'],
  tms:['NIMH brain therapies','https://www.nimh.nih.gov/health/topics/brain-stimulation-therapies/brain-stimulation-therapies'],
  fdd:['FTC franchise guide','https://www.ftc.gov/business-guidance/blog/2023/05/franchise-fundamentals-taking-deep-dive-franchise-disclosure-document']
 }
 // Each option contributes one evidence request. Lower rank appears earlier in the call list.
 const questions=[
  {id:'owner',title:'Who owns the practice that would offer IV ketamine?',tip:'Think of the business that would provide care and bill patients. Choose “Unsure” if the arrangement is still changing.',answers:[
   ['private','Only licensed practitioners',3,'Private practice review','Ask the Pharmacy Board whether the practice qualifies for the private practice exclusion and whether pharmacist oversight applies. Ask the Health Care Authority about facility licensing separately.','Ownership and classification letters','Pair signed ownership records with separate written responses from both agencies.','clinic hca'],
   ['mixed','Other owners are involved',1,'Ownership review','Ask healthcare counsel to map ownership, clinical control and billing. Ask the Pharmacy Board which clinic permit and pharmacist duties would apply.','Ownership and clinical control map','Include voting rights, service agreements and the Board’s written classification.','sos clinic'],
   ['unknown','Unsure or still deciding',0,'Identify the operator','Compare the company filings and signed agreements with counsel. Who employs clinicians, owns medications and collects payments? Use that entity and the exact suite for agency questions.','Operating entity records','Gather formation documents, operating agreements and a list of authorized signers.','sos clinic']
  ]},
  {id:'permits',title:'What licensing records do you have for this location?',tip:'Look for records naming the business and suite. A clinician’s own license is a separate item.',answers:[
   ['copies','Site permits or written agency decisions',6,'Review existing approvals','Send each issuing office the proposed changes. Does a current permit or exemption cover the same operator, suite, IV service and medication handling? Confirm any amendments before filing again.','Current permits and change review','List issuing agencies and renewal dates. Keep written responses about the proposed change.','hca forms'],
   ['none','Only individual licenses, or no site records',2,'Classify the site','Ask the Health Care Authority about facility licensing and the Pharmacy Board about clinic status and pharmacist oversight. Which applications or inspections, if any, apply?','Written site determinations','Keep the site plan and each agency’s response about the operator, suite and service.','hca clinic'],
   ['unknown','Unsure which records exist',2,'Find the permit holder','Ask the manager to match existing records to the legal entity and suite. Then ask the Health Care Authority and Pharmacy Board to flag gaps or confirm exclusions in writing.','Site license inventory','Record the issuing agency, holder, site, expiration and any unresolved questions.','hca forms']
  ]},
  {id:'lead',title:'Who would lead the clinical service?',tip:'Choose the proposed lead for psychiatric care. The team may need others for monitoring, recovery and emergency coverage.',answers:[
   ['md','A physician',5,'Physician coverage','Ask the physician to document psychiatric qualifications and IV experience. Who will evaluate patients, oversee recovery and respond to emergencies? Review the plan with the Medical Board.','Physician credentials and coverage plan','Collect relevant qualifications, a signed role description and a backup schedule.','med'],
   ['np','A nurse practitioner',3,'Nurse practitioner scope','Ask the Nursing Board whether the proposed certification, training and prescribing authority fit this patient group. Document who handles IV oversight, emergencies and backup care.','Nurse practitioner scope review','Gather specialty credentials, prescribing authority, written scope guidance and a coverage plan.','nurse med'],
   ['team','A shared team',4,'Divide clinical duties','Ask both licensing boards to review the proposed roles. Who is accountable for psychiatric assessment, IV care, monitoring, emergency response and follow-up on each shift?','Team coverage agreements','Keep a role matrix, individual credentials and a signed backup plan.','nurse med'],
   ['unknown','No confirmed lead yet',2,'Name a clinical lead','Identify a candidate experienced in IV ketamine for depression. Have the appropriate licensing board review the proposed role, qualifications and backup arrangements.','Clinical lead proposal','List the proposed roles, qualifications, coverage gaps and backup plan.','med nurse']
  ]},
  {id:'registration',title:'Have you located both state and federal controlled substance records?',tip:'Check New Mexico registrations and federal DEA records for the proposed work. Keep all numbers out of this planner.',answers:[
   ['both','Both sets of records are available',7,'Match registrations to the work','Ask the Pharmacy Board and DEA to confirm who can receive, store and administer stock at this suite. Does the proposed service require any changes to the registrations?','Registration scope review','Match each holder, site and authorized activity. Keep the response in your secure records.','forms dea'],
   ['gap','One or both are missing',4,'Check the application sequence','Ask the Pharmacy Board which state registrations apply to the facility and practitioners. Confirm the federal application steps with DEA before arranging stock.','State and federal application sequence','Keep agency instructions and a list of applicants, outstanding items and due dates.','forms dea'],
   ['unknown','Unsure what is on file',5,'Trace who holds the registrations','Ask the manager who holds the state and federal registrations for this address. Confirm that person or entity’s proposed responsibilities with the Pharmacy Board and DEA.','Registration holder list','Match each proposed responsibility to a holder and work location. Resolve gaps with both agencies.','forms dea']
  ]},
  {id:'operations',title:'How would medication be handled?',tip:'Choose the closest plan. If more than one applies, select the second option.',answers:[
   ['site','On-site administration only',6,'On-site workflow','Ask the Pharmacy Board which storage, preparation, documentation, waste and monitoring program rules apply. Describe each preparation step even if all medication stays on site.','On-site medication workflow','Document roles from receipt through disposal and obtain written preparation guidance.','clinic sterile'],
   ['other','Advance preparation, sharing or off-site use',2,'Review additional activities','Describe each proposed activity to the Pharmacy Board before finalizing the plan. Ask whether compounding, dispensing, transfer or separate location rules apply. Ask DEA about each site.','Handling and location review','Gather a workflow for every site, partner and proposed activity, with written agency guidance.','sterile dea'],
   ['unknown','Still working this out',3,'Map the proposed workflow','Ask the clinical team where medication will be stored and prepared and whether any will leave the suite. Give that outline to the Pharmacy Board for review.','Draft medication responsibility map','Identify who would handle each step, where it happens and who can resolve uncertainties.','forms sterile']
  ]}
 ]
 const answer=(q,g)=>q.answers.find(a=>a[0]===g?.[q.id])
 const selected=g=>questions.map((q,index)=>({q,index,a:answer(q,g)})).filter(x=>x.a)
 window.guideCount=g=>selected(g).length
 window.guideChecklist=g=>selected(g).map(({q,a})=>['guide-'+q.id+'-'+a[0],a[5],a[6]])
 function add(p,tag,text,cls){
  const n=document.createElement(tag)
  if(text)n.textContent=text
  if(cls)n.className=cls
  p.append(n)
  return n
 }
 function button(p,label,fn,primary=false){
  const b=add(p,'button',label,primary?'btn primary':'btn')
  b.type='button'
  b.onclick=fn
  return b
 }
 function sources(p,keys){
  const links=add(p,'div','','lg-sources')
  keys.split(' ').forEach(key=>{
   const [label,url]=source[key],link=add(links,'a',label+' ↗')
   link.href=url;link.target='_blank';link.rel='noopener noreferrer'
  })
 }
 window.mountGuide=(root,api)=>{
  const g=api.state.guide
  root.classList.add('lg-steps')
  const missing=()=>questions.findIndex(q=>!answer(q,g))
  let refresh
  function show(i,focus=true){
   root.replaceChildren()
   const q=questions[i]
   const status=add(root,'div','','lg-status')
   add(status,'span',q?'Question '+(i+1)+' of 5':'Five answers recorded','eyebrow')
   const bar=add(status,'progress')
   bar.max=5;bar.value=window.guideCount(g);bar.setAttribute('aria-label','Questions answered')
   const title=add(root,'h2',q?q.title:'What to verify first')
   title.tabIndex=-1
   if(q){
    const tip=add(root,'p',q.tip,'muted')
    tip.id='lg-tip'
    const field=add(root,'fieldset')
    const radios=[]
    add(field,'legend',q.title,'lg-sr')
    field.setAttribute('aria-describedby',tip.id)
    for(const [key,name] of q.answers){
     const row=add(field,'label'),radio=add(row,'input')
     radios.push(radio)
     radio.type='radio';radio.name='lg-'+q.id;radio.value=key
     add(row,'span',name)
     radio.onchange=()=>{
      if(!radio.checked)return
      g[q.id]=key
      refresh()
      api.save()
     }
    }
    const actions=add(root,'div','','lg-actions')
    if(i>0)button(actions,'Back',()=>show(i-1))
    const next=button(actions,'',()=>show(i===4||missing()<0?missing():i+1),true)
    refresh=()=>{
     bar.value=window.guideCount(g)
     for(const radio of radios)radio.checked=radio.value===g[q.id]
     next.disabled=!answer(q,g)
     next.textContent=i===4||missing()<0?'See my priorities':'Next'
    }
    refresh()
   }else{
    refresh=()=>show(missing(),false)
    add(root,'p','Use this list to request written guidance. Your answers do not establish licensing status or permission to open.','muted')
    const priorities=selected(g).sort((x,y)=>x.a[2]-y.a[2]||x.index-y.index)
    for(const [rank,{a,index}] of priorities.entries()){
     const item=add(root,'details','','lg-priority')
     const summary=add(item,'summary',(rank+1)+'. '+a[3])
     if(!rank)item.open=true
     add(item,'p',a[4])
     add(item,'p','Gather · '+a[5],'lg-gather')
     sources(item,a[7])
     const edit=button(item,'Edit answer',()=>show(index))
     edit.classList.add('lg-edit');edit.setAttribute('aria-label','Edit answer for '+a[3])
     add(summary,'span',a[1],'lg-note')
    }
    const actions=add(root,'div','','lg-actions')
    button(actions,'Find contacts',()=>api.go('resources'))
    button(actions,'My progress',()=>api.go('progress'),true)
   }
   if(focus)title.focus()
  }
  window.guideResume=()=>show(missing())
  show(missing(),false)
  return ()=>refresh()
 }
 const glossary=[
  ['Practice & licensing',[
   ['BOP','Board of Pharmacy. In New Mexico, ask this board about clinic drug permits, controlled substances and pharmacist oversight.'],
   ['BON','Board of Nursing. It advises on nursing roles, qualifications and scope of practice.'],
   ['NMMB','New Mexico Medical Board. It licenses physicians and publishes guidance on IV services.'],
   ['HCA','New Mexico Health Care Authority. Its facility licensing office can help classify an outpatient site.'],
   ['DEA','Drug Enforcement Administration. This federal agency handles federal controlled substance registration.'],
   ['PMP','Prescription Monitoring Program. A state system for reviewing controlled substance prescription records.'],
   ['Consultant pharmacist','A pharmacist who oversees medication systems and records under an agreement. Ask the Pharmacy Board whether one is needed.'],
   ['Scope of practice','The work a licensed person is permitted and qualified to perform for a given patient group and setting.']
  ],'clinic hca forms'],
  ['Clinical team & care',[
   ['TRD','Treatment-resistant depression. Depression that has not responded adequately to previous treatments.'],
   ['IV','Intravenous. Medication or fluid given into a vein.'],
   ['TMS','Transcranial magnetic stimulation. A treatment that uses magnetic pulses to stimulate areas of the brain.'],
   ['Off-label','Use of an approved medication in a way outside its FDA-approved labeling.'],
   ['MD','Doctor of Medicine. Confirm the physician’s specialty, training and role in the proposed service.'],
   ['NP / CNP','Nurse practitioner or certified nurse practitioner. Check which patient group the certification covers.'],
   ['PMHNP / FNP','Psychiatric-mental health nurse practitioner and family nurse practitioner. These credentials cover different areas of practice.'],
   ['RN','Registered nurse. Clarify the assignment, supervision and training for the proposed work.'],
   ['EMS','Emergency medical services. Responders who provide emergency care and transport.']
  ],'med nurse fda tms'],
  ['Money & contracts',[
   ['DBA','Doing business as. A trade name a business uses that can differ from its registered legal name.'],
   ['FDD','Franchise disclosure document. Review the fees, obligations and disclosures alongside the proposed agreement.'],
   ['Royalty','A recurring payment to a franchisor. Confirm which revenue the contract counts.'],
   ['GRT','Gross receipts tax. Ask the accountant how New Mexico treats each planned revenue stream.'],
   ['Collections','Money actually received from patients and payers. Billed charges can be higher.'],
   ['Contribution margin','Revenue remaining after variable costs. This amount helps pay fixed costs.'],
   ['Break-even','The point at which revenue covers the costs included in the calculation. Check which costs the model includes.']
  ],'fdd']
 ]
 window.mountGlossary=root=>{
  root.classList.add('lg-terms')
  add(root,'h2','Glossary')
  const search=add(root,'input')
  search.type='search';search.placeholder='Find a term or abbreviation';search.setAttribute('aria-label','Search the glossary')
  const groups=add(root,'div')
  function render(){
   groups.replaceChildren()
   const q=search.value.trim().toLowerCase()
   let found=false
   for(const [name,entries,refs] of glossary){
    const matches=entries.filter(pair=>[name,...pair].join(' ').toLowerCase().includes(q))
    if(!matches.length)continue
    found=true
    const group=add(groups,'details')
    group.open=!!q
    add(group,'summary',name+' · '+matches.length)
    const dl=add(group,'dl')
    for(const [term,definition] of matches){add(dl,'dt',term);add(dl,'dd',definition)}
    sources(group,refs)
   }
   if(!found)add(groups,'p','No matches. Try a shorter term or clear the search.','muted')
  }
  search.oninput=render
  render()
 }
})()
