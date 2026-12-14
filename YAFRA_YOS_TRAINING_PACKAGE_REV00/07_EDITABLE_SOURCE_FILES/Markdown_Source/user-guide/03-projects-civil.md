# 7. Projects and contract management

## 7.1 The project portfolio

Open **Projects**. The portfolio lists the projects you may see.

- Technical Director, General Manager and Superadministrator see every project.
- Other roles see projects where they are the Project Manager or Site Engineer, plus projects granted explicitly under **User accounts → Project assignments**.

Use the search field to find a project by name. Select **Open** to view the record.

## 7.2 Project detail

The project page shows identity, contract terms, team, BOQ, progress and financial summary. Read it as a contract record, not a site diary.

| Area | Contents |
| --- | --- |
| Summary | Project, client, status, contract value, dates, progress |
| Contract | Contract number, original amount, addenda, EOTs, revised value |
| BOQ | One line per activity with design, contract and executed quantities and rates |
| Matrices | Responsibility, supply and material ownership |
| Documents | Attached files and photos |
| Actions | Correct details, amend matrices, amend BOQ, record addendum or EOT |

Progress compares executed BOQ quantity with the approved or revised contract quantity. Earned value uses the contract rate effective on each daily log date. Project time status compares elapsed time with BOQ progress using the configured thresholds: at risk at 5 percentage points and delayed at 15 percentage points by default.

## 7.3 BOQ lines and rate history

Each line keeps a stable identifier. The line shows:

- Item number, description, unit and work type.
- Design quantity, when it was entered.
- Contract quantity and the rate effective on a date.
- Executed quantity.
- Remaining quantity.
- Specification and source.
- Rate history with effective dates.

A rate change does not rewrite history. A daily log keeps the rate effective on its own date. The rate history shows executed quantity and value at each rate.

## 7.4 Correct project details

Use this flow for a wrong name, client, team member or date. Do not create a second project.

1. Select **Correct project details**.
2. Change only the fields that are wrong.
3. Enter a **Reason for change**.
4. Select **Save changes**.

The correction appends a reasoned revision with before and after values. The prior project values remain in the history. Only the configured project administrator or a Superadministrator can correct project details.

## 7.5 Approved addenda

An addendum changes the contract value or terms.

1. Select **Record approved addendum**.
2. Enter the addendum number, contract reference, effective date, amount change, reason and approval reference.
3. Save.

Addenda are append-only. A later correction keeps the prior snapshot, the reason, the prior values and the approval reference. The revised contract value uses the latest approved revision of each addendum.

The effective date matters. A future addendum does not change reports before its effective date.

## 7.6 Extensions of time

1. Select **Record approved EOT**.
2. Enter the EOT number, days granted, approval date and reference letter.
3. Save.

The project shows the approved EOT days and the completion date with approved EOT. The original completion date is not overwritten.

## 7.7 Amend project matrices

1. Select **Amend project matrices**.
2. Select the **Approved addendum** that supports the change. It must already be approved with an approval reference.
3. Change the responsibility, supply or material ownership rows.
4. Enter a reason.
5. Select **Save changes**.

The server requires a linked approved addendum, the configured contract-change approver role, a complete before-and-after snapshot and a reason. A matrix change without an approved contract change is rejected.

## 7.8 Amend the BOQ

1. Select **Amend BOQ**.
2. Select the approved addendum and the effective date.
3. Add a line, change a rate or change a quantity.
4. Enter the reason for the amendment.
5. Select **Save approved BOQ amendment**.

Rules enforced by the server:

- Existing lines keep their identifiers and order.
- A line is never removed; it can be changed with history.
- Item numbers stay unique.
- The effective date equals the approved addendum date.
- Each changed line is recorded with its before and after values.
- A new line cannot change past execution, because the effective date controls which rate and quantity apply.

> If a BOQ line is wrong before any execution, correct it through an amendment. If the contract itself is unsigned or unapproved, stop and resolve the document before changing YOS.

## 7.9 Documents and files

