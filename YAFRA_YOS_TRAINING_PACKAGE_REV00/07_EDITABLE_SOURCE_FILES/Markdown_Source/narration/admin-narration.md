# YOS Administrator Training - Narration Script

## [00:00:00] Opening

Welcome to the YOS system administrator training. This course is for the Technical Director, the General Manager, the Superadministrator and the people who support the YOS application.

You will learn how YOS is built, how to start and protect it, how accounts and project access work, how to configure the company rules, how to control the engineering calculation rules, and how to investigate and recover from problems.

This course uses the isolated training database. Do not change the live company database during training.

## [00:01:30] Chapter 1: Architecture

YOS is one Node.js process, one SQLite database and a set of browser files. The runtime is Node twenty-two point thirteen or newer. It uses the built-in SQLite module, so there is no package download.

The server is a plain Node HTTP server. It serves the browser files and handles the API. The browser files are ordered classic scripts with no bundler and no build step. The index file lists the load order, and the init file starts the first render after all scripts load.

The database is a single file in the data folder. Uploaded files are in the attachments folder.

The browser loads a bootstrap payload at sign-in: the user, the active accounts, the assignments and a project-scoped copy of the state. It keeps a working copy in memory. A save sends the state, the last revision and a reconciliation value. The server checks the revision, the role and the business rules. It merges only what the account may change. A stale or out-of-scope save is rejected.

Accounts, sessions, audit, attachments and project grants have their own tables. Quotations and calculation releases have their own tables too, separate from the main state.

Passwords use scrypt with a salt. The session token is random, and only its hash is stored. The cookie is HttpOnly and SameSite Strict. The server binds to loopback, not to the network.

Role and project grant decide what a user sees. Technical Director, General Manager and Superadministrator have company-wide scope. Others need an assignment or a grant.

The architecture has limits. It is one process for one company on one computer. It has no email, no external queue and no built-in backup schedule. It is not hardened for internet exposure.

## [00:05:40] Chapter 2: Installation and startup

Check the Node version first. Run node with the version flag. It must report twenty-two point thirteen or newer.

Start YOS from the project folder with the start command. The console prints the local address. Open that address in a browser on the same computer.

The port defaults to three thousand. Set the port variable to change it. The data folder defaults to the data directory. Set the data-directory variable to move it. The business time zone defaults to Addis Ababa. Set the time-zone variable only when the company operates in another zone.

On a new database, the server creates the data folder, the tables, the initial settings, the catalogs and the accounts. The initial accounts must change their temporary password at first sign-in.

Change the initial password before the first operational start. The README default is public.

To shut down, ask users to sign out and stop entry. Press Control C in the server terminal. Wait for the process to exit. A consistent file copy is made while the server is stopped.

Training uses separate commands and a separate database. The persistent UAT command keeps its records under the UAT data folder. The start-UAT command serves that database on port three thousand three hundred and thirty-eight. The normal application on port three thousand is untouched.

Never demonstrate on the operational database.

If both administrator accounts are inaccessible, stop the server and run the reset script for the Technical Director or the General Manager. It rotates only an active administrator password, revokes sessions, records an audit entry and prints a temporary password once.

Common startup failures are simple. An older Node version cannot load the SQLite module. A busy port stops the server. A wrong data path stops folder creation. Read the console message first.

## [00:09:50] Chapter 3: Superadministrator

The Superadministrator has company-wide project scope and access to every operational and administrative area. The role can create accounts, including another Superadministrator once one exists, create custom roles, change configuration and quotation rules, enter and correct operational records, check logs, advance requests and open the audit log.

The Superadministrator does not bypass business validation. Required fields, unit checks, meter balance, fuel split and approval steps still apply. Every write is audited with the real account identity.

A Superadministrator can also approve a calculation release alone. That is a control decision. Use it only when the business accepts that risk.

The Perform workflow as control lets an administrator work as an operational role without losing the administrator identity or the company-wide scope. Opening an administration page returns the session to Superadministrator authority. Use it to test a role's real experience.

## [00:12:20] Chapter 4: Accounts and access

Open User accounts. The page has four working areas: account creation, Custom roles, Accounts and Project assignments.

To create an account, enter a username, a display name and a role. The server shows a temporary password once. Give it privately. The person must change it at first sign-in.

Role limits matter. A Technical Director can create non-administrator roles. A General Manager can create ordinary roles, including Technical Director and General Manager accounts. Only a Superadministrator creates another Superadministrator, except the first one, which the Technical Director or General Manager can create while none exists. If every Superadministrator is inactive, the same two roles can recover an existing account.

A custom role is a display name on one permission template. It has exactly that template's permissions and cannot use the Superadministrator template. Changing a role name or template updates assigned accounts and signs them out.

The account list supports reset, deactivate and reactivate. Deactivation is blocked for a user with active project or open-action assignments and for the last active system administrator.

