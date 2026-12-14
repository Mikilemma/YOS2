const quotationWorkTypes = ['Piling', 'Shoring', 'Soil Nailing', 'Micro Piling', 'Other'];

function availableQuotationWorkTypes(form) {
  const category = form.elements.category.value;
  const scope = [...form.elements.scope.selectedOptions].map(option => option.value);
  return quotationWorkTypes.filter(type => type === category || scope.includes(type));
}

function quotationBoqRow() {
  return `<div class="card content-card quotation-boq-row" style="margin-top:12px">
    <div class="card-header"><h3 class="card-title">BOQ activity</h3><button type="button" class="btn btn-outline btn-sm" data-action="remove-quotation-boq-line">Remove</button></div>
    <div class="form-grid">
      <div class="field"><label>Work type</label><select name="workType" required></select></div>
      <div class="field"><label>From quotation BOQ</label><select name="boqTemplate" required></select></div>
      <div class="field"><label>Item number</label><input name="itemNo" maxlength="40" required></div>
      <div class="field"><label>Unit</label><input name="unit" maxlength="24" required></div>
      <div class="field full"><label>Description</label><textarea name="description" maxlength="500" required></textarea></div>
      <div class="field"><label>Design quantity (if known)</label><input name="designQuantity" type="number" min="0" step="any"></div>
      <div class="field"><label>Contract quantity</label><input name="quantity" type="number" min="0" step="any" required></div>
      <div class="field"><label>Contract rate (ETB)</label><input name="rate" type="number" min="0" step="any" required></div>
      <div class="field"><label>Activity specification</label><select name="specificationChoice"></select></div>
      <div class="field full"><label>Specification for this BOQ line</label><textarea name="specification" maxlength="2000" placeholder="Select a workbook specification or enter the signed project specification"></textarea></div>
      <div class="field"><label>Drawing / specification reference</label><input name="reference" maxlength="300"></div>
      <div class="field"><label><input name="rateOnly" type="checkbox"> Rate only (zero contract quantity)</label></div>
    </div>
  </div>`;
}

function clearQuotationBoqRow(row) {
  for (const name of ['itemNo', 'description', 'unit', 'quantity', 'rate', 'reference', 'designQuantity', 'specification']) row.querySelector(`[name="${name}"]`).value = '';
  row.querySelector('[name="specificationChoice"]').value = '';
  row.querySelector('[name="rateOnly"]').checked = false;
  row.querySelector('[name="quantity"]').readOnly = false;
}

function quotationTemplateOptions(workType) {
  return '<option value="">Select a quoted activity</option>' + quotationBoqTemplates.filter(item => item.workType === workType).map(item => {
    const label = item.description.length > 70 ? item.description.slice(0, 67) + '…' : item.description;
    return `<option value="${esc(item.itemNo)}">${esc(item.group)} · ${esc(label)} (${esc(item.unit)}, row ${item.row})</option>`;
  }).join('') + '<option value="custom">Other activity in the signed BOQ</option>';
}

function quotationSpecificationOptions(activity,selected=''){
  const options=availableSpecs(activity);
  return '<option value="">No specification selected</option>'+options.map(item=>
    `<option value="${esc(item.id)}"${selected===item.id?' selected':''}>${esc(item.id)} · ${esc(item.description)}</option>`
  ).join('')+'<option value="custom"'+(selected==='custom'?' selected':'')+'>Custom signed specification</option>';
}

function rowActivity(row){
  const get=name=>row.querySelector('[name="'+name+'"]')?.value||'';
  return boqActivityKey(get('boqTemplate')||get('itemNo'),get('reference'));
}
function rowSpec(row){
  const choice=row.querySelector('[name="specificationChoice"]').value;
  return availableSpecs(rowActivity(row)).find(spec=>spec.id===choice);
}
function applyQuotationSpecification(row){
  const spec=rowSpec(row),key=rowActivity(row);
  const choice=row.querySelector('[name="specificationChoice"]').value;
  if(spec||!choice)row.querySelector('[name="specification"]').value=spec?.description||'';
  if(spec&&!workbookParents.some(p=>p.activity===key)){
    row.querySelector('[name="description"]').value=spec.description;
  }
  if(row.classList?.contains('boq-amendment-row'))row.querySelector('small').textContent=spec?.source||'';
}
function quotationSpecificationSource(spec){return spec.source;}

