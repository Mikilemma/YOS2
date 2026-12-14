// Quality-assurance data for the YOS training package.
export const features = [
  ['F-001', 'Access', 'Sign in', 'Username and password sign-in with password reveal', 'All roles', 'Active account', 'Sign-in', '7. Sign in and account management', '4. User accounts and access management', 'Wrong password returns a message', 'Complete'],
  ['F-002', 'Access', 'First sign-in', 'Mandatory password change, minimum 12 characters', 'All roles', 'Temporary password', 'Sign-in', '2.3 First sign-in', '4.2 Create an account', 'Password cannot be read back', 'Complete'],
  ['F-003', 'Access', 'Change password', 'Change password from the account menu', 'All roles', 'Signed in', 'Account menu', '2.4 Change your password later', '4.5 The account list', 'Revokes sessions', 'Complete'],
  ['F-004', 'Access', 'Sign out', 'Sign out and session expiry', 'All roles', 'Signed in', 'Account menu', '2.7 Sign out and session expiry', '1.4 Authentication and sessions', 'Session expiry returns to sign-in', 'Complete'],
  ['F-005', 'Access', 'Role menus', 'Menu and write access by role', 'All roles', 'Role assigned', 'Any page', '2.6 Restricted access', '4.8 Permission matrix', 'Server enforces the rule', 'Complete'],
  ['F-006', 'Access', 'Project scope', 'Project Manager/Site Engineer assignment and explicit grant', 'All roles', 'Project exists', 'Projects', '7.10 Project access', '4.6 Project assignments', 'Executives see all projects', 'Complete'],
  ['F-007', 'Overview', 'KPIs', 'Active projects, month BOQ value, open requests, logs awaiting check', 'All roles', 'Records exist', 'Overview', '4.2 Components', '10.4 Verify a financial report', 'Month value needs BOQ rates', 'Complete'],
  ['F-008', 'Overview', 'Alerts', 'Request alerts, aged requests, shortages and hire expiry', 'All roles', 'Records exist', 'Bell', '4.5 Needs your attention', '5.6 Time status and alerts', 'No email delivery', 'Complete'],
  ['F-009', 'Quotation', 'Portfolio', 'Quotation list, revisions and statuses', 'TD, GM, Superadmin, Design Engineer, Estimator/QS', 'Effective release', 'Engineering & quotation', '5.2 The quotation portfolio', '8.1 Where the rules live', 'Requires an approved release', 'Complete'],
  ['F-010', 'Quotation', 'Design inputs', 'Nailing, shoring and anchor input rows', 'Quotation roles', 'Draft', 'Design inputs', '5.4 Design inputs', '8.6 Design templates', 'Shoring mesh manual', 'Complete'],
  ['F-011', 'Quotation', 'Calculation', 'Formula engine and calculation trace', 'Quotation roles', 'Draft values', 'Calculate', '5.5 Calculated quantities', '8.3 Formula syntax', 'Unsupported functions rejected', 'Complete'],
  ['F-012', 'Quotation', 'BOQ mapping', 'Design, manual and rate-only activity mapping', 'Quotation roles', 'Calculation', 'BOQ & pricing', '5.8 Generate and check the BOQ', '8.7 BOQ activity mapping', 'SH-64 manual', 'Complete'],
  ['F-013', 'Quotation', 'Supply matrix', 'YAFRA, client or main contractor responsibility', 'Quotation roles', 'Draft', 'Supply matrix', '5.9 The supply matrix', '8.7 BOQ activity mapping', 'Only YAFRA materials add cost', 'Complete'],
  ['F-014', 'Quotation', 'Direct pricing', 'Unit rate pricing and line totals', 'Quotation roles', 'Calculation', 'BOQ & pricing', '5.10 Direct pricing', '8.8 Pricing configuration', 'No cost breakdown', 'Complete'],
  ['F-015', 'Quotation', 'Cost pricing', 'Resource cost, productivity, waste and compounding', 'Quotation roles', 'Calculation', 'BOQ & pricing', '5.11 Cost-based pricing', '8.8 Pricing configuration', 'Resource cost is not audited profit', 'Complete'],
  ['F-016', 'Quotation', 'Options', 'Duplicate and compare alternatives', 'Quotation roles', 'Draft', 'Compare', '5.12 Alternatives', '8.9 Test calculations', 'Profit needs a cost breakdown', 'Complete'],
  ['F-017', 'Quotation', 'Review', 'Technical, Commercial and Management stages', 'Reviewer roles', 'Submitted draft', 'Review', '5.13 Approval workflow', '8.10 Release management', 'Reviewer roles configured per release', 'Complete'],
  ['F-018', 'Quotation', 'Issue and acceptance', 'Mark issued, accept or reject, record reference', 'Superadmin', 'Approved offer', 'Issued', '5.13 Approval workflow', '3.3 Perform workflow as', 'Does not send the offer', 'Complete'],
  ['F-019', 'Quotation', 'Conversion', 'Convert an accepted offer to a project once', 'Project creator, Superadmin', 'Accepted offer', 'Convert to project', '6.2 Convert an accepted quotation', '8.10 Release management', 'One conversion only', 'Complete'],
  ['F-020', 'Quotation', 'Offer document', 'Preview, Excel and print to PDF', 'Quotation roles', 'Complete calculation', 'Quotation tab', '5.14 The offer document', '8.8 Pricing configuration', 'Browser print for PDF', 'Complete'],
  ['F-021', 'Project', 'Registration', 'Direct registration with team, contract and BOQ', 'Project creator, Superadmin', 'Catalog data', 'Projects', '6.4 Direct project registration', '5.2 Authority and cost fields', 'Material matrix must cover required items', 'Complete'],
  ['F-022', 'Project', 'Reconciliation', 'Signed amount basis, VAT, adjustment, reference', 'Project creator, Superadmin', 'BOQ and contract', 'Reconciliation', '6.3 Reconciliation', '10.6 Contract reconciliation checks', 'Difference needs a reason and reference', 'Complete'],
  ['F-023', 'Project', 'Portfolio', 'Search, open and review project detail', 'All roles, scoped', 'Project exists', 'Projects', '7.1 The project portfolio', '4.6 Project assignments', 'Scope applies', 'Complete'],
  ['F-024', 'Project', 'Corrections', 'Reasoned project detail corrections', 'Project administrator, Superadmin', 'Project exists', 'Correct project details', '7.4 Correct project details', '11.1 Record identity and metadata', 'Append-only history', 'Complete'],
  ['F-025', 'Project', 'Addenda and EOT', 'Approved contract changes with references', 'Contract-change approver, Superadmin', 'Project exists', 'Record addendum/EOT', '7.5 Approved addenda', '5.2 Authority and cost fields', 'Append-only', 'Complete'],
  ['F-026', 'Project', 'Matrix amendment', 'Matrix revision linked to an approved addendum', 'Contract-change approver, Superadmin', 'Approved addendum', 'Amend project matrices', '7.7 Amend project matrices', '5.2 Authority and cost fields', 'Requires before/after snapshot', 'Complete'],
  ['F-027', 'Project', 'BOQ amendment', 'Effective-dated BOQ changes with rate history', 'Contract-change approver, Superadmin', 'Approved addendum', 'Amend BOQ', '7.8 Amend the BOQ', '5.2 Authority and cost fields', 'Past logs keep rate snapshot', 'Complete'],
  ['F-028', 'Project', 'Attachments', 'Project, request, site-event and addendum files', 'Uploader and administrators', 'Record exists', 'Documents & photos', '7.9 Documents and files', '12.5 Attachments', '6 MB limit', 'Complete'],
  ['F-029', 'Civil', 'Daily log', 'Production line, BOQ link and quantities', 'Site Engineer, Superadmin', 'Active project with BOQ', 'Civil daily log', '8.3 Record a Civil daily log', '5.2 Authority and cost fields', 'Executed quantity drives progress', 'Complete'],
  ['F-030', 'Civil', 'Manpower', 'Trade, persons, hours, saved rate and allocation', 'Site Engineer, Superadmin', 'Daily log', 'Manpower lines', '8.4 Manpower', '10.2 Reference rate changes', 'Only Project allocation enters direct cost', 'Complete'],
  ['F-031', 'Civil', 'Materials', 'Receipt, issue, wastage, shortage and source', 'Site Engineer, Superadmin', 'Material matrix', 'Material lines', '8.5 Materials', '6.4 Effective-dated rates', 'No negative stock', 'Complete'],
  ['F-032', 'Civil', 'Expenses', 'Subcontract, transport, hire, accommodation, petty cash, other', 'Site Engineer, Superadmin', 'Daily log', 'Expense lines', '8.6 Site expenses', '10.4 Verify a financial report', 'No duplicate fuel or material cost', 'Complete'],
  ['F-033', 'Civil', 'Constraints', 'Delay cause, lost hours, owner and status', 'Site Engineer, Superadmin', 'Daily log', 'Add constraint', '8.7 Constraints and delays', '5.2 Authority and cost fields', 'Register reads source logs', 'Complete'],
  ['F-034', 'Civil', 'HSE and quality', 'Events, photos, caption and location tag', 'Site Engineer, Superadmin', 'Daily log', 'HSE & quality', '8.8 HSE and quality records', '12.5 Attachments', 'Image needs caption and location', 'Complete'],
  ['F-035', 'Civil', 'Management check', 'Check a submitted daily log', 'Coordinator, Manager, Superadmin', 'Saved log', 'Check', '8.9 Submit, view and check', '11.3 Investigate a disputed figure', 'Does not lock the log', 'Complete'],
  ['F-036', 'Civil', 'Correction', 'Reasoned Civil log correction with check reset', 'Original Site Engineer, Superadmin', 'Saved log', 'Correct', '8.10 Correct a Civil log', '11.5 Concurrent changes', 'Append-only revision', 'Complete'],
  ['F-037', 'Field records', 'Pile and tie-back', 'Field sheets and concrete deliveries', 'Site Engineer, managers', 'Active project', 'Pile & tie-back', '9.1 Field records', '5.2 Authority and cost fields', 'Check and print available', 'Complete'],
  ['F-038', 'Requests', 'Creation', 'Category, header, item lines and estimate', 'Requester roles', 'Catalog data', 'Requests', '11.3 Create a request', '5.2 Authority and cost fields', 'Need date after submission', 'Complete'],
  ['F-039', 'Requests', 'Project review', 'Approve, return or reject with comment', 'Coordinator, Manager, Superadmin', 'Submitted request', 'Review', '11.5 Project review', '5.2 Authority and cost fields', 'Requester cannot self-approve', 'Complete'],
  ['F-040', 'Requests', 'Equipment allocation', 'Asset availability, allocation and mobilization', 'Mechanical Manager, Superadmin', 'CV-EQ request', 'Allocation', '11.6 Mechanical allocation and mobilization', '3.3 Perform workflow as', 'Excludes conflicts and open maintenance', 'Complete'],
  ['F-041', 'Requests', 'Supply pricing', 'Price every line with source and references', 'Supply Officer, Superadmin', 'Awaiting supply pricing', 'Price', '11.7 Supply pricing', '4.8 Permission matrix', 'Prices cleared on return', 'Complete'],
  ['F-042', 'Requests', 'Approval bands', 'Amount or significance routing with ordered steps', 'Configured approver', 'Band configured', 'Approve purchase', '11.9 Purchase approval bands', '7.2 Create a band', 'No band means waiting', 'Complete'],
  ['F-043', 'Supply', 'Material ledger', 'Stock balance and cost by source', 'Supply, Site, managers', 'Material movements', 'Reports', '12.4 Material movements', '6.3 Add a work type', 'Diesel opening balance starts at zero', 'Complete'],
  ['F-044', 'Mechanical', 'Equipment register', 'Owned and rented assets, meter and hire terms', 'Mechanical Manager, Superadmin', 'Equipment types', 'Equipment', '13.1 Equipment registration', '9.1 Equipment types', 'Hire expiry raises an alert', 'Complete'],
  ['F-045', 'Mechanical', 'Daily report', 'Meter balance, production, fuel, costs and downtime', 'Mechanical Manager, Superadmin', 'Registered asset', 'Mechanical log', '13.3 Daily Mechanical report', '9.2 Production standards', 'Meter and split must balance', 'Complete'],
  ['F-046', 'Mechanical', 'Correction', 'Reasoned Mechanical correction with check reset', 'Mechanical Manager, Superadmin', 'Saved report', 'Correct', '13.5 Correct a Mechanical report', '11.5 Concurrent changes', 'Fuel variance rechecked', 'Complete'],
  ['F-047', 'Mechanical', 'Production standards', 'Effective-dated output standards and index', 'Mechanical Manager, TD, GM, Superadmin', 'Equipment type', 'Production standards', '13.6 Production standards', '9.2 Production standards', 'Index unscored without a match', 'Complete'],
  ['F-048', 'Maintenance', 'Work orders', 'Open, link parts, close and approve', 'Mechanical Manager, approvers', 'Fault codes, asset', 'Maintenance', '15.1 The work order', '9.5 Verify an equipment change', 'One open order per asset', 'Complete'],
  ['F-049', 'Fuel', 'Issue and use', 'Receipt price, split, FIFO and reconciliation', 'Site, Mechanical, Supply', 'Diesel movements', 'Reports', '14.4 Activity split', '5.2 Authority and cost fields', 'Historical unpriced fuel stays visible', 'Complete'],
  ['F-050', 'Reports', 'Period reports', 'Daily, week, project week, month, year and custom range', 'All roles, scoped', 'Records exist', 'Reports', '17.2 Period reports', '10.4 Verify a financial report', 'One data set for preview and export', 'Complete'],
  ['F-051', 'Reports', 'Financial summary', 'Turnover, cost, overhead, profit and completeness', 'Cost-analysis roles', 'Records exist', 'Reports', '17.3 Financial summary', '10.4 Verify a financial report', 'Profit blank when incomplete', 'Complete'],
  ['F-052', 'Reports', 'Constraint register', 'Report 4 filtered delay and constraints', 'All roles, scoped', 'Constraints exist', 'Reports', '17.5 Report 4', '11.3 Investigate a disputed figure', 'Totals follow the cause side', 'Complete'],
  ['F-053', 'Reports', 'Fuel report', 'Report 6 issue, use and activity benchmark', 'All roles, scoped', 'Fuel movements', 'Reports', '17.6 Report 6', '5.2 Authority and cost fields', 'Tolerance has no default', 'Complete'],
  ['F-054', 'Reports', 'Indirect costs', 'Report 7 actual cost register', 'Cost-analysis roles', 'Recorded costs', 'Reports', '17.7 Report 7', '5.5 Indirect costs', 'Unallocated costs separate', 'Complete'],
  ['F-055', 'Reports', 'Equipment performance', 'Utilization, availability, downtime and production', 'Cost-analysis roles', 'Mechanical reports', 'Reports', '13.7 Equipment performance report', '9.5 Verify an equipment change', 'Standards affect the index', 'Complete'],
  ['F-056', 'Reports', 'Project closing', 'Consolidated closing workbook and print pack', 'Cost-analysis roles', 'Linked records', 'Reports', '18. Project closing', '12.2 Consistent backup', 'Not a completion certificate', 'Complete'],
  ['F-057', 'Reports', 'Quotation analytics', 'Status, pipeline, profitability and variance', 'Quotation roles', 'Quotations exist', 'Management reports', '5.15 Quotation analytics', '10.7 Quotation profitability', 'Blank variance means missing data', 'Complete'],
  ['F-058', 'Administration', 'Accounts', 'Create, reset, deactivate and reactivate accounts', 'TD, GM, Superadmin', 'Signed in', 'User accounts', 'Modify accounts by administrator', '4. User accounts and access management', 'Role hierarchy enforced', 'Complete'],
  ['F-059', 'Administration', 'Custom roles', 'Named role on one permission template', 'Superadmin', 'Template exists', 'Custom roles', 'Modify accounts by administrator', '4.4 Custom roles', 'Template change signs users out', 'Complete'],
  ['F-060', 'Administration', 'Configuration', 'Authority, purchase approvals, targets, catalogs', 'TD, GM, Superadmin', 'Signed in', 'Configuration', 'Modify configuration by administrator', '5. Operating configuration', 'Company-wide effect', 'Complete'],
  ['F-061', 'Administration', 'Quotation rules', 'Parameters, formulas, activities and releases', 'TD, GM, Superadmin', 'Signed in', 'Calculation settings', 'Modify configuration by administrator', '8. Engineering calculation configuration', 'Separate approver required', 'Complete'],
  ['F-062', 'Administration', 'Audit log', 'Read-only latest 250 entries', 'TD, GM, Superadmin', 'Signed in', 'Audit log', 'Modify audit access by administrator', '11. Data integrity and audit management', '250-entry window', 'Complete'],
  ['F-063', 'Administration', 'Backup', 'Consistent file backup and restore validation', 'Administrator', 'Server access', 'Operating system', 'Modify backup by administrator', '12. Maintenance, backup and recovery', 'Not built in', 'Complete'],
  ['F-064', 'Administration', 'Recovery', 'Administrator password reset script', 'Administrator', 'Server access', 'Script', 'Modify recovery by administrator', '2.8 Password recovery', 'Rotates one active administrator', 'Complete']
];

