function projectMatrixRevisionHistory(project) {
  const labels = {responsibilityMatrix:'Responsibilities', supplyMatrix:'Supply', materialSupplyMatrix:'Materials'};
  const rows = [...(project.contractRevisions || [])].reverse().map(revision => {
    const change = data.addenda.find(item => item.id === revision.approvedChangeId);
    const fields = Object.keys(revision.after || {}).map(key => labels[key] || key);
    return `<tr><td>${esc(revision.revisionNo)}</td><td>${esc(change?.number || revision.approvedChangeId)}</td>
      <td>${esc(new Date(revision.at).toLocaleString())}</td><td>${esc(userName(revision.by))}</td>
      <td>${esc(fields.join(', '))}</td><td>${esc(revision.reason)}</td></tr>`;
  });
  return `<div class="form-section-title">Matrix revisions</div><div class="table-wrap"><table class="data-table">
    <thead><tr><th>Revision</th><th>Addendum</th><th>When</th><th>By</th><th>Changed</th><th>Reason</th></tr></thead>
    <tbody>${rows.join('') || '<tr><td colspan="6">No matrix revisions recorded.</td></tr>'}</tbody></table></div>`;
}

function projectEditFooter(project) {
  return `<div class="field full"><label>Reason for change</label><textarea name="reason" required maxlength="1000"></textarea></div>
    <div class="modal-footer"><button type="button" class="btn btn-outline" data-action="open-project" data-id="${esc(project.id)}">Cancel</button>
    <button class="btn btn-primary" type="submit">Save changes</button></div>`;
}

function showProjectCorrectionForm(id) {
  const p = projectById(id);
  if (!p || p.legacyImported || ![data.settings.projectCreatorRole,'Superadministrator'].includes(currentUser?.role)) {
    toast('Only the project administrator can correct a verified project.');
    return;
  }
  const input = (key,label,max,optional=false) => `<div class="field"><label for="edit-${key}">${label}</label>
    <input id="edit-${key}" name="${key}" maxlength="${max}" value="${esc(p[key] ?? '')}" ${optional?'':'required'}></div>`;
  function select(key,label,options,multiple=false) {
    const selected = multiple ? p[key] || [] : [p[key]];
    return `<div class="field"><label for="edit-${key}">${label}</label>
      <select id="edit-${key}" name="${key}" ${multiple?'multiple':'required'}>
      ${multiple?'':'<option value="">Select…</option>'}
      ${options.map(([value,text])=>`<option value="${esc(value)}" ${selected.includes(value)?'selected':''}>${esc(text)}</option>`).join('')}</select></div>`;
  }
  const staff = role => users.filter(u=>u.role===role && u.active!==false).map(u=>[u.id,u.name]);
  const types = data.catalogs.workTypes.map(name=>[name,name]);
  openModal('Edit project details', `<form id="project-correction-form">
    <input type="hidden" name="projectId" value="${esc(id)}">
    <div class="form-grid">
      ${input('name','Project name',150)}${input('siteName','Site name',120)}
      ${input('site','Location',200)}${input('googleMaps','Google Maps link',300,true)}
      ${input('client','Client',150)}${input('contractor','Main contractor',150)}
      ${input('consultant','Consultant',150)}${input('foreman','Foreman',120,true)}
      ${select('projectManagerId','Project manager',staff('Project Manager'))}
      ${select('siteEngineerId','Site engineer',staff('Site Engineer'))}
      ${select('category','Category',types)}${select('scope','Scope',types,true)}
      ${input('paymentTerms','Payment terms',1000,true)}${input('paymentNote','Payment note',1000,true)}
    </div>${projectEditFooter(p)}</form>`);
}

function showProjectMatrixAmendmentForm(id) {
  const p = projectById(id);
  if (!p || p.legacyImported || ![data.settings.contractChangeApproverRole,'Superadministrator'].includes(currentUser?.role)) {
    toast('Only the contract change approver can amend a verified project.');
    return;
  }
  const changes = contractChangeRows(data.addenda,id).filter(item=>item.status==='Approved');
  if (!changes.length) return toast('Record an approved addendum before amending project matrices.');
  openModal('Amend project matrices', `<form id="project-matrix-amendment-form" data-project-id="${esc(id)}">
    <div class="field"><label>Approved addendum</label><select name="approvedChangeId" required>
      <option value="">Select addendum</option>
      ${changes.map(item=>`<option value="${esc(item.id)}">${esc(item.number)} · ${esc(item.approvalReference)}</option>`).join('')}</select></div>
    <div class="form-section-title">Responsibilities</div>${responsibilityMatrixForm()}
    <div class="form-section-title">Supply</div>${supplyMatrixForm()}
    <div class="form-section-title">Materials</div>${materialSupplyMatrixForm()}
    ${projectEditFooter(p)}</form>`);
  const form = document.getElementById('project-matrix-amendment-form');
  // Registration uses numbered columns. The amendment endpoint uses party names.
  function populate(prefix,catalog,rows,noteKey) {
    catalog.forEach((item,i)=>{
      const row = (rows || []).find(r=>prefix==='material'
        ? r.materialKey===materialKey(item) : r.group===item.group && r.item===item.name);
      ['client','mainContractor','yafra'].forEach((party,j)=>{
        const control = form.elements.namedItem(prefix+'_'+i+'_'+j);
        control.name = prefix+'_'+i+'_'+party;
        if (control.type==='checkbox') control.checked=Boolean(row?.[party]);
        else control.value=row?.[party] || '';
      });
      if (noteKey) form.elements.namedItem(prefix+'Note_'+i).value=row?.[noteKey] || '';
    });
  }
  populate('resp',data.catalogs.responsibilityItems,p.responsibilityMatrix,'note');
  populate('supply',data.catalogs.supplyItems,p.supplyMatrix,'specification');
  populate('material',data.catalogs.materials,p.materialSupplyMatrix);
}