function refreshQuotationBoqRow(row, allowedTypes, preserve = true) {
  const typeSelect = row.querySelector('[name="workType"]');
  const templateSelect = row.querySelector('[name="boqTemplate"]');
  const specificationSelect = row.querySelector('[name="specificationChoice"]');
  const previousType = preserve ? typeSelect.value : '';
  const previousTemplate = preserve ? templateSelect.value : '';
  const previousSpecification = preserve ? specificationSelect.value : '';
  typeSelect.innerHTML = allowedTypes.map(type => `<option value="${esc(type)}">${esc(type)}</option>`).join('');
  if (allowedTypes.includes(previousType)) typeSelect.value = previousType;
  templateSelect.innerHTML = quotationTemplateOptions(typeSelect.value);
  specificationSelect.innerHTML = quotationSpecificationOptions(boqActivityKey(previousTemplate));
  const templatePreserved = [...templateSelect.options].some(option => option.value === previousTemplate);
  if (templatePreserved) templateSelect.value = previousTemplate;
  else clearQuotationBoqRow(row);
  if (templatePreserved && [...specificationSelect.options].some(option => option.value === previousSpecification)) specificationSelect.value = previousSpecification;
  else { specificationSelect.value = ''; row.querySelector('[name="specification"]').value = ''; }
}

function applyQuotationBoqTemplate(row) {
  const template = quotationBoqTemplates.find(item => item.itemNo === row.querySelector('[name="boqTemplate"]').value && item.workType === row.querySelector('[name="workType"]').value);
  clearQuotationBoqRow(row);
  const choice=row.querySelector('[name="specificationChoice"]');
  const key=boqActivityKey(template?.itemNo);
  choice.innerHTML=quotationSpecificationOptions(key);
  if (!template) return;
  row.querySelector('[name="itemNo"]').value = template.itemNo;
  row.querySelector('[name="description"]').value = /^[abc]\)/.test(template.description) ? `${template.group}: ${template.description}` : template.description;
  row.querySelector('[name="unit"]').value = template.unit;
  row.querySelector('[name="quantity"]').value = template.rateOnly ? '0' : template.defaultQuantity ?? '';
  row.querySelector('[name="rateOnly"]').checked = template.rateOnly;
  row.querySelector('[name="quantity"]').readOnly = template.rateOnly;
  row.querySelector('[name="reference"]').value = `${template.sheet}!B${template.row}`;
  const preferred=availableSpecs(key).find(x=>x.preferred);
  if(preferred){
    choice.value=preferred.id;
    applyQuotationSpecification(row);
  }
}

function syncProjectBoqMode(form) {
  const types = availableQuotationWorkTypes(form);
  const section = form.querySelector('#quotation-boq-section');
  const manual = form.querySelector('#manual-boq-section');
  section.hidden = !types.length;
  manual.hidden = Boolean(types.length);
  section.querySelectorAll('input, select, textarea').forEach(field => { field.disabled = !types.length; });
  manual.querySelector('textarea').disabled = Boolean(types.length);
  if (types.length) section.querySelectorAll('.quotation-boq-row').forEach(row => refreshQuotationBoqRow(row, types));
}

function readQuotationBoqRows(form, projectId) {
  return [...form.querySelectorAll('.quotation-boq-row')].map(row => {
    const value = name => row.querySelector(`[name="${name}"]`).value.trim();
    const itemNo = value('itemNo');
    const designText = value('designQuantity');
    const specification = value('specification');
    const chosen = availableSpecs(rowActivity(row)).find(item => item.id === value('specificationChoice') && item.description === specification);
    const specificationSource = chosen ? quotationSpecificationSource(chosen) : '';
    return {
      id: `${projectId}-BOQ-${itemNo}`, itemNo, workType: value('workType'),
      description: value('description'), unit: value('unit'),
      designQuantity: designText === '' ? null : Number(designText),
      contractQuantity: Number(value('quantity')), contractRate: Number(value('rate')),
      rateOnly: row.querySelector('[name="rateOnly"]').checked, reference: value('reference'),
      ...(specification ? {specification, specificationSource} : {})
    };
  });
}

