# 11. Requests and procurement

## 11.1 What a request is

A request is the traceable record of a site need: equipment with a crew, manpower, material, fuel, a purchase, transport, payment, an administrative item, maintenance, spare parts, lubricant, workshop material or equipment mobilization. It carries the requester, the project, the need date, the item lines and every decision that follows.

A request is not a purchase order and not a stock movement. Supply prices it, the configured approvers authorize it, and Supply records the resulting movement in the material ledger.

## 11.2 Request categories

The initial catalog defines these categories.

| Code | Wing | Category | Routing note |
| --- | --- | --- | --- |
| CV-EQ | Civil | Equipment with crew | Mechanical Wing Manager |
| CV-MP | Civil | Manpower (non-mechanical) | Civil Wing Manager |
| CV-MAT | Civil | Construction material | Civil Wing Manager, then Supply |
| CV-FU | Civil | Fuel | Mechanical Wing Manager, then Supply |
| CV-PR | Civil | Project procurement | Civil Manager, then Supply |
| CV-TR | Civil | Transport service | Civil Manager, then Supply |
| CV-PY | Civil | Payment | Civil Manager, then Finance |
| CV-AD | Civil | Administrative | Civil Manager, then Admin |
| MC-MT | Mechanical | Maintenance and repair | Mechanical Wing Manager |
| MC-SP | Mechanical | Spare parts | Mechanical Manager, then Supply |
| MC-LB | Mechanical | Lubricant and fuel | Mechanical Manager, then Supply |
| MC-WS | Mechanical | Workshop material | Mechanical Manager, then Supply |
| MC-MB | Mechanical | Equipment mobilization | Mechanical Manager, then Technical Director |

An administrator can add custom categories. A custom category defines whether it requires Supply pricing, a project matrix item or Mechanical review.

Some categories may omit the project link: CV-AD and MC-WS. Project-based MC-SP and MC-LB requests require a mobilized equipment link.

## 11.3 Create a request

Open **Requests** and select **New request**, or use **New request** on the Overview page.

### Header

| Field | Rule |
| --- | --- |
| Request category | From the configured list |
| Project | Required unless the category allows no project |
| Request summary | Short description of the need |
| Priority | Urgency label |
| Required date | Must be later than the submission date |
| Work location / route | Site area, work front or transport route |
| Significance | The label used by significance-based approval bands |
| Project supply matrix item | When the category needs a matrix item |
| Supply shortfall / other-item reason | Required when the item is not the planned supply |
| BOQ activity reference | Optional or required by the request type |
| Justification and required service details | The business case |

### Equipment request fields

For **CV-EQ** the request also records:

| Field | Meaning |
| --- | --- |
| Equipment type | From the equipment catalog |
| Crew required | Whether YAFRA supplies the crew |
| Equipment work location | Where the machine will work |
| Needed from | First day required |
| Needed through | Last day required |

### Item lines

Select **Add item line** for each item. Each line records:

| Field | Rule |
| --- | --- |
| Item | Material, equipment, part or service |
| Unit | For example pcs, m, hr |
| Quantity | Positive number |
| Estimated unit cost (ETB) | The requester's estimate |
| Catalog reference or free-text reason | Exact catalog item, or a reason for free text |
| Source | Filled by Supply |
| Actual price (ETB) | Filled by Supply |
| Supplier / quotation reference | Filled by Supply |

One request can hold one to 100 lines. The estimated total is the sum of quantity × estimated unit cost. A request with a linked BOQ line compares the estimate with the BOQ value, the commitments from Processing and Completed requests on that line, and the remaining value. An overrun is a warning, not a block.

1. Complete the header.
2. Add each item line with a catalog item where possible.
3. Add supporting documents under **Request files** if needed.
4. Select **Submit for project review**.

The request status becomes **Pending project review**.

## 11.4 The request route

The exact route depends on the category flags and the configured approval bands.

```
Requester
   |
Pending project review
   |
   +-- CV-EQ: Pending Mechanical allocation -> Pending mobilization -> Processing
   +-- Mechanical review category: Pending Mechanical allocation -> Awaiting supply pricing
   +-- Supply-priced category: Awaiting supply pricing -> Pending purchase approval -> Processing
   +-- No purchase flow: Processing
```

