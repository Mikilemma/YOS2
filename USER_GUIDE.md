# YOS User Guide

An asterisk (*) marks a required field or table column. Some fields become required as you make selections. On the sign-in screen, use the eye button to show or hide your password.

YOS is YAFRA's local operations system for project, Civil, Mechanical, Supply, equipment, cost and reporting records. The interface uses YAFRA's deep blue `#1c2831` and green `#a2c617` brand colors.

## 1. Sign in and keep your account secure

1. Start YOS from the project folder with `npm.cmd start` and open `http://127.0.0.1:3000` on the same computer.
2. Sign in with the account provided by your administrator. New local installations use temporary initial credentials; change the password at first sign-in. Do not share passwords.
3. Use only the modules and projects assigned to your role. Access to project records is limited by assignments or explicit grants.
4. Use the account menu at the upper right to check your name, username and role, change your password, or sign out. Sign out when finished, especially on a shared workstation.

The left menu groups project work, operations, insights and administration. It scrolls independently on smaller screens. Open the bell in the upper right for current actions, warnings and recent request updates; select **Open** on an alert to go to its record.

The [Sidebar Guide](output/pdf/YOS_Sidebar_Guide.pdf) explains each menu and its contents. In **Configuration**, use the four section buttons to switch between **Authority & cost**, **Purchase approvals**, **Revenue targets**, and **Catalogs & rates**. Long tables scroll within their section while their headings stay visible.

The initial roles include Technical Director, General Manager, Project Coordinator, Project Manager, Site Engineer, Supply Officer and Mechanical Manager; Finance Officer and Administrative Officer accounts can also be created. Accounts are administered from **User accounts** by authorized administrators. Role capabilities and project scope are enforced by the server.

## 2. Administrator setup

Complete setup before entering operational transactions:

1. **User accounts:** create named accounts, assign the correct role and grant project access where needed.
   - A Technical Director or General Manager can create the first **Superadministrator** account while none exists. Once it exists, only a Superadministrator can create additional Superadministrator accounts. If no Superadministrator account is active, a Technical Director or General Manager can recover an existing Superadministrator account.
   - The account Role list shows **Superadministrator** as restricted when the signed-in user cannot create that role. Sign in with an existing Superadministrator account to add another one.
   - Superadministrators have company-wide access and can perform operational actions directly, including both Civil and Mechanical entry, corrections, checks and approvals. They can check their own entries and advance their own requests. Configured approval steps, data validation and audit history still apply.
   - Open **User accounts** in the sidebar to choose account creation, **Custom roles**, **Accounts** or **Project assignments**. Under **Custom roles**, select **Edit** to rename a role or change its permission template. Changing the template updates all assigned accounts and signs them out.
   - A Superadministrator can create a **Custom role** in User accounts by naming it and selecting an existing permission template. The new role has exactly that template's operational permissions; assign it when creating a user. The template cannot be Superadministrator.
   - For a role-specific workflow, a Superadministrator opens the upper-right account menu and selects **Perform workflow as**. This temporarily applies the selected operational role while retaining the Superadministrator's identity and company-wide project access. Administration remains in the menu; opening an administration page returns to Superadministrator authority. Approval sequence and record validations still apply.
2. **Operating rules:** set the authorized project-creation role, request approval bands (category, amount/significance and ordered approvers), idle-hour percentage, handling rate and report targets. Approval steps can use any supported role or a named active user. Purchase requests can wait for configuration if no matching approval rule exists.
3. **Reference data:** review work types, trades, materials, equipment types, request categories, responsibility items and supply items. Master-data additions do not automatically rewrite existing project matrices.
4. **Project setup:** confirm the authorized creator and required project-team assignments before the first project is registered.
5. Review migrated legacy records marked **Needs verification**. Verify their source documents before relying on them.

Approval bands and company revenue targets are not preloaded. Do not rely on purchase routing or target attainment until the relevant rules and targets have been configured.

## Engineering and quotation

Only the Technical Director, General Manager, Superadministrator, Design Engineer and Estimator/QS permission templates can open company-wide quotations. An administrator can assign those templates through User accounts. Project access remains separate.

### Activate a calculation release

