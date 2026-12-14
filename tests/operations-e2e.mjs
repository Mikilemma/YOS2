import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:net';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url));
const persistent = process.argv.includes('--persist');
assert.ok(process.argv.length <= 3 && process.argv.slice(2).every(arg => ['--persist','--superadmin'].includes(arg)), 'Use --persist or --superadmin separately');
const testDir = persistent ? join(root, 'data', 'uat') : mkdtempSync(join(tmpdir(), 'yos-operations-e2e-'));
const dataDir = persistent ? testDir : join(testDir, 'data');
const marker = join(testDir, '.yos-uat-database');
if (persistent) {
  assert.ok(!existsSync(testDir) || existsSync(marker) || readdirSync(testDir).length === 0,
    'Refusing to use a non-empty data/uat folder without its UAT marker');
  mkdirSync(testDir, {recursive: true});
  if (!existsSync(marker)) writeFileSync(marker, 'Dedicated persistent YOS test database. Not production data.\n');
}
const startedAt = new Date().toISOString();
const runId = `UAT-${startedAt.replace(/[-:.]/g, '').replace('Z', '')}-${randomUUID().slice(0, 8)}`;
const port = await new Promise((resolvePort, reject) => {
  const listener = createServer();
  listener.once('error', reject);
  listener.listen(0, '127.0.0.1', () => {
    const address = listener.address();
    listener.close(() => resolvePort(address.port));
  });
});
const base = `http://127.0.0.1:${port}`;
const initialPassword = 'OperationsTest2026!';
const child = spawn(process.execPath, ['server.mjs'], {
  cwd: root,
  env: {...process.env, PORT: String(port), YOS_DATA_DIR: dataDir, YOS_INITIAL_PASSWORD: initialPassword},
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverOutput = '';
child.stdout.setEncoding('utf8').on('data', chunk => serverOutput += chunk);
child.stderr.setEncoding('utf8').on('data', chunk => serverOutput += chunk);

async function waitForServer() {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (child.exitCode !== null) throw Error(`Server exited: ${serverOutput}`);
    try { if ((await fetch(base)).ok) return; } catch {}
    await new Promise(resolveWait => setTimeout(resolveWait, 125));
  }
  throw Error(`Server did not start: ${serverOutput}`);
}

async function request(path, {method = 'GET', cookie = '', payload, expected = 200} = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {...(cookie ? {cookie} : {}), ...(payload !== undefined ? {'content-type': 'application/json'} : {})},
    ...(payload !== undefined ? {body: JSON.stringify(payload)} : {})
  });
  const body = await response.json().catch(() => ({}));
  assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(body)}\n${serverOutput}`);
  return {body, response};
}

async function signIn(username, password = initialPassword) {
  const changedPassword = `${username}Operations2026!`;
  let response = await fetch(base + '/api/login', {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({username, password})});
  const firstSignIn = response.ok;
  if (!firstSignIn && persistent) response = await fetch(base + '/api/login', {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({username, password: changedPassword})});
  assert.equal(response.status, 200, `${username} test account can sign in`);
  const cookie = response.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie, `${username} receives a session`);
  if (firstSignIn) await request('/api/change-password', {method: 'POST', cookie,
    payload: {currentPassword: password, newPassword: changedPassword}});
  return cookie;
}

async function bootstrap(cookie) {
  return (await request('/api/bootstrap', {cookie})).body;
}

async function save(cookie, snapshot, expected = 200, reconciliation) {
  return (await request('/api/state', {method: 'PUT', cookie, payload: {state: snapshot.state, revision: snapshot.revision, reconciliation}, expected})).body;
}

let projectId = '';
let runSummary = null;
let runError = null;
try {
  await waitForServer();
  const td = await signIn('td');
  let rootId, rootCookie;
  if (!persistent && process.argv.includes('--superadmin')) {
    const {body} = await request('/api/users', {method:'POST',cookie:td,expected:201,
      payload:{action:'create',username:'root.operations',name:'Operations Administrator',role:'Superadministrator'}});
    rootId = body.user.id;
    rootCookie = await signIn('root.operations', body.temporaryPassword);
  }
  const engineer = rootCookie || await signIn('engineer');
  const mechanical = rootCookie || await signIn('mechanical');
  const manager = rootCookie || await signIn('pm');
  const date = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();
  projectId = persistent ? `YOS-${runId}` : 'YOS-E2E-001';
  const boqId = `${projectId}-BOQ-1`;
  const equipmentId = `EQ-${runId}`;

  let tdState = await bootstrap(td);
  tdState.state.settings.overheadPercent = 10;
  tdState = await save(td, tdState);
  const catalogs = tdState.state.catalogs;
  const project = {
    id: projectId, name: `Isolated Operations Test ${runId}`, siteName: 'Test Site', site: 'Test location', googleMaps: '',
    client: 'Test Client', contractor: 'Direct client', consultant: 'Test Consultant', category: 'Piling', scope: ['Piling'],
    materialSupplyMatrix: catalogs.materials.map(item => ({materialKey: `${item.id}::${item.source}`, client: false, mainContractor: false, yafra: true})),
    projectManagerId: 'pm', siteEngineerId: 'engineer', foreman: '', equipmentIds: [], contractNo: runId,
    originalContract: 10000, contractDate: date, handoverDate: date, commencementDate: date, originalCompletionDate: date,
    paymentTerms: '', paymentNote: '', projectRevisions: [], contractRevisions: [], boqRevisions: [],
    boq: [{id: boqId, itemNo: '1', workType: 'Piling', description: 'Test pile drilling', unit: 'm', designQuantity: 100,
      contractQuantity: 100, contractRate: 100, rateOnly: false, reference: 'Test BOQ', specification: 'Test drilling specification', specificationSource: ''}],
    responsibilityMatrix: catalogs.responsibilityItems.map(item => ({group: item.group, item: item.name, client: '', mainContractor: '', yafra: 'R', note: ''})),
    supplyMatrix: catalogs.supplyItems.map(item => ({group: item.group, item: item.name, client: false, mainContractor: false, yafra: true, specification: ''})),
    progress: 0, status: 'Active', createdBy: 'td', createdAt: now
  };
  tdState.state.projects.push(project);
  tdState = await save(td, tdState, 200, {basis:'Excluding VAT',confirm:true,adjustment:0,vat:15});
  assert.equal(tdState.state.projects.find(item => item.id === projectId)?.boq[0].specification, 'Test drilling specification');
  await request('/api/project-access', {method: 'POST', cookie: td, payload: {action: 'grant', userId: 'mechanical', projectId}});

  let mechState = await bootstrap(mechanical);
  assert.ok(mechState.state.projects.some(item => item.id === projectId), 'Mechanical can see granted project');
  const equipmentType = mechState.state.catalogs.equipmentTypes.find(type => type.id === 'mhc');
  assert.equal(Number(equipmentType.rate), 4000);
  mechState.state.equipment.push({id: equipmentId, name: 'Test Crane', equipmentTypeId: equipmentType.id, ownership: 'Owned',
    projectId, initialMeter: 100, rentalTerms: null, createdBy: rootId || 'mechanical', createdAt: now});
  mechState = await save(mechanical, mechState);
  assert.ok(mechState.state.equipment.some(item => item.id === equipmentId));

  let civilState = await bootstrap(engineer);
  const foreman = civilState.state.catalogs.manpowerTrades.find(trade => trade.id === 'pilling-foreman');
  assert.equal(Number(foreman.rate), 312.5);
  const civilLog = {
    id: `CL-${runId}`, projectId, boqLineId: boqId, qty: 5, reporterId: rootId || 'engineer',
    weather: 'Clear', temperature: 25, shift: 'Day', siteStatus: 'Active', workStart: '08:00', workEnd: '16:00',
    breakHours: 0, netHours: 8, plannedQty: 5, element: 'Pile A', designType: '', layer: '', operator: 'Test Operator',
    equipmentId, operatorHours: 0,
    manpowerLines: [{id: `MP-${runId}`, tradeId: foreman.id, personCount: 1, normalHours: 8, overtimeHours: 0,
      rateSnapshot: Number(foreman.rate), allocation: 'Project', executionLineId: boqId, names: ''}],
    overrunReason: '', constraints: [],
    expenses: [{id: `EX-${runId}`, category: 'Other', description: 'Field consumables', supplier: '', quantity: null,
      unit: '', unitCost: null, amount: 30, paymentStatus: 'Paid', reference: ''}],
    siteEvents: [], date, checked: false, note: 'Test execution'
  };
  civilState.state.civilLogs.push(civilLog);
  civilState = await save(engineer, civilState);
  assert.equal(civilState.state.civilLogs.find(item => item.projectId === projectId)?.qty, 5);

  mechState = await bootstrap(mechanical);
  const mechanicalLog = {
    id: `ML-${runId}`, equipmentId, rateSnapshot: 4000, idleRatePercentSnapshot: 50, projectId,
    location: 'Test Site', operator: 'Test Operator', reporterId: rootId || 'mechanical', shift: 'Day',
    meterStart: 100, meterEnd: 103, operating: 2, idle: 1, down: 0, standby: 0,
    fuel: 0, fuelActivityLines: [], fuelVarianceReason: '', production: 5,
    productionMetricSnapshot: null, productionUnitSnapshot: null, standardProductionPerHourSnapshot: null,
    date, checked: false, incomeStatus: 'Accrued', incomeStatusHistory: [],
    operatingCosts: [{id: `MC-${runId}`, category: 'Other', description: 'Equipment consumable', supplier: '', quantity: null,
      unit: '', unitCost: null, directAmount: 50, tradeId: null, productionQuantity: null, reference: ''}],
    cause: 'Scheduled project idle', constraintCauseSide: 'Mechanical (breakdown)', constraintAction: '',
    constraintOwnerId: '', constraintStatus: 'Open', constraintHistory: []
  };
  const invalidMeter = structuredClone(mechState);
  invalidMeter.state.mechanicalLogs.push({...mechanicalLog, meterEnd: 104});
  const rejected = await save(mechanical, invalidMeter, 403);
  assert.match(rejected.error, /meter balance|Mechanical report/i);
  mechState.state.mechanicalLogs.push(mechanicalLog);
  mechState = await save(mechanical, mechState);
  assert.equal(mechState.state.mechanicalLogs.find(item => item.projectId === projectId)?.rateSnapshot, 4000);

  let pmState = await bootstrap(manager);
  const pmCivil = pmState.state.civilLogs.find(item => item.projectId === projectId);
  const pmMechanical = pmState.state.mechanicalLogs.find(item => item.projectId === projectId);
  assert.ok(pmCivil);
  assert.ok(pmMechanical);
  pmCivil.checked = true;
  pmCivil.checkedBy = rootId || 'pm';
  pmCivil.checkedAt = now;
  pmState = await save(manager, pmState);
  const pmMechanicalAfterSave = pmState.state.mechanicalLogs.find(item => item.projectId === projectId);
  pmMechanicalAfterSave.checked = true;
  pmMechanicalAfterSave.checkedBy = rootId || 'pm';
  pmMechanicalAfterSave.checkedAt = now;
  pmState = await save(manager, pmState);

  tdState = await bootstrap(td);
  assert.equal(tdState.state.civilLogs.find(item => item.projectId === projectId)?.checked, true);
  assert.equal(tdState.state.mechanicalLogs.find(item => item.projectId === projectId)?.checked, true);
  const reportContext = vm.createContext({
    data: tdState.state, today: date, currentUser: {role: 'Technical Director'},
    isSystemAdministrator: () => true, userName: id => id, document: {getElementById: () => null},
    esc: value => String(value), toast: () => {}
  });
  for (const file of ['src/web/services/domain.js', 'src/web/services/fuel-analysis.js', 'src/web/services/finance.js',
    'src/web/services/reporting.js', 'src/web/services/project-reporting.js']) {
    vm.runInContext(readFileSync(join(root, file), 'utf8'), reportContext, {filename: file});
  }
  const filters = {projectId, wing: '', workType: '', equipmentId: '', checkStatus: 'Checked'};
  const operationRows = reportContext.operationReportRows(date, date, filters);
  assert.equal(operationRows.length, 3, 'daily report contains Civil and Mechanical rows');
  assert.equal(operationRows[1][0], 'Civil');
  assert.equal(operationRows[1][7], 5);
  assert.equal(operationRows[2][0], 'Mechanical');
  assert.equal(operationRows[2][11], 10000, 'operating and idle hours use the saved equipment rate');
  assert.equal(reportContext.operationReportRows(date, date, {...filters, wing: 'Civil'}).length, 2);
  assert.equal(reportContext.operationReportRows(date, date, {...filters, wing: 'Mechanical'}).length, 2);
  assert.equal(reportContext.civilManpowerReportRows(date, date, filters)[1][9], 2500);
  assert.equal(reportContext.civilExpenseReportRows(date, date, filters)[1][9], 30);
  assert.equal(reportContext.mechanicalOperatingCostRows(date, date, filters)[1][9], 50);
  const summary = reportContext.financialPeriodSummary(date, date, projectId);
  assert.equal(summary.turnover, 500);
  assert.equal(summary.manpower, 2500);
  assert.equal(summary.equipment, 10000);
  assert.equal(summary.otherSiteExpenses, 30);
  assert.equal(summary.directCost, 12530);
  assert.equal(summary.overhead, 1253);
  assert.equal(summary.grossProfit, -13283);
  assert.equal(summary.uncheckedCount, 0);
  if (!persistent) {
    let modal = '';
    const controls = {
      'management-charts': {}, 'report-project': {value: projectId},
      'report-from': {value: date}, 'report-through': {value: date}
    };
    const view = vm.createContext({
      data: tdState.state, today: date, users: [], currentUser: {role: 'Superadministrator'},
      isSystemAdministrator: () => true, openModal: (_, html) => { modal = html; },
      document: {getElementById: id => controls[id], addEventListener() {}}
    });
    for (const file of ['services/domain.js','services/finance.js','services/reporting.js',
      'pages/projects.js','pages/project-edits.js','pages/management-report.js']) {
      vm.runInContext(readFileSync(join(root,'src/web',file),'utf8'),view,{filename:file});
    }
    view.showProject(projectId);
    assert.match(modal,/data-action="edit-project"/);
    assert.match(modal,/Matrix revisions/);
    view.showProjectCorrectionForm(projectId);
    assert.match(modal,/id="project-correction-form"/);
    assert.match(modal,/value="Test Site"/);
    view.renderManagementReport();
    const charts = controls['management-charts'].innerHTML;
    assert.equal(charts.match(/class="mg-ring"/g)?.length,2);
    assert.ok(charts.includes(view.money(summary.directCost)));
    assert.ok(charts.includes(view.money(summary.grossProfit)));
    assert.match(charts,/100% checked/);
  }
  const weeklyRows = reportContext.weeklyProjectReportRows(projectId, date, date);
  for (const section of ['EXECUTION (EX)', 'MANPOWER COST (MPC)', 'EQUIPMENT COST', 'FINANCIAL AND EXECUTION PERFORMANCE']) {
    assert.ok(weeklyRows.some(row => row[0] === section), `weekly report includes ${section}`);
  }
  assert.equal(weeklyRows.find(row => row[0] === 'Turnover in period ETB')[1], 500);
  const closeRows = reportContext.projectCloseRows();
  for (const section of ['BOQ execution', 'Civil manpower', 'Civil expense', 'Equipment charge / income', 'Mechanical direct cost', 'Equipment performance']) {
    assert.ok(closeRows.some(row => row[0] === section && row[1] === projectId), `closing report includes ${section}`);
  }
  assert.equal(closeRows.find(row => row[0] === 'BOQ execution' && row[1] === projectId)[14], 500);
  runSummary = {projectId, date, equipmentId, civilLogId: civilLog.id, mechanicalLogId: mechanicalLog.id,
    financialSummary: summary, dailyRows: operationRows, weeklyRows,
    projectClosingRows: closeRows.filter(row => row[1] === projectId)};
  console.log('Operations E2E passed: project registration, equipment, Civil and Mechanical logs, checks, daily reports, cost summary, and closing report.');
} catch (error) {
  runError = error;
  throw error;
} finally {
  if (child.exitCode === null) {
    child.kill();
    await Promise.race([once(child, 'exit'), new Promise(resolveWait => setTimeout(resolveWait, 3000))]);
  }
  if (persistent) {
    const db = new DatabaseSync(join(dataDir, 'yos.sqlite'));
    let persistenceError = null;
    try {
      if (!runError) {
        try {
          const saved = JSON.parse(db.prepare('SELECT json FROM app_state WHERE id=1').get().json);
          assert.ok(saved.projects.some(item => item.id === projectId), 'project remains in SQLite after server stops');
          assert.ok(saved.civilLogs.some(item => item.id === runSummary.civilLogId), 'Civil log remains in SQLite');
          assert.ok(saved.mechanicalLogs.some(item => item.id === runSummary.mechanicalLogId), 'Mechanical log remains in SQLite');
        } catch (error) { persistenceError = error; runError = error; }
      }
      db.exec('CREATE TABLE IF NOT EXISTS uat_runs (run_id TEXT PRIMARY KEY, started_at TEXT NOT NULL, finished_at TEXT NOT NULL, project_id TEXT, status TEXT NOT NULL, result_json TEXT NOT NULL)');
      db.prepare('INSERT INTO uat_runs (run_id, started_at, finished_at, project_id, status, result_json) VALUES (?, ?, ?, ?, ?, ?)')
        .run(runId, startedAt, new Date().toISOString(), projectId || null, runError ? 'failed' : 'passed',
          JSON.stringify(runError ? {error: String(runError.stack || runError)} : runSummary));
    } finally { db.close(); }
    console.log(`Persistent UAT run ${runId}: ${runError ? 'FAILED' : 'PASSED'}; database: ${join(dataDir, 'yos.sqlite')}`);
    if (persistenceError) throw persistenceError;
  } else rmSync(testDir, {recursive: true, force: true});
}
