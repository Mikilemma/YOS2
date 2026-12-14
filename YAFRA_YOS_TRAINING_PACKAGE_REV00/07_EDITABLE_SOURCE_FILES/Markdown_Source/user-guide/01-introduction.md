# 1. Introduction to YAFRA Operating System

YOS is YAFRA's local operations system for project, Civil, Mechanical, Supply, equipment, cost and reporting records. It runs on one computer. It is not an internet service. The application stores its data in a local database and shows the same records to every authorized account on that computer.

YAFRA uses YOS for one reason: to connect the engineering estimate, the signed contract, the daily site record and the management report through shared record identities. A quantity entered by a Site Engineer is the same quantity that later appears in a weekly report and in the project closing export. The system does not keep a second copy in a spreadsheet.

## 1.1 What the system covers

- Engineering design inputs and quantity calculations for Soil Nailing, Shoring and Piling activities.
- Quotation preparation, pricing, approval, issue and client acceptance.
- Contract reconciliation and project registration.
- Civil daily logs, manpower, materials, expenses, constraints, HSE and quality records.
- Mechanical equipment registration, daily reports, fuel, maintenance and production standards.
- Requests, Supply pricing, purchase approval and material movements.
- Period, financial, operational, equipment and closing reports with Excel and PDF output.
- User accounts, roles, project access, configuration, catalogs and an audit log.

## 1.2 What the system does not cover

The current build is Phase 1A. Planning, incentive management, parallel approval paths, delegated authority and a configurable permission matrix are outside this build. YOS does not send email. It does not allocate company overhead to a project by a formula. It does not import an opening diesel balance. It does not reconstruct a historical rate when the old record saved no rate snapshot.

> A feature that is absent from this guide is absent from the application. Do not expect a button that the screens do not show.

## 1.3 The company workflow

YOS follows the work from the first design question to the closed project.

1. Engineering design. A Design Engineer or Estimator enters wall, pile, anchor and layer inputs in **Engineering & quotation**.
2. Quantity calculation. YOS applies the active calculation release and produces quantities.
3. Quotation preparation. The quantities become BOQ activities with rates and a supply matrix.
4. Quotation approval. Technical, Commercial and Management reviewers act in order.
5. Client acceptance. The offer records the selected option and the client decision.
6. Contract reconciliation. The signed quantities, rates, VAT basis and adjustments are compared with the offer.
7. Project registration. The contract becomes an active project with a BOQ, assignments and matrices.
8. Civil and Mechanical operations. Site Engineers and the Mechanical Manager record daily work.
9. Resource requests and procurement. Site needs become traceable requests with Supply pricing and purchase approval.
10. Daily reporting. The daily records feed period reports without re-entry.
11. Management checks. A coordinator or manager marks each daily record as checked.
12. Financial and operational analysis. Reports show turnover, cost, margin, performance and constraints.
13. Project closing. The closing workbook consolidates linked records and flags missing information.

> The chain is a chain of identifiers. A design row, a BOQ line, a daily log, a material movement and a report row keep their link. A broken link shows as an unpriced or incomplete value, never as an assumed value.

## 1.4 The departments and their records

| Department or role | Main records | Who depends on them |
| --- | --- | --- |
| Engineering and estimation | Design rows, quotation options, rates, supply matrix | Management, client, project team |
| Technical Director | Technical review, contract changes, configuration | All departments |
| General Manager | Commercial approval, management review, accounts | All departments |
| Project Coordinator | Project review of requests, log checks, project setup | Site, Supply, management |
| Project Manager | Project records, log checks, request review, reports | Site, management, Finance |
| Site Engineer | Civil daily logs, field records, HSE events, material movements, requests | Reports, Finance, Mechanical |
| Supply Officer | Prices, suppliers, lead times, purchase processing | Site, Finance |
| Mechanical Manager | Equipment assets, daily reports, fuel, maintenance, production standards | Civil, reports, Finance |
| Finance Officer | Cost records, targets, financial review | Management |
| Design Engineer | Design inputs and quotation drafts | Estimator, management |
| Estimator/QS | Quantities, pricing, BOQ, commercial review | Management, client |