1. Open **Configuration → Quotation rules**. Review the proposed REV00 inputs and formulas alongside the two original workbooks. The supplied templates are inactive until reviewed. Commercial percentages other than the workbook VAT are zero until configured.
2. Review **Parameters**. Set the scope to Company, a work type or a template. Use whole percentages, such as 3 for three percent. A quotation override applies to that option and requires a reason. Quantity formulas use metres and kilograms internally. Inputs and displayed results follow their declared units. Rounding inside a formula applies to the internal value. The moneyDigits setting controls line and tax rounding.
3. For new work, add the work type under Catalogs, then a design template, fields, formulas and BOQ mappings. Use a parameter for a fixed quantity, an expression result for a calculated quantity, manual for a hand-entered quantity or rate for a rate-only line. Grouping expands one item per distinct numeric value. A choice such as shot:combined excludes other variants in the same family. Review the supply defaults and approval order.
4. Use **Test calculations** to compare representative inputs with the active rules. Cross-check against independently verified quantities and pricing before release. Check Shoring foundation signs, stiffener spacing, concrete-bearing lengths and AH52 waler volume. SH-64 mesh stays manual because BZ12 references Y100. Neither broken supply references nor external workbook links are evaluated. Confirm responsibilities explicitly.
5. Supply an effective date and change reason. Choose **Propose release**. A second authorized manager can inspect and approve under **Release history** with an independent validation reference. Superadministrator can also approve directly. Future releases become applicable on their effective business date. New offers and revisions use the current release. Existing drafts keep their release until explicitly refreshed. Approved offers stay frozen.

### Prepare and approve an offer

1. In **Engineering & quotation**, create a draft. Add one uniquely named row per layer or wall. Add an anchor row for each anchor layer and enter its strand count and drilling length. Use separate rows for different walls. Duplicate an option to compare alternatives.
2. Confirm supply responsibilities and any parameter overrides, then calculate. Check the calculations tab for each source quantity. Supply a manual quantity and reason for SH-64 or exclude it if inapplicable. Use only one pricing variant per family. Review rates, specifications and grouping before submission.
3. Supply direct rates or add resources under Cost. Consumption multiplies quantity by rate. Productivity divides hourly cost by output per hour. Linked non-YAFRA supplies contribute zero. Waste is applied per resource. Overhead, risk, contingency and markup compound in sequence. Discount precedes VAT. Verify catalog units and productivity against the activity before using them. Historical productivity suggestions use accessible checked logs.
4. Save drafts before leaving. Submitting validates all options. The initial review order is Technical Director, Estimator/QS, then General Manager. Return for revision with a reason when necessary. **Mark issued** records an issue internally. It does not deliver a message. Download the offer in Excel or use browser print for PDF. Record the selected option and client decision reference.
5. An authorized project creator with management quotation access can convert an accepted offer once. Confirm project assignments, dates, contract quantities, rates and material responsibility against signed documents. Direct registration remains available. VAT-inclusive is the initial comparison basis. Confirm or change it. Record the approval reference and reason for any monetary adjustment or difference. Operational earnings use BOQ rates excluding tax, so enter tax-exclusive rates. Existing project figures are preserved. Use **Contract reconciliation** for verified original baselines without BOQ amendments.
6. **Reports → Quotation analytics** shows the latest revision per offer. Management can compare accepted offers with signed and executed quantities. Missing cost breakdowns and unlinked resource estimates remain blank. Material comparisons use linked catalog items and include recorded waste. Equipment comparisons use checked records with matching production metrics and units.

## 3. Create and maintain a project

An authorized account creates projects from the **Projects** area. Complete the project identity and location, client/contract details, project manager and site engineer, contract dates and terms, and BOQ. Contract dates are required. **Category** is the project's primary work type; **Scope** lists any additional work types included in its contract. The BOQ picker offers Piling and Shoring activities from **BOQ SHORING** and Soil Nailing activities from **BOQ Soil Nailling**, according to Category and Scope. Pile construction rows are assigned to Piling; shotcrete, anchors, beams and shoring mobilization are assigned to Shoring. Matching entries on each SPECIFICATIONS sheet can be selected for the BOQ line, with their source saved beside the specification. The specifications also contain alternative material-supply and concrete-grade wording that must be checked against the signed BOQ before editing a line. Review the selected line's description, unit, quantity, rate and rate-only setting against the signed BOQ. Add a design quantity only when it is known from the source. Additional custom work types use one typed BOQ line per row. Assign the project responsibility, supply and material matrices from the maintained catalogs. The material ownership matrix must cover the required catalog items before the server accepts project creation.

For each BOQ line, select a matching entry from the workbook **SPECIFICATIONS** sheet or enter a custom project specification. The saved specification and its source appear in project details. Later specification changes use an approved BOQ amendment, which records the prior and revised line.

Project progress and earned value are derived from BOQ lines and linked Civil daily logs. Contract addenda and extensions of time are recorded as approved, append-only changes with approval references. Correct project details through the correction flow so prior values and reasons remain in the history. Matrix revisions are linked to an approved addendum.

Project visibility follows direct Project Manager/Site Engineer assignments or explicit administrator grants. Technical Director, General Manager and Superadministrator accounts have company-wide access.

## 4. Civil daily work

### Daily logs

The Site Engineer records a Civil daily log against an assigned, active project and work date. Enter work and BOQ activity quantities, manpower lines and hours, equipment, materials, fuel where applicable, expenses, delays, and any safety/quality observations. Attribute work and resources to the appropriate BOQ activity or permitted overhead/workshop allocation. Use the saved source rates; do not enter duplicate fuel or material costs in the expense section because those costs belong in their linked ledgers.

