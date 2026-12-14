# 16. Financial management

## 16.1 The financial chain

YOS does not post journals. It derives financial values from operational records:

```
BOQ rate × executed Civil quantity        -> turnover (earned value)
Civil manpower rate snapshot × hours      -> manpower cost
Mechanical rate snapshot × chargeable hours -> equipment cost
YAFRA material issue cost (FIFO)          -> material and fuel cost
Civil expenses                            -> subcontract and other site cost
Direct cost + overhead                    -> total expense
Turnover - total expense                  -> gross profit
```

Each value keeps its source record. A missing rate or an unpriced issue makes the total incomplete, not zero.

## 16.2 Contract values

| Value | Source |
| --- | --- |
| Original contract value | Project registration |
| Revised contract value | Original plus the latest approved revision of each addendum |
| Signed contract value | Contract reconciliation |
| Offer value | Quotation grand total |
| Executed value | Civil quantities × contract rate effective on each log date |

VAT is part of the offer and the signed contract comparison. Operational earnings use BOQ rates excluding tax. Enter tax-exclusive rates in the project BOQ unless the signed contract says otherwise, and record the VAT basis in reconciliation.

## 16.3 Turnover

Turnover is the earned value of executed Civil work in the period.

```
Turnover = SUM(executed quantity × contract rate effective on the log date)
```

Rules:

- Only Civil daily logs count.
- A log whose BOQ line has no usable rate is excluded and counted as a missing rate.
- A project filter limits the calculation to that project.
- The period includes both the from date and the through date.

### Worked example

| Log | Quantity | Rate | Value |
| --- | --- | --- | --- |
| 1 | 10 m | 40 ETB/m | 400 |
| 2 | 5 m | 20 ETB/m | 100 |
| Turnover | | | 500 |

This matches the automated operations test fixture: ETB 500 turnover.

## 16.4 Manpower cost

For each Civil manpower line allocated to **Project**:

```
Manpower cost = (normal hours + overtime hours) × saved hourly rate
```

The rate is the snapshot saved on the log. A line without a usable rate makes direct cost incomplete. Overhead and workshop allocations are recorded but not charged to the project direct cost.

Example: 10 normal hours and 10 overtime hours at 125 ETB/hour = 20 × 125 = ETB 2,500.

## 16.5 Equipment charge

For each Mechanical daily report:

```
Operating charge = operating hours × saved rate
Idle charge = project idle hours × saved rate × idle percentage / 100
Equipment charge = operating charge + idle charge
Downtime and yard standby are not charged.
```

For a rented asset the saved rate is the approved quote plus handling. Civil cost and Mechanical internal income use the same total.

Example: 10 operating hours at 1,000 ETB/hour = ETB 10,000. The operations test uses this value.

## 16.6 Material cost

Only YAFRA-sourced movements carry cost.

```
Issue cost = issued quantity × FIFO receipt value
```

A client or main-contractor material has zero YAFRA cost. A receipt without a price makes the material cost incomplete.

## 16.7 Direct cost

```
Direct cost = manpower + equipment + YAFRA materials + subcontract + fuel + other site expenses
```

| Component | Source |
| --- | --- |
| Manpower | Civil manpower lines, Project allocation only |
| Equipment | Mechanical operating and idle charges |
| Materials | YAFRA material issue cost, excluding diesel |
| Subcontract | Civil expense category Subcontract |
| Fuel | YAFRA diesel issue cost |
| Other site expenses | All other Civil expense categories |

If any component has a missing rate, the direct cost is **incomplete**, and profit is not calculated.

## 16.8 Overhead

Two methods exist.

| Method | Calculation |
| --- | --- |
| Percentage | Direct cost × configured percentage |
| Actual | Recorded indirect costs for the period, once |

Percentage overhead uses the supplied workbook basis: direct cost. No rate is preloaded.

Actual overhead behaves differently by scope:

- A project report counts the indirect costs directly assigned to that project. If unallocated company costs exist, the project actual overhead is not calculated.
- A company-wide report counts assigned and unallocated costs once.
- A limited-scope user cannot calculate company actual profit from an incomplete ledger.