## 1.5 Why accurate entry matters

Every daily record has a downstream effect.

- A Civil quantity with a BOQ line changes progress, earned value, turnover and the project time status.
- A manpower line with its saved rate changes direct cost, overhead and margin.
- A material receipt without a delivery note is rejected by the server, because the stock ledger must stay auditable.
- A Mechanical meter that does not balance is rejected, because operating, idle, downtime and standby hours must reconcile to the hour meter.
- A fuel split that does not equal the daily fuel total is rejected, because fuel per activity drives Report 6 and the soil-nail benchmark.
- A request without a matching approval band waits for configuration instead of moving silently.

## 1.6 Traceability and accountability

YOS keeps the identity of the person who acted, the role used, the time and the record version. Management checks, corrections, approvals, rejections and returns all append history. Records are not deleted from the state; a correction keeps the prior value and the reason. The audit log stores the latest 250 entries for Technical Director, General Manager and Superadministrator review.

> Do not share an account. You are accountable for the records saved under your username, even when a Superadministrator performs a workflow under a selected operational role.

## 1.7 The record lifecycle in one view

| Stage | Typical owner | Evidence left in YOS |
| --- | --- | --- |
| Draft | Author | Draft record, no submission |
| Submitted | Author | Status, timestamp, history entry |
| Reviewed | Coordinator, Manager or Technical Director | Check or approval action with comment |
| Priced | Supply Officer | Line price, supplier, lead time, quotation reference |
| Approved | Configured approver | Approval step, role, comment |
| Processing and completed | Supply or Mechanical | Movement, allocation or completion status |
| Checked | Coordinator or Manager | Check flag and checker identity |
| Corrected | Original author | Revision, reason, before and after values |
| Closed | Management | Closing export, not a legal completion certificate |

## 1.8 How to use this guide

The chapters follow the sidebar order. Each procedure states who may perform it, what must exist first, what each field means, what validation applies and which records change. Calculation sections show the formula, the inputs, a worked example and the report effect.

Screens in this guide are described by their labels. The application is the source of truth. If a label differs from this text after an update, follow the application and report the difference to the administrator.

# 2. Sign in and account management

## 2.1 Start YOS

1. Start the application from the project folder with `npm.cmd start`.
2. Open `http://127.0.0.1:3000` on the same computer.
3. The sign-in card shows the YAFRA logo, the product name and two fields.

> The application binds to loopback only. Another computer cannot open it over the network.

## 2.2 The sign-in screen

| Element | Meaning |
| --- | --- |
| Username | Your assigned username, not your display name |
| Password | Your private password |
| Eye button | Shows or hides the typed password |
| Sign in | Submits the credentials |

## 2.3 First sign-in

A new account is created with a temporary password and the flag **must change password**. After you sign in, YOS shows **Change your password** and does not open the workspace until you save a new password. The new password must have at least 12 characters.

1. Enter the current password.
2. Enter the new password twice does not apply: the form has one new-password field.
3. Select **Save password**.
4. The workspace opens after the server accepts the change.

> If the temporary password was already changed by someone else, ask an administrator for a one-time reset. Passwords cannot be read back.

## 2.4 Change your password later

1. Open the account menu at the upper right.
2. Select **Change password**.
3. Enter the current password, then the new password.
4. Select **Save password** or **Cancel**.

## 2.5 Your identity on screen

The account menu shows your display name, your `@username` and your role. When a Superadministrator performs a workflow role, the menu also shows **Superadministrator · performing [role] workflow**. The badge shows the first letters of your display name.

## 2.6 Restricted access

Access is checked twice: the screen hides a page you cannot use, and the server rejects a write you are not authorized to make. Restricted areas include:

- **Engineering & quotation** for all roles except Technical Director, General Manager, Superadministrator, Design Engineer and Estimator/QS.
- **Configuration**, **Audit log** and **User accounts** for Technical Director, General Manager and Superadministrator.
- **Indirect costs** and cost analysis reports for Technical Director, General Manager, Finance Officer, Project Manager, Project Coordinator, Mechanical Manager and Superadministrator.
- Revenue targets for Technical Director, General Manager, Finance Officer and Superadministrator.
- Project records outside your assignments. Technical Director, General Manager and Superadministrator have company-wide project scope.