Project assignments grant a user a project. Executives with company-wide scope are not in the list. Revoking a grant does not remove a direct Manager or Engineer assignment.

Test every role with a real test account and only the projects it should see.

## [00:16:20] Chapter 5: Operating configuration

Open Configuration. The page has four sections: Authority and cost, Purchase approvals, Revenue targets, and Catalogs and rates.

Authority and cost holds the project creation role, the contract change approver, the equipment income status roles, the idle percentage and its effective date, the rental handling rate, the overhead method and rate, the fuel tolerances, the time-status thresholds and the pending escalation threshold.

The idle rate is effective-dated. A prior report keeps its saved percentage. A future date does not change today's charge.

The overhead method is percentage or actual. Percentage uses direct cost times the rate. Actual uses recorded indirect costs. At project scope, actual overhead is not calculated while unallocated company costs exist.

The fuel issue and use tolerance controls when a fuel difference needs a remark and when Report 6 flags a difference. The soil-nail tolerance flags a value above two point five litres per metre. Neither has an assumed default.

The time thresholds set the at-risk and delayed status. The default is five and fifteen percentage points.

Record actual indirect costs under Indirect costs. A cost with a project attribution is direct to that project. A cost without one stays unallocated. It is counted once at company level and is never spread by formula.

After a change, open a record that uses the value and confirm it. Then open an old record and confirm its snapshot did not change.

## [00:21:00] Chapter 6: Catalogs

Catalogs hold the reference data: work types, request categories, responsibility items, supply items, equipment types, manpower trades, materials, fault codes and ground classes.

To add an item, open the catalog, select Add entry, complete the fields and enter why it is being added. New items are append-only.

Rates support revisions. Select Revise rate, enter the new rate, the effective date, the reason and the approval reference. A log keeps its rate snapshot, so a revision does not rewrite history. Do not invent an effective date for a supplied workbook rate.

Adding a work type makes it available to projects and quotations only after it exists in the catalog and a release uses it. A release is rejected when an active template or activity uses a work type that is missing.

Master data is not a correction tool. Do not rename a catalog item to fix one project record. Correct the source record.

## [00:24:40] Chapter 7: Approval configuration

The approval engine selects a band by wing, category and either amount or significance.

Create a band with the wing, category, basis, minimum and maximum, or a significance label. Add ordered steps. A step can target a role or one active account. A substitute role protects against self-approval.

The minimum is inclusive. The maximum is exclusive. A blank maximum means no upper limit.

A missing band leaves the request waiting at pending purchase approval with a configuration warning. It does not skip approval.

To test, create low, middle and high value requests in the training database and confirm each stops at the intended approver.

## [00:27:30] Chapter 8: Engineering calculation rules

This is the most sensitive configuration area.

The quotation rules contain parameters, template inputs, formulas, BOQ activities, templates, ground classes, supply defaults and reviewer roles.

Parameters have a code, value, unit, scope and active flag. They apply in this order: company default, work-type scope, template scope, quotation override, then the approved release snapshot.

The formula language is restricted. It supports addition, subtraction, multiplication, division, exponent, comparisons, and the functions IF, ROUND, ROUNDUP, ROUNDDOWN, MIN, MAX, SUM, SQRT, PI, AND and OR. It does not run JavaScript.

The engine checks units. Metres, millimetres, centimetres, square metres, cubic metres, kilograms, kg per metre, percent, factor, count, lump sum and degrees are supported. It rejects incompatible units, division by zero, unknown functions, circular references and a non-integer exponent above twelve.

A formula is limited to one thousand two hundred characters. That is a safety limit, not a design target.

To change a multiplier, first record the current result for a test wall. Change the parameter. Run Test calculations with the same inputs. Compare the result independently. Enter the change reason. Propose a release with an effective date. A second manager approves with an independent reference.

For example, changing the reinforcement allowance from three to five percent raises the bar weight from about one thousand one hundred and six kilograms to one thousand one hundred and twenty-eight kilograms for the same one hundred and seventy metres of thirty-two millimetre bar.

Design templates group inputs and formulas. Each template has a work type, inputs, formulas and BOQ activities. BOQ activities map to a fixed, calculated, manual or rate source. A grouping expands one item per distinct value, such as a pile diameter. A choice restricts a pricing family, such as combined or split.

Shoring mesh is manual because the workbook reference is inconsistent. Keep it manual until engineering confirms a rule.

The pricing order is fixed: resource cost, overhead, risk, contingency, markup, unit rounding, line amount, subtotal, discount, net, VAT, gross. You configure the percentages and the money digits. You do not configure the order.

To release, review the full rule set, enter an effective date and a change reason, and propose the release. A second manager opens release history, enters an independent validation reference and approves or rejects. The proposer and approver must differ unless the approver is a Superadministrator.

A future release applies on its business date. A new offer uses the current release. An existing draft keeps its release until refreshed with a reason. An approved offer is frozen.

