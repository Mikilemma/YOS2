const estimateConfig={tab:'parameters'};
async function loadQuotationRules(){
  const root=document.getElementById('estimate-rules');
  if(!root||root.dataset.loaded)return;
  root.className='q-zone';root.dataset.quoteRoot='';root.dataset.loaded='true';
  try{
    const store=await estimateApi();
    if(!root.isConnected)return;
    Object.assign(estimateConfig,{store,rules:structuredClone(store.rules),effective:today,note:'',test:null,result:null});
    estimateConfig.rules.specifications??=structuredClone(quotationSpecifications);
    drawRules();
  }catch(e){root.innerHTML=qWarning(e.message);delete root.dataset.loaded;}
}
function ruleSchemas(rules){
  const units=['m','mm','cm','m2','m3','kg','kg/m','mm²·m/kg','no','LS','factor','deg','%'];
  const templates=[...new Set([...rules.templates.map(t=>t.name),'Anchor'])];
  const types=data.catalogs.workTypes;
  return {
    parameters:['Parameters',{code:'text',value:'number',unit:units,scope:['Company',...types,...templates],description:'text',active:'checkbox'}],
    templates:['Design templates',{name:'text',workType:types,active:'checkbox'}],
    inputs:['Design fields',{template:templates,code:'text',unit:units,initial:'number',active:'checkbox'}],
    formulas:['Formula library',{template:templates,code:'text',unit:units,expression:'textarea',active:'checkbox'}],
    activities:['BOQ & quantity mapping',{code:'text',template:templates,source:'text',group:'text',choice:'text',workType:types,unit:units,description:'textarea',specification:'textarea',reference:'text',rate:'number',active:'checkbox'}],
    specifications:['Specification alternatives',{activity:[...new Set([...workbookRanges.map(r=>r.activity),...rules.activities.map(a=>a.code)])],id:'text',description:'textarea',preferred:'checkbox',active:'checkbox',rate:'number',supplyItem:'text',party:['','Client','Main contractor','YAFRA']}],
    supply:['Supply defaults',{name:'text',party:['Client','Main contractor','YAFRA'],active:'checkbox'}],
    ground:['Ground classes',{name:'text',active:'checkbox'}],
    reviewers:['Approval route',{stage:'text',role:quoteRoles}]
  };
}
function drawRules(){
  const root=document.getElementById('estimate-rules'),bind=qBind(root),cfg=estimateConfig,{tab,rules,store}=cfg;
  const schemas=ruleSchemas(rules);
  const sections=[...Object.entries(schemas).map(([key,[title]])=>[key,title]),['pricing','Pricing rules'],['test','Test calculations'],['history','Release history']];
  let body='';
  if(schemas[tab]){
    const [title,fields]=schemas[tab],keys=Object.keys(fields);
    const help=tab==='specifications'?'<p class="card-sub">One preferred wording per activity. Keep the original code for a revision or use a new unique code for an alternative. A changed description gets a YOS source. Optional rate applies to direct pricing. Supply item and party must match the option when configured. SH-17 is the wall heading. SH-69, SH-83 and SH-93 apply to their child lines.</p>':'';
    body=qCard(title,help+qButtons(qButton('Add row','add'),qButton('Test rules','tab','test'))+
      qTable([...keys,''],rules[tab].map((obj,i)=>[...keys.map(key=>bind(obj,key,key,fields[key])),qButton('Remove','delete',i)])));
  }
  if(tab==='pricing'){
    const keys=['vat','discount','overhead','risk','contingency','markup','moneyDigits'];
    body=qCard('Commercial parameters','<p class="card-sub">Percentage changes apply to a new effective release. Cost rates compound overhead, risk, contingency and markup before line rounding. Discount precedes VAT.</p>'+
      qTable(['Parameter','Value','Unit'],keys.map(key=>{
        const row=rules.parameters.find(x=>x.code===key&&x.scope==='Company');
        return row?[key,bind(row,'value',key,'number'),esc(row.unit)]:[key,'Restore in Parameters',''];
      })));
  }
  if(tab==='history'){
    body=qCard('Calculation releases',qTable(['Rev','Effective','By','Reason','Status','Decision',''],store.releases.map(entry=>[
      entry.id,esc(entry.effective),esc(entry.by),esc(entry.note),esc(entry.status),esc(entry.review?.note||''),
      qButtons(qButton('Inspect','inspect',entry.id),...(entry.status==='Pending'?[qButton('Approve','approveRules',entry.id),qButton('Reject','rejectRules',entry.id)]:[]))
    ])));
  }
  if(tab==='test'){
    body=qCard('Test engineering inputs',qButtons(...qLive(rules.templates).map(t=>qButton('Test '+t.name,'sample',t.name))));
    if(cfg.test){
      body+=designEditor(cfg.test,rules,bind)+qButtons(qButton('Run and compare','test','',true));
      if(cfg.result)body+='<div data-rule-result>'+qTrace({calculation:cfg.result},rules)+qCard('Impact on calculated quantities',qWarning(cfg.comparisonError)+
        qTable(['BOQ','Current','Proposed','Change'],cfg.result.boq.map(b=>{
          const prior=cfg.baseline?.boq.find(x=>x.code===b.code)?.design;
          return [esc(b.code),qMoney(prior,5),qMoney(b.design,5),prior==null||b.design==null?'—':qMoney(b.design-prior,5)];
        })))+'</div>';
    }
  }
  root.innerHTML=qCard('Calculation configuration · active release '+(store.release||'pending'),
    '<p class="card-sub">Each release freezes a complete set of rules. A proposal takes effect only after approval. Existing offers retain their release.</p>'+
    qButtons(...sections.map(([key,label])=>qButton(label,'tab',key,key===tab)))+
    '<details class="q-detail"><summary>Workbook checks and formula guide</summary><p>Shoring mesh SH-64 stays manual while BZ12 is unresolved. Verify foundation signs, stiffener spacing, AH52 waler volume and concrete-bearing pile lengths. Broken supply references are excluded. Repeated diameter and strand activities use grouping.</p><p>Use variable codes, + − * / ^, comparisons, ROUND, ROUNDUP, ROUNDDOWN, SUM, MIN, MAX, SQRT, PI(), IF, AND and OR. Use a keyboard minus for subtraction. Inputs convert to metres and kilograms for calculations. Percentages become fractions. Enter formula precision explicitly. Use a calculated variable as the source, a parameter for a fixed amount, manual for hand entry or rate for rate-only. Group by a numeric variable. Use family:variant to prevent overlapping prices.</p><p>Scopes apply in company, work type, template and quotation order. Add new work types in Catalogs first. Add design fields, formulas and BOQ mappings for each new template. Approval stages run top to bottom and finish with the General Manager.</p></details>')+
    body+qCard('Submit a complete release','<div class="q-fields">'+qField('Effective date',bind(cfg,'effective','Effective date','date'))+qField('Change reason',bind(cfg,'note','Change reason'))+'</div>'+
      qButtons(qButton('Propose release','propose','',true),qButton('Reset to active rules','reset')));
}
async function rulesAction(action,key){
  const cfg=estimateConfig,root=document.getElementById('estimate-rules'),rows=cfg.rules[cfg.tab];
  if(action==='tab')cfg.tab=key;
  if(action==='add'){
    const fields=ruleSchemas(cfg.rules)[cfg.tab][1];
    const defaults=Object.fromEntries(Object.entries(fields).map(([key,type])=>[key,Array.isArray(type)?type[0]:type==='checkbox'?true:'']));
    if(cfg.tab==='specifications')defaults.preferred=false;
    if(cfg.tab==='reviewers')rows.splice(Math.max(0,rows.length-1),0,defaults);
    else rows.unshift(defaults);
  }
  if(action==='delete'&&confirm('Remove this row from the proposed release?'))rows.splice(+key,1);
  if(action==='inspect'||action==='reset'){
    const entry=cfg.store.releases.find(x=>x.id===+key);
    cfg.rules=structuredClone(entry?.rules||cfg.store.rules);cfg.rules.specifications??=structuredClone(quotationSpecifications);cfg.tab='parameters';cfg.test=null;cfg.result=null;
    cfg.effective=entry?.effective||today;cfg.note='';
  }
  if(action==='sample'||action==='row'){
    const row=qRow(cfg.rules,key,key+' '+(action==='sample'?1:cfg.test.rows.length+1));
    if(action==='sample')cfg.test={rows:[row],overrides:{},lines:{},supply:[]};
    else cfg.test.rows.push(row);
    cfg.result=null;
  }
  if(action==='copyRow')cfg.test.rows.push({...structuredClone(cfg.test.rows[key]),mark:cfg.test.rows[key].mark+' copy'});
  if(action==='removeRow')cfg.test.rows.splice(+key,1);
  if(action==='anchor')cfg.test.rows[key].anchors.push(qRow(cfg.rules,'Anchor','').values);
  if(action==='removeAnchor'){const [i,j]=key.split(':');cfg.test.rows[i].anchors.splice(+j,1);}
  if(action==='override'){
    const list=qLive(cfg.rules.parameters).filter(x=>x.code!=='moneyDigits');
    return qChoose('Parameter',list.map(x=>x.code),i=>{cfg.test.overrides[list[i].code]=list[i].value;drawRules();});
  }
  if(action==='removeOverride')delete cfg.test.overrides[key];
  if(['copyRow','removeRow','anchor','removeAnchor','removeOverride'].includes(action))cfg.result=null;
  if(action==='test'){
    cfg.result=await estimateApi({action:'preview',rules:cfg.rules,option:cfg.test});
    cfg.comparisonError='';
    try{cfg.baseline=await estimateApi({action:'preview',option:cfg.test});}
    catch(e){cfg.baseline=null;cfg.comparisonError='No comparable baseline. '+e.message;}
  }
  if(['propose','approveRules','rejectRules'].includes(action)){
    const note=action==='propose'?cfg.note:prompt(action==='approveRules'?'Record the independent engineering and commercial validation reference for this release':'Rejection reason');
    if(!note)return toast('A reason or validation reference is required.');
    await estimateApi({action,note,id:+key,rules:cfg.rules,effective:cfg.effective});
    cfg.tab='history';delete root.dataset.loaded;return loadQuotationRules();
  }
  drawRules();
}
