# 1. System architecture

## 1.1 What YOS is made of

YOS is one Node.js process, one SQLite database and a set of browser files.

- **Runtime:** Node.js 22.13 or newer, using the built-in `node:sqlite` module. No package download is required.
- **Server entry:** `server.mjs` loads `src/server/index.mjs`.
- **Server:** a plain `node:http` server. It serves the browser files and handles the API.
- **Client:** ordered classic scripts. There is no bundler and no build step. `index.html` lists the load order and `src/web/init.js` starts the first render after all modules load.
- **Database:** `data/yos.sqlite`.
- **Files:** uploaded project, request, site-event and addendum files in `data/attachments`.

## 1.2 How the modules exchange data

```
Browser (client state)
   |  GET /api/bootstrap, PUT /api/state
   v
HTTP server (src/server/index.mjs)
   |  role check, project scope, validation
   v
app_state JSON row  +  users / sessions / audit / attachments / project_access
   |
   +-> quotations: estimate_releases, estimates, estimate_contracts
```

- On sign-in, the browser loads the bootstrap payload: the signed-in user, the active accounts, the project assignments and a project-scoped copy of the state.
- The browser keeps the working state in memory. A save sends the whole state, the last known revision and a reconciliation value.
- The server rejects a save whose revision is stale, whose scope is not allowed, or whose business rule fails. It merges only the records the account may change.
- Audit, session, attachment and account changes go straight to their own tables.

## 1.3 The data model

| Store | Contents |
| --- | --- |
| `app_state` | One JSON row with settings, catalogs, projects, requests, daily logs, equipment, movements, addenda, EOTs, indirect costs, maintenance, field records and revisions |
| `users` | Account, role, password hash, active flag, must-change flag, optional custom role |
| `custom_roles` | Custom role name and its base permission template |
| `sessions` | Session token hash, expiry and optional acting role |
| `audit_log` | User, role, action, record, details and time |
| `file_attachments` | File metadata and storage key |
| `project_access` | Explicit project grants |
| `estimate_releases` | Proposed, approved and rejected calculation releases |
| `estimates` | Quotation drafts, reviews and decisions |
| `estimate_contracts` | Signed-contract reconciliation records |

## 1.4 Authentication and sessions

- Passwords are hashed with Node `scrypt` and a per-account salt.
- The session token is random. The server stores only its SHA-256 hash.
- The cookie is `HttpOnly` and `SameSite=Strict`. The server binds to `127.0.0.1`.
- Sessions expire. A password change or reset revokes existing sessions for that account.

## 1.5 Project scope

Two layers decide what a user sees.

1. **Role**: global, project-assigned or operational only.
2. **Project grant**: the named Project Manager and Site Engineer see their project; other users need an explicit grant.

Technical Director, General Manager and Superadministrator have company-wide project scope. Supply and Mechanical receive the operational records their work needs.

## 1.6 Audit

Audited actions include sign-in, account and role changes, project grants, configuration changes, record creation, corrections, approvals, attachment upload and deletion. The audit screen shows the latest 250 entries.

## 1.7 Limits of the architecture

- One process serves one company database on one computer.
- No email, no external queue, no multi-site replication.
- Attachment and database backup are operating-system tasks, not built-in scheduled jobs.
- The application is not hardened for internet exposure.

# 2. Installation and startup

## 2.1 Requirements

| Requirement | Value |
| --- | --- |
| Node.js | 22.13 or newer |
| Disk | Space for the database and attachments |
| Network | Loopback only; no inbound internet rule |
| Browser | A current Chromium, Edge or Firefox |

## 2.2 Files and folders

| Path | Purpose |
| --- | --- |
| `server.mjs` | Launch entry |
| `src/server/` | Server, routes, services and state repository |
| `src/web/` | Browser files, styles and assets |
| `data/yos.sqlite` | Operational database |
| `data/attachments/` | Uploaded files |
| `data/uat/` | Persistent scripted test database |
| `reference-catalogs.json` | Source equipment, trade and material catalog |
| `docs/` and `output/pdf/` | Sidebar guide source and PDF |

## 2.3 Start the application

1. Open a terminal in the project folder.
2. Run `npm.cmd start` on Windows, or `npm start` elsewhere.
3. Wait for `YAFRA Operating System ready at http://127.0.0.1:3000`.
4. Open the address in a browser on the same computer.

