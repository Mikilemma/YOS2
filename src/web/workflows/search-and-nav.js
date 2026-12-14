document.addEventListener('input',event=>{if(event.target.form?.id==='request-form')refreshRequestEstimate(event.target.form);if(event.target.form?.id==='mechanical-form'&&['mechanicalCostQuantity','mechanicalCostUnitCost','mechanicalCostDirectAmount'].includes(event.target.name)){const row=event.target.closest('.mechanical-cost-row');if(row)refreshMechanicalCostRow(row);}if(event.target.id==='mechanical-project'||event.target.form?.id==='mechanical-form'&&event.target.name==='date')refreshMechanicalEquipmentOptions();if(event.target.form?.id==='mechanical-form'&&['mechanicalCostCategory','mechanicalCostTrade'].includes(event.target.name)){const row=event.target.closest('.mechanical-cost-row');if(row)refreshMechanicalCostRow(row);}if(event.target.form?.id==='mechanical-form'&&['mechanicalCostQuantity','mechanicalCostUnitCost','mechanicalCostDirectAmount'].includes(event.target.name)){const row=event.target.closest('.mechanical-cost-row');if(row)refreshMechanicalCostRow(row);}if(event.target.form?.id==='civil-form'&&event.target.name==='manpowerTradeId'){const row=event.target.closest('.civil-manpower-row');if(row)refreshCivilManpowerRow(row);}if(event.target.form?.id==='civil-form'&&['personCount','normalHours','overtimeHours'].includes(event.target.name)){const row=event.target.closest('.civil-manpower-row');if(row)refreshCivilManpowerRow(row);}if(event.target.form?.id==='civil-form'&&event.target.name?.startsWith('movement')){const row=event.target.closest('.material-movement-row');if(row)refreshMaterialMovementRow(row);}});
document.addEventListener('input', event => {
  if(event.target.id==='project-search'||event.target.id==='project-status-filter'){filterTable('project');}
  if(event.target.id==='request-search'||event.target.id==='request-status-filter'){filterTable('request');}
  if(['mech-operating','mech-idle','mech-equipment'].includes(event.target.id)){const rate=data.equipment.find(e=>e.id===document.getElementById('mech-equipment')?.value)?.rate||0;const op=Number(document.getElementById('mech-operating')?.value||0);const idle=Number(document.getElementById('mech-idle')?.value||0);const node=document.getElementById('mech-cost-preview');if(node)node.textContent=`Civil charge preview: ${money((op+idle*.5)*rate)} · downtime excluded from Civil charge`;}
});
function filterTable(type){const search=document.getElementById(`${type}-search`)?.value.toLowerCase()||'';const filter=document.getElementById(`${type}-status-filter`)?.value||'';const rows=type==='project'?data.projects.filter(p=>(!filter||p.status===filter)&&`${p.name} ${p.id} ${p.client}`.toLowerCase().includes(search)).map(projectRow).join(''):data.requests.filter(r=>(!filter||r.status===filter)&&`${r.title} ${r.id} ${projectName(r.projectId)} ${userName(r.requesterId)}`.toLowerCase().includes(search)).map(requestRow).join('');document.getElementById(`${type}-rows`).innerHTML=rows||`<tr><td colspan="8"><div class="empty-state"><b>No matching records</b>Change the filter or search term.</div></td></tr>`;}
function setupSidebar(){
  const sidebar=document.getElementById('sidebar');
  const toggle=document.getElementById('mobile-menu');
  const close=document.getElementById('close-sidebar');
  const mobile=matchMedia('(max-width: 850px)');
  function sync(){
    const visible=mobile.matches?sidebar.classList.contains('open'):!sidebar.classList.contains('collapsed');
    sidebar.inert=!visible;
    toggle.setAttribute('aria-expanded',String(visible));
    toggle.title=visible?'Hide sidebar':'Show sidebar';
    toggle.setAttribute('aria-label',toggle.title);
  }
  function dismiss(){
    sidebar.classList.remove('open');
    toggle.focus();
  }
  try{sidebar.classList.toggle('collapsed',localStorage.getItem('yos.sidebarHidden')==='true');}catch{}
  toggle.addEventListener('click',()=>{
    if(mobile.matches){
      sidebar.classList.toggle('open');
      sync();
      if(sidebar.classList.contains('open'))close.focus();
    }else{
      const hidden=sidebar.classList.toggle('collapsed');
      try{localStorage.setItem('yos.sidebarHidden',String(hidden));}catch{}
      sync();
    }
  });
  close.addEventListener('click',dismiss);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&sidebar.classList.contains('open'))dismiss();
  });
  mobile.addEventListener('change',()=>{sidebar.classList.remove('open');sync();});
  new MutationObserver(sync).observe(sidebar,{attributes:true,attributeFilter:['class']});
  sync();
}
setupSidebar();
document.getElementById('search-button').addEventListener('click',()=>{setPage('projects');setTimeout(()=>document.getElementById('project-search')?.focus(),0);});
function closeHeaderPanels(){for(const [panelId,buttonId] of [['notification-panel','notification-button'],['account-menu','profile-button']]){const panel=document.getElementById(panelId),button=document.getElementById(buttonId);if(panel)panel.hidden=true;if(button)button.setAttribute('aria-expanded','false');}}
function toggleHeaderPanel(panelId,buttonId){const panel=document.getElementById(panelId),button=document.getElementById(buttonId),opening=panel?.hidden;closeHeaderPanels();if(!opening||!panel||!button)return;if(panelId==='notification-panel')document.getElementById('notification-panel-content').innerHTML=requestNotificationMarkup();panel.hidden=false;button.setAttribute('aria-expanded','true');}
document.getElementById('notification-button').addEventListener('click',()=>toggleHeaderPanel('notification-panel','notification-button'));
document.getElementById('profile-button').addEventListener('click',()=>toggleHeaderPanel('account-menu','profile-button'));
document.getElementById('workflow-role-select').addEventListener('change',async event=>{const select=event.target;try{await api('/api/workflow-role',{method:'POST',body:JSON.stringify({role:select.value==='Superadministrator'?'':select.value})});closeHeaderPanels();await bootstrap();toast(currentUser.role==='Superadministrator'?'Superadministrator authority restored.':`Performing ${currentUser.role} workflow. Actions remain audited under your account.`);}catch(error){select.value=currentUser.role;toast(error.message);}});
document.getElementById('change-password-button').addEventListener('click',()=>{closeHeaderPanels();showPasswordSetup(true);});
document.getElementById('logout-button').addEventListener('click',async()=>{closeHeaderPanels();await api('/api/logout',{method:'POST'}).catch(()=>{});currentUser=null;managedUsers=[];auditEntries=[];currentPage='overview';renderManagedUsersRows();showLogin();});
document.addEventListener('click',event=>{if(event.target.closest('#notification-panel [data-action]')||!event.target.closest('.header-popover-wrap'))closeHeaderPanels();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeHeaderPanels();});