The supplied rules are inactive until approved. Do not approve them before engineering and commercial review. Validate the shoring foundation sign, the concrete-bearing lengths, the stiffener spacing and the AH52 waler volume.

## [00:35:40] Chapter 9: Production standards

Production standards set the expected output per hour for an equipment type and metric.

Open Production standards, select the equipment type, metric and unit, enter the standard per hour and the effective date, and save.

Standards are append-only and effective-dated. A report keeps the standard that applied on its date. The performance index is calculated only when metric and unit match. Otherwise it stays unscored.

Verify with a test asset and a daily report. Then change the standard with a later effective date and confirm the old report keeps the old value.

## [00:38:20] Chapter 10: Financial configuration and verification

The administrator controls the overhead method and rate, the idle percentage, the handling rate, the reference rates, the revenue targets and the indirect cost heads.

A rate change uses Revise rate with a real effective date and a reason. Do not backdate to hide a change.

Verify a financial report with a controlled fixture. Use one BOQ line at a known rate, one Civil log with known quantity and manpower, one Mechanical log with a known rate and hours, one material issue and one expense. Set a known overhead rate. Run the daily financial summary and compare each component with your own calculation.

The automated operations test uses this fixture: turnover five hundred, manpower two thousand five hundred, equipment ten thousand, Civil expense thirty, Mechanical direct cost fifty, overhead one thousand two hundred and fifty-three, and gross profit minus thirteen thousand two hundred and eighty-three Ethiopian Birr.

Profit stays blank when a rate is missing or overhead is not calculated. A blank is the correct answer for an incomplete record set.

The contract reconciliation also has controls. The BOQ subtotal uses rounded quantity times rate per line. The VAT basis is confirmed. An adjustment and a difference need a reason and a reference. A converted offer keeps the accepted design quantity on each line.

## [00:42:30] Chapter 11: Data integrity and audit

Every record carries an identifier, the creating account, the role and the time. Corrections and approvals append history. The server rejects a rewritten history or a changed before-and-after snapshot.

Audit sources depend on the question. The record history shows the field change. The request history shows the approval. The addendum record shows the contract change. The rate history shows the rate change. The release history shows the rule change. The audit log shows the account and action.

To investigate a disputed figure, reproduce the filter, open the report preview and pick one row. Open its source record. Check the saved rate, the date and the check status. Read the correction history. Then record the finding with the record identifiers.

Legacy records may be marked needs verification. They cannot be corrected through the normal flow, and they may lack a rate snapshot. Verify the source document. Do not use a legacy value as evidence of a rate.

Concurrent changes are rejected by the revision check. Reload and reapply. Never merge values between windows.

Run monthly consistency checks: negative balances, unbalanced meters, fuel splits, missing bands, missing rates, expired hires, open work orders and inactive administrators.

## [00:46:40] Chapter 12: Maintenance, backup and recovery

Back up the database, its write-ahead files, the attachments folder, the reference catalogs and the application source.

For a consistent backup, announce a short stop, stop the server, confirm the process ended, copy the whole data folder to a dated backup, restart and confirm sign-in and one record.

Do not copy only the main database file while the server runs. The write-ahead file can hold the newest records.

Validate a backup by starting YOS with the copied data folder on a different port. Sign in, open a recent record and a report, then stop the test server.

To restore a training database, stop the training server, copy the database and attachments into the training folder, start on the training port and confirm the records.

Attachments are files with database records. Back up both. A deleted file is removed from storage, but the audit entry remains.

For an application update, back up the data, read the update notes, stop the server, replace the application files, start, run the test suite and check the changed screens. Keep the previous copy until acceptance.

Built-in tasks and external tasks are different. Password reset is built in. Backup scheduling, restore, monitoring and archiving are operating-system tasks.

## [00:51:00] Chapter 13: Troubleshooting

Triage in order. Identify the user, role and project. Ask for the exact message and the record identifier. Reproduce in the training database. Read the server console. Check the audit log. Fix the configuration or the record, not the code.

The common failures are predictable. The server does not start because of Node, port or data path. Login fails because of a password or an inactive account. A menu is missing because of a role. A project is missing because of an assignment. A save is rejected because another account saved first. A request is stuck because no band matches. A quotation cannot start because no release is effective. A formula is rejected because of syntax, units or a missing variable. A report total is wrong because of a filter or a missing rate. Profit is blank because a cost is incomplete. Fuel is unpriced because the receipt has no price. An export fails because of a pop-up or download block.

Escalate to the development owner when a validated business rule is wrong, the failure repeats on a clean test database, a migration fails, data is lost despite a validated backup, or a security rule is bypassed.

Do not patch the source during an operational incident. Preserve the evidence and the database copy first.

## [00:54:30] Close

You now know how to install, start, secure and maintain YOS, how to manage accounts and access, how to configure company rules, approvals and engineering calculations, and how to investigate and recover from problems.

Use the administrator quick guide. Test every change in the isolated database. Keep the operational data separate, and keep a validated backup.