Use **Documents & photos** to attach the signed contract, BOQ, drawings, approvals and site photos. Supported files are PDF, JPEG, PNG, WebP, text, Word and Excel up to 6 MB. Each file records the uploader and time. Deletion is permission-checked and audited.

## 7.10 Project access

Access is limited in three ways:

1. **Role** decides which pages and actions are possible.
2. **Assignment** decides which projects you see. The Project Manager and Site Engineer named on the project always see it.
3. **Explicit grant** under **User accounts → Project assignments** adds a project for a user.

Technical Director, General Manager and Superadministrator have company-wide scope. Supply Officer and Mechanical Manager also receive the operational records they need, such as requests, equipment and Mechanical reports.

## 7.11 What changes affect reports

| Change | Effect |
| --- | --- |
| New addendum | Revised contract value from its effective date |
| EOT | Completion date and time status |
| BOQ amendment | Future logs use the new line and rate; past logs keep their snapshot |
| Matrix amendment | Future supply and responsibility checks use the new matrix |
| Project correction | Display and assignment data; historical values stay in history |

# 8. Civil wing daily operations

## 8.1 Who records and who checks

The Site Engineer records Civil daily logs. The Project Coordinator or Project Manager checks them. A Superadministrator can do both. The Site Engineer can correct an own log through the reasoned correction flow.

Civil logs have no approval gate. A saved log is reportable immediately, checked or not. The check is a management control, not a posting step.

## 8.2 Before the first log

1. The project must be active and assigned to you.
2. At least one BOQ line must exist.
3. Manpower trades, materials and equipment types must exist in the catalogs.
4. For material movements, the project material ownership matrix must allow the source.

## 8.3 Record a Civil daily log

Open **Civil daily log** and select the project and report date.

### Header fields

| Field | Rule |
| --- | --- |
| Project | Active assigned project |
| Report date | The work date; cannot be before the project period in a misleading way |
| Weather | Recorded condition |
| Temperature °C | Numeric |
| Shift | Day, night or the site term |
| Site status | Working, stopped or the site term |
| Work start, Work end | Clock times; elapsed hours are calculated |
| Break hours | Subtracted from elapsed time |
| Net hours | Elapsed minus break, shown for confirmation |
| Site notes | Free text for the day |

### Production line

| Field | Rule |
| --- | --- |
| Work type | From the project scope |
| BOQ activity | Required for production quantity |
| Planned quantity | The day plan, not the executed quantity |
| Executed quantity | Actual work completed, in the BOQ unit |
| Element / layer | Grid, pile, zone or work area |
| Equipment asset | Optional linked asset |
| Operator | Required name |
| BOQ overrun reason | Required when cumulative quantity exceeds the contract quantity |

Executed quantity is the value that drives progress, earned value and turnover. Enter it from measured site records, not from a guess.

Select **Add manpower line**, **Add material line**, **Add expense line**, **Add constraint** or **Add HSE or quality record** to add the sections described below.

1. Confirm the BOQ activity and quantity.
2. Add the resources used.
3. Review the calculated totals.
4. Select **Record entry**.

> A wrong log changes several reports at once. Check the activity, the date and the unit before you save. If the log is already saved, use **Correct**, not a second log for the same work.

## 8.4 Manpower

Each manpower line records:

| Field | Meaning |
| --- | --- |
| Trade | Catalog trade |
| Persons | Headcount |
| Normal hours | Regular hours for the line |
| Overtime hours | Extra hours |
| Hourly rate (ETB) | Rate used for this line |
| Cost (ETB) | Calculated from total hours × rate |
| Names | Required for operators and assistants; separate names with commas |
| Cost allocation | Project, overhead or workshop |
| Executed BOQ line | Activity attribution |

Cost uses total hours × the saved rate. The rate is saved on the source log as a snapshot. A later rate revision does not rewrite the old log.

Only lines allocated to **Project** enter project direct cost. Overhead and workshop lines are recorded but not charged to the BOQ activity.

## 8.5 Materials

Material movements are recorded on the same daily log. Each movement records:

| Field | Rule |
| --- | --- |
| Material | Catalog item |
| Supply source | Client, Main contractor or YAFRA, and only a source allowed by the matrix |
| Opening balance | Shown from prior movements |
| Received today | Quantity received |
| Delivery note | Required when received is above zero |
| Fuel receipt price (ETB/L) | Required for a YAFRA diesel receipt |
| Issued / consumed today | Quantity used on site |
| Wastage quantity and reason | Reason required when wastage is above zero |
| Fuel variance remark | Required when the configured issue/use tolerance is exceeded |
| Shortage quantity and effect | Effect required when shortage is above zero |
| Closing balance | Opening + received − consumed − wastage |
| Material cost (ETB) | Quantity × the applicable rate |

Rules:

- One movement per material and source per daily log.
- Consumption and wastage cannot exceed the received stock plus the opening balance.
- A YAFRA material uses the catalog rate effective on the date.
- A client or main-contractor material has zero YAFRA cost.
- Fuel belongs in this ledger, not in the expense section.

> Do not enter fuel or material cost again as a site expense. Duplicate cost is the most common cause of a wrong profit figure.

## 8.6 Site expenses

Each expense line records:

| Field | Meaning |
| --- | --- |
| Category | Subcontract, Transport, Equipment hire, Accommodation, Petty cash or Other |
| Description / scope | What was bought |
| Supplier / subcontractor | Named supplier; a subcontractor name is required for subcontract |
| Quantity and unit | Used with unit cost |
| Unit cost (ETB) | Rate |
| Direct amount (ETB) | Used instead of quantity × unit cost |
| Payment status | Paid, unpaid or the site term |
| Invoice / voucher reference | Document reference |
| Cost allocation | Project, overhead or workshop |
| Executed BOQ line | Optional activity link |

Use either quantity × unit cost or a direct amount, not both. Fuel and materials stay in their ledgers.

## 8.7 Constraints and delays

Select **Add constraint**.

| Field | Meaning |
| --- | --- |
| Category | Delay or constraint type |
| Cause | Recorded cause |
| Start / end time | When the lost time began and ended |
| Lost hours (calculated) | Elapsed time between start and end |
| Affected activity | BOQ activity or work area |
| Programme effect | Description of the effect |
| Description | What happened |
| Proposed solution / corrective action | The action proposed |
| Action owner | Person responsible |
| Status | Open, in progress, closed or the configured term |

The lost hours are calculated, not typed. The constraints register in **Reports** (Report 4) reads these records and Mechanical downtime. An action update appends a history entry.

## 8.8 HSE and quality records

Select **Add HSE or quality record**.

| Field | Meaning |
| --- | --- |
| Record type | Safety observation, incident, near miss, quality inspection or nonconformity |
| Inspection request number | Used for inspection records |
| Description | What was observed |
| Inspection result | Pass, fail or the site term |
| Nonconformity | Description when applicable |
| Corrective action | Action agreed |
| Photo caption | Required before an image upload |
| Location tag | Required before an image upload |

Photos and supporting files attach to the specific event. The HSE & quality page reads these events from their daily logs and shows the parent log check status.

## 8.9 Submit, view and check

1. Select **Record entry**. The server validates the project, quantities, rates, material balance and fuel split.
2. The register shows the log with its check status.
3. A coordinator or manager selects **Check** on an unchecked log.
4. The check records the checker, time and status. It does not lock the log.

Checked and unchecked records both appear in reports. The check status is a visible quality signal, not a filter that hides unchecked work.

## 8.10 Correct a Civil log

1. Find the log and select **Correct**.
2. Change only the fields that need correction.
3. Enter **Why is this correction needed?**
4. Select **Save correction**.

The server keeps the prior revision, records field-level before and after values, preserves the linked manpower, material, expense and HSE records, and resets the management check. The corrected log must be checked again.

> A correction is not a delete. The original values stay in the revision history. Do not try to hide a wrong quantity with a second log.

## 8.11 Export and reconcile

