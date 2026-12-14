const today = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0, 10);const requiredDateMinimum=new Date(today+'T00:00:00.000Z');requiredDateMinimum.setUTCDate(requiredDateMinimum.getUTCDate()+1);const minRequiredDate=requiredDateMinimum.toISOString().slice(0,10);
const seed = { settings:{revenueTargets:[],approvalRules:[],projectCreatorRole:'Technical Director',equipmentIncomeStatusRoles:['Finance Officer','Technical Director','General Manager'],idleRatePercent:50,idleRateHistory:[],overheadMethod:'percentage',overheadPercent:null,overheadHeads:[],fuelVarianceToleranceLitres:null,fuelConsumptionToleranceLitresPerUnit:null,timeRiskDays:null,timeStatusAtRiskPercent:5,timeStatusDelayedPercent:15,maintenanceFaultCodes:[],productionStandards:[]},catalogs:{equipmentTypes:[],manpowerTrades:[],materials:[],workTypes:[],responsibilityItems:[],supplyItems:[],requestCategories:[]},projects:[],requests:[],civilLogs:[],civilLogRevisions:[],mechanicalLogs:[],mechanicalLogRevisions:[],equipment:[],materialMovements:[],addenda:[],eots:[],indirectCosts:[],maintenanceEvents:[],fieldRecords:[] };
let data = structuredClone(seed);let currentPage = 'overview';
let activeSettingsPanel = 'authority';
let toastTimer;
function toast(message) {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = String(message ?? '');
  element.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('show'), 3200);
}
let currentUser = null;
function isSystemAdministrator(user = currentUser) { return ['Technical Director','General Manager','Superadministrator'].includes(user?.role); }
function canOpenAdministration(user = currentUser) { return isSystemAdministrator(user) || user?.accountRole === 'Superadministrator'; }
function canManageProductionStandards(user = currentUser) { return ['Mechanical Manager','Technical Director','General Manager','Superadministrator'].includes(user?.role); }
let users = [];
let currentRevision = 0;
let projectAssignmentIds=[];
let auditEntries = [];
let auditLoaded = false;
let managedUsers = [];
let managedCustomRoles = [];
let managedRoleTemplates = [];
let managedProjectAccess=[];
let managedAccessUsers=[];
let managedAccessProjects=[];
let writeQueue = Promise.resolve();

function maintenanceHistoryEntry(action){return {action,by:currentUser.id,role:currentUser.role,at:new Date().toISOString()};}
function requestHistoryEntry(request, action, remark = '') {
  return { action, by: currentUser.id, role: currentUser.role, at: new Date().toISOString(), remark, version: (request.revisions || []).length + 1 };
}