export const permissionMatrix = (() => {
  const roles = ['Technical Director', 'General Manager', 'Superadministrator', 'Project Coordinator', 'Project Manager', 'Site Engineer', 'Supply Officer', 'Mechanical Manager', 'Finance Officer', 'Administrative Officer', 'Design Engineer', 'Estimator/QS'];
  const areas = [
    ['Overview', 'View'],
    ['Projects', 'Scoped'],
    ['Engineering & quotation', 'Full'],
    ['Civil daily log', 'Scoped'],
    ['Pile & tie-back', 'Scoped'],
    ['Equipment', 'Scoped'],
    ['Maintenance', 'Scoped'],
    ['Mechanical log', 'Scoped'],
    ['Production standards', 'Manage'],
    ['Requests', 'Scoped'],
    ['HSE & quality', 'Scoped'],
    ['Reports', 'All sections'],
    ['Indirect costs', 'Full'],
    ['Configuration', 'Full'],
    ['Audit log', 'View'],
    ['User accounts', 'Manage']
  ];
  const grants = {
    'Overview': 'All',
    'Projects': 'All',
    'Engineering & quotation': ['Technical Director', 'General Manager', 'Superadministrator', 'Design Engineer', 'Estimator/QS'],
    'Civil daily log': 'All',
    'Pile & tie-back': 'All',
    'Equipment': 'All',
    'Maintenance': 'All',
    'Mechanical log': 'All',
    'Production standards': ['Technical Director', 'General Manager', 'Superadministrator', 'Mechanical Manager'],
    'Requests': 'All',
    'HSE & quality': 'All',
    'Reports': 'All',
    'Indirect costs': ['Technical Director', 'General Manager', 'Superadministrator', 'Finance Officer', 'Project Manager', 'Project Coordinator', 'Mechanical Manager'],
    'Configuration': ['Technical Director', 'General Manager', 'Superadministrator'],
    'Audit log': ['Technical Director', 'General Manager', 'Superadministrator'],
    'User accounts': ['Technical Director', 'General Manager', 'Superadministrator']
  };
  const rows = [['Area', ...roles]];
  for (const [area, level] of areas) {
    const allowed = grants[area];
    rows.push([`${area} (${level})`, ...roles.map(role => allowed === 'All' ? 'Yes, scoped' : allowed.includes(role) ? 'Yes' : 'No')]);
  }
  rows.push(['Revenue targets', ...roles.map(role => ['Technical Director', 'General Manager', 'Superadministrator', 'Finance Officer'].includes(role) ? 'Yes' : 'No')]);
  rows.push(['Cost analysis and financial summary', ...roles.map(role => ['Technical Director', 'General Manager', 'Superadministrator', 'Finance Officer', 'Project Manager', 'Project Coordinator', 'Mechanical Manager'].includes(role) ? 'Yes' : 'No')]);
  rows.push(['Project creation (default authority)', ...roles.map(role => role === 'Technical Director' || role === 'Superadministrator' ? 'Yes' : 'Configured')]);
  rows.push(['Contract change approval (default)', ...roles.map(role => role === 'Technical Director' || role === 'Superadministrator' ? 'Yes' : 'Configured')]);
  return rows;
})();

