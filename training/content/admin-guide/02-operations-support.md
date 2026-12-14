# 9. Production standards and equipment configuration

## 9.1 Equipment types

An equipment type carries an ID, a name, a rate unit and an hourly rate. The type is the reference for owned assets. The asset record carries the individual machine.

1. Open **Configuration → Catalogs & rates → Equipment types**.
2. Add or select the type.
3. Confirm the rate unit and hourly rate.
4. Enter the reason.
5. Save.

A rate revision is effective-dated. A daily report saves the rate that applied on its date.

## 9.2 Production standards

A production standard is the expected output per hour for one equipment type, one metric and one unit.

1. Open **Production standards**.
2. Select the **Equipment type**.
3. Select the **Production metric and unit**. The metric must match the production quantity recorded on reports.
4. Enter the **Standard production per hour**.
5. Enter the **Effective from** date.
6. Select **Save standard**.

The Mechanical Manager, Technical Director, General Manager and Superadministrator may add standards.

Rules:

- Standards are append-only.
- An effective date change creates a new revision.
- A daily report keeps the standard that applied on its date.
- The performance index is calculated only when metric and unit match.
- A missing or mixed standard leaves the index unscored.

## 9.3 Idle and handling

- The idle percentage is company-wide and effective-dated.
- The rental handling amount is ETB per hour. It is added to the approved rental quote.
- Mechanical internal income and Civil cost use the same quote plus handling, so the transfer totals stay equal.
- Change either value only with a business reference.

## 9.4 Equipment income status

The roles in **Equipment income status authority** can change the status of an equipment income record. The default list is Finance Officer, Technical Director, General Manager and Superadministrator.

## 9.5 Verify an equipment change

1. Register or select a test asset in the UAT database.
2. Add a production standard.
3. Record a daily report with matching production.
4. Open **Reports → Equipment performance**.
5. Confirm the index, the rate and the standard used.
6. Change the standard with a later effective date.
7. Confirm the old report keeps the old standard.

# 10. Financial configuration and verification

## 10.1 The values an administrator controls

| Value | Where | Effect |
| --- | --- | --- |
| Overhead method and rate | Authority & cost | Total expense and profit |
| Idle percentage | Authority & cost | Mechanical charge |
| Handling rate | Authority & cost | Rented asset charge |
| Material, trade and equipment rates | Catalogs & rates | Direct cost |
| Revenue targets | Revenue targets | Target attainment |
| Indirect costs and heads | Indirect costs | Actual overhead |
| VAT | Quotation rules | Offer totals |
| Money digits | Quotation rules | Rounding |

## 10.2 Reference rate changes

1. Select **Revise rate**.
2. Enter the new rate.
3. Enter the effective date. Use the real approval date; do not backdate to hide a change.
4. Enter the reason and approval reference.
5. Save.

A rate change affects records on or after the effective date. A saved log keeps its snapshot. This is the audit trail for a disputed cost.

## 10.3 Revenue targets

1. Open **Configuration → Revenue targets**.
2. Select **Add target**.
3. Select the period type: weekly, monthly or annual.
4. Enter the period, for example `2026-W50`, `2026-12` or `2026`.
5. Enter the amount.
6. Save.

The target export includes Civil BOQ revenue by project and marks projects with missing BOQ rates.

## 10.4 Verify a financial report

Use a controlled fixture.

1. Open a test project with one BOQ line at a known rate.
2. Record a Civil log with a known quantity and manpower.
3. Record a Mechanical log with a known rate and hours.
4. Record one material issue and one expense.
5. Set a known overhead percentage.
6. Run the daily financial summary.
7. Compare each component with your manual calculation.

The automated operations test does exactly this. Its fixture values are: turnover 500, manpower 2,500, equipment 10,000, Civil expense 30, Mechanical direct cost 50, overhead 1,253 and gross profit -13,283 ETB. Reproduce them on a fresh test database before trusting a new build.

## 10.5 Why profit stays blank

| Missing item | Result |
| --- | --- |
| BOQ rate | Turnover incomplete |
| Manpower rate | Direct cost incomplete |
| Equipment rate | Direct cost incomplete |
| Material price | Direct cost incomplete |
| Overhead rule | Total expense not calculated |
| Unallocated company cost at project scope | Project actual overhead not available |

