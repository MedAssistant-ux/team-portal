'use strict';
(() => {
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const money = n => dollars.format(Math.abs(n) < .5 ? 0 : n);
  const integer = n => n.toLocaleString('en-US');
  const blank = '—';
  const example = { visits: 50, price: 500, variable: 150, fixed: 12000, startup: 60000,
    fee: 30000, monthly: 400, royalty: 6, ads: 2 };
  const fields = [
    ['visits','Paid visits / month','count'],
    ['price','Collected / visit','$'],
    ['variable','Direct cost / visit','$'],
    ['fixed','Fixed costs / month','$'],
    ['startup','Shared opening costs','$'],
    ['fee','Extra opening costs','$'],
    ['monthly','Extra fixed costs / month','$'],
    ['royalty','Royalty','%'],
    ['ads','Advertising fee','%'],
    ['independent','Independent setup only','$'],
    ['otherVisits','Franchise visits / month','count']
  ];
  const number = (v, unit) => {
    if (v === '' || v == null || !['string','number'].includes(typeof v)) return null;
    let raw = String(v).trim();
    if (unit === '$') raw = raw.replace(/^\$\s*/,'');
    if (unit === '%') raw = raw.replace(/\s*%$/,'');
    if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(raw)) return NaN;
    const n = Number(raw.replaceAll(',',''));
    if (unit === 'count' && (!Number.isInteger(n) || n > 100000)) return NaN;
    return n <= (unit === '%' ? 100 : 100000000) ? n : NaN;
  };
  // Round recurring percentage fees once per month, in cents.
  function route(a, franchise) {
    const count = franchise ? a.otherVisits ?? a.visits : a.visits;
    const fee = franchise ? Math.round(a.royalty * 100) + Math.round(a.ads * 100) : 0;
    const startup = a.startup + (franchise ? a.fee : a.independent ?? 0);
    const price = Math.round(a.price * 100);
    const direct = Math.round(a.variable * 100);
    const fixed = Math.round((a.fixed + (franchise ? a.monthly : 0)) * 100);
    const margin = (price - direct) * 10000 - price * fee;
    const monthly = ((price - direct) * count - fixed - Math.round(price * count * fee / 10000)) / 100;
    return {
      count, startup, monthly, revenue: price * count / 100,
      breakEven: margin > 0 ? Math.ceil(fixed * 10000 / margin) : (margin === 0 && fixed === 0 ? 0 : null),
      margin: margin / 1000000, year: monthly * 12 - startup,
      five: monthly * 60 - startup,
      payback: startup === 0 ? 0 : monthly > 0 ? Math.ceil(Math.round(startup * 100) / Math.round(monthly * 100)) : null
    };
  }
  window.mountFinance = function (root, api) {
    const saved = api.state.finance;
    let sample = null;
    function make(parent, tag, label, cls) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (label != null) node.textContent = label;
      parent.append(node);
      return node;
    }
    const stage = make(root,'div',null,'fin stack');
    const top = make(stage,'div',null,'fin-top');
    const intro = make(top,'div');
    make(intro,'h2','Compare launch options');
    const hint = make(intro,'p','Use a typical month and the terms of a written franchise offer.','muted');
    const demo = make(top,'button','Try an example','btn');
    demo.type = 'button';
    const grid = make(stage,'div',null,'fin-grid');
    const left = make(grid,'div',null,'stack');
    const controls = {};
    function group(parent, start, end) {
      const box = make(parent,'div',null,'fin-fields');
      for (const [key,label,unit] of fields.slice(start,end)) {
        const row = make(box,'label');
        make(row,'span',label);
        const field = make(row,'div',null,'fin-field');
        if (unit === '$') make(field,'span','$').setAttribute('aria-hidden','true');
        const input = make(field,'input');
        input.setAttribute('aria-label',label + (unit === '$' ? ' in dollars' : unit === '%' ? ' percent' : ''));
        input.type = 'text';
        input.inputMode = unit === 'count' ? 'numeric' : 'decimal';
        input.autocomplete = 'off';
        input.maxLength = 14;
        input.placeholder = key==='otherVisits' ? 'Same' : key==='independent' ? '0' : blank;
        if (unit === '%') make(field,'span','%').setAttribute('aria-hidden','true');
        controls[key] = input;
        input.addEventListener('input', () => {
          const value = input.value.trim();
          (sample || saved)[key] = value;
          update();
          if (!sample) api.save();
        });
      }
    }
    const base = make(left,'section',null,'card');
    make(base,'h3','Clinic costs and visits');
    make(base,'p','Include staffing and rent in fixed costs. Count supplies and other costs that vary with each visit only once.','muted');
    group(base,0,5);
    const offer = make(left,'details',null,'card');
    make(offer,'summary','Franchise terms');
    make(offer,'p','Enter only amounts the franchise adds. Include the initial fee in extra opening costs. Enter 0 if a fee does not apply.','muted');
    group(offer,5,9);
    const options = make(offer,'details',null,'fin-extra');
    make(options,'summary','Different launch costs or volume?');
    make(options,'p','Add any setup cost unique to going independent. Override franchise volume only if you expect a different number of paid visits.','muted');
    group(options,9,11);
    const results = make(grid,'div',null,'card fin-results');
    make(results,'h3','Side by side');
    const focus = make(results,'p','','fin-callout');
    focus.setAttribute('role','status');
    const rows = {};
    function table(parent, items) {
      const t = make(parent,'table');
      const tr = make(make(t,'thead'),'tr');
      for (const col of ['Estimate','Independent','Franchise']) make(tr,'th',col).scope='col';
      const body = make(t,'tbody');
      for (const [field,title] of items) {
        const r = make(body,'tr');
        make(r,'th',title).scope='row';
        rows[field] = [make(r,'td',blank),make(r,'td',blank)];
      }
    }
    table(results,[['monthly','Monthly result'],['breakEven','Break-even visits / month'],['startup','Opening cost'],['year','After 1 year'],['five','After 5 years']]);
    make(results,'p','Break-even covers monthly costs. Year totals include opening costs once and assume steady monthly volume and prices.','muted');
    const detail = make(results,'details',null,'fin-extra');
    make(detail,'summary','How the estimates work');
    table(detail,[['count','Paid visits / month'],['revenue','Monthly collections'],['margin','Left per visit'],['payback','Months to recover opening cost']]);
    make(detail,'p','Both options use the same price and direct cost per visit. Monthly result equals collections less direct costs, fixed costs and fees. Royalty and advertising percentages apply to collections. Break-even rounds up to whole visits.','muted');
    make(detail,'p','These estimates exclude income tax, financing, launch delays and changing demand. Check the actual fee base, staffing capacity and contract terms. Use the detailed model to test a slower start.','muted');
    const deep = make(stage,'div',null,'card fin-top');
    const deepText = make(deep,'div');
    make(deepText,'h3','Detailed five-year calculator');
    make(deepText,'p','Explore staffing, capacity and launch timing in a separate calculator. It has its own inputs and save option.','muted');
    const links=make(deep,'div',null,'fin-links');
    const open=api.doc(2,'Open calculator ↗');
    open.classList.add('btn','primary');
    links.append(open,api.doc(2,'Download HTML',true));
    function update() {
      const values = sample || saved;
      const a = {};
      for (const [key,,unit] of fields) {
        a[key]=number(values[key],unit);
        controls[key].setAttribute('aria-invalid', String(Number.isNaN(a[key])));
      }
      const validBase = fields.slice(0,5).every(([k])=>Number.isFinite(a[k]));
      const validFr = fields.slice(5,9).every(([k])=>Number.isFinite(a[k]));
      const validPercent = Math.round(a.royalty * 100) + Math.round(a.ads * 100) <= 10000;
      const ind = validBase && !Number.isNaN(a.independent) ? route(a,false) : null;
      const fr = validBase && validFr && validPercent && !Number.isNaN(a.otherVisits) ? route(a,true) : null;
      for (const [key,cells] of Object.entries(rows)) {
        [ind,fr].forEach((r,i)=>{
          const cell=cells[i],val=r?.[key];
          cell.textContent = !r ? blank : val==null ? 'Unreached' :
            ['breakEven','count','payback'].includes(key) ? integer(val) : money(val);
          cell.classList.toggle('fin-negative',val<0);
        });
      }
      const bad = fields.find(([k])=>Number.isNaN(a[k]));
      let msg;
      if (bad) msg = bad[1]+' needs '+(bad[2]==='count'?'a whole number from 0 to 100,000.':bad[2]==='%'?'a percentage from 0 to 100.':'a nonnegative amount up to $100 million, with up to two decimals.');
      else if (!validBase) msg='Fill in the five clinic figures to estimate the independent option. Leave unknown costs blank.';
      else if (!validFr) msg='Open Franchise terms and fill in all four amounts to compare the two options.';
      else if (!validPercent) msg='Check the offer. Royalty and advertising fees combined must be 100% or less.';
      else {
        const diff=Math.round((ind.year-fr.year)*100)/100;
        msg=Math.abs(diff)<0.50?'Both options are within $1 in year one.':
          (diff>0?'Independent':'Franchise')+' finishes year one '+money(Math.abs(diff))+' ahead after opening costs.';
        if(ind.year<0&&fr.year<0)msg+=' Both options still show a shortfall.';
        if(ind.breakEven===null||fr.breakEven===null)msg+=' Check the price and per-visit costs where break-even is out of reach.';
      }
      focus.textContent=msg;
    }
    function load(keepSections=false){
      for (const [key] of fields) {
        const value=(sample||saved)[key];
        controls[key].value=['string','number'].includes(typeof value) ? value : '';
      }
      stage.classList.toggle('fin-example',!!sample);
      demo.textContent=sample?'Back to my figures':'Try an example';
      demo.setAttribute('aria-pressed',String(!!sample));
      hint.textContent=sample?'Illustration only. Edit these sample figures freely. They stay separate from your saved figures and clear when you leave the example.':'Use a typical month and the terms of a written franchise offer.';
      if (!keepSections) {
        offer.open=!!sample||fields.slice(5).some(([k])=>controls[k].value!=='');
        options.open=fields.slice(9).some(([k])=>controls[k].value!=='');
      }
      update();
    }
    demo.onclick=()=>{sample=sample?null:{...example};load()};
    load();
    return ()=>{if (!sample) load(true)};
  };
})();
