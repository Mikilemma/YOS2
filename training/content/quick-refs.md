# Site Engineer quick guide

**Your job:** record the site truth. You enter the Civil daily log, field records, HSE events and most requests.

## Before you start
- Your project is active and assigned to you.
- At least one BOQ line exists.
- Your account role is Site Engineer.

## Daily routine
1. Open **Civil daily log**.
2. Select the project and date.
3. Enter weather, shift, site status and working hours.
4. Select the BOQ activity. Enter planned and executed quantity.
5. Add manpower, material, expense, constraint and HSE lines.
6. Select **Record entry**.
7. Correct a saved log with **Correct** and a reason.

## Rules that catch people
- Executed quantity is in the BOQ unit.
- A YAFRA diesel receipt needs a delivery note and the actual ETB/L.
- Material issue plus wastage cannot exceed available stock.
- Do not enter fuel or material cost as a site expense.
- A photo needs a caption and a location tag.

## Requests
- Open **Requests → New request**.
- Choose the category, project, priority and required date.
- Add item lines with catalog items where possible.
- Submit for project review.

## Check yourself
- Does the log appear in the register with the right date?
- Does the material ledger closing balance match the site?
- Is the management check still pending?

# Project Manager quick guide

**Your job:** keep the contract and the records true, and check the site work.

## Daily
- Review logs awaiting check. Open the log, confirm the source, select **Check**.
- Review requests at project review. Approve, return or reject with a comment.

## Contract
- Record **approved addenda** and **EOTs** with references.
- Use **Correct project details** for wrong identity or team data. Give a reason.
- Use **Amend BOQ** or **Amend project matrices** only with an approved addendum.
- Review the BOQ rate history before questioning a value.

## Reports
- Open **Reports**, set project and period, preview.
- Read missing-rate and unchecked counts first.
- Export Excel or print to PDF from the same filtered rows.

## Rules
- You cannot approve your own request.
- A check does not lock the log; a correction resets the check.
- Progress is physical execution, not cash.

# Mechanical Manager quick guide

**Your job:** equipment assets, daily reports, fuel split, maintenance and standards.

## Register
- **Equipment → Register asset**.
- Rented assets need the approved quotation, supplier and hire dates.
- The idle percentage and handling rate come from Configuration.

## Daily report
- Select asset, project and date.
- Meter change must equal operating + idle + downtime + standby.
- Enter production; the effective standard gives the index.
- Split fuel across BOQ activities; the split must equal the total.
- Add operating cost lines; fuel stays in the ledger.
- Downtime needs a cause side, action owner and status.

## Maintenance
- **Maintenance → Open work order**.
- Close with end time, downtime, labour, parts, root cause for a breakdown, return meter and approver.

## Rules
- One open work order per asset.
- Do not duplicate labour or fuel as cost lines.
- A hire expiry warns you; verify the extension.

# Supply Officer quick guide

**Your job:** price requests and process approved purchases.

## Pricing
1. Open **Requests** and filter to awaiting supply pricing.
2. For every line, record source, supplier, unit price, ETB, lead time and references.
3. Select **Submit price**.
4. Pricing is not approval.

## Rules
- Every line must be priced.
- A returned request clears prices; price the corrected request again.
- The summed ETB price selects the purchase approval band.
- A missing band means the request waits for configuration.

## Stock
- Material movements are recorded on the Civil log, not here.
- Use **Reports → Material stock control** to check receipts, issues and closing balances.
- An unpriced receipt stays visible. Do not invent a price.

# Finance Officer quick guide

**Your job:** targets, indirect costs, financial review.

## Access
- You can see cost analysis, revenue targets and indirect costs.
- You cannot see Engineering and quotation or user administration.

## Tasks
- **Indirect costs → Record cost**. Add a project attribution only when the cost belongs to that project.
- **Configuration → Revenue targets**. Add weekly, monthly or annual targets.
- **Reports → Financial performance**. Check missing-rate and unchecked counts before the totals.

## Rules
- Percentage overhead = direct cost × configured rate.
- Actual overhead counts recorded indirect costs once.
- Unallocated company cost is not spread to projects by formula.
- Profit is blank when cost or rates are incomplete.

# Design Engineer quick guide

**Your job:** design inputs and quantity quality.

## Access
- **Engineering & quotation** is available to you.
- You do not control calculation releases. Management does.

## Work
1. Create or open a quotation draft.
2. Add one row per wall or layer. Use clear marks such as W1.
3. Select the ground class when it applies.
4. Enter wall, depth, spacing, drilling, bar and mesh values.
5. For shoring, add each anchor layer.
6. Select **Calculate** and inspect the **Calculations** tab.
7. Check the BOQ mapping and specifications.

## Rules
- A draft uses the release that was active when it started.
- Refresh a draft to the current release only with a reason.
- Shoring mesh is manual pending engineering confirmation.
- Report a suspected formula error; do not change the source code.

# Estimator and QS quick guide

**Your job:** turn design quantities into a defensible offer.

## Pricing
1. Calculate the design.
2. Open **BOQ and pricing**.
3. Include the right lines and choose one variant per family.
4. Enter a quoted quantity only with a reason.
5. Use Direct rate or Cost resources.
6. Check subtotal, discount, VAT and gross.

## Compare
- Duplicate an option for each supply alternative.
- Compare subtotal, cost and expected profit.
- A dash for profit means no cost breakdown.

## Review
- Submit for review.
- Commercial review uses your role.
- Return with a note if the offer is not acceptable.

# Management quick guide

**Your job:** decisions, not data entry.

## Daily
- Overview: active projects, month BOQ value, open requests, logs awaiting check.
- Alerts: requests that need action or are aged.

## Decisions
- Quotation review and approval.
- Contract addenda and EOTs.
- Purchase approvals in your configured step.
- Calculation release approval.

## Read the numbers
1. Missing rates and unpriced lines.
2. Unchecked logs.
3. Turnover against target.
4. Direct cost by component.
5. Overhead, profit and margin.

## Rules
- Profit is blank when the record set is incomplete.
- Closing export does not certify completion.
- Actual unallocated overhead is not allocated by formula.

# Administrator quick guide

**Your job:** keep YOS correct, available and recoverable.

## Daily
- Check the audit log for unexpected changes.
- Check for requests waiting on missing approval bands.
- Check for missing rates on recent records.
- Check equipment hire expiries and open work orders.

## Configure
- Authority and cost.
- Purchase approval bands and steps.
- Revenue targets.
- Catalogs and effective-dated rates.
- Quotation rules and releases.

## Protect
1. Announce a stop.
2. Stop the server.
3. Copy the whole data folder to a dated backup.
4. Restart and confirm one record.
5. Validate a restore on a different port.

## Recover
- Reset an administrator password with the reset script.
- Reproduce every issue in the UAT database.
- Never test on the operational database.