## 2.4 Port and environment

| Variable | Default | Effect |
| --- | --- | --- |
| `PORT` | 3000 | HTTP port |
| `YOS_DATA_DIR` | `data` | Database and attachment folder |
| `YOS_TIME_ZONE` | `Africa/Addis_Ababa` | Business date for validation and releases |
| `YOS_INITIAL_PASSWORD` | `WelcomeYOS2026!` | Temporary password for new accounts on a new database |

> Change the initial password before the first operational start. The README default is public knowledge.

### Example: run on another port

```
set PORT=3010
npm.cmd start
```

The server still binds to loopback.

## 2.5 First start

On a new database the server:

1. Creates the data folder.
2. Creates the tables.
3. Seeds the initial settings, catalogs and accounts.
4. Seeds the quotation rules.

The initial accounts are `td`, `gm`, `coordinator`, `pm`, `engineer`, `supply` and `mechanical`. Each must change the temporary password at first sign-in.

## 2.6 Safe shutdown and restart

1. Ask users to sign out and stop entry.
2. Close the server with `Ctrl+C` in its terminal.
3. Wait for the process to exit.
4. Restart with `npm.cmd start`.

For a consistent file copy, stop the server first. The database uses write-ahead logging, so a copy taken while the server runs can miss the current write-ahead file.

## 2.7 Training and test environments

| Command | Purpose | Database |
| --- | --- | --- |
| `npm test` | Structure smoke test and operations end-to-end test | Temporary, removed |
| `npm run test:operations` | Operations end-to-end only | Temporary, removed |
| `npm run test:uat` | Persistent scripted UAT | `data/uat/yos.sqlite` |
| `npm run uat:status` | List saved UAT runs | `data/uat/yos.sqlite` |
| `npm run start:uat` | Start the UAT app on port 3338 | `data/uat/yos.sqlite` |

The UAT accounts are `td`, `pm`, `engineer` and `mechanical`, with password `<username>Operations2026!`.

> Never demonstrate or test on the operational database. Use the UAT folder.

## 2.8 Password recovery

If both administrator accounts are inaccessible, stop the server and run one of:

```
node scripts/reset-local-admin-password.mjs td
node scripts/reset-local-admin-password.mjs gm
```

The script rotates only an active administrator password, revokes the sessions, records an audit entry and prints a random temporary password once. It does not run automatically. The person signs in and changes the password.

## 2.9 Startup failures

| Symptom | Cause | Action |
| --- | --- | --- |
| `node` not found | Node not installed or not on PATH | Install Node 22.13 or newer |
| `Cannot find module 'node:sqlite'` | Older Node | Upgrade Node |
| `EADDRINUSE` | Port already in use | Stop the other process or set `PORT` |
| Data folder error | Permission or path | Use a writable folder and a correct `YOS_DATA_DIR` |
| Blank page | Browser cache or script error | Reload with cache disabled; check the server console |

# 3. Superadministrator functions

## 3.1 Authority

The Superadministrator is a base role with company-wide project scope and access to all operational and administrative areas.

- View every project and record.
- Create and manage accounts, including other Superadministrators once one exists.
- Create custom roles.
- Change configuration, catalogs, rates and quotation rules.
- Enter or correct Civil and Mechanical records.
- Check logs and advance requests.
- Create projects and record contract changes.
- Open the audit log.
- Propose and approve calculation releases.

## 3.2 What still applies

The Superadministrator does not bypass business validation.

- Required fields, unit checks, meter balance and fuel split still apply.
- Approval steps still apply. A Superadministrator acting in a workflow role follows that role's route.
- Self-approval is still checked for ordinary requests.
- Every write is audited with the real account identity.
- The configured release must be approved before a new quotation starts.
- A quotation still needs a separate approver unless the actor is a Superadministrator.

> A Superadministrator can approve a release alone. That is a control decision, not a technical shortcut. Use it only when the business accepts the risk.

## 3.3 Perform workflow as

1. Open the account menu.
2. Select a role in **Perform workflow as**.
3. The session keeps the Superadministrator account identity and company-wide scope, but operational checks use the selected role.
4. Opening an administration page returns the session to Superadministrator authority.