export const calculations = [
  ['C-001', 'Nail count', 'ROUNDUP(wall / spacing, 0)', 'wall 30 m, spacing 1.5 m', '20', 'F-011', 'Verified'],
  ['C-002', 'Nail bar length', 'drilling + nailExtra', '8 + 0.5', '8.5 m', 'F-011', 'Verified'],
  ['C-003', 'Total drilling', 'nails * drilling', '20 x 8', '160 m', 'F-011', 'Verified'],
  ['C-004', 'Total bar length', 'nails * barLength', '20 x 8.5', '170 m', 'F-011', 'Verified'],
  ['C-005', 'Bar weight', 'diameter^2 / steel * barTotal * bars * (1 + nailWaste)', '32 mm, 162, 170 m, 1, 3 percent', '1106.51 kg', 'F-011', 'Verified by independent arithmetic'],
  ['C-006', 'Wall area', 'wall * depth', '30 x 6', '180 m2', 'F-011', 'Verified'],
  ['C-007', 'Shotcrete volume', 'wallArea * thickness', '180 x 0.1', '18 m3', 'F-011', 'Verified'],
  ['C-008', 'Galvanized area', 'wallArea * (1 + meshWaste)', '180 x 1.10', '198 m2', 'F-011', 'Verified'],
  ['C-009', 'Wall depth', 'excavation + foundation', '8 + 0', '8 m', 'F-011', 'Verified'],
  ['C-010', 'Pile depth', 'wallDepth + embed', '8 + 2', '10 m', 'F-011', 'Verified'],
  ['C-011', 'Pile count', 'ROUNDUP(wall / spacing, 0)', '24 / 1.2', '20', 'F-011', 'Verified'],
  ['C-012', 'Pile length', 'piles * (pileDepth - foundation)', '20 x 10', '200 m', 'F-011', 'Verified'],
  ['C-013', 'Pile concrete', 'PI() * (pileDia / 2)^2 * pileLength', '0.6 m, 200 m', '56.55 m3', 'F-011', 'Verified'],
  ['C-014', 'Turnover', 'SUM(qty * rate at log date)', '10 x 40 + 5 x 20', '500 ETB', 'F-051', 'Matches automated test fixture'],
  ['C-015', 'Manpower cost', '(normal + overtime) x rate', '20 x 125', '2500 ETB', 'F-030', 'Matches automated test fixture'],
  ['C-016', 'Equipment charge', 'operating x rate + idle x rate x idle%', '10 x 1000', '10000 ETB', 'F-045', 'Matches automated test fixture'],
  ['C-017', 'Overhead', 'direct cost x rate', '12580 x 10 percent', '1253 ETB', 'F-051', 'Matches automated test fixture (rounded)'],
  ['C-018', 'Gross profit', 'turnover - total expense', '500 - 13783', '-13283 ETB', 'F-051', 'Matches automated test fixture'],
  ['C-019', 'Fuel benchmark', 'litres / drilling metres', 'e.g. 250 L / 100 m', '2.50 L/m reference', 'F-053', 'Reference only; tolerance configurable'],
  ['C-020', 'Gross margin', 'profit / turnover x 100', 'profit / turnover', 'percent', 'F-051', 'Blank when turnover is zero or incomplete']
];