- **Export Civil CSV** downloads the Civil register.
- **Material ledger Excel** downloads the stock ledger for the filtered set.
- The material ledger shows received, consumed, wastage, shortage, closing balance and YAFRA cost by source.

If a report total looks wrong, open the source log, then the material or manpower line, then the rate snapshot. The source record is the evidence.

# 9. Field records, HSE and quality

## 9.1 Field records

Open **Pile & tie-back**. The page captures construction field sheets for active projects.

Two sheet types exist:

- **New pile sheet** for pile construction.
- **New tie-back sheet** for anchor construction.

Each record carries:

| Field | Meaning |
| --- | --- |
| Project | Active assigned project |
| Log No. or Data sheet No. | Record identifier |
| Record date | Construction date |
| Client / consultant | Party for the sheet |
| Entry note | Observations |

## 9.2 Concrete deliveries

A pile sheet records concrete deliveries as lines.

| Field | Meaning |
| --- | --- |
| Truck No. | Delivery vehicle |
| Volume (m³) | Delivered volume |
| Concrete level | Placement level |
| Time | Delivery time |
| Slump | Measured slump |
| Cube identifiers | Sample cube references |

Use **Add delivery** for each truck. Use **Remove delivery** on an unsaved line.

1. Enter the header.
2. Add each delivery.
3. Select **Save field record**.
4. Select **Check** when the sheet is verified.
5. Select **View / print** to print the sheet.

## 9.3 Export

**Export records** downloads the filtered field-record register. Use it for the site file and for quality review.

## 9.4 HSE and quality

Open **HSE & quality**. The register is built from the events recorded on Civil daily logs. It does not hold a second copy.

The register can be filtered by date, project and record type. Each row shows the event, the parent log, the check status and the attachments.

> If an event is missing, check the parent Civil log first. Adding a second event on a new log is not the correction path.

## 9.5 Design, field and reported quantities

| Quantity | Source | Use |
| --- | --- | --- |
| Design | Calculation release | Planned engineering quantity |
| Field measurement | Field sheet | What was built |
| Reported production | Civil daily log | Execution, progress, earned value |
| Contract | Signed BOQ | What is paid |

These values can differ. YOS keeps them separate. Do not overwrite the design quantity with a field measurement.

# 10. Constraints and delay management

## 10.1 Where constraints start

A constraint starts on its source record:

- A Civil daily log constraint, with cause side, lost hours, affected activity and action owner.
- A Mechanical daily report downtime line, with cause side, corrective action and action owner.

Both feed the delay and constraints register (Report 4). The register does not invent a lost hour.

## 10.2 Record a Civil constraint

1. Open the Civil daily log.
2. Select **Add constraint**.
3. Select the category and record the cause.
4. Enter the start and end time. Confirm the calculated lost hours.
5. Select the affected BOQ activity.
6. Describe the programme effect and the proposed solution.
7. Assign the **Action owner**.
8. Set the **Status**.
9. Save the log.

## 10.3 Record Mechanical downtime

1. Open the Mechanical log.
2. Enter downtime hours in the meter split.
3. Select the **Cause side for downtime**, the **Corrective action**, the **Action owner** and the **Constraint status**.
4. Balanced meters are still required.

## 10.4 Update an action

1. Open **Reports → Delay and constraints** or the source record.
2. Select **Update** on the action.
3. Enter the **Action status** and the **Corrective action / update**.
4. Select **Save action update**.

The update appends to the source-record history. It does not overwrite the original event.

## 10.5 The register

Report 4 shows cause, lost hours, affected work, action owner and status. Filters apply by date, project, wing, work type and check status.

Use it to answer:

- Which cause loses the most hours?
- Which action owner has open items?
- Which activities are delayed by Civil constraints, and which by Mechanical downtime?
- Which constraints are closed and which are still open?

Export the register to Excel for the weekly meeting. Use Print / Save PDF for the pack.

> A constraint is not a claim. Record the facts and the action. Contractual notice and claim entitlement are handled outside YOS.