Use this feature to test a role's real experience without creating a second account.

## 3.4 Administrator overview

| Task | Where |
| --- | --- |
| Create accounts and resets | User accounts |
| Create custom roles | User accounts → Custom roles |
| Grant project access | User accounts → Project assignments |
| Set authority and cost rules | Configuration → Authority & cost |
| Set purchase approval bands | Configuration → Purchase approvals |
| Set revenue targets | Configuration → Revenue targets |
| Maintain catalogs and rates | Configuration → Catalogs & rates |
| Control quotation rules | Configuration → Quotation rules |
| Review activity | Audit log |
| Record actual indirect costs | Indirect costs |

# 4. User accounts and access management

## 4.1 The four sections

Open **User accounts**. The page has four working areas: account creation, **Custom roles**, **Accounts** and **Project assignments**.

## 4.2 Create an account

1. Enter the **Username**. Use lowercase letters, digits, dots, underscores or hyphens, 3 to 40 characters, starting with a letter or digit.
2. Enter the **Display name**, 2 to 100 characters.
3. Select the **Role**.
4. Select **Create account**.
5. The server shows a **Temporary password** once. Give it to the person privately.
6. The person signs in and changes it before entering the workspace.

The account starts active and with `must change password`.

## 4.3 Role creation limits

| Actor | May create |
| --- | --- |
| Technical Director | Non-administrator roles |
| General Manager | Ordinary roles, including Technical Director and General Manager accounts |
| Superadministrator | Any role, including Superadministrator |
| Technical Director or General Manager, before any Superadministrator exists | The first Superadministrator |
| Technical Director or General Manager, when all Superadministrators are inactive | Recovery of an existing Superadministrator |

No one creates or manages an account above their own level. The server checks this, not only the screen.

## 4.4 Custom roles

A custom role is a display name attached to one existing permission template. It has that template's permissions. It cannot use the Superadministrator template.

1. Open **Custom roles**.
2. Enter the role name.
3. Select the permission template.
4. Select **Create role**.
5. Assign the custom role when creating a user.

Editing a role name or its template updates every assigned account and signs those users out. Announce the change before you save it.

## 4.5 The account list

**Accounts** shows every account, its role, custom role and status.

| Action | Effect |
| --- | --- |
| Reset password | Issues a one-time temporary password and revokes sessions |
| Deactivate | Blocks sign-in; blocked when the user has active project or open-action assignments, or is the last active system administrator |
| Reactivate | Restores sign-in |
| Search | Filters the list |

Display names and roles are not editable yet. Create the correct account and deactivate the wrong one, or reset access as the policy requires.

## 4.6 Project assignments

1. Open **Project assignments**.
2. Select the **User**. Executives with company-wide scope are not in the list.
3. Select the **Project**.
4. Select **Grant project access**.
5. To remove a grant, select **Revoke** on the assignment.

Direct assignment as Project Manager or Site Engineer also grants access. Revoking an explicit grant does not remove a direct assignment.

## 4.7 Testing access

1. Create a test account with the real role.
2. Grant only the projects it should see.
3. Sign in as the test account.
4. Confirm the menus, the project list and a blocked write.
5. Deactivate the test account.

## 4.8 Permission matrix

The complete matrix is in `06_QUALITY_ASSURANCE/Permission_Matrix_REV00.xlsx`. The main rules are:

| Area | Allowed roles |
| --- | --- |
| Overview and projects | All roles, project-scoped |
| Engineering & quotation | Technical Director, General Manager, Superadministrator, Design Engineer, Estimator/QS |
| Civil daily log and field records | Site Engineer, coordinator, manager, executives |
| Mechanical log, equipment, maintenance | Mechanical Manager, executives |
| Requests create | Site Engineer, Mechanical Manager, coordinator and executives |
| Project review | Project Coordinator, Project Manager, Superadministrator |
| Supply pricing | Supply Officer, Superadministrator |
| Purchase approval | Configured role or named approver |
| Reports | All roles, with cost and target sections restricted |
| Configuration, audit, accounts | Technical Director, General Manager, Superadministrator |
| Revenue targets | Technical Director, General Manager, Finance Officer, Superadministrator |
| Cost analysis and indirect costs | Technical Director, General Manager, Finance Officer, Project Manager, Project Coordinator, Mechanical Manager, Superadministrator |