Returned and rejected requests leave the route with a mandatory comment. A returned request can be corrected and resubmitted. A rejected request stays rejected.

## 11.5 Project review

A Project Coordinator, Project Manager or Superadministrator opens the request and selects **Review**.

Available decisions:

| Action | Result |
| --- | --- |
| Approve initial review | Moves to the next stage for the category |
| Return request | Returns to the requester with a required comment |
| Reject | Closes the request with a required reason |

A requester cannot approve an own request. The route checks the acting role.

## 11.6 Mechanical allocation and mobilization

For **CV-EQ**, and for categories that need Mechanical review, the Mechanical Manager allocates an asset.

1. Select an **Available asset**. The list matches the equipment type and rental dates and excludes project conflicts, open maintenance and overlapping allocations.
2. Review the read-only **Availability check** period.
3. Enter an **Allocation note**.
4. Select the **Asset is already mobilized at the requested work location** checkbox when true.
5. Select **Record allocation**.

If the asset is already mobilized, the request goes to **Processing**. If not, it goes to **Pending mobilization** and the Mechanical Manager later selects **Confirm mobilized**.

If no asset is available, the manager returns or rejects the request with a comment. The return goes to the Site Engineer for revision or procurement.

> Allocation is not a paper approval. It reserves a named asset for a date range and unlocks the linked Mechanical daily reports and parts requests.

## 11.7 Supply pricing

A Supply Officer opens a request at **Awaiting supply pricing** and records a price for every line.

| Field | Rule |
| --- | --- |
| Source | Supplier or stock source |
| Supplier | Supplier name or stock reference |
| Unit price | Actual price |
| Currency | ETB |
| Lead time (days) | Expected delivery |
| Supplier / stock reference | Document reference |
| Quotation / issue reference | Quotation or issue document |

Rules:

- Every line must be priced before submission.
- The summed ETB line prices become the purchase value used by the approval bands.
- Pricing is separate from purchase authorization. A priced request is not an approved purchase.
- A returned request clears the prior Supply prices, so Supply must price the corrected request again.

1. Open each line and enter the price details.
2. Select **Submit price** or **Submit item prices**.
3. The request status becomes **Pending purchase approval** when a route exists, or stays waiting for configuration when no band matches.

## 11.8 Return and correction

A returned request keeps its prior revision.

1. The requester or coordinator opens the returned request.
2. Select **Save corrections and resubmit** after changing the lines.
3. Enter a **Correction note**.
4. The request returns to project review with cleared Supply prices.

A correction must keep at least one line. The corrected estimate must equal the corrected line totals.

## 11.9 Purchase approval bands

The band is selected by wing, category and either amount or significance. Within the selected band, approvers act in sequence.

| Rule element | Meaning |
| --- | --- |
| Wing | Civil or Mechanical |
| Category code | For example CV-MAT |
| Basis | Amount or significance |
| Minimum | Lower amount bound, inclusive |
| Maximum | Upper amount bound, exclusive; blank means no upper bound |
| Significance | Label for significance-based bands |
| Sequence | Order of the approver steps |
| Role | The approving role |
| Named approver | One active account |
| Substitute role | Used when the step role matches the requester, to avoid self-approval |

A missing matching band leaves the request at **Pending purchase approval** with a configuration warning. It does not skip approval.

Each approval step selects **Approve purchase**, **Return to coordinator** or **Return to Site Engineer**. The request moves to the next step, or to **Processing** after the last step.

## 11.10 Processing and completion

When the request reaches **Processing**, Supply or the responsible wing fulfils it. Record the resulting stock or movement in the material ledger where applicable. The final status is **Completed**.

Print the requisition with **Print requisition voucher** when the process needs a paper copy.

## 11.11 Notifications

The alert bell shows:

- A request that needs your current role.
- A request pending for more than 24 hours.
- An escalation above the configured pending threshold.
- A recent update to your own request.
- A material shortage from the last seven days.