## 16.9 Profit and margin

```
Total expense = direct cost + overhead
Gross profit = turnover - total expense
Gross margin % = gross profit / turnover × 100
```

Profit is **not calculated** when:

- Direct cost is incomplete.
- Overhead is not calculated.
- Turnover has a missing rate.

The automated operations fixture shows:

| Value | Amount |
| --- | --- |
| Turnover | ETB 500 |
| Manpower | ETB 2,500 |
| Equipment | ETB 10,000 |
| Civil expense | ETB 30 |
| Mechanical direct cost | ETB 50 |
| Direct cost | ETB 12,580 |
| Overhead at 10 percent | ETB 1,253 (rounded on the report) |
| Gross profit | ETB -13,283 |

Use this fixture to check a fresh installation against known values.

## 16.10 Revenue targets

Revenue targets are configured for a weekly, monthly or annual period.

- **Target attainment** compares the earned Civil BOQ value with the configured target.
- The target export includes Civil BOQ revenue by project.
- A project with no BOQ rate is marked.
- **Not configured** means no target record, not a zero target.

## 16.11 What each financial value is not

| Value | It is not |
| --- | --- |
| Quotation value | The signed contract |
| Signed contract value | The executed value |
| Executed value | Cash collected |
| Recorded expenditure | Complete company cost |
| Estimated profit | Audited profit |
| Operational gross profit | Net profit after tax |

Do not present an incomplete total as company profit.

# 17. Reports and management analytics

## 17.1 Report filters

Open **Reports**. The filter card sets the data set.

| Filter | Effect |
| --- | --- |
| From / Through | Inclusive date range |
| Project | One project or all accessible projects |
| Wing | Civil or Mechanical |
| Work type | Catalog work type |
| Equipment | One asset or all |
| Check status | Checked, awaiting check or all |

Week means Monday through Sunday.

## 17.2 Period reports

| Report | Contents | Export |
| --- | --- | --- |
| Daily | Work performed on one date | Daily Excel |
| Current week | Monday-to-Sunday view | Current week Excel |
| Project weekly sheet | Supplied report block order with check status and source quantities | Project weekly sheet, Print project sheet |
| Monthly | Month-to-date view | Current month Excel |
| Annual | Year-to-date view | Current year Excel |
| Custom range | Any date range | Preview, Custom range Excel, Print / Save PDF |

The preview, Excel and print view use the same filtered rows. If a number looks wrong, change one filter at a time and preview again.

## 17.3 Financial summary

The summary shows daily, weekly, monthly and annual periods with turnover, manpower, equipment, materials, subcontract, fuel, other site expenses, direct cost, overhead method, overhead, total expense, gross profit, gross margin, unpriced lines, logs awaiting check and actual overhead.

Read it in this order:

1. Check the unpriced and missing-rate count. If it is above zero, the totals are incomplete.
2. Check the logs awaiting check. Unchecked work is included but unverified.
3. Read turnover against the period target.
4. Read direct cost by component.
5. Read overhead and profit only when they are calculated.

## 17.4 Management charts

The management panel shows:

- Turnover and expense bars by period.
- Direct cost composition.
- Checked and unchecked record counts.
- Gross profit and margin cards.

A chart follows the filter card. A chart with no data is empty, not zero.

## 17.5 Report 4: delays and constraints

Shows cause, lost hours, affected work, action owner and status from Civil constraints and Mechanical downtime.

Use it to find the largest lost-hour cause, the action owners with open items and the activities with repeated delays.

## 17.6 Report 6: fuel issue and use

Shows diesel issued from stock against diesel used in Mechanical reports, with tolerance and remarks. The activity panel shows litres per BOQ unit and the soil-nail reference marker where applicable.

## 17.7 Report 7: actual indirect costs

Shows recorded indirect costs by date and project. Direct project costs and unallocated company costs are separate. Unallocated costs are not spread to a project by formula.

## 17.8 Detail reports