# 5. Operating configuration

## 5.1 Where settings live

Open **Configuration**. The page has four sections:

1. **Authority & cost**
2. **Purchase approvals**
3. **Revenue targets**
4. **Catalogs & rates**

Quotation rules have their own entry from the quotation portfolio and from configuration.

Settings are company-wide. A change affects the workflow for everyone. Some changes affect only future records; others affect future calculations.

## 5.2 Authority and cost fields

| Field | Type and unit | Allowed values | Default | Who changes it | Used by |
| --- | --- | --- | --- | --- | --- |
| Project creation authority | Role | Project Coordinator, Project Manager, Technical Director, General Manager, Superadministrator | Technical Director | TD, GM, Superadmin | Project creation |
| Contract change approver | Role | Configured roles | Technical Director | TD, GM, Superadmin | Addenda, EOTs, matrix and BOQ amendments |
| Equipment income status authority | Multi-select roles | Active roles | Finance Officer, Technical Director, General Manager, Superadministrator | TD, GM, Superadmin | Equipment income status |
| Idle equipment rate | Percent | 0 to 100 | 50 | TD, GM, Superadmin | Mechanical idle charge |
| New idle rate effective date | Date | Today or later | None | TD, GM, Superadmin | Future idle charges |
| Reason for idle-rate change | Text | Required with a date | None | TD, GM, Superadmin | Idle rate history |
| Rental handling | ETB per hour | Non-negative | Not set | TD, GM, Superadmin | Rented asset charge |
| Overhead method | Choice | Percentage or Actual | Percentage | TD, GM, Superadmin | Financial reports |
| Overhead percentage | Percent | 0 to 100 | Not set | TD, GM, Superadmin | Percentage overhead |
| Fuel issue/use tolerance | Litres | Non-negative | Not set | TD, GM, Superadmin | Fuel variance rejection and Report 6 |
| Soil-nail fuel tolerance | L/m above 2.50 | Non-negative | Not set | TD, GM, Superadmin | Soil-nail benchmark flag |
| At-risk gap | Percentage points | Number | 5 | TD, GM, Superadmin | Project time status |
| Delayed gap | Percentage points | Number | 15 | TD, GM, Superadmin | Project time status |
| Pending escalation | Hours | Minimum 25 when set | Not set | TD, GM, Superadmin | Alert escalation |

> The percentage overhead uses direct cost as its basis. Do not set a rate until Finance confirms the company rule.

## 5.3 Changing the idle rate

1. Enter the new idle percentage.
2. Enter the effective date.
3. Enter the reason.
4. Save configuration.

The idle rate is effective-dated. Prior daily reports keep their saved percentage. A future date does not change today's charge. The idle rate history shows every revision.

## 5.4 Changing the overhead method

1. Select **Percentage** or **Actual**.
2. For percentage, enter the rate.
3. Save.

- Percentage overhead is direct cost × rate.
- Actual overhead uses recorded indirect costs. A project counts directly assigned costs only when no unallocated company cost remains; otherwise the project actual overhead is not calculated.
- A change does not rewrite saved reports; it changes the next calculation.

## 5.5 Indirect costs

Open **Indirect costs** to record actual company or project costs.

| Field | Rule |
| --- | --- |
| Date | Cost date |
| Cost head | Configured head, for example office rent |
| Amount (ETB) | Positive amount |
| Project attribution | A project, or blank for company cost |
| Description | What the cost is |
| Reference | Invoice or voucher |

Add a **Cost head** when the list does not cover the cost. Cost heads are maintained in configuration.

Rules:

- A company cost with no project stays unallocated.
- Unallocated cost is counted once in company results.
- It is not spread to projects by formula.
- A project report cannot show actual project overhead while unallocated company costs exist.

## 5.6 Time status and alerts

- **At-risk** shows when elapsed time is ahead of progress by the configured percentage points.
- **Delayed** shows at the second threshold.
- The dashboard alert uses 24 hours for pending requests, plus the optional escalation threshold.
- The escalation threshold must be at least 25 hours when set.

## 5.7 Verify a change

1. Save the configuration.
2. Read the confirmation message.
3. Open a record that uses the value.
4. Confirm the new value appears where it should.
5. Confirm an old record keeps its saved snapshot.