The alert opens the source record. YOS keeps no separate notification list.

## 11.12 Common request failures

| Message or symptom | Cause | Resolution |
| --- | --- | --- |
| "Not the configured approver" | Your role is not the current step | Ask the configured approver to act |
| Request waits at purchase approval | No matching band | Configure the band or correct the category and amount |
| "Select a material from the project supply matrix" | The item is not allowed for the project | Correct the matrix or choose an allowed item |
| "Mechanical ... requests must link to verified equipment" | Missing or invalid asset link | Select a mobilized same-project asset valid on the need date |
| Returned request cannot be priced | Supply prices were cleared by design | Price every line again |

# 12. Supply and material management

## 12.1 The Supply Officer view

Supply sees requests that are awaiting pricing, pending approval, processing, completed or returned to the Project Coordinator. Supply also sees the project stub records needed for those requests.

## 12.2 Pricing

Pricing answers one question: what will each line cost, from which supplier, and when will it arrive? Section 11.7 gives the field rules. Keep the quotation reference exact. A price without a reference is hard to defend in an audit.

## 12.3 Purchase authorization

Purchase authorization is a separate decision by the configured approvers. Supply does not approve its own prices. A priced request that never receives approval does not become a purchase.

## 12.4 Material movements

Material stock is recorded on Civil daily logs, not on the Supply page. The Site Engineer records the receipt, issue, wastage and shortage for each material and source. Supply uses the movement and stock reports to check the ledger.

| Ledger value | Meaning |
| --- | --- |
| Opening balance | Stock from prior movements for the project, material and source |
| Received today | Delivery in the daily record |
| Issued / consumed today | Quantity used |
| Wastage | Lost quantity with a reason |
| Shortage | Quantity still needed, with an effect |
| Closing balance | Opening + received − consumed − wastage |
| Material cost | Quantity × the applicable rate |

A receipt requires a delivery note. A YAFRA diesel receipt requires the actual receipt price per litre. A client or main-contractor material carries no YAFRA cost.

## 12.5 Stock reports

Open **Reports → Material stock control**. The ledger shows received, consumed, wastage, current balance and YAFRA material cost by source and material. Select **Export material ledger Excel**.

Use the ledger to answer:

- Is consumption above receipt for any material?
- Which shortage is blocking work?
- Which YAFRA diesel receipts still have no price?
- What is the closing balance at the report date?

## 12.6 Unpriced records

An unpriced record is visible, not hidden. It appears as a missing-rate or unpriced line in the financial and closing reports. Fix the source receipt or rate. Do not enter a made-up price to clear the flag.

> The diesel opening balance starts at zero. Opening-stock import is not implemented. Record the first receipt as the opening stock.

# 13. Mechanical wing operations

## 13.1 Equipment registration

Open **Equipment** and select **Register asset**.

| Field | Rule |
| --- | --- |
| Asset ID | Unique company asset identity, for example `HYD-01` |
| Asset name | Recognizable machine name |
| Equipment type | From the maintained equipment catalog |
| Ownership | Owned or Rented |
| Project assignment | Optional; a project asset is used on that project |
| Initial hour meter | Starting meter reading |
| Approved rental quotation | Required for a rented asset |
| Hire starts | Required for a rented asset |
| Hire ends | Required for a rented asset |
| Invoice or settlement note | Optional reference |

A rented asset must link to a completed MC-EQ request with a matching approved ETB/hour quote, supplier and quotation reference. The configured handling rate is added to the quote.

The register also shows **Equipment income status**. The configured authority roles can update that status from the equipment record.

## 13.2 Register rules

- The asset ID must be unique and stable. Use the physical machine identity.
- An owned asset uses the rate of its equipment type, effective on the date.
- A rented asset uses the registered quote plus handling.
- A hire expiry raises an in-app alert. Logging remains possible after expiry, but managers must verify an extension before relying on the charges.
- Rates are saved as snapshots on each daily report.

## 13.3 Daily Mechanical report

Open **Mechanical log** and select the project, asset and report date.

### Header

