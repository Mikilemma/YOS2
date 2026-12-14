let activePageSection='';
async function setPage(page) {
  if(currentPage==='quotations'&&qUI.dirty&&!confirm('Leave without saving the quotation draft?'))return;
  if (['audit','users-admin','settings'].includes(page) && currentUser?.accountRole === 'Superadministrator' && currentUser.role !== 'Superadministrator') {
    try {
      await api('/api/workflow-role', { method: 'POST', body: JSON.stringify({ role: '' }) });
      await bootstrap();
      if (currentUser?.role !== 'Superadministrator') return;
      toast('Returned to Superadministrator authority for administration.');
    } catch (error) { toast(error.message); return; }
  }
  if(page==='quotations'&&!canQuote())return toast('Quotation access restricted.');
  if (page === 'audit' && !isSystemAdministrator()) { toast('Audit log review is restricted to authorized management.'); return; }
  if (page === 'users-admin' && !isSystemAdministrator()) { toast('User account management is restricted to authorized management.'); return; }
  if (page === 'settings' && !isSystemAdministrator()) { toast('Operating rules are restricted to authorized management.'); return; }
  if (page === 'indirect-costs' && !canViewCostAnalysis()) { toast('Actual cost records are restricted to authorized project management and Finance.'); return; }
  if(page!==currentPage) activePageSection='';
  currentPage = page;
  window.scrollTo(0, 0);
  document.querySelectorAll('.nav-item').forEach(node => node.classList.toggle('active', node.dataset.page === page));
  const label = document.querySelector(`.nav-item[data-page="${page}"] span:nth-child(2)`)?.textContent || 'Overview';
  document.getElementById('breadcrumb-current').textContent = label;
  document.getElementById('sidebar').classList.remove('open');
  render();
}
function updateNavCounts() {
  document.getElementById('nav-project-count').textContent = String(data.projects.length).padStart(2, '0');
  const pending = data.requests.filter(r => !['Processing', 'Completed', 'Rejected'].includes(r.status)).length;
  document.getElementById('nav-request-count').textContent = String(pending).padStart(2, '0');
  document.querySelector('[data-page="quotations"]').hidden=!canQuote();
  const auditNav = document.querySelector('.nav-item[data-page="audit"]');
  if (auditNav) auditNav.hidden = !canOpenAdministration();
  const usersNav = document.querySelector('.nav-item[data-page="users-admin"]');
  if (usersNav) usersNav.hidden = !canOpenAdministration();
  const settingsNav=document.querySelector('.nav-item[data-page="settings"]');if(settingsNav)settingsNav.hidden=!canOpenAdministration();
  const adminLabel=document.getElementById('admin-nav-label');if(adminLabel)adminLabel.hidden=!canOpenAdministration();
  const indirectNav=document.querySelector('.nav-item[data-page="indirect-costs"]');if(indirectNav)indirectNav.hidden=!canViewCostAnalysis();
}
function statusClass(status) {
  if (/active|checked|completed/i.test(status)) return 'active';
  if (/pending|awaiting|returned|review/i.test(status)) return 'pending';
  if (/rejected|delayed/i.test(status)) return 'delayed';
  if (/processing|mobilizing/i.test(status)) return 'processing';
  return 'neutral';
}
function purchaseRoute(request) { return (data.settings.approvalRules||[]).filter(x=>x.wing===request.wing&&x.categoryCode===request.categoryCode&&((x.basis==='amount'&&Number(request.price)>=Number(x.minimum)&&(x.maximum==null||Number(request.price)<Number(x.maximum)))||(x.basis==='significance'&&x.significance===request.significance))).sort((a,b)=>Number(a.sequence)-Number(b.sequence)); }
function purchaseStepApprover(request){const step=purchaseRoute(request)[Number(request.purchaseStep||0)],requesterRole=users.find(u=>u.id===request.requesterId)?.role;if(!step)return null;if(step.approverUserId){if(step.approverUserId===request.requesterId)return step.substituteRole?{role:step.substituteRole}:null;const user=users.find(item=>item.id===step.approverUserId&&item.active!==false);return user?{userId:user.id,role:user.role,name:user.name}:step.substituteRole?{role:step.substituteRole}:null;}const role=step.role===requesterRole?step.substituteRole:step.role;return role?{role}:null;}function purchaseStepMatches(request,user=currentUser){const approver=purchaseStepApprover(request);if(user?.role==='Superadministrator')return Boolean(purchaseRoute(request)[Number(request.purchaseStep||0)]);return Boolean(approver&&request.requesterId!==user?.id&&(approver.userId?approver.userId===user?.id:approver.role===user?.role));}function requiredPurchaseRole(request){return purchaseStepApprover(request)?.role||'';}function purchaseStepLabel(request){const approver=purchaseStepApprover(request);return approver?.name||approver?.role||'';}
function statusTag(status) { return `<span class="status ${statusClass(status)}">${esc(status)}</span>`; }
function pageHead(eyebrow, title, sub, actions = '') { return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="heading-sub">${sub}</p></div><div class="heading-actions">${actions}</div></div>`; }
function projectMark(project, i = 0) { const colors = ['lime', 'blue', 'sand']; const labels = project.name.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase(); return `<span class="project-badge ${project.color || colors[i % colors.length]}">${esc(labels)}</span>`; }
function mechanicalRequestEquipmentOptions(projectId){const ids=new Set((data.requests||[]).filter(request=>request.categoryCode==='CV-EQ'&&request.projectId===projectId&&request.equipmentAllocation?.mobilizationStatus==='Mobilized'&&['Processing','Completed'].includes(request.status)).map(request=>request.equipmentAllocation.equipmentId));return (data.equipment||[]).filter(asset=>asset.projectId===projectId&&!asset.legacyImported&&ids.has(asset.id)).map(asset=>`<option value="${esc(asset.id)}">${esc(asset.name)} / ${esc(data.catalogs.equipmentTypes.find(type=>type.id===asset.equipmentTypeId)?.name||'Equipment')}</option>`).join('');} function civilBoqOptions(projectId){const project=projectById(projectId),items=(project?.boq||[]).map(source=>boqTermsAt(project,source.id,today)).filter(Boolean);return items.length?items.map(line=>`<option value="${esc(line.id)}">${esc([line.itemNo,line.description].filter(Boolean).join(' / '))}</option>`).join(''):'<option value="">Register a BOQ line first</option>';}function civilBoqDesignSummary(projectId,lineId){const line=boqTermsAt(projectById(projectId),lineId,today);return line?`Design quantity: ${line.designQuantity==null?'Not provided':Number(line.designQuantity).toFixed(3)} | Approved / revised: ${Number(line.contractQuantity).toFixed(3)} ${esc(line.unit||'')}`:'No BOQ line selected.';}function hoursBetween(start,end,breakHours=0) { if(!start||!end)return 0;const [sh,sm]=start.split(':').map(Number),[eh,em]=end.split(':').map(Number);let minutes=eh*60+em-(sh*60+sm);if(minutes<0)minutes+=1440;return Math.max(0,minutes/60-Number(breakHours||0)); }
function requestNotificationItems(){if(!currentUser)return [];const role=currentUser.role,now=Date.now(),day=86400000,items=[];for(const request of data.requests||[]){const project=projectById(request.projectId);let assigned=false;if(request.status==='Pending project review')assigned=role==='Superadministrator'||role==='Project Coordinator'||role==='Project Manager'&&assignedProject(request.projectId);else if(['Pending Mechanical allocation','Pending mobilization'].includes(request.status))assigned=role==='Superadministrator'||role==='Mechanical Manager';else if(request.status==='Awaiting supply pricing')assigned=role==='Superadministrator'||role==='Supply Officer';else if(request.status==='Pending purchase approval'){const route=purchaseRoute(request);assigned=route.length?purchaseStepMatches(request,currentUser):isSystemAdministrator({role});}if(assigned){const transition=[...(request.history||[])].reverse().find(entry=>Number.isFinite(Date.parse(entry.at||''))),created=transition?Date.parse(transition.at):NaN,aged=Number.isFinite(created)&&now-created>=day;items.push({id:`action:${request.id}`,requestId:request.id,title:request.status==='Pending purchase approval'&&!purchaseRoute(request).length?'Purchase approval route needs configuration':aged?'Pending over 24 hours':'Awaiting your action',detail:`${request.title} · ${request.status}${project?` · ${project.name}`:''}`,at:Number.isFinite(created)?created:now,kind:aged?'warning':'action'});const escalation=Number(data.settings.pendingAlertHours);if(Number.isFinite(created)&&Number.isInteger(escalation)&&escalation>24&&now-created>=escalation*3600000)items.push({id:"escalation:"+request.id,requestId:request.id,title:"Configured pending interval exceeded",detail:request.title+" · pending for "+Math.floor((now-created)/3600000)+" hours",at:created+escalation*3600000,kind:"warning"});}if(request.requesterId===currentUser.id){const event=(request.history||[]).at(-1);if(event&&(!event.by||event.by===currentUser.id||!Number.isFinite(Date.parse(event.at||''))||now-Date.parse(event.at)>=7*day||!/return|reject|approv|supply price|completed|processing/i.test(event.action||'')))continue;if(event)items.push({id:`event:${request.id}:${event.version||event.at}`,requestId:request.id,title:event.action||'Request updated',detail:`${request.title}${event.remark?` · ${event.remark}`:''}`,at:Date.parse(event.at),kind:'update'});}}
const visibleProjectIds=new Set((data.projects||[]).map(project=>project.id));for(const movement of data.materialMovements||[]){if(Number(movement.shortage||0)<=0||!visibleProjectIds.has(movement.projectId))continue;if(!['Supply Officer','Project Coordinator','Project Manager','Technical Director','General Manager'].includes(role))continue;const project=projectById(movement.projectId),date=Date.parse(`${movement.date}T12:00:00`);if(Number.isFinite(date)&&now-date>7*day)continue;const material=materialByKey(movement.materialKey);items.push({id:`shortage:${movement.id}`,requestId:null,title:'Material shortage reported',detail:`${material?.name||movement.materialKey} · ${movement.shortage} ${material?.unit||''}${project?` · ${project.name}`:''}${movement.shortageEffect?` · ${movement.shortageEffect}`:''}`,at:Number.isFinite(date)?date:now,kind:'warning'});}if(['Mechanical Manager','Technical Director','General Manager'].includes(role))for(const asset of data.equipment||[]){const terms=asset.rentalTerms;if(asset.ownership==='Rented'&&terms?.endDate&&terms.endDate<today)items.push({id:'rental-expiry:'+asset.id,requestId:null,title:'Rental period has expired',detail:asset.id+' ? hire ended '+terms.endDate+'; update the hire terms before recording additional hours.',at:Date.parse(terms.endDate+'T12:00:00'),kind:'warning'});}return items.sort((a,b)=>b.at-a.at).slice(0,50);}function updateRequestNotificationBadge(){const button=document.getElementById('notification-button');if(!button)return;const count=requestNotificationItems().length,badge=button.querySelector('i');button.setAttribute('aria-label',count?'Request alerts, '+count+' items':'Request alerts');if(badge){badge.textContent=count>99?'99+':count?String(count):'';badge.hidden=count===0;}}function render() {
  updateNavCounts();
  updateRequestNotificationBadge();
  const root = document.getElementById('view');
  const views = { quotations: quotationPage, overview: dashboardPage, projects: projectsPage, requests: requestsPage, 'civil-log': civilLogPage, 'field-records': fieldRecordsPage, equipment: equipmentPage, 'mechanical-log': mechanicalLogPage, maintenance: maintenancePage, 'site-events': siteEventReportPage, reports: reportsPage, 'indirect-costs': indirectCostsPage, 'production-standards': productionStandardsPage, audit: auditPage, 'users-admin': usersAdminPage, settings: settingsPage };
  root.innerHTML = (views[currentPage] || dashboardPage)();
  enhanceUnitInputs(root);
  if(currentPage==='quotations') loadQuotationPage();
  if (currentPage === 'reports') organizeReportsPage(root);
  if (currentPage === 'settings') organizeSettingsPage(root);
  if (currentPage === 'mechanical-log') refreshMechanicalProductionContext();
  if (currentPage === 'audit' && !auditLoaded) loadAuditEntries();
  if (currentPage === 'users-admin') {
    organizeAccountsPage(root);
    const roleSelect = root.querySelector('#managed-user-create [name="role"]');
    if (roleSelect) { roleSelect.disabled = true; roleSelect.innerHTML = '<option value="">Loading permitted roles...</option>'; }
    loadManagedUsers();
  }
}