export const discrepancies = [
  ['D-001', 'Scope', 'The supplied master prompt lists Planning, incentives, parallel approval paths and delegated authority.', 'These capabilities are outside the Phase 1A build and are not in the application.', 'Training must not demonstrate them.', 'Documented as a limit; no demonstration', 'Open (by design)'],
  ['D-002', 'Shoring mesh', 'The quotation workbook maps SH-64 to a mesh quantity.', 'The initial release keeps SH-64 manual because BZ12 references Y100, so the automated mapping is not reliable.', 'Training explains the manual line and the engineering confirmation.', 'Documented in UG 5.8 and AG 8.7', 'Open'],
  ['D-003', 'Diesel opening stock', 'An opening balance control could be expected in a stock ledger.', 'The diesel opening balance starts at zero; opening-stock import is not implemented.', 'Training says to record the first receipt as opening stock.', 'Documented as a limit', 'Open (by design)'],
  ['D-004', 'Configuration sections', 'The user guide describes four Configuration sections.', 'Quotation rules are a separate control surface opened from the quotation portfolio or configuration.', 'Training treats quotation rules as Chapter 8, not as a fifth tab.', 'Documented in AG 5.1 and 8.1', 'Resolved in training text'],
  ['D-005', 'Report numbering', 'Reports are often expected to be numbered in sequence.', 'The application labels Report 4, Report 6 and Report 7; Reports 1-3 and 5 are not labelled by number.', 'Training uses the application labels.', 'Not a defect; naming only', 'Closed'],
  ['D-006', 'UAT browser status', 'The UAT report records a Civil log save that was not observed in an earlier browser run.', 'The automated and persistent UAT suites now save and verify Civil logs through the API.', 'Training uses the verified API behavior and flags browser UAT as a separate acceptance activity.', 'Recorded in the validation report', 'Open for browser acceptance'],
  ['D-007', 'Screenshots', 'The master prompt requires annotated screenshots from the current application.', 'This build environment captures the browser panel at a reduced size, not usable for print.', 'No screenshots are embedded; the guides use labels and verified text.', 'Recorded in the package README', 'Open'],
  ['D-008', 'Video deliverables', 'The master prompt requires two MP4 training videos with narration.', 'This environment has no voice, video editing or full-screen recording capability.', 'Narration scripts, SRT subtitles, chapter index and source material are supplied; no MP4 is claimed.', 'Recorded in the package README', 'Open'],
  ['D-009', 'Approval preload', 'A new company may expect default approval bands.', 'No amount bands or revenue targets are preloaded.', 'Training requires configuration before routing.', 'Documented in AG 7', 'Open (by design)'],
  ['D-010', 'Actual overhead at project scope', 'Users may expect project actual overhead to include company costs.', 'Project actual overhead is not calculated while unallocated company costs exist.', 'Training explains the rule and the incomplete flag.', 'Documented in UG 16.8 and AG 5.5', 'Open (by design)']
];