| Field | Rule |
| --- | --- |
| Equipment / project | The asset and the project |
| Report date | The work date |
| Hour meter | Meter at the end of the day or the meter fields |
| Site / location | Work area |
| Operator | Operator name |
| Shift | Day, night or site term |

### Meter and hours

| Field | Rule |
| --- | --- |
| Meter start | Reading at the start |
| Meter end | Reading at the end |
| Operating hours | Productive hours |
| Project idle hours | Idle on the project |
| Downtime hours | Stopped hours |
| Yard standby hours | Standby at the yard |

The meter change must equal operating + project idle + downtime + yard standby. A report that does not balance is rejected.

### Production

| Field | Rule |
| --- | --- |
| Production quantity | Output in the metric and unit of the equipment type |
| Production standard | Applied from the effective-dated standard; shown on the report |

A performance index is calculated only when the standard metric and unit match the production entry. Otherwise the index stays unscored.

### Fuel

| Field | Rule |
| --- | --- |
| Total fuel used (L) | Total for the day |
| Fuel by BOQ activity | One row per activity and source |
| Fuel variance remark | Required when the configured tolerance is exceeded |

The activity split must equal the daily total. The split rows must link to project BOQ activities and an allowed diesel source.

### Costs

Select **Add cost line** for each operating cost.

| Field | Rule |
| --- | --- |
| Cost type | Lubricant, drilling bits and teeth, wear parts, spare parts, outside repair, mobilization, operator and crew, or other |
| Description | What the cost is for |
| Quantity / hours and unit | Used with unit cost |
| Unit cost (ETB) | Rate |
| Direct amount (ETB) | Used instead of quantity × unit cost |
| Indexed labour trade | For operator and crew lines |
| Rate snapshot | Saved rate |
| Supplier | Supplier or workshop |
| Invoice / issue reference | Document reference |
| Cost preview (ETB) | Calculated amount |

Fuel stays in the fuel ledger. Do not enter fuel again as an operating cost.

### Constraints

When downtime is above zero, record the **Cause side for downtime**, the **Corrective action**, the **Action owner** and the **Constraint status**. A downtime entry without an explanation is rejected.

1. Complete the header.
2. Enter the meter start and end.
3. Split the hours and confirm the meter balance.
4. Enter production and fuel.
5. Add operating costs and downtime details.
6. Select **Record daily report**.

## 13.4 Mechanical charges

| Charge | Basis |
| --- | --- |
| Operating charge | Operating hours × rate |
| Idle charge | Idle hours × rate × idle percentage |
| Downtime | Not charged |
| Yard standby | Not charged |
| Rented rate | Approved quote + handling |
| Internal income | The same total charged to Civil |

Both sides use the same quote plus handling, so the transfer does not create a hidden margin. Idle uses the effective-dated configured percentage. The initial default is 50 percent.

## 13.5 Correct a Mechanical report

1. Select **Correct** on the report.
2. Change location, operator, shift, hours, fuel, production or cause.
3. Enter the correction reason.
4. Select **Save correction**.

Rules:

- The original meter readings, assignment and saved rates stay linked.
- Changed hour buckets must still reconcile to the meter.
- Fuel variance is rechecked.
- The management check resets.

## 13.6 Production standards

Open **Production standards**.

1. Select the equipment type.
2. Select the production metric and unit.
3. Enter the standard production per hour.
4. Enter the effective date.
5. Select **Save standard**.

Standards are append-only and effective-dated. Prior standards remain in the history. A daily report keeps the standard that applied on its date. The Mechanical Manager, Technical Director, General Manager and Superadministrator may add standards.

## 13.7 Equipment performance report

**Reports → Equipment performance** shows utilization, availability, downtime, fuel use, recorded direct-cost ratios and production against the effective standard. Export it to Excel. An unscored performance index means the standard is missing, mixed or of a different metric or unit.

## 13.8 One record, many reports

A single Mechanical daily report affects:

- The equipment performance report.
- The Civil equipment charge.
- The financial summary.
- Fuel issue and use (Report 6).
- The constraints register.
- The project closing export.
- The maintenance downtime view.

This is why a meter or fuel imbalance is rejected at entry.

