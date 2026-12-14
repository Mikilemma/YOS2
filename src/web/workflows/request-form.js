function showRequestForm() {
  const wing = currentUser?.role === 'Mechanical Manager' ? 'Mechanical' : 'Civil';
  if (!['Site Engineer', 'Mechanical Manager', 'Superadministrator'].includes(currentUser?.role)) {
    toast('Only a Site Engineer or Mechanical Manager can submit a request.');
    return;
  }
  const categories = (data.catalogs.requestCategories || []).filter(item => currentUser?.role === 'Superadministrator' || item.wing === wing);
  const projects = (data.projects || []).filter(project => project.status === 'Active' && !project.legacyImported && (wing === 'Mechanical' || assignedProject(project.id)));
  if (!categories.length) { toast(`No ${wing} request categories are configured.`); return; }
  const selectedCategory = categories[0];
  const projectOptions = projects.map(project => `<option value="${esc(project.id)}">${esc(project.name)} · ${esc(project.siteName || project.site || '')}</option>`).join('');
  const allowUnlinked = categories.some(item => ['CV-AD', 'MC-WS'].includes(item.id));
  const body = `<form id="request-form" class="form-grid">
    <div class="field"><label for="request-category">Request category</label><select id="request-category" name="categoryCode" required>${categories.map(item => `<option value="${esc(item.id)}">${currentUser?.role==='Superadministrator'?esc(item.wing)+' · ':''}${esc(item.name)}</option>`).join('')}</select></div>
    <div class="field"><label for="request-project">Project</label><select id="request-project" name="projectId" required><option value="">Select project</option>${projectOptions}${allowUnlinked ? '<option value="">Unlinked (Administrative or Workshop Material only)</option>' : ''}</select></div>
    <div class="field full"><label for="request-title">Request summary</label><input id="request-title" name="title" maxlength="180" required placeholder="Describe what the site needs"></div>
    <div class="field"><label for="request-priority">Priority</label><select id="request-priority" name="priority" required><option>Normal</option><option>Urgent</option></select></div>
    <div class="field"><label for="request-required-date">Required date</label><input id="request-required-date" name="requiredDate" type="date" min="${minRequiredDate}" required></div>
    <div class="field"><label for="request-work-location">Work location / route</label><input id="request-work-location" name="workLocation" maxlength="160" required placeholder="Site area, route or work front"></div>
    <div class="field"><label for="request-significance">Significance</label><input id="request-significance" name="significance" maxlength="100" required placeholder="Use the configured approval-matrix label"></div>
    <div class="field full"><label for="request-supply-item">Project supply matrix item</label><select id="request-supply-item" name="supplyItem"><option value="">Select item from project matrix</option><option value="__other__">Other item (explain below)</option></select><small class="field-hint">Required for categories configured to use project supply matrix items.</small></div>
    <div class="field full"><label for="request-shortfall">Supply shortfall / other-item reason</label><textarea id="request-shortfall" name="supplyShortfallReason" maxlength="1000" placeholder="Required when the selected matrix item is client/main-contractor supplied or when choosing Other"></textarea></div>
    <div class="field full"><label for="request-boq">BOQ activity reference</label><select id="request-boq" name="boqLineId">${requestBudgetLineOptions(projects[0]?.id || '')}</select><div id="request-budget-summary"></div></div>
    <div class="form-section full"><div class="form-section-title">Requested items</div><datalist id="request-item-catalog">${requestCatalogOptions()}</datalist><div id="request-lines">${requestLineRow(0)}</div><button type="button" class="btn btn-outline btn-sm" data-action="add-request-line">Add item line</button><p class="field-hint" id="request-estimate-total">Estimated request total: ETB 0.00</p></div>
    <div id="equipment-request-fields" class="form-section full" hidden><div class="form-section-title">Equipment and crew</div><div class="form-grid"><div class="field"><label>Equipment type</label><select name="equipmentRequestType">${(data.catalogs.equipmentTypes || []).map(item => `<option value="${esc(item.id)}">${esc(item.name)}</option>`).join('')}</select></div><div class="field"><label>Crew required</label><input name="equipmentCrew" maxlength="240"></div><div class="field"><label>Equipment work location</label><input name="equipmentWorkLocation" maxlength="160"></div><div class="field"><label>Needed from</label><input name="equipmentNeededFrom" type="date" min="${today}"></div><div class="field"><label>Needed through</label><input name="equipmentNeededThrough" type="date" min="${today}"></div></div></div>
    <div id="mechanical-equipment-request-fields" class="field full" hidden><label>Mobilized project equipment</label><select name="mechanicalEquipmentId"><option value="">Select mobilized equipment</option></select></div>
    <div class="field full"><label for="request-justification">Justification and required service details</label><textarea id="request-justification" name="justification" maxlength="2000" required placeholder="Explain the need and relevant transport or service details"></textarea></div>
    <div class="modal-footer full"><button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Submit for project review</button></div>
  </form>`;
  openModal('New request', body);
  const form = document.getElementById('request-form');
  if (!form) return;
  form.elements.categoryCode.value = selectedCategory.id;
  if (projects[0]) form.elements.projectId.value = projects[0].id;
  const supply = form.elements.supplyItem;
  supply.innerHTML = '<option value="">Select item from project matrix</option>' + (projects[0]?.supplyMatrix || []).map(item => `<option value="${esc(item.item)}">${esc(item.item)}${item.client ? ' · Client' : ''}${item.mainContractor ? ' · Main contractor' : ''}</option>`).join('') + '<option value="__other__">Other item (explain below)</option>';
  const boq = form.elements.boqLineId;
  if (projects[0]) boq.innerHTML = requestBudgetLineOptions(projects[0].id);
  refreshRequestEstimate(form);
  form.elements.categoryCode.dispatchEvent(new Event('change', { bubbles: true }));
}