# 6. Catalogs and master data

## 6.1 The catalogs

| Catalog | Contents | Used by |
| --- | --- | --- |
| Work types | Piling, Shoring, Soil Nailing, Micro Piling, Other and additions | Projects, quotations, reports |
| Request categories | Civil and Mechanical category codes and routing notes | Requests |
| Responsibility items | Site, survey, design, permits, testing and similar | Project responsibility matrix |
| Supply items | Materials and services grouped by type | Project supply matrix, requests |
| Equipment types | ID, name, rate unit, hourly rate | Equipment, calculation, reports |
| Manpower trades | Trade ID, name, unit rate | Civil manpower |
| Materials and parts | ID, name, unit, source rate | Material ledger, requests, quotation cost |
| Fault codes | Code and description | Maintenance |
| Ground classes | Soil and rock classes | Quotation design |

## 6.2 Add a catalog item

1. Open **Configuration → Catalogs & rates**.
2. Select the catalog.
3. Select **Add entry**.
4. Complete the fields.
5. Enter **Why is this catalog entry being added?**
6. Save.

New items are append-only. The reason is part of the record.

## 6.3 Add a work type

A work type becomes available for projects and quotations only when it exists in the work type catalog.

1. Add the work type.
2. Save.
3. Create or edit the design template and BOQ activities in quotation rules.
4. Approve a release that uses the work type.

A release is rejected when an active template or activity uses a work type that is not in the catalog.

## 6.4 Effective-dated rates

Equipment, manpower and material rates support revisions.

1. Select **Revise rate** on an item.
2. Enter the new rate.
3. Enter the effective date.
4. Enter the reason and approval reference.
5. Select **Save rate revision**.

Rules:

- A revision applies to records on or after its effective date.
- A daily log keeps the rate snapshot saved at entry.
- A catalog edit without a revision does not rewrite historical logs.
- The supplied workbook rates have no source effective dates. Do not invent one.

## 6.5 Consequences of changing master data

| Change | Existing records | Future records |
| --- | --- | --- |
| Add a catalog item | Unchanged | Available |
| Rename a catalog item | Prior display name stays on old records | New name appears |
| Add a work type | Unchanged | Available after a release |
| Revise a rate | Keep their snapshots | Use the new effective rate |
| Add a request category | Existing requests unchanged | New requests can use it |
| Amend a matrix item | Existing project matrices unchanged | New projects use the new catalog |

> Master data is not a correction tool. Do not edit a catalog to fix one project record. Correct the source record.

## 6.6 Reference data review

Before operation, review the supplied equipment types, trades and materials against the source workbook. The catalogs carry source sheet and row references. Keep those references.

# 7. Request approval configuration

## 7.1 The approval engine

A purchase approval band is chosen by wing, category and basis.

```
wing + categoryCode + (amount range OR significance) = band
band = ordered approver steps
```

A request uses the first matching band by sequence. Within the band, steps run in order. If no band matches, the request waits at **Pending purchase approval** with a configuration warning.

## 7.2 Create a band

1. Open **Configuration → Purchase approvals**.
2. Select **Add rule**.
3. Select the **Wing**.
4. Enter or select the **Category code**.
5. Select the **Basis**: amount or significance.
6. For an amount band, enter the minimum and maximum. The minimum is inclusive; the maximum is exclusive; blank means no upper bound.
7. For a significance band, select the significance label.
8. Select the approver role, or name one active account.
9. Select a substitute role if the step can resolve to the requester.
10. Enter the sequence number.
11. Save.

## 7.3 Example bands

| Wing | Category | Basis | Min ETB | Max ETB | Step 1 | Step 2 |
| --- | --- | --- | --- | --- | --- | --- |
| Civil | CV-MAT | Amount | 0 | 50,000 | Project Coordinator | Supply Officer |
| Civil | CV-MAT | Amount | 50,000 | 500,000 | Project Manager | General Manager |
| Civil | CV-MAT | Amount | 500,000 | (none) | Technical Director | General Manager |
| Mechanical | MC-SP | Amount | 0 | 100,000 | Mechanical Manager | Technical Director |
| Civil | CV-EQ | Significance | High | | Technical Director | General Manager |