# 14. Fuel management

## 14.1 Fuel is stock

Diesel is a material with a source, a receipt price, a stock balance and an issue. Record receipts on the Civil daily log as material movements. Record use on the Mechanical daily report as the total fuel and the activity split.

## 14.2 Receipts

1. Open the Civil daily log.
2. Add a material line for diesel.
3. Select the YAFRA source.
4. Enter the received litres and the delivery note.
5. Enter the actual **Fuel receipt price (ETB/L)**.
6. Save.

The receipt price is required for YAFRA diesel. A zero price is rejected.

## 14.3 Issues and consumption

Enter issued or consumed litres in the same material line. The closing balance is calculated. Consumption and wastage cannot exceed the available stock.

## 14.4 Activity split

On the Mechanical report, add a row for each BOQ activity that consumed fuel.

| Field | Rule |
| --- | --- |
| BOQ activity | A project BOQ line |
| Fuel source | Allowed diesel source |
| Fuel (L) | Positive, two decimals |

The rows must sum to the daily total.

## 14.5 Reconciliation

**Report 6** compares diesel issued from stock with diesel used in Mechanical reports by project and date.

| Condition | Result |
| --- | --- |
| Issued equals used within tolerance | Reconciled |
| Difference above tolerance, with a remark | Shown with the remark |
| Difference above tolerance, no remark | Rejected at entry when the tolerance is configured |
| Historical issue without a receipt rate | Unpriced |

The configured tolerance is shown on the report. If it is not configured, no tolerance view exists.

## 14.6 FIFO valuation

YAFRA fuel cost is drawn from the oldest available priced receipt batch first. That is First In, First Out. A later price does not revalue an earlier issue.

## 14.7 The soil-nail benchmark

Report 6 compares matching soil-nail drilling quantities with the supplied workbook reference of **2.50 litres per metre**. A configured excess tolerance decides when the difference is flagged. The tolerance has no assumed default. Verify the configured value before you present the benchmark.

## 14.8 Unallocated fuel

A historical log without an activity split stays **unallocated**. It is not spread across activities by assumption. Current logs must split fuel when the total is above zero.

# 15. Maintenance management

## 15.1 The work order

Open **Maintenance**. A work order covers preventive maintenance, a breakdown repair or an inspection.

1. Select **Open work order**.
2. Select the **Equipment**.
3. Select the **Event type**.
4. Select the **Fault code** from the configured list.
5. Confirm the fault description from the code.
6. Enter the **Start date and time**.
7. Save.

The work order number is generated in the form `MWO-YY-####`. Only the Mechanical Manager or a Superadministrator opens the next correctly numbered order. An asset can have only one open work order at a time.

## 15.2 Parts

A work order can link to **MC-SP** spare-parts requests that are already processing. Use the **Parts used · MC-SP requests** selection. The link prevents duplicate parts cost.

## 15.3 Close the work order

1. Select **Close work order**.
2. Enter the **End date and time**.
3. Confirm the calculated downtime hours.
4. Enter **Labour hours** and **Labour cost (ETB)**.
5. Select the linked parts requests.
6. For a breakdown, select the **Root cause**.
7. Enter the **Return-to-service date** and **Return hour meter**.
8. Select the **Approver**.
9. Save.

Rules:

- The end time cannot be before the start or in the future.
- Downtime must equal end minus start.
- A breakdown requires a root cause from the configured list.
- The return meter cannot be lower than the asset's last known meter.
- The approver must be an authorized role.
- The close-out keeps the original details and appends history.

## 15.4 Maintenance history

The register shows the work orders, their status, downtime, parts and approval. Select **Export register** for the maintenance file.

## 15.5 Cost and downtime effects

- Labour is included once in Mechanical cost reports. Do not repeat it as an operating cost line.
- Parts cost stays in the linked spare-parts request.
- Downtime hours are excluded from equipment charges.
- The equipment availability and downtime views use the maintenance record.

## 15.6 Fault codes

An administrator maintains the fault codes in configuration. A code has a name and a description. A work order must use a configured code; a free-text fault is rejected.