| Report | Source |
| --- | --- |
| Civil daily expense details | Civil expense lines |
| Civil manpower cost details | Civil manpower lines and saved rates |
| Mechanical operating cost details | Mechanical operating cost lines |
| Material stock control | Material movements |
| Delay and constraints | Civil constraints and Mechanical downtime |
| Fuel issue and use | Diesel movements and Mechanical fuel |
| Equipment performance | Mechanical reports and standards |
| Project closing | All linked sources |

Each detail report exports Excel for the filtered range.

## 17.9 Quotation analytics

Management sees:

- Offer status counts and acceptance rate.
- Approved pipeline.
- Monthly offer and contract value.
- Offer value by work type.
- Expected profitability.
- Cost-to-price bridge.
- Design versus quotation, quotation versus contract and contract versus execution variance.
- Material consumption and productivity comparisons.

A blank variance means missing source data. Do not read it as zero.

## 17.10 Report investigation method

1. Reproduce the filter exactly.
2. Open the preview, not only the chart.
3. Pick one suspicious row and open its source record.
4. Check the source rate snapshot.
5. Check the check status.
6. Check that the period includes the record date.
7. Check the wing filter.
8. Export and reconcile the same rows in Excel.

# 18. Project closing

## 18.1 Purpose

The closing export consolidates the project's linked records so management can review completion. It is a report. It is not a legal completion certificate and it does not close the project by itself.

## 18.2 What it brings together

- Contract value, addenda and EOTs.
- BOQ execution value.
- Civil cost detail.
- Mechanical cost detail and equipment performance.
- Stock and fuel movements.
- Constraints.
- Directly assigned indirect costs.
- Unpriced and unchecked flags.

## 18.3 Prepare the review

1. Open **Projects** and confirm the contract and completions.
2. Confirm all approved addenda and EOTs are recorded.
3. Confirm the BOQ quantities and rates are current.
4. Open **Reports** and filter to the project and its full period.
5. Preview the period report and the financial summary.
6. Check every unpriced line and unchecked log.
7. Review the material ledger closing balances.
8. Review open requests and open maintenance work orders.
9. Select **Export close Excel**.
10. Select **Print / save PDF** for the signed pack.

## 18.4 Flag meanings

| Flag | Meaning | Action |
| --- | --- | --- |
| Missing rate | A BOQ or cost rate is absent | Correct the source rate |
| Unpriced line | A cost has no price | Price the source receipt or issue |
| Unchecked log | No management check | Ask the coordinator to check |
| Unallocated cost | Company cost not linked to a project | Leave separate; do not allocate by assumption |
| Open request | A request is not complete | Process or close it |
| Open work order | Maintenance is still open | Close with approval |

## 18.5 What closing does not do

- It does not change the project status.
- It does not certify that all work is complete.
- It does not calculate a final profit when costs are incomplete.
- It does not replace the signed acceptance documents.

# 19. Common mistakes and troubleshooting

## 19.1 Entry problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Required field will not accept a date | Required date must be later than submission | Choose a later date |
| Project list is empty | No active project assigned | Ask for the assignment |
| BOQ list is empty | The project has no BOQ line | Register the BOQ first |
| Catalog item not offered | Item is not in the catalog or project matrix | Add the item or correct the matrix |
| Quantity rejected | Zero, negative or wrong unit | Enter a positive quantity in the BOQ unit |
| "Records cannot be deleted" | State merge rules | Reload and correct, never delete |
| Concurrent update conflict | Another account saved first | Reload and reapply the change |

## 19.2 Civil problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Material movement rejected | Missing delivery note, source not allowed, or over-consumption | Complete the reference or check the stock |
| Fuel receipt rejected | Missing price or wrong source | Enter the actual ETB/L for a YAFRA receipt |
| BOQ overrun warning | Cumulative quantity above contract | Enter the overrun reason |
| Log saved but not in report | Date, project or wing filter | Check the filters |
| Correction rejected | Not the original engineer or no reason | Use the original account with a reason |

## 19.3 Mechanical problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Meter does not balance | Hours do not equal meter change | Correct operating, idle, downtime or standby |
| Fuel split rejected | Rows do not equal the total | Correct the activity litres |
| Asset not available | Date conflict, maintenance, project conflict or hire expiry | Choose another asset or return the request |
| Production unscored | Missing or mismatched standard | Add the correct effective standard |
| Performance index blank | Metric or unit differs from the standard | Align the metric and unit |