A blank profit is a correct answer. It tells you the record set is incomplete.

## 10.6 Contract reconciliation checks

- The BOQ subtotal uses rounded quantity × rate per line.
- The VAT basis is confirmed explicitly.
- An adjustment needs a reason and a reference.
- A difference between the computed and signed amount needs a reason and a reference.
- A converted offer must keep the accepted design quantity on each line.

## 10.7 Quotation profitability

Expected profit uses the resource cost, not the full operating cost. It answers "what margin does this offer carry?" It is not the audited project profit. The quotation analytics show the cost bridge only when the offer has a cost breakdown.

# 11. Data integrity and audit management

## 11.1 Record identity and metadata

Every operational record carries an identifier, the creating account, the role, the time and a revision or version. Corrections and approvals append history. The server checks the shape of new history entries and rejects a rewrite.

## 11.2 Audit sources

| Question | First source |
| --- | --- |
| Who changed this field? | Record revision history |
| Who approved this request? | Request history |
| Who changed the contract? | Addendum or EOT record plus audit |
| Who changed a rate? | Rate revision and audit |
| Who changed the calculation rules? | Release history and audit |
| Who signed in or changed an account? | Audit log |

## 11.3 Investigate a disputed figure

Example: a manager disputes a weekly cost.

1. Open the weekly report and note the filters.
2. Open the financial summary for the same period.
3. Identify the cost component, for example equipment.
4. Open the Mechanical register and filter to the project and date.
5. Open each daily report.
6. Check the saved rate, idle percentage and hours.
7. Check the maintenance record if downtime is claimed.
8. Check the correction history.
9. Check who entered and who checked the record.
10. Record the finding with the source identifiers.

The audit log shows the account and action. The record shows the values. Use both.

## 11.4 Legacy records

A migrated record may be marked **Needs verification** or `legacyImported`. Such a record:

- Cannot be corrected through the normal correction flow.
- Is excluded from some calculations until verified.
- May lack a rate snapshot.

Do not use a legacy record as evidence of a rate. Verify the source document first.

## 11.5 Concurrent changes

The server compares the submitted revision with the stored revision. A stale submit is rejected. The client then reloads the state. The resolution is to reload, reapply the change and save again. Never merge by copying values between windows.

## 11.6 Consistency checks

Run these checks monthly:

| Check | Expected |
| --- | --- |
| BOQ execution | No negative remaining quantity without a reason |
| Material balance | No negative closing balance |
| Meter reports | Each saved report balances |
| Fuel split | Each saved report split equals its total |
| Requests | No request waiting for a missing band |
| Rates | No missing rate on a recent record |
| Equipment | No expired hire still in use |
| Maintenance | No asset with two open work orders |
| Accounts | No unexplained inactive administrator |

# 12. Maintenance, backup and recovery

## 12.1 What to back up

| Item | Path |
| --- | --- |
| Database | `data/yos.sqlite` |
| Write-ahead files | `data/yos.sqlite-wal`, `data/yos.sqlite-shm` |
| Attachments | `data/attachments/` |
| Configuration source | `reference-catalogs.json` |
| Application source | the project folder, excluding data if you separate them |

## 12.2 Consistent backup

1. Announce a short stop.
2. Stop the server with `Ctrl+C`.
3. Confirm the process ended.
4. Copy the whole `data` folder to a dated backup folder.
5. Restart the server.
6. Confirm sign-in and one record.

Do not copy only the main database file while the server runs. The write-ahead file can hold the newest records. A stopped-server copy is the safe method.

## 12.3 Validate a backup

1. Copy the backup to a test folder.
2. Start YOS with `YOS_DATA_DIR` pointing to the copied folder and a different `PORT`.
3. Sign in with a test account.
4. Open a recent project, a daily report and a report.
5. Confirm the latest record exists.
6. Stop the test server.

Never start the validation copy on the operational port with the operational data.

## 12.4 Restore a training database

1. Stop the training server.
2. Copy the backup database and attachments into the training data folder.
3. Start with the training data folder and a training port.
4. Confirm records.
5. Keep the operational database untouched.

## 12.5 Attachments

