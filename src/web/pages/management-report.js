const managementPalette = ['#22766f','#9bb932','#44619b','#d58a39','#90577d','#638898'];

function managementDonut(title, slices, center, empty) {
  const total = slices.reduce((sum,[,value])=>sum+value,0);
  let start = 0;
  const stops = slices.map(([,value],i)=>{
    const end = start + (total ? 100*value/total : 0);
    const segment = managementPalette[i]+' '+start+'% '+end+'%';
    start = end;
    return segment;
  });
  const legend = slices.map(([label,value],i)=>`<li>
    <span class="mg-key" style="background:${managementPalette[i]}"></span>
    <span>${label}</span><b>${value.toLocaleString('en-US',{maximumFractionDigits:2})}</b>
    <span>${(100*value/total).toFixed(1)}%</span></li>`).join('');
  return `<section class="card content-card"><h3 class="card-title">${title}</h3>
    ${total>0 ? `<div class="mg-ring" aria-hidden="true" style="background:conic-gradient(${stops.join(',')})"><b>${center}</b></div>
    <ul class="mg-legend">${legend}</ul>` : `<p class="empty-state">${empty}</p>`}</section>`;
}

function managementFinancialBars(summary) {
  const rows = [
    ['Turnover',summary.missingTurnoverRates ? null : summary.turnover],
    ['Direct cost',summary.directCost],['Overhead',summary.overhead],['Total expense',summary.totalExpense]
  ];
  const max = Math.max(1,...rows.map(([,amount])=>amount || 0));
  return rows.map(([label,value],index)=>`<div class="mg-bar">
    <div><span>${label}</span><b>${value===null?'Incomplete':money(value)}</b></div>
    <div class="mg-track"><div style="width:${100*(value || 0)/max}%;background:${managementPalette[index]}"></div></div>
    </div>`).join('');
}

function renderManagementReport(){
  const root = document.getElementById('management-charts');
  if (!root || !canViewCostAnalysis()) return;
  const from = document.getElementById('report-from').value;
  const to = document.getElementById('report-through').value;
  const projectId = document.getElementById('report-project').value;
  if (!from || !to || from>to) {
    root.innerHTML='<p class="modal-note">Select a start date on or before the end date.</p>';
    return;
  }
  const s = financialPeriodSummary(from,to,projectId);
  const costs = [['Manpower',s.manpower],['Equipment',s.equipment],['Materials',s.materials],
    ['Subcontracts',s.subcontract],['Fuel',s.fuel],['Other site expenses',s.otherSiteExpenses]];
  const checked = s.logCount-s.uncheckedCount;
  const margin = s.grossMargin===null ? 'Unavailable' : s.grossMargin.toFixed(1)+'%';
  const profit = s.grossProfit===null ? 'Unavailable' : money(s.grossProfit);
  const incomplete = s.missingTurnoverRates || s.directCost===null || s.overhead===null;
  root.innerHTML = `<section class="card content-card">
    <h2 class="card-title">${esc(projectId ? projectName(projectId) : 'All accessible projects')}</h2>
    <p class="card-sub">${esc(from)} – ${esc(to)} · Civil and Mechanical · All check statuses</p>
    <div class="stat-strip">
      <div class="stat-box"><small>Gross profit</small><b>${profit}</b></div>
      <div class="stat-box"><small>Gross margin</small><b>${margin}</b></div>
      <div class="stat-box"><small>Logs awaiting check</small><b>${s.uncheckedCount} of ${s.logCount}</b></div>
    </div>
    ${incomplete ? '<p class="modal-note">Some results are unavailable. Review missing rates and overhead allocations in the financial report.</p>' : ''}
    <h3 class="form-section-title">Turnover and expenses · ETB</h3>
    ${managementFinancialBars(s)}
  </section>
  <div class="mg-grid">
    ${managementDonut('Direct cost breakdown · ETB',s.directCost===null ? [] : costs,'Direct cost',
      s.directCost===null?'Missing rates prevent a complete breakdown.':'No direct costs in this period.')}
    ${managementDonut('Daily log review',[['Checked',checked],['Awaiting check',s.uncheckedCount]],
      s.logCount ? Math.round(100*checked/s.logCount)+'% checked' : '', 'No daily logs in this period.')}
  </div>`;
}

document.addEventListener('change',event=>{
  if (event.target.matches('#report-from,#report-through,#report-project') &&
      document.getElementById('management-charts')?.closest('.settings-panel')?.hidden===false) {
    renderManagementReport();
  }
});