> A hidden menu is not the security boundary. The server applies the rule even if the request is sent directly.

## 2.7 Sign out and session expiry

1. Open the account menu.
2. Select **Sign out**.
3. YOS clears the session cookie and returns to the sign-in card.

Sessions are stored on the server with an expiry time. A closed browser or an expired session returns you to sign-in. Unsaved text in an open form is lost. Save drafts where the screen offers a draft.

## 2.8 Common sign-in problems

| Symptom | Likely cause | Action |
| --- | --- | --- |
| "Invalid username or password" | Wrong username, wrong password, or inactive account | Check the username with your administrator. Do not retry many times. |
| Sign-in works but a page is missing | Role or project scope | Ask for the role or project assignment you need. |
| "Current password is not correct" | Typo or a reset already issued | Use the latest temporary password, then change it. |
| Password change rejected | New password shorter than 12 characters | Use 12 or more characters. |
| Session ends during work | Expiry or server restart | Sign in again and reopen the record. |

If both system administrator accounts are inaccessible, the local recovery script is run on the server computer by an authorized person: `node scripts/reset-local-admin-password.mjs td` or `gm`. It rotates an active administrator password, revokes sessions and prints a temporary password once.

# 3. The user interface

## 3.1 Layout

YOS has a left sidebar, a top bar and a content area.

- The sidebar groups menus under **WORKSPACE**, **OPERATIONS**, **INSIGHT** and **ADMINISTRATION**.
- The top bar shows the breadcrumb, global search, request alerts and the account menu.
- The content area shows the selected page.
- A footer shows the product version and company name.

## 3.2 Sidebar menus

| Group | Menu | Purpose |
| --- | --- | --- |
| Workspace | Overview | Dashboard, portfolio summary and items that need attention |
| Workspace | Engineering & quotation | Design, quotation, approval and client decision |
| Workspace | Projects | Project portfolio, registration and project detail |
| Operations | Requests | Request register, review, allocation, pricing and approval |
| Operations | Pile & tie-back | Field records for pile and anchor construction |
| Operations | Civil daily log | Daily Civil records, material, manpower, expenses, constraints |
| Operations | Equipment | Equipment register and income status |
| Operations | Maintenance | Maintenance work orders |
| Operations | Mechanical log | Daily equipment reports |
| Operations | Production standards | Effective-dated production benchmarks by equipment type |
| Insight | HSE & quality | Safety and quality register built from Civil records |
| Insight | Reports | Period, financial, operational, equipment and closing reports |
| Insight | Indirect costs | Actual company or project indirect cost register |
| Administration | Configuration | Authority, cost rules, approvals, targets, catalogs, quotation rules |
| Administration | Audit log | Read-only recent activity |
| Administration | User accounts | Accounts, custom roles, account list, project assignments |

The request badge on **Requests** counts requests that are not Processing, Completed or Rejected. The project badge counts registered projects. The alert bell counts current actions, aged requests, recent requester updates and material shortages.

## 3.3 Navigation

- Select a menu to open a page. The breadcrumb changes to the page name.
- Use the search button in the top bar to search records. Results open the related record.
- Use **Open** on a row to open a record. Use the back action of the page, not the browser back button, when a form has unsaved data.
- The mobile menu button hides or shows the sidebar on a small screen.

## 3.4 Tables, filters and actions

- Column headings label the data. Long tables scroll inside their card; the heading row stays visible.
- Filters apply to the table or report below them. Date ranges include both selected days.
- Status tags use colour: green for active, checked or completed; amber for pending, awaiting, returned or review; red for rejected or delayed; blue for processing.
- Action buttons sit in the card heading or the row. A destructive action asks for confirmation.

## 3.5 Forms