function projectBoqAmendmentRow(line = null) {
  const workType = line?.workType || '';
  const specification = line?.specification || '';
  const key=boqActivityKey(line?.itemNo,line?.reference);
  const chosen=availableSpecs(key).find(item=>item.description===specification&&item.source===line?.specificationSource);
  const specificationChoice = chosen?.id || (specification ? 'custom' : '');
  const specOptions=quotationSpecificationOptions(key,specificationChoice);
  return `<tr class="boq-amendment-row" data-line-id="${esc(line?.id || '')}">
    <td><input name="itemNo" maxlength="40" value="${esc(line?.itemNo || '')}" required></td>
    <td><select name="workType" required><option value="">Select type</option>${data.catalogs.workTypes.map(type => `<option value="${esc(type)}"${type === workType ? ' selected' : ''}>${esc(type)}</option>`).join('')}</select></td>
    <td><textarea name="description" maxlength="500" required>${esc(line?.description || '')}</textarea></td>
    <td><select name="specificationChoice">${specOptions}</select><textarea name="specification" maxlength="2000" placeholder="Select or enter a specification">${esc(specification)}</textarea><small>${esc(line?.specificationSource || '')}</small></td>
    <td><input name="unit" maxlength="24" value="${esc(line?.unit || '')}" required></td>
    <td><input name="designQuantity" type="number" min="0" step="any" value="${line?.designQuantity ?? ''}"></td>
    <td><input name="quantity" type="number" min="0" step="any" value="${line?.contractQuantity ?? ''}" required></td>
    <td><input name="rate" type="number" min="0" step="any" value="${line?.contractRate ?? ''}" required></td>
    <td><input name="rateOnly" type="checkbox"${line?.rateOnly ? ' checked' : ''}></td>
    <td><input name="reference" maxlength="300" value="${esc(line?.reference || '')}"></td>
  </tr>`;
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  const form = button?.closest('#project-form');
  if (!form) return;
  if (button.dataset.action === 'add-quotation-boq-line') {
    const container = form.querySelector('#quotation-boq-rows');
    container.insertAdjacentHTML('beforeend', quotationBoqRow());
    refreshQuotationBoqRow(container.lastElementChild, availableQuotationWorkTypes(form));
  }
  if (button.dataset.action === 'remove-quotation-boq-line') {
    const rows = form.querySelectorAll('.quotation-boq-row');
    if (rows.length > 1) button.closest('.quotation-boq-row').remove();
    else toast('A project needs at least one BOQ activity.');
  }
});

document.addEventListener('change', event => {
  const amendmentRow = event.target.closest('.boq-amendment-row');
  if (amendmentRow) {
    if (['workType','itemNo','reference'].includes(event.target.name)) {
      amendmentRow.querySelector('[name="specificationChoice"]').innerHTML=quotationSpecificationOptions(rowActivity(amendmentRow));
      amendmentRow.querySelector('[name="specification"]').value='';
      amendmentRow.querySelector('small').textContent='';
    }
    if (event.target.name === 'specificationChoice') applyQuotationSpecification(amendmentRow);
    return;
  }
  const form = event.target.closest('#project-form');
  if (!form || form.acceptedOffer) return;
  if (['category', 'scope'].includes(event.target.name)) syncProjectBoqMode(form);
  if (event.target.name === 'workType') refreshQuotationBoqRow(event.target.closest('.quotation-boq-row'), availableQuotationWorkTypes(form));
  if (event.target.name === 'boqTemplate') applyQuotationBoqTemplate(event.target.closest('.quotation-boq-row'));
  if (event.target.name === 'specificationChoice') applyQuotationSpecification(event.target.closest('.quotation-boq-row'));
  if (event.target.name === 'rateOnly') {
    const quantity = event.target.closest('.quotation-boq-row').querySelector('[name="quantity"]');
    quantity.readOnly = event.target.checked;
    if (event.target.checked) quantity.value = '0';
  }
});

document.addEventListener('input', event => {
  if (event.target.name !== 'specification') return;
  const row = event.target.closest('.quotation-boq-row, .boq-amendment-row');
  if (!row) return;
  const choice = row.querySelector('[name="specificationChoice"]');
  const selected=rowSpec(row);
  if(!selected||selected.description!==event.target.value){
    choice.value='custom';
    const source=row.querySelector('small');if(source)source.textContent='';
  }
});