## 19.4 Request problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Request stuck at purchase approval | No matching approval band | Configure the band |
| "Not the configured approver" | Wrong role or step | Ask the configured approver |
| Self-approval blocked | The step resolves to the requester | Use the substitute role |
| Mechanical link rejected | Asset not mobilized or not valid on the date | Correct the request or the equipment link |

## 19.5 Report problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Report total differs from Excel | Different filter or stale preview | Reapply filters and preview again |
| Profit shows "Not calculated" | Missing rate or overhead | Complete the source |
| Target shows "Not configured" | No target record | Configure the target |
| PDF window does not open | Pop-up blocked | Allow pop-ups for the site |
| Excel download blocked | Browser download setting | Allow downloads |
| Unallocated fuel | Historical log without a split | Cannot be allocated retroactively; record the reason |

## 19.6 Access problems

| Problem | Cause | Resolution |
| --- | --- | --- |
| Menu missing | Role restriction | Ask for the role |
| Project missing | Assignment or grant | Ask for the project |
| Page opens then blocks a write | Server role check | Confirm the role and scope |
| Sign-in fails after a reset | Temporary password not used | Use the latest issued password |

# 20. Glossary

| Term | Meaning |
| --- | --- |
| Addendum | Approved contract change |
| BOQ | Bill of Quantities; the priced activity list |
| Civil log | Daily site record for Civil work |
| Direct cost | Cost that can be linked to executed work |
| EOT | Extension of Time |
| FIFO | First In, First Out stock valuation |
| HSE | Health, Safety and Environment |
| KPI | Key Performance Indicator |
| Mechanical log | Daily equipment record |
| Overhead | Indirect cost added to direct cost |
| Rate snapshot | The rate saved on the record date |
| Release | Approved set of calculation rules |
| SRT | Subtitle file format |
| Turnover | Earned value of executed BOQ work |
| VAT | Value Added Tax |
| ETB | Ethiopian Birr |

# 21. Frequently asked questions

**Can I delete a wrong record?**
No. Saved records are corrected through the reasoned correction flow. The prior values stay in history.

**Why is a project missing from my list?**
You are not the Project Manager or Site Engineer and no explicit grant exists. Ask an administrator.

**Why can I see a page but not save?**
The menu is role-based; the save is checked again on the server with the same role and your project scope.

**Why does the dashboard profit not match the report?**
The dashboard does not show profit. Use the financial summary, and read its incomplete flags.

**Can I change a BOQ rate after work started?**
Yes, through an approved BOQ amendment with an effective date. Past logs keep their saved rate snapshot.

**Why is a request waiting?**
No matching approval band exists, or it is at a step your role does not own. Open the request history to see the current step.

**Can I allocate company overhead to a project?**
Only by recording an indirect cost assigned to the project, or by the configured percentage method. There is no automatic allocation formula.

**Why is fuel unpriced?**
The receipt has no price. Historical receipts without a rate stay visibly unpriced.

**Who can see the audit log?**
Technical Director, General Manager and Superadministrator. It shows the latest 250 entries.

# 22. Practice exercises

## Exercise 1: Register a project

Create a fictional active project with one soil-nailing BOQ line, a Project Manager, a Site Engineer, and a material matrix that allows YAFRA diesel. Record the steps and the exact labels you used.

## Exercise 2: Record a Civil day

Record a Civil daily log with one BOQ quantity, one manpower line, one diesel receipt and one expense. Answer:

1. What is the manpower cost?
2. What is the closing diesel balance?
3. Which report shows the expense line?

## Exercise 3: Request and approval

Create a material request with two lines. Price it as Supply. Approve it as the configured approver. Then describe what happens if the approval band is missing.

## Exercise 4: Mechanical day

Record a Mechanical report with balanced meters, production and a fuel split. Answer:

1. What is the equipment charge?
2. What happens if the split does not equal the total?
3. Which report shows the activity fuel?

## Exercise 5: Investigate a figure

The monthly gross profit is lower than expected. List five source records you would open, in order, and what you would check in each.
