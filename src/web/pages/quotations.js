const quoteRoles=['Technical Director','General Manager','Superadministrator','Design Engineer','Estimator/QS'];
function canQuote(){return quoteRoles.includes(currentUser?.role);}
const estimateApi=payload=>api('/api/quotations',payload?{method:'POST',body:JSON.stringify(payload)}:{});
const qUI={store:null,draft:null,tab:'design',dirty:false};
function clearQuoteWorkspace(){
  Object.assign(qUI,{store:null,draft:null,tab:'design',dirty:false});
  Object.assign(estimateConfig,{store:null,rules:null,test:null,result:null,baseline:null});
}
const qButtons=(...items)=>'<div class="q-buttons">'+items.join('')+'</div>';
function qButton(label,action,key='',primary=false){
  return `<button type="button" class="btn btn-${primary?'primary':'outline'} btn-sm" data-q-action="${action}" data-key="${esc(key)}">${esc(label)}</button>`;
}
function qTable(headers,rows){
  return '<div class="table-wrap"><table class="data-table"><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const qCard=(title,body)=>'<section class="card content-card"><h2 class="card-title">'+esc(title)+'</h2>'+body+'</section>';
const qWarning=text=>text?'<div class="modal-note">'+esc(text)+'</div>':'';
const qLive=rows=>rows.filter(x=>x.active!==false);
const qOption=()=>qUI.draft.options[qUI.draft.selected];
const qRev=q=>'Q-'+q.series.slice(0,8).toUpperCase()+' / REV'+String(q.revision).padStart(2,'0');
const qMoney=(n,d=2)=>n==null?'—':Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const qAmount=(c,key)=>c&&!c.issues.length?qMoney(c[key],c.settings.moneyDigits):'Incomplete';
const qPreviews=new WeakMap();
const qEditors=new WeakMap();
function qBind(root){
  qEditors.set(root,[]);
  return (object,key,label,type='text',after=null)=>{
    const pos=qEditors.get(root).push({object,key,after})-1,value=object[key]??'';
    const attr=' data-q-field="'+pos+'" aria-label="'+esc(label)+'"';
    let input;
    if(typeof type==='object'&&!Array.isArray(type)){
      input='<select'+attr+'>'+Object.entries(type).map(([id,text])=>'<option value="'+esc(id)+'" '+(value===id?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select>';
    }else if(Array.isArray(type)){
      input='<select'+attr+'>'+[...new Set([...type,...(value?[value]:[])])].map(v=>'<option '+(String(value)===String(v)?'selected':'')+' value="'+esc(v)+'">'+esc(v||'—')+'</option>').join('')+'</select>';
    }else if(type==='textarea')input='<textarea'+attr+'>'+esc(value)+'</textarea>';
    else if(type==='checkbox')input='<input type="checkbox" '+(value?'checked':'')+attr+'>';
    else input='<input type="'+type+'" step="any" value="'+esc(value)+'"'+attr+'>';
    return input;
  };
}
function qField(label,input){return '<label class="q-label">'+esc(label)+input+'</label>';}
document.addEventListener('input',event=>{
  const el=event.target;
  if(!el.matches('[data-q-field]'))return;
  const root=el.closest('[data-quote-root]');
  const binding=qEditors.get(root)?.[el.dataset.qField];
  if(!binding)return;
  const {object,key,after}=binding;
  object[key]=el.type==='checkbox'?el.checked:el.value;
  if(root.id==='estimate-rules'&&estimateConfig.result){
    estimateConfig.result=null;
    root.querySelectorAll('[data-rule-result]').forEach(node=>node.remove());
  }
  if(root.id==='estimate-page'&&qUI.draft?.status==='Draft'){
    qUI.dirty=true;
    if(qOption().calculation)qPreviews.set(qOption(),qOption().calculation);
    delete qOption().calculation;
    root.querySelector('.q-stale')?.removeAttribute('hidden');
  }
  after?.();
});
function quotationPage(){
  return pageHead('ENGINEERING & COMMERCIAL','Engineering & quotation','Prepare design alternatives, compare offers and track signed contracts.')+
    '<div class="q-zone" data-quote-root id="estimate-page">Loading quotations…</div>';
}
async function loadQuotationPage(id){
  const root=document.getElementById('estimate-page');
  if(!root)return;
  const userId=currentUser.id;
  try{
    const store=await estimateApi();
    if(!root.isConnected||currentUser?.id!==userId||!canQuote())return;
    qUI.store=store;
    qUI.draft=structuredClone(store.quotes.find(q=>q.id===id)||null);
    qUI.dirty=false;
    drawQuotes();
  }catch(e){root.innerHTML=qWarning(e.message);}
}
function qPortfolio(store){
  const menu=qButtons(qButton('New quotation','new','',true),qButton('Management reports','reports'),
    isSystemAdministrator()?qButton('Calculation settings','settings'):'',isSystemAdministrator()?qButton('Contract reconciliation','ledger'):'');
  const rows=store.quotes.map(q=>{
    const c=q.options[q.selected].calculation;
    return [esc(qRev(q)),esc(q.name),esc(q.client),esc(q.created),esc(q.status==='Review'?q.rules.reviewers[q.stage].stage+' review':q.status),qAmount(c,'gross'),qButton('Open','open',q.id)];
  });
  return menu+(!store.release?qWarning('No effective calculation release. Management must review and approve the workbook rules under Configuration → Quotation rules.'):'')+
    qCard('Quotation portfolio',rows.length?qTable(['Quotation','Project','Client','Created','Status','Gross ETB',''],rows):'<p>No quotations yet.</p>');
}
function qRow(rules,template,mark){
  const values=Object.fromEntries(qLive(rules.inputs).filter(x=>x.template===template).map(x=>[x.code,x.initial??'']));
  return {mark,template,values,anchors:[],ground:''};
}
function designEditor(option,rules,bind){
  const templates=qLive(rules.templates).map(t=>t.name);
  const controls=(template,values)=>qLive(rules.inputs).filter(x=>x.template===template).map(x=>{
    const label=x.code.replace(/([A-Z])/g,' $1')+' ('+x.unit+')';
    return qField(label,bind(values,x.code,label,'number'));
  }).join('');
  return qCard('Design matrix',qButtons(...templates.map(name=>qButton('Add '+name,'row',name)))+
    '<p class="card-sub">Use one mark per wall or excavation layer. Enter a signed foundation level in metres. Shoring mesh is manual pending confirmation. Enter zero for unused optional reinforcement.</p>'+
    option.rows.map((row,i)=>`<details class="q-detail" open><summary>${esc(row.template)} · ${esc(row.mark)}</summary>
      ${qButtons(qButton('Duplicate','copyRow',i),qButton('Remove','removeRow',i))}
      <div class="q-fields">${qField('Wall / layer mark',bind(row,'mark','Mark'))}
      ${qField('Ground',bind(row,'ground','Ground',['',...qLive(rules.ground).map(x=>x.name)]))}
      ${controls(row.template,row.values)}</div>
      ${row.template==='Shoring'?row.anchors.map((a,j)=>'<div class="q-fields">'+controls('Anchor',a)+qButton('Remove anchor layer','removeAnchor',i+':'+j)+'</div>').join('')+qButton('Add anchor layer','anchor',i):''}</details>`).join(''))+
    qCard('Quotation overrides',qButtons(qButton('Add override','override'))+
      Object.keys(option.overrides).map(key=>qButtons(qField(key,bind(option.overrides,key,key,'number')),qButton('Remove','removeOverride',key))).join('')+
      qField('Reason for overrides or VAT exemption',bind(option,'reason','Reason'))+
      '<p class="card-sub">Enter percentages as whole percent values. Set VAT to 0 only for a documented exemption.</p>');
}
function qTrace(option,rules){
  const c=option.calculation;
  if(!c)return qWarning(option.problem||'Calculate the design to inspect quantities.');
  return c.results.map(r=>qCard(r.label+' · '+r.template,qTable(['Variable','Result','Unit','Calculation or input'],
    Object.entries(r.values).map(([key,value])=>{
      const spec=[...rules.formulas,...rules.inputs].find(x=>x.template===r.template&&x.code===key&&x.active!==false)||rules.parameters.find(x=>x.code===key);
      return [esc(key),qMoney(value,5),esc(spec?.unit||'no'),'<div class="q-wrap">'+esc(spec?.expression||'Input')+'</div>'];
    })))).join('');
}
function qCostEditor(edit,option,code,bind){
  edit.resources??=[];
  const items=edit.resources.map((r,i)=>[bind(r,'name','Resource'),bind(r,'material','Supply link',['',...option.supply.map(x=>x.name),...markedSupplyNames(option)]),
    bind(r,'basis','Basis',['Consumption','Productivity']),bind(r,'usage','Quantity or output','number'),bind(r,'rate','Cost','number'),
    bind(r,'waste','Waste %','number'),qButton('Remove','removeResource',code+':'+i)]);
  return '<p class="card-sub">Consumption uses cost × quantity. Productivity uses cost per hour ÷ output per hour. Only YAFRA-supplied materials contribute to cost.</p>'+
    qTable(['Resource','Supply item','Basis','Usage','Rate','Waste %',''],items)+qButtons(qButton('Add resource','resource',code),qButton('Catalog rate','catalog',code),qButton('Production history','productivity',code));
}
function quoteDescriptions(option,rows,bind){
  const library=qUI.draft.rules.specifications||quotationSpecifications;
  const byKey=new Map();
  if(rows.some(x=>x.code.startsWith('SH-')))byKey.set('SH-17',[]);
  for(const line of rows){
    const key=line.activity||boqActivityKey(line.code,line.reference);
    if(!byKey.has(key))byKey.set(key,[]);
    byKey.get(key).push(line);
  }
  option.selections??={};
  const fields=[];
  for(const [key,lines] of byKey){
    const choices=availableSpecs(key,library);
    if(!choices.length)continue;
    const initial=lines[0]||option.calculation?.heading||qPreviews.get(option)?.heading;
    const id=initial?.specificationId||initial?.id||choices.find(x=>x.preferred)?.id||'custom';
    const selected=option.selections[key]??={id,text:initial?.specification??initial?.description??''};
    const linked=choices.find(x=>x.id===selected.id);
    const label=key==='SH-17'?'SH-17 · Wall / piling system':key+' · '+(choices[0].group||lines[0]?.description||'Specification');
    const options=Object.fromEntries(choices.map(x=>[x.id,x.id+' · '+x.description]));
    options.custom='Custom specification';
    const change=()=>{
      const chosen=choices.find(x=>x.id===selected.id);
      if(chosen)selected.text=chosen.description;
      for(const line of lines){
        const edit=option.lines[line.code];
        if(!edit)continue;
        if(chosen?.rate!==undefined&&chosen.rate!==''&&edit.mode!=='Cost')edit.rate=chosen.rate;
        else if(linked?.rate!==undefined&&linked.rate!==''&&String(edit.rate)===String(linked.rate))edit.rate='';
      }
      drawQuotes();
    };
    fields.push('<div class="q-spec">'+qField(label,bind(selected,'id',key+' specification',options,change))+
      (linked?'<small>'+esc(linked.source)+(linked.supplyItem?' · '+esc(linked.supplyItem)+' / '+esc(linked.party):'')+'</small><p>'+esc(linked.description)+'</p>':
        qField('Custom wording',bind(selected,'text',key+' custom wording','textarea')))+
      (workbookParents.some(p=>p.activity===key)?'<small>Applies to '+esc(lines.map(x=>x.code).join(', '))+'</small>':'')+'</div>');
  }
  return fields.length?qCard('BOQ descriptions',fields.join('')):'';
}
function workbookSupplyEditor(option,bind){
  option.marks??={};
  const books=new Set(option.rows.map(x=>x.template==='Shoring'?'SH':x.template==='Nailing'?'SN':''));
  for(const key of Object.keys(option.marks))if(option.marks[key].external||option.marks[key].internal)books.add(key.split('-')[0]);
  return ['SH','SN'].filter(book=>books.has(book)).map(book=>{
    const rows=workbookSupplyRows.filter(item=>item.book===book).map(item=>{
      const key=book+'-'+item.row,mark=option.marks[key]??={external:'',internal:'',party:''};
      const external=bind(mark,'external',key+' external',['','✓'],()=>{
        if(mark.external)mark.internal='';else mark.party='';
        drawQuotes();
      });
      const internal=bind(mark,'internal',key+' YAFRA',['','✓'],()=>{
        if(mark.internal){mark.external='';mark.party='';}
        drawQuotes();
      });
      const party=mark.external?bind(mark,'party',key+' party',['','Client','Main contractor']):'—';
      return [key,'<div class="q-wrap">'+esc(item.name)+'</div>',external,internal,party];
    });
    return qCard((book==='SH'?'Shoring':'Soil Nailing')+' · Supply matrix',
      '<p class="card-sub">D numbers refer to the workbook rows. Select ✓ for the responsible side. For external supply choose Client or Main contractor. Blank rows are unassigned. Each option retains its own marks.</p>'+
      qTable(['Row','Supply','Client / main contractor','YAFRA','External party'],rows));
  }).join('');
}
function markedSupplyNames(option){
  return workbookSupplyRows.flatMap(item=>{
    const key=item.book+'-'+item.row,mark=option.marks?.[key];
    return mark?.external||mark?.internal?[key+' · '+item.name]:[];
  });
}
function qPricing(option,bind){
  const rows=option.calculation?.boq||qPreviews.get(option)?.boq;
  if(!rows)return qWarning('Calculate the design first.');
  return quoteDescriptions(option,rows,bind)+qCard('BOQ preparation & pricing',qWarning(option.calculation?.issues.join(' · '))+
    qButtons(qButton('Recalculate','preview'),qButton('Inspect quantities','tab','trace'))+
    '<p class="card-sub">Leave quoted quantity blank to follow design. Choose a single variant for each pricing group. Cost pricing applies overhead, risk, contingency and markup in that order.</p>'+
    rows.map(line=>{
      const edit=option.lines[line.code]??={include:line.include,rateOnly:line.rateOnly,rate:line.rate??'',mode:'Direct',specification:line.specification};
      const field=(key,label,type,after)=>qField(label,bind(edit,key,label,type,after));
      return `<details class="q-detail" ${line.include&&line.rate==null?'open':''}><summary>${esc(line.code)} · ${esc(line.description)} · ${line.design==null?'Manual':qMoney(line.design,4)} ${esc(line.unit)} · ${line.include?qMoney(line.amount):'Excluded'}</summary>
        <p class="card-sub">${esc([line.reference,line.source,line.choice].filter(Boolean).join(' · '))}</p>
        <div class="q-fields">${field('include','Include','checkbox')}${field('rateOnly','Rate only','checkbox')}
        ${field('quantity','Quoted quantity','number')}${field('mode','Pricing',['Direct','Cost'],drawQuotes)}
        ${edit.mode==='Cost'?'':field('rate','Unit rate ETB','number')}${field('reason','Adjustment reason')}</div>
        ${edit.mode==='Cost'?qCostEditor(edit,option,line.code,bind):''}
        ${availableSpecs(line.activity||boqActivityKey(line.code,line.reference),qUI.draft.rules.specifications||quotationSpecifications).length?'':field('specification','Specification','textarea')}</details>`;
    }).join(''));
}
function supplyEditor(option,bind){
  return workbookSupplyEditor(option,bind)+qCard('Additional supply responsibilities',qButtons(qButton('Add supply item','supply'),qButton('Add from catalogs','material'))+
    qTable(['Item','Supplied by',''],option.supply.map((item,i)=>[bind(item,'name','Supply item'),bind(item,'party','Party',['YAFRA','Client','Main contractor']),qButton('Remove','removeSupply',i)])));
}
function qComparison(q){
  const rows=q.options.map((o,i)=>{
    const c=o.calculation;
    return [esc(o.name),...['subtotal','discount','tax','gross','cost','profit'].map(key=>qAmount(c,key)),qButton('View','option',i)];
  });
  return qCard('Option comparison · ETB',qTable(['Option','Subtotal','Discount','VAT','Gross','Base cost','Expected profit',''],rows)+
    '<p class="card-sub">Expected profit is net less resource cost. A dash means direct prices lack a cost breakdown.</p>');
}
function drawQuotes(){
  const root=document.getElementById('estimate-page');
  if(!root)return;
  const bind=qBind(root),q=qUI.draft;
  if(!q){root.innerHTML=qPortfolio(qUI.store);return;}
  const option=qOption(),editable=q.status==='Draft',admin=isSystemAdministrator();
  const accepted=['Accepted','Converted'].includes(q.status)?qUI.store.quotes.find(item=>item.id===q.id).selected:null;
  const review=q.status==='Review'?q.rules.reviewers[q.stage]:null;
  const action=(label,id,primary=false)=>qButton(label,id,'',primary);
  const buttons=[action('Portfolio','back')];
  if(editable){
    buttons.push(action('Save draft','save'),action('Calculate','preview'),action('Submit for review','submit',true));
    if(q.release!==qUI.store.release)buttons.push(action('Use current rules','refresh'));
  }else{
    if(!['Superseded','Accepted','Converted'].includes(q.status))buttons.push(action('New revision','revise'));
    if(review&&(review.role===currentUser.role||currentUser.role==='Superadministrator'))buttons.push(action('Return','return'),action('Approve','approve',true));
    if(admin&&q.status==='Approved')buttons.push(action('Mark issued','issue',true));
    if(admin&&q.status==='Issued')buttons.push(action('Reject','reject'),action('Accept selected option','accept',true));
    if(admin&&q.status==='Accepted'&&accepted===q.selected)buttons.push(action('Convert to project','convert',true));
  }
  const titles={design:'Design inputs',trace:'Calculations',pricing:'BOQ & pricing',supply:'Supply matrix',compare:'Compare',offer:'Quotation',history:'History'};
  const tabs=Object.entries(titles).filter(([k])=>editable||!['design','pricing','supply'].includes(k));
  if(!tabs.some(([k])=>k===qUI.tab))qUI.tab='offer';
  const header=qButtons(...buttons)+qCard(qRev(q)+' · '+q.status+' · Rules '+q.release,
    (review?qWarning(review.stage+' review · '+review.role):'')+
    (editable?'<div class="q-fields">'+qField('Project',bind(q,'name','Project'))+qField('Client',bind(q,'client','Client'))+qField('Option',bind(option,'name','Option'))+'</div>':
      '<p>'+esc(q.name)+' · '+esc(q.client)+'</p>')+
    qButtons(...q.options.map((o,i)=>qButton(o.name+(accepted===i?' · Accepted':''),'option',i,i===q.selected)),editable?action('Duplicate option','duplicate'):'',editable&&q.options.length>1?action('Remove option','removeOption'):'')+
    qButtons(...tabs.map(([key,label])=>qButton(label,'tab',key,key===qUI.tab))))+
    '<div class="modal-note q-stale" '+(qUI.dirty?'':'hidden')+'>Unsaved changes. Recalculate before reviewing totals.</div>';
  const views={
    design:()=>designEditor(option,q.rules,bind),trace:()=>qTrace(option,q.rules),
    pricing:()=>qPricing(option,bind),supply:()=>supplyEditor(option,bind),compare:()=>qComparison(q),
    offer:()=>quotationDocument(q,option),history:()=>qCard('Revision history',qTable(['Date','Account','Role','Action','Note'],q.history.map(h=>[esc(h.at),esc(h.by),esc(h.role),esc(h.action),esc(h.note)])))
  };
  root.innerHTML=header+qWarning(option.problem)+views[qUI.tab]();
}
function qChoose(title,choices,callback){
  if(!choices.length)return toast('No available choices.');
  openModal(title,'<form id="q-picker"><div class="field"><label>'+esc(title)+'</label><select required>'+choices.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('')+'</select></div><div class="modal-footer"><button class="btn btn-primary">Select</button></div></form>');
  document.getElementById('q-picker').onsubmit=event=>{
    event.preventDefault();const i=+event.target.querySelector('select').value;
    closeModal();callback(i);
  };
}
async function quoteAction(action,key){
  const q=qUI.draft,o=q?.options[q.selected],root=document.getElementById('estimate-page');
  const mutate=()=>{
    if(o.calculation)qPreviews.set(o,o.calculation);
    delete o.calculation;delete o.problem;qUI.dirty=true;drawQuotes();
  };
  const open=id=>{qUI.tab='design';return loadQuotationPage(id);};
  if(action==='open')return open(key);
  if(action==='back'){
    if(!qUI.dirty||confirm('Discard unsaved changes?'))return open();
    return;
  }
  if(action==='settings'){await setPage('settings');document.querySelector('[aria-controls="settings-panel-estimating"]').click();return;}
  if(action==='new'){
    if(!qUI.store.release)return toast('Approve calculation rules in Configuration first.');
    openModal('New quotation','<form id="new-estimate" class="form-grid"><div class="field"><label>Project name</label><input name="name" required></div><div class="field"><label>Client</label><input name="client" required></div><div class="modal-footer"><button class="btn btn-primary">Create draft</button></div></form>');
    document.getElementById('new-estimate').onsubmit=async event=>{
      event.preventDefault();
      try{const draft=await estimateApi({action,...Object.fromEntries(new FormData(event.target))});closeModal();await open(draft.id);}
      catch(e){toast(e.message);}
    };
    return;
  }
  if(action==='reports')return quotationAnalytics(root,qUI.store);
  if(action==='ledger')return contractLedger(root,qUI.store);
  if(action==='reconcile')return reconcileExisting(key);
  if(action==='convert')return convertOffer(q);
  if(action==='print'||action==='excel')return exportQuotation(q,o,action);
  if(action==='tab'){qUI.tab=key;drawQuotes();return;}
  if(action==='option'){q.selected=+key;drawQuotes();return;}
  if(action==='preview'){
    const option={rows:o.rows,lines:o.lines,supply:o.supply,marks:o.marks,selections:o.selections,overrides:o.overrides,reason:o.reason};
    const c=await estimateApi({action,id:q.id,option});
    o.calculation=c;delete o.problem;qUI.tab='pricing';drawQuotes();return;
  }
  if(['save','submit','issue','approve','return','accept','reject','revise','refresh'].includes(action)){
    const body={action,id:q.id,version:q.version,selected:q.selected};
    if(['save','submit'].includes(action))Object.assign(body,{name:q.name,client:q.client,options:q.options.map(({calculation,problem,...option})=>option)});
    else if(action!=='issue'){
      body.note=prompt(action+' · Decision, reason or client reference');
      if(!body.note)return;
    }
    const result=await estimateApi(body);
    if(action!=='save')qUI.tab=result.status==='Draft'?'design':'offer';
    await loadQuotationPage(result.id);toast('Quotation saved.');return;
  }
  if(action==='duplicate'){
    const copy=structuredClone(o);let index=q.options.length+1;
    while(q.options.some(x=>x.name==='Option '+index))index++;
    copy.name='Option '+index;q.options.push(copy);
    q.selected=q.options.length-1;qUI.dirty=true;drawQuotes();return;
  }
  if(action==='removeOption'){
    if(confirm('Remove '+o.name+'?')){q.options.splice(q.selected,1);q.selected=0;qUI.dirty=true;drawQuotes();}return;
  }
  if(action==='row')o.rows.push(qRow(q.rules,key,key+' '+(o.rows.length+1)));
  if(action==='copyRow')o.rows.push({...structuredClone(o.rows[key]),mark:o.rows[key].mark+' copy'});
  if(action==='removeRow')o.rows.splice(+key,1);
  if(action==='anchor')o.rows[key].anchors.push(qRow(q.rules,'Anchor','').values);
  if(action==='removeAnchor'){const [i,j]=key.split(':');o.rows[i].anchors.splice(+j,1);}
  if(action==='supply')o.supply.push({name:'',party:'YAFRA'});
  if(action==='removeSupply')o.supply.splice(+key,1);
  if(action==='material'){
    const names=[...new Set([...data.catalogs.materials,...data.catalogs.supplyItems].map(m=>m.name))];
    return qChoose('Supply material',names,i=>{o.supply.push({name:names[i],party:'YAFRA'});mutate();});
  }
  if(action==='override'){
    const rows=qLive(q.rules.parameters).filter(x=>x.code!=='moneyDigits'&&!Object.hasOwn(o.overrides,x.code));
    return qChoose('Override for the entire option',rows.map(x=>x.code+' · '+x.scope+' '+x.value+' '+x.unit),i=>{o.overrides[rows[i].code]=rows[i].value;mutate();});
  }
  if(action==='removeOverride')delete o.overrides[key];
  if(action==='resource')o.lines[key].resources.push({name:'',basis:'Consumption',usage:1,rate:'',waste:0});
  if(action==='productivity'){
    const groups=new Map();
    for(const log of data.mechanicalLogs){
      if(log.legacyImported||!log.checked||!log.productionUnitSnapshot||!(log.operating>0&&log.production>0))continue;
      const type=equipmentById(log.equipmentId)?.equipmentTypeId;
      const k=JSON.stringify([type,log.productionMetricSnapshot,log.productionUnitSnapshot]);
      const rate=catalogRateAt('equipmentTypes',type,today);
      if(!type||!(rate>0)||!equipmentType(type))continue;
      const group=groups.get(k)||{type,rate,output:0,hours:0,unit:log.productionUnitSnapshot,metric:log.productionMetricSnapshot};
      group.hours+=Number(log.operating);group.output+=Number(log.production);groups.set(k,group);
    }
    const list=[...groups.values()];
    return qChoose('Checked production per operating hour',list.map(g=>equipmentType(g.type).name+' · '+g.metric+' '+qMoney(g.output/g.hours,4)+' '+g.unit+'/h'),i=>{
      const g=list[i];
      o.lines[key].resources.push({name:equipmentType(g.type).name,basis:'Productivity',usage:g.output/g.hours,rate:g.rate,waste:0,
        catalog:'equipmentTypes',catalogId:g.type,history:g,copiedAt:today});mutate();
    });
  }
  if(action==='catalog'){
    const list=['manpowerTrades','equipmentTypes','materials'].flatMap(catalog=>
      data.catalogs[catalog].map(x=>({...x,catalog,rate:catalogRateAt(catalog,x.id,today)}))
    ).filter(x=>Number.isFinite(x.rate)&&x.rate>0);
    return qChoose('Copy catalog rate',list.map(x=>x.name+' · '+(x.source||'')+' · '+x.rate),i=>{
      const x=list[i],material=x.catalog==='materials'?x.name:'';
      if(material&&!o.supply.some(s=>s.name===material))o.supply.push({name:material,party:'YAFRA'});
      o.lines[key].resources.push({name:x.name,basis:'Consumption',usage:1,rate:x.rate,waste:0,material,
        catalog:x.catalog,catalogId:x.id,materialKey:material?materialKey(x):'',copiedAt:today});mutate();
    });
  }
  if(action==='removeResource'){const [code,i]=key.split(':');o.lines[code].resources.splice(+i,1);}
  mutate();
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-q-action]');
  if(!button)return;
  button.disabled=true;
  try{
    const {qAction,key}=button.dataset;
    if(button.closest('#estimate-rules'))await rulesAction(qAction,key);
    else await quoteAction(qAction,key);
  }catch(error){
    const root=button.closest('[data-quote-root]');
    if(root){root.querySelector('.q-error')?.remove();root.insertAdjacentHTML('afterbegin','<div class="q-error">'+qWarning(error.message)+'</div>');root.querySelector('.q-error').scrollIntoView({block:'center'});}
    else toast(error.message);
  }finally{button.disabled=false;}
});