Numbers are examples only. YOS preloads no bands.

## 7.4 Which band wins

A band matches when:

- The wing matches.
- The category matches.
- The amount basis matches the request price, or the significance label matches.
- The price is at or above the minimum and below the maximum.

If two bands match, use the configured sequence deliberately. Keep bands non-overlapping.

## 7.5 Named approvers and substitutes

- A named approver must be an active account.
- If the named approver is the requester, the step resolves to the substitute role.
- A role step whose role matches the requester also resolves to the substitute role.
- A substitute role must exist and differ from the requester's role, or self-approval remains impossible.

## 7.6 Missing routing

A missing route is a configuration defect, not a request defect.

1. Open the stuck request.
2. Read the price and category.
3. Compare with the bands.
4. Correct the band or the request.
5. Ask the approver to act.

## 7.7 Verify the route

Use a test database. Create three requests at low, middle and high values. Confirm each stops at the intended approver and that a return works.

# 8. Engineering calculation configuration

## 8.1 Where the rules live

The quotation rules contain:

- Parameters.
- Template inputs.
- Formulas.
- BOQ activities.
- Templates.
- Ground classes.
- Supply defaults.
- Reviewer roles.
- Release history.

Open **Configuration → Quotation rules**, or **Calculation settings** from the quotation portfolio.

## 8.2 Parameters

| Field | Meaning |
| --- | --- |
| Code | Variable name, for example `nailWaste` |
| Value | Numeric value |
| Unit | Declared unit |
| Scope | Company, work type or template |
| Description | Plain meaning |
| Active | Whether the parameter is available |

Initial values include:

| Code | Value | Unit |
| --- | --- | --- |
| steel | 162 | mm²·m/kg |
| stock | 12 | m |
| lap | 50 | factor |
| hook | 20 | factor |
| nailExtra | 0.5 | m |
| nailWaste | 3 | % |
| meshWaste | 10 | % |
| strandExtra | 1 | m |
| thickness | 100 | mm |
| vat | 15 | % |
| overhead, risk, contingency, markup, discount | 0 | % |
| moneyDigits | 2 | factor |

Parameters apply in this order:

```
Company default
 -> work-type scope
 -> template scope
 -> quotation override
 -> approved release snapshot
```

An override applies to one option and needs a reason.

## 8.3 Formula syntax

The engine compiles a restricted language. It does not run JavaScript.

Supported operators: `+`, `-`, `*`, `/`, `^`, `=`, `<>`, `>`, `<`, `>=`, `<=`.

Supported functions: `IF`, `ROUND`, `ROUNDUP`, `ROUNDDOWN`, `MIN`, `MAX`, `SUM`, `SQRT`, `PI`, `AND`, `OR`.

Rules:

- `IF` needs exactly three arguments.
- Rounding precision must be an integer.
- Exponents must be integers between -12 and 12.
- A formula is at most 1,200 characters.
- Units are checked. Metres, millimetres, centimetres, square metres, cubic metres, kilograms, kg/m, percent, factor, count, lump sum and degrees are supported.
- Incompatible units, division by zero and unknown functions are rejected.
- A circular reference is rejected.
- Evaluate in metres and kilograms. Unit conversion is internal; the form shows the declared unit.

Examples:

```
ROUNDUP(wall / spacing, 0)
diameter^2 / steel * barTotal * bars * (1 + nailWaste)
IF(stirrup > 0, ROUNDUP(wall / pitch, 0) + 1, 0)
```

## 8.4 Create a formula

1. Select the template.
2. Enter the output code and unit.
3. Enter the expression.
4. Use only defined inputs and earlier results.
5. Select **Test calculations**.
6. Check the result and unit.

A formula that references a missing variable fails with a named error. Correct the reference; do not add a dummy value.

## 8.5 Change a multiplier

Example: change reinforcement allowance from 3 to 5 percent.

1. Note the current result for a test wall.
2. Change the `nailWaste` parameter to 5.
3. Run **Test calculations** with the same inputs.
4. Compare bar weight before and after.
5. Enter the change reason.
6. Propose a release with an effective date.
7. A second manager approves with an independent reference.
8. A new quotation uses the new rule.
9. An existing draft keeps its release until it is refreshed.
10. An approved quotation keeps its snapshot.