Civil logs are recorded without an approval gate. The Project Coordinator or Project Manager checks them. Reports show checked and unchecked records. If a submitted log needs correction, the Site Engineer uses the reasoned correction flow; the revision is retained and the management check resets.

### HSE, quality and constraints

Record observations, incidents, near misses, inspections and nonconformities on the daily source record. Photos/supporting files attach to the specific event; photo uploads require a caption and location tag. Record delay cause, lost hours, affected activity, effect, owner and status so the delay register can be filtered from its source logs. Action-status updates are retained in history.

## 5. Requests, Supply pricing and purchase approval

1. A Site Engineer or other authorized requester submits a request with a category, priority, work location, need date, item lines, units, quantities and estimated unit costs. Link catalog items where possible. Give a reason for free-text items. Link a project/BOQ line or Mechanical asset when required by that request type.
2. The request first goes to project review by the configured coordinator/manager route. Returned or rejected requests require a comment. A requester cannot approve their own request.
3. Supply records the source and price for every line, including currency (currently ETB), lead time, supplier/stock reference and quotation reference. Supply pricing is separate from purchase authorization.
4. The priced request follows the configured category and amount/significance approval bands in their configured order. It can route through named accounts or roles. A missing matching rule leaves it waiting for configuration.
5. Approvers may approve, return or reject with a comment. A returned request can be corrected by the requester/coordinator; corrections preserve the prior revision and clear Supply prices so Supply can re-price the revised request.
6. Supply processes an approved request and records the resulting stock/movement information in the relevant material ledger.

For fuel, the system draws issue cost from the oldest available priced receipt batch first (FIFO). New Mechanical daily reports split fuel liters across linked BOQ activities, and the split must reconcile to the report's fuel total and shared issue/use records. Historical fuel issues without receipt rates remain unpriced. The diesel opening balance starts at zero; opening-stock import/correction is not implemented.

## 6. Mechanical equipment and maintenance

The Mechanical Manager registers equipment against an equipment type, then records meter-balanced daily reports for the applicable project/date. Link project-based assets only when the Civil equipment request is approved, mobilized and valid for the reporting date. Enter production and operating buckets so they reconcile to the meter, and record actual fuel split by BOQ activity. Reported costs use saved source rates and the rates applicable to that record date.

The Mechanical Manager, Technical Director, General Manager or Superadministrator can add effective-dated production standards. Prior standards remain in the history, and saved daily reports retain the standard that applied on their date.

Rented equipment must link to a completed equipment request with the matching approved ETB/hour quote, supplier and quotation reference. The configured hourly handling amount is added to the quote; Mechanical internal income and Civil cost use the same quote-plus-handling total. Idle charge uses the effective-dated configured percentage (initial default 50%); downtime and yard standby are excluded. Verify hire extensions before relying on charges after the registered end date.

Create maintenance work orders separately from daily reports. Record the fault/event, start and end times, linked processed spare-part request where relevant, labour, cause, return-to-service meter and approver. Work-order labour is included once in Mechanical cost reports; do not duplicate it in the daily report.

## 7. Reports and exports

Open **Reports**, select the report type and available date/project/wing/work-type/equipment/check-status filters, then preview before exporting. Daily, Monday-to-Sunday weekly, monthly, annual and custom-range reports derive from shared project, log, equipment, manpower, material and rate records. Excel exports contain the filtered source data; the PDF/print view uses the browser print dialog. Project closing and equipment reports bring together the linked detail and flag missing or unpriced records.

Revenue target schedules support weekly, monthly and annual periods. Configure target values before using target-attainment comparisons. Report 4 is the filtered constraints register. Report 6 presents fuel by BOQ activity and compares matching soil-nail drilling quantities with the 2.50 L/m workbook reference; configure an excess tolerance if it is needed. Historical logs without activity-level fuel splits are marked unallocated.

Use the source-ledger detail reports to investigate totals. Project total expense/profit can be unavailable when costs are unallocated or incomplete. The closing export does not certify that a project is ready to close.

## 8. Accounts, audit and help

Technical Director, General Manager and Superadministrator accounts can view and export the latest 250 audit entries. Audit records are read-only. In-app request alerts are available; email delivery is not configured.

If a request waits for approval, ask an administrator to check the configured approval band for its category and amount/significance. If a report shows unpriced/unallocated values, inspect the source request, receipt/issue and activity split rather than filling a value by assumption. For migrated records marked **Needs verification**, verify against source documents before updating them.

YOS currently runs on the local computer only; it is not configured for internet deployment. The broader TOR items Planning, incentive management, parallel approval paths and delegated authority are outside the current Phase 1A implementation. Historical rates cannot be reconstructed where the old record did not save a rate snapshot. Actual indirect costs are reportable at company level when entered, but no project allocation formula is assumed. Review the **Current limits** section in `README.md` for the maintained implementation boundaries.