- A red asterisk marks a required field. The asterisk appears when the field becomes required, including after a selection changes.
- Dropdowns list only the values your role and the current record allow. An empty project list means no active project is assigned to you.
- Add-row buttons append a line. **Remove** deletes an unsaved line. Saved lines are corrected through the correction flow.
- **Cancel** closes the form and discards unsaved input. **Save** submits it to the server.

## 3.6 Validation and messages

| Message type | Appearance | What to do |
| --- | --- | --- |
| Field validation | Inline note or browser constraint | Correct the field. Do not bypass it. |
| Server rejection | Toast with the server text | Read the exact sentence. It names the rule that failed. |
| Success | Toast confirmation and updated table | Confirm the new row or status. |
| Conflict | "Records cannot be deleted" or reload message | Reload. Another account saved first. |
| Loading | Overlay or disabled control | Wait. Do not submit twice. |

## 3.7 Dates, money and units

- Dates use the business date in `Africa/Addis_Ababa` unless `YOS_TIME_ZONE` is set.
- A required date must be later than the submission date.
- Money is shown in ETB. Reports use two decimals unless a configuration sets the quotation money digits.
- Units are taken from the catalog item or BOQ line. Quantities are stored in the declared unit.
- Metres and kilograms are the internal quotation units. The form shows the declared unit.

## 3.8 Exports and print

- **Export Excel** downloads a workbook of the filtered rows shown in the preview.
- **Print / Save PDF** opens the browser print dialog. Choose the PDF printer to save.
- Browser pop-up blocking can stop a download. Allow downloads for `127.0.0.1`.
- The report preview, Excel and print view use one filtered data set. If they differ, reload and apply the filters again.

## 3.9 Attachments

Project, request, site-event and addendum records accept PDF, JPEG, PNG, WebP, text, Word and Excel files up to 6 MB. Uploaded files are stored in the local `data/attachments` folder with a database record and an audit entry. The uploader or a system administrator can delete a file after confirmation. HSE and quality photos require a caption and a location tag.

# 4. Overview and management dashboard

## 4.1 Purpose

The **Overview** page answers three questions: what is running, what is waiting, and where the portfolio stands. It is not a report. It is a live summary of records that already exist.

## 4.2 Components

| Component | Shows | Source | Who sees it |
| --- | --- | --- | --- |
| Active projects | Count of registered active projects in scope | Project records | All roles, scoped |
| Month BOQ value | Earned BOQ value for the current month | Civil log quantity × the contract rate effective on the log date | All roles, scoped |
| Open requests | Requests not Processing, Completed or Rejected | Request records | All roles, scoped |
| Logs awaiting check | Civil and Mechanical logs without a check | Daily records | All roles, scoped |
| Project portfolio | Project, client, progress and status | Project and Civil records | All roles, scoped |
| Needs your attention | Requests and checks that need the signed-in role | Request status and role rules | All roles, scoped |

## 4.3 KPI interpretation

- **Active projects** counts projects with status Active. A closed or on-hold project is not counted.
- **Month BOQ value** uses executed Civil quantity and the BOQ rate effective on each log date. A log without a usable rate is excluded and counted as a missing rate in financial reports.
- **Open requests** is a workload indicator, not a value. Use **View queue** to see the records.
- **Logs awaiting check** does not block reporting. The report shows checked and unchecked records; unchecked records remain visible.

## 4.4 The project portfolio table

Columns show the project, client, progress and status. Progress is derived from linked BOQ quantities and Civil daily entries. The **Open** button opens the project record.

> Progress is physical execution, not financial collection. A project can show high progress with unpaid invoices.

## 4.5 Needs your attention

The list uses the current role and project scope. It includes a request awaiting your action, a request pending for more than 24 hours, an escalation above the configured pending threshold, a recent update to your own request, and a material shortage reported in the last seven days. The alert bell uses the same source records and keeps no separate notification ledger.

## 4.6 Dashboard limits

- Month BOQ value needs BOQ rates. Missing rates show as incomplete in the financial summary.
- Revenue targets are not preloaded. **No monthly target configured** means no target record exists, not a zero target.
- The dashboard does not show profit. Use the financial summary in **Reports** for profit and margin.