Independent check for the worked example: bar weight changes from 1,106.51 kg at 3 percent to 1,128.00 kg at 5 percent for the same 170 m of 32 mm bar with the 162 factor.

## 8.6 Design templates

A template groups inputs and formulas for one design method.

1. Name the template and select its work type.
2. Add inputs with code, unit and initial value.
3. Add formulas with code, unit and expression.
4. Add BOQ activities and map them to a quantity source.
5. Test.
6. Propose a release.
7. Approve.
8. Use it in a quotation.

A template's work type must exist in the catalog before release.

## 8.7 BOQ activity mapping

Each activity records:

| Field | Meaning |
| --- | --- |
| Code | Item number |
| Description | Activity name |
| Unit | Unit of measure |
| Work type | Catalog work type |
| Source | Fixed, calculated, manual or rate |
| Group | Expands one item per distinct value, for example pile diameter |
| Choice | Restricts a pricing family, for example combined or split |
| Reference | Workbook sheet and row |
| Specification | Technical specification |
| Rate | Reference rate, if any |
| Active | Available in new offers |

Sources used by the initial release:

- `mobilization`, `drillTotal`, `wallArea`, `barWeight`, `pileLength`, `cage`, `concrete`, `shotArea`, `strandLength`, `anchors`, `tieConcrete`, `tieSteel`, `walerLength`, `walerConcrete`, `walerSteel`.
- `manual` for lines that need an entered quantity.
- `rate` for rate-only lines.

Shoring mesh `SH-64` is manual because the workbook reference uses a different mesh. It must not be automated without engineering confirmation.

## 8.8 Pricing configuration

The pricing sequence is fixed in code:

```
resource cost
 -> overhead
 -> risk
 -> contingency
 -> markup
 -> unit rounding
 -> line amount
 -> subtotal
 -> discount
 -> net
 -> VAT
 -> gross
```

You configure the percentages and the money digits. You do not configure the order. Discount precedes VAT.

## 8.9 Test calculations

1. Select **Test calculations**.
2. Select a template.
3. Add test rows.
4. Add anchor layers for a shoring test.
5. Enter values.
6. Run.
7. Compare with independent work.
8. Check units and rounding.

Keep a calculation verification workbook for each released rule set. A template is in `06_QUALITY_ASSURANCE/Calculation_Verification_REV00.xlsx`.

## 8.10 Release management

A release is a frozen rule set with an effective date.

1. Review the complete rule set.
2. Enter an effective date.
3. Enter a change reason.
4. Select **Propose release**.
5. A second authorized manager opens **Release history**.
6. Select the pending release.
7. Enter an independent validation reference and reason.
8. Approve or reject.

Rules:

- Only Technical Director, General Manager and Superadministrator manage releases.
- The proposer and approver are separate unless the approver is a Superadministrator.
- A future release becomes applicable on its business date. A past date applies immediately after approval; use it only to correct a documented error.
- The business date is checked in the configured time zone.
- New offers use the current release.
- Existing drafts keep their release until refreshed with a reason.
- Approved offers are frozen.

> The supplied initial rules are inactive until approved. Do not approve them before engineering and commercial review. Validate the shoring foundation sign, the concrete-bearing lengths, the stiffener spacing and the AH52 waler volume.

## 8.11 Cross-check before approval

| Check | Why |
| --- | --- |
| Nail count and spacing | Drives drilling and bar weight |
| Stock laps | Change steel quantity |
| Mesh waste | Changes galvanized area |
| Beam deduction | Changes stirrup length |
| Foundation sign | Shoring depth error |
| Anchor strands | Groups anchor quantities |
| Waler volume | AH52 uses the wall length once |
| VAT and money digits | Change totals |

## 8.12 Release failures

| Message | Cause | Resolution |
| --- | --- | --- |
| "Add the work type to Catalogs before release" | Template work type missing | Add the work type |
| "Pending rules require a separate approver" | Same person proposed and approved | Use another manager |
| "Enter a valid effective date" | Bad or past date | Use a valid future date |
| "Incompatible units" | Formula mixes unit types | Correct the formula |
| "Division by zero" | A denominator is zero | Add a guard with `IF` |
| "Unknown function" | Unsupported function | Use only the supported list |
