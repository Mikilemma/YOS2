function reconciliationMarkup(vat='',adjustment=0){
  return `<section class="q-zone" data-contract-check><h3 class="form-section-title">Signed amount reconciliation</h3>
    <div class="form-grid">
    <div class="field"><label>Signed amount basis</label><select name="signedBasis"><option>Including VAT</option><option>Excluding VAT</option></select></div>
    <div class="field"><label>Contract VAT %</label><input name="contractVat" type="number" required min="0" max="100" step="any" value="${esc(vat)}"></div>
    <div class="field"><label>Approved adjustment ETB (negative for discount)</label><input name="adjustment" type="number" required step="any" value="${esc(adjustment)}"></div>
    <div class="field"><label>Approval reference</label><input name="reconcileRef"></div>
    <div class="field full"><label>Reason for adjustment, variance or changed terms</label><textarea name="reconcileReason"></textarea></div>
    </div><div class="modal-note" data-contract-result aria-live="polite"></div>
    <label><input name="signedConfirmed" type="checkbox" required> I confirmed the signed amount, VAT basis and differences against the agreement.</label></section>`;
}
function addReconciliation(form){
  form.querySelector('#manual-boq-section').insertAdjacentHTML('afterend',reconciliationMarkup());
  function update(event){
    if(event.target.name!=='signedConfirmed')form.elements.signedConfirmed.checked=false;
    queueMicrotask(()=>{if(form.isConnected)contractComparison(form);});
  }
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  contractComparison(form);
}
function contractRows(form,id){
  return form.contractLines.map((line,i)=>({
    id:id+'-BOQ-'+line.code,itemNo:line.code,workType:line.workType,description:line.description,unit:line.unit,
    designQuantity:line.design,contractQuantity:+form.elements.namedItem('signedQty'+i).value,
    contractRate:+form.elements.namedItem('signedRate'+i).value,rateOnly:line.rateOnly,
    reference:line.reference||line.code,specification:line.specification||'',specificationSource:line.specification?line.specificationSource??line.reference??'':''
  }));
}
function contractComparison(form,boq){
  const result=form.querySelector('[data-contract-result]');
  const fields=new FormData(form),vat=fields.get('contractVat'),basis=fields.get('signedBasis'),adj=+fields.get('adjustment');
  const signed=+fields.get('originalContract');
  if(!boq){
    if(form.acceptedOffer)boq=contractRows(form,'preview');
    else if(!form.querySelector('#quotation-boq-section').hidden)boq=readQuotationBoqRows(form,'preview');
    else boq=String(fields.get('boq')||'').trim().split(/\r?\n/).map(line=>{
      const cols=line.split('|');return {contractQuantity:+cols[4],contractRate:+cols[5]};
    });
  }
  const digits=form.contractDigits??2,scale=10**digits;
  const round=n=>Math.sign(n)*Math.round(Math.abs(n)*scale*(1+Number.EPSILON*2))/scale;
  const subtotal=round(boq.reduce((a,l)=>a+round(l.contractQuantity*l.contractRate),0));
  const net=round(subtotal+adj),gross=round(net+round(net*+vat/100));
  const difference=round(signed-(basis==='Including VAT'?gross:net));
  result.textContent=vat===''||!Number.isFinite(subtotal)?'Complete the BOQ, signed amount and VAT rate to compare.':
    'BOQ '+qMoney(subtotal,digits)+' · Net '+qMoney(net,digits)+' · VAT '+qMoney(round(net*+vat/100),digits)+' · Gross '+qMoney(gross,digits)+' · Signed difference '+qMoney(difference,digits)+' ETB';
  const changed=form.contractLines?.some((line,i)=>boq[i].contractQuantity!==line.quantity||boq[i].contractRate!==line.rate);
  const referenceRequired=Boolean(adj||difference||form.acceptedOffer&&+vat!==form.contractVatRate);
  form.elements.namedItem('reconcileRef').required=referenceRequired;
  form.elements.namedItem('reconcileReason').required=Boolean(changed||referenceRequired);
  return {quote:form.acceptedOffer||null,selected:form.acceptedIndex,basis,vat,adjustment:adj,confirm:fields.has('signedConfirmed'),
    reason:fields.get('reconcileReason').trim(),reference:fields.get('reconcileRef').trim()};
}
function readReconciliation(form,boq){
  const details=contractComparison(form,boq);
  return form.reportValidity()?details:null;
}
function convertOffer(q){
  if(q.selected!==qUI.store.quotes.find(item=>item.id===q.id).selected)return toast('Choose the accepted option before conversion.');
  if(currentUser.role!=='Superadministrator'&&currentUser.role!==data.settings.projectCreatorRole)return toast('Conversion requires the configured project creator.');
  const option=q.options[q.selected],c=option.calculation;
  const rows=c.boq.filter(b=>b.include);
  const types=[...new Set(rows.map(b=>b.workType))];
  if(types.some(t=>!data.catalogs.workTypes.includes(t)))return toast('Add each accepted work type to Configuration first.');
  showProjectForm();
  const form=document.getElementById('project-form'),set=(k,v)=>form.elements.namedItem(k).value=v;
  form.acceptedOffer=q.id;form.acceptedIndex=q.selected;form.contractLines=rows;form.contractDigits=c.settings.moneyDigits;form.contractVatRate=c.settings.vat;
  set('name',q.name);set('client',q.client);set('category',types[0]);
  for(const x of form.elements.namedItem('scope').options)x.selected=types.includes(x.value)&&x.value!==types[0];
  form.querySelector('[name=originalContract]').step='any';
  set('originalContract',c.gross);set('contractVat',c.settings.vat);set('adjustment',-c.discount);
  form.querySelector('#quotation-boq-section').remove();form.querySelector('#manual-boq-section').remove();
  const table=qTable(['Code','Activity','Unit','Design','Offered','Signed quantity','Signed rate'],rows.map((b,i)=>[
    esc(b.code),esc(b.description),esc(b.unit),qMoney(b.design,4),qMoney(b.quantity,4),
    '<input aria-label="Signed quantity" type="number" min="0" step="any" required name="signedQty'+i+'" value="'+b.quantity+'" '+(b.rateOnly?'readonly':'')+'>',
    '<input aria-label="Signed rate" type="number" min="0" step="any" required name="signedRate'+i+'" value="'+b.rate+'">'
  ]));
  const workbookTerms=(c.heading?'<p>'+esc(c.heading.description)+'</p>':'')+
    (c.marks?.length?qTable(['Supply row','Item','Party'],c.marks.map(item=>[esc(item.book+' D'+item.row),esc(item.name),esc(item.party)])):'');
  form.querySelector('[data-contract-check]').insertAdjacentHTML('beforebegin','<div class="q-zone">'+workbookTerms+qWarning(qRev(q)+' · '+option.name+' · Review the signed quantities and rates.')+table+'</div>');
  for(const [prefix,catalog] of [['supply',data.catalogs.supplyItems],['material',data.catalogs.materials]]){
    catalog.forEach((item,i)=>{
      const linked=option.supply.find(x=>x.name===item.name);
      if(linked)['Client','Main contractor','YAFRA'].forEach((party,j)=>form.elements.namedItem(prefix+'_'+i+'_'+j).checked=party===linked.party);
    });
  }
  contractComparison(form);
}
function contractLedger(root,store){
  const rows=data.projects.filter(p=>!p.legacyImported).map(p=>{
    const entry=store.contracts.find(x=>x.project===p.id);
    return [esc(p.name),money(p.originalContract),entry?esc(entry.basis):'Pending',entry?qMoney(entry.net):'—',entry?qMoney(entry.gross):'—',
      entry?qMoney(entry.difference):'—',entry?esc([entry.reason,entry.reference].filter(Boolean).join(' · ')):p.boqRevisions?.length?'Original BOQ review required':qButton('Reconcile','reconcile',p.id)];
  });
  root.innerHTML=qButtons(qButton('Portfolio','back'))+qCard('Signed contract register',qTable(['Project','Signed','Basis','Net','Gross','Difference','Record'],rows));
}
function reconcileExisting(id){
  const p=projectById(id);
  openModal('Reconcile '+p.name,'<form id="q-existing"><input type="hidden" name="originalContract" value="'+p.originalContract+'">'+
    qWarning('Signed amount '+money(p.originalContract)+'. Confirm the current BOQ represents the signed baseline before continuing.')+
    reconciliationMarkup()+'<div class="modal-footer"><button class="btn btn-primary">Record reconciliation</button></div></form>');
  const form=document.getElementById('q-existing');
  form.oninput=event=>{
    if(event&&event.target.name!=='signedConfirmed')form.elements.signedConfirmed.checked=false;
    contractComparison(form,p.boq);
  };
  form.onsubmit=async e=>{
    e.preventDefault();const details=readReconciliation(form,p.boq);if(!details)return;
    try{await estimateApi({action:'reconcile',project:id,details});closeModal();await loadQuotationPage();contractLedger(document.getElementById('estimate-page'),qUI.store);}
    catch(error){toast(error.message);}
  };
  form.oninput();
}