Attachments are files with a database record. A backup that copies only the database loses the files. A backup that copies only the files loses the metadata. Copy both.

A deleted attachment is removed from storage after the database delete. The audit entry remains.

## 12.6 Application updates

1. Back up the data.
2. Read the update notes.
3. Stop the server.
4. Replace the application files, not the data folder.
5. Start the server.
6. Run `npm test`.
7. Sign in and check the changed screens.
8. Keep the previous application copy until acceptance.

If the update changes the database, the server applies its own migration on start. Confirm with the update notes before you rely on that.

## 12.7 Recovery scenarios

| Scenario | Action |
| --- | --- |
| Server will not start | Read the console error; check Node version, port and data path |
| Database locked | Check for a second server process on the same data folder |
| Lost administrator password | Run the reset script for `td` or `gm` |
| Corrupt file | Restore the last validated backup; do not edit the database by hand |
| Lost attachment | Restore the attachment folder and its matching database record |
| Wrong bulk change | Stop use, preserve the database copy, investigate with the audit log |

## 12.8 Built-in versus external tasks

| Task | Built in |
| --- | --- |
| Password reset | Yes, by an administrator or the recovery script |
| Backup schedule | No; use operating-system tools |
| Restore | No; use file copy |
| Server monitoring | No; use the console output |
| Data archive | No; use a validated database copy |

# 13. Troubleshooting and support

## 13.1 Triage order

1. Identify the user, role and project.
2. Ask for the exact message and the record identifier.
3. Reproduce in the UAT database.
4. Check the server console.
5. Check the audit log.
6. Fix the configuration or the record, not the code.

## 13.2 Reference table

| Problem | Possible cause | Verification | Resolution | Responsible |
| --- | --- | --- | --- | --- |
| Server does not start | Node version or port | Console error, `node --version` | Upgrade Node or change port | IT support |
| Login fails | Wrong password or inactive account | Account list status | Reset or reactivate | Administrator |
| Menu missing | Role restriction | Compare with the permission matrix | Assign the correct role | Administrator |
| Project missing | No assignment | Project assignments list | Grant access | Administrator |
| Save rejected as stale | Concurrent update | Revision message | Reload and reapply | User |
| Request stuck | No approval band | Compare price and bands | Add or correct the band | Administrator |
| Quotation cannot start | No effective release | Release history | Propose and approve a release | Management |
| Formula rejected | Syntax, unit or missing variable | Test calculations message | Correct the rule | Administrator |
| Report total wrong | Filter or missing rate | Preview and source record | Correct the source or filter | User |
| Profit blank | Incomplete cost | Missing-rate count | Complete rates | User, Finance |
| Fuel unpriced | No receipt price | Material ledger | Record the price | Site, Supply |
| Export fails | Pop-up or download block | Browser message | Allow the action | User, IT |
| Attachment fails | Size or format | Upload message | Use a supported file under 6 MB | User |
| Database locked | Second process | Running processes | Stop the duplicate server | IT support |
| Slow screen | Large data or old browser | Browser console | Use a current browser and filter the view | IT support |

## 13.3 Support evidence to collect

- Username, role and project.
- Screen and exact message.
- Record identifier and date.
- Time of the attempt.
- Whether the record was saved.
- A screenshot when safe. Do not include passwords or personal data.

## 13.4 Escalation

Escalate to the development owner when:

- A validated business rule is wrong.
- The same failure repeats on a clean test database.
- A database migration fails.
- Data is lost despite a validated backup.
- A security or access rule is bypassed.

Do not patch the source during an operational incident. Preserve the evidence and the database copy first.

# 14. Administrator checklist

Before go-live:

- Initial passwords changed.
- Named accounts created; shared accounts removed.
- Project creation and contract-change authorities set.
- Purchase approval bands configured and tested.
- Revenue targets entered.
- Overhead method and rate agreed with Finance.
- Idle percentage and handling rate agreed.
- Fuel tolerance and soil-nail tolerance agreed.
- Catalogs reviewed against the source workbook.
- Calculation rules reviewed, tested and approved.
- Reviewer roles confirmed.
- Project assignments checked.
- Backup and restore tested.
- UAT records separated from operational data.
- Users trained on the user guide and the quick reference cards.