async function api(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', headers: { 'content-type': 'application/json', ...(options.headers || {}) }, ...options });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
  return result;
}
async function bootstrap() {
  showLoading('Loading your workspace…');
  try {
    const result = await api('/api/bootstrap');
    clearQuoteWorkspace();
    projectSpecificationLibrary=result.projectSpecs||quotationSpecifications;
    currentUser = result.user; users=result.users||[]; data = result.state; projectAssignmentIds=result.projectAssignments||[]; currentRevision = result.revision || 0; auditEntries=[]; auditLoaded=false; managedUsers=[]; managedCustomRoles=[]; managedRoleTemplates=[]; currentPage="overview";
    const profile = document.querySelector('.profile-name'); if (profile) profile.textContent = currentUser.name;
    const profileRole = document.querySelector('.profile-role'); if (profileRole) profileRole.textContent = currentUser.accountRole==='Superadministrator'&&currentUser.role!=='Superadministrator'?`${currentUser.role} workflow`:currentUser.assignedRole||currentUser.role;
    const menuName = document.getElementById('account-menu-name'); if (menuName) menuName.textContent = currentUser.name;
    const menuUsername = document.getElementById('account-menu-username'); if (menuUsername) menuUsername.textContent = '@' + currentUser.username;
    const menuRole = document.getElementById('account-menu-role'); if (menuRole) menuRole.textContent = currentUser.accountRole==='Superadministrator'&&currentUser.role!=='Superadministrator'?`Superadministrator · performing ${currentUser.role} workflow`:currentUser.assignedRole?`${currentUser.assignedRole} · ${currentUser.role} permissions`:currentUser.role;
    const workflowControl=document.getElementById('workflow-role-control'),workflowSelect=document.getElementById('workflow-role-select');if(workflowControl&&workflowSelect){workflowControl.hidden=currentUser.accountRole!=='Superadministrator';if(!workflowControl.hidden){workflowSelect.innerHTML=(currentUser.workflowRoles||[]).map(role=>`<option value="${esc(role)}">${esc(role)}</option>`).join('');workflowSelect.value=currentUser.role;}}
    const avatar = document.getElementById('profile-avatar'); if (avatar) avatar.textContent = currentUser.name.split(/\s+/).map(x => x[0]).slice(0,2).join('').toUpperCase();
    document.getElementById('auth-root').innerHTML = '';
    render();
    hideLoading();
    if (currentUser.mustChangePassword) showPasswordSetup();
  } catch { showLogin(); }
}
function showLoading(message = 'Loading YOS…') { const root=document.getElementById('loading-root');if(!root)return;document.getElementById('loading-message').textContent=message;root.hidden=false; }
function hideLoading() { const root=document.getElementById('loading-root');if(root)root.hidden=true; }
function showLogin(message = '') {
  clearQuoteWorkspace();
  hideLoading();
  document.getElementById('auth-root').innerHTML = `<div class="auth-backdrop"><form id="login-form" class="auth-card"><span class="brand-art"><img src="/src/web/assets/yafra-logo.jpg" alt="YAFRA Engineering logo"></span><div class="eyebrow">YAFRA OPERATING SYSTEM</div><h1>Sign in to YOS</h1><p>Use your assigned account to access project operations.</p>${message ? `<div class="modal-note">${esc(message)}</div>` : ''}<label>Username<input name="username" autocomplete="username" required autofocus></label><div class="login-secret"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required><button type="button" id="toggle-password" aria-controls="login-password" aria-label="Show password" title="Show password"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="M3 3L21 21"/></svg></button></div><button class="btn btn-primary" type="submit">Sign in</button><small>The README password works only for accounts in a new database. If it was already changed, contact your YOS administrator for a reset.</small></form></div>`;
}
function showPasswordSetup(optional = false) {
  document.getElementById('auth-root').innerHTML = `<div class="auth-backdrop"><form id="password-form" class="auth-card" data-optional="${optional}"><span class="brand-art"><img src="/src/web/assets/yafra-logo.jpg" alt="YAFRA Engineering logo"></span><div class="eyebrow">ACCOUNT SECURITY</div><h1>Change your password</h1><p>${optional?'Enter your current password and choose a new one.':'Set a private password before continuing.'}</p><label>Current password<input name="currentPassword" type="password" required></label><label>New password<input name="newPassword" type="password" minlength="12" required></label><button class="btn btn-primary" type="submit">Save password</button>${optional?'<button class="btn btn-outline" id="cancel-password-change" type="button">Cancel</button>':''}<small>Use at least 12 characters.</small></form></div>`;
}
function persist(reconciliation) {
  updateNavCounts();
  if (!currentUser) return;
  const snapshot = structuredClone(data);
  writeQueue = writeQueue.then(async () => {
    const result = await api('/api/state', { method: 'PUT', body: JSON.stringify({ state: snapshot, revision: currentRevision, reconciliation }) });
    data = result.state; currentRevision = result.revision; render(); return true;
  }).catch(async error => {
    toast(error.message);
    try { const result = await api('/api/bootstrap'); data = result.state; currentRevision = result.revision || 0; render(); } catch { showLogin(); }
  });
  return writeQueue;
}
