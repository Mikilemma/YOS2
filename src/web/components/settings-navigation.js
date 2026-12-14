const settingsSections = [
  {id: 'authority', label: 'Authority & cost', description: 'Roles, rates, overhead, alerts and fault codes'},
  {id: 'approvals', label: 'Purchase approvals', description: 'Category routes and ordered approvers'},
  {id: 'targets', label: 'Revenue targets', description: 'Weekly, monthly and annual targets'},
  {id:'estimating',label:'Quotation rules',description:'Engineering, BOQ, pricing and approvals'},
  {id: 'catalogs', label: 'Catalogs & rates', description: 'Master data and effective-dated rates'}
];

const accountSections = [
  {id:'create', label:'User accounts', description:'Create an account and assign a role'},
  {id:'roles', label:'Custom roles', description:'Create or edit permission templates'},
  {id:'accounts', label:'Accounts', description:'Manage access and reset passwords'},
  {id:'assignments', label:'Project assignments', description:'Grant or revoke project access'}
];

const reportSections = [
  {id:'period', label:'Period reports', description:'Preview records and export reports'},
  {id:'quotation-report',label:'Quotation analytics',description:'Offers, conversion and variances'},
  {id:'management', label:'Management charts', description:'Profit, cost breakdown and log checks'},
  {id:'delays', label:'Delays & constraints', description:'Lost hours, causes and actions'},
  {id:'fuel', label:'Fuel usage', description:'Issues, consumption and BOQ activity'},
  {id:'costs', label:'Cost details', description:'Indirect, Civil and Mechanical costs'},
  {id:'performance', label:'Performance', description:'Financial and equipment summaries'},
  {id:'exports', label:'Report exports', description:'Stock, project closing and other reports'}
];

function organizeSettingsPage(root) {
  const cards = [...root.children].filter(node => node.tagName === 'SECTION');
  const editor=document.createElement('section');
  editor.id='estimate-rules';
  const groups = [[cards[0]], [cards[1]], [cards[2]], [editor], cards.slice(3)];
  if (cards.length === 5) buildSectionMenu(root, 'Configuration', settingsSections, (_,i)=>groups[i]);
}

function organizeAccountsPage(root) {
  buildSectionMenu(root, 'User accounts', accountSections,
    id => [...root.querySelectorAll('[data-account-panel="' + id + '"]')]);
}

function organizeReportsPage(root) {
  if(canQuote()){
    const view=document.createElement('div');
    view.className='q-zone';
    view.dataset.reportPanel='quotation-report';
    view.innerHTML='<p>Loading quotation analytics…</p>';
    root.append(view);
  }
  buildSectionMenu(root, 'Reports', reportSections,
    id => [...root.querySelectorAll('[data-report-panel="' + id + '"]')].filter(card=>card.childElementCount),
    root.querySelector('[data-report-filters]'));
}

function buildSectionMenu(root, title, sections, cardsFor, shared) {
  const layout = document.createElement('div');
  layout.className = 'settings-layout';
  const menu = document.createElement('nav');
  menu.className = 'settings-menu';
  menu.setAttribute('aria-label', title + ' sections');
  const heading = document.createElement('strong');
  heading.className = 'settings-menu-title';
  heading.textContent = title.toUpperCase();
  menu.append(heading);
  const content = document.createElement('div');
  content.className = 'settings-content';
  if (shared) content.append(shared);
  const entries = [];
  function select(id) {
    if (title === 'Configuration') activeSettingsPanel = id;
    else activePageSection = id;
    if(id==='estimating')loadQuotationRules();
    if (shared) {
      shared.hidden = ['performance','quotation-report'].includes(id);
      if(id==='quotation-report'){
        const target=root.querySelector('[data-report-panel="quotation-report"]');
        estimateApi().then(store=>{
          if(target.isConnected)quotationAnalytics(target,store,false);
        }).catch(error=>target.innerHTML=qWarning(error.message));
      }
      shared.querySelector('.report-actions').hidden = id === 'exports' || id === 'management';
      for (const control of shared.querySelectorAll('#report-wing,#report-work,#report-equipment,#report-check')) {
        control.closest('.field').hidden = id === 'management';
      }
      if (id === 'management') renderManagementReport();
      for (const button of shared.querySelectorAll('[data-action]')) {
        button.hidden = id !== 'period' && button.dataset.action !== 'preview-filtered';
      }
    }
    for (const entry of entries) {
      entry.panel.hidden = entry.id !== id;
      entry.button.setAttribute('aria-selected', String(entry.id === id));
    }
  }
  sections.forEach(({id,label,description},index)=>{
    const cards = cardsFor(id,index);
    if (!cards.length) return;
    const panel = document.createElement('div');
    panel.className = 'settings-panel';
    panel.id = 'settings-panel-' + id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'settings-menu-item';
    button.setAttribute('aria-controls', panel.id);
    const name = document.createElement('b');
    name.textContent = label;
    const hint = document.createElement('small');
    hint.textContent = description;
    button.append(name,hint);
    button.addEventListener('click',()=>{
      select(id);
      if (layout.getBoundingClientRect().top < 67) window.scrollTo(0,0);
    });
    menu.append(button);
    cards.forEach((card,i)=>{
      card.style.marginTop = shared || i ? '15px' : '0';
      panel.append(card);
    });
    content.append(panel);
    entries.push({id,button,panel});
  });
  const preferred = title === 'Configuration' ? activeSettingsPanel : activePageSection;
  layout.append(menu,content);
  root.append(layout);
  select(entries.find(entry=>entry.id===preferred)?.id || entries[0].id);
}

