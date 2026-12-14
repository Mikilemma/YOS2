# 5. Engineering and quotation

## 5.1 Who may use this module

**Engineering & quotation** opens for Technical Director, General Manager, Superadministrator, Design Engineer and Estimator/QS. Other roles do not see the menu, and the server rejects their quotation requests.

The module has two different jobs:

- **Prepare an offer**: design inputs, quantities, BOQ, supply responsibility and pricing.
- **Control a release**: the active calculation rules that every new offer uses. Release control belongs to management; see the Administrator Guide, Chapter 8.

> A quotation can start only when a calculation release is effective. If no release exists, the portfolio shows "No effective calculation release" and **New quotation** is blocked.

## 5.2 The quotation portfolio

Open **Engineering & quotation**. The portfolio table shows:

| Column | Meaning |
| --- | --- |
| Quotation | Series and revision, for example `Q-1A2B3C4D / REV00` |
| Project | Project name entered on the offer |
| Client | Client name entered on the offer |
| Created | Creation date |
| Status | Draft, review stage, Approved, Issued, Accepted, Rejected, Superseded or Converted |
| Gross ETB | Grand total of the selected option, or "Incomplete" |
| Open | Opens the record |

Buttons on the portfolio:

- **New quotation** creates a draft. It asks for the project name and client.
- **Management reports** opens quotation analytics.
- **Calculation settings** opens Configuration for a system administrator.
- **Contract reconciliation** opens the contract ledger.

## 5.3 Create a quotation

1. Select **New quotation**.
2. Enter the **Project name**. Use the site or contract name.
3. Enter the **Client**.
4. Select **Create draft**.
5. The draft opens on the **Design inputs** tab.

A draft holds one or more **options**. An option is one design alternative with its own rows, supply matrix, prices and quantities. The comparison tab shows all options side by side.

## 5.4 Design inputs

The **Design inputs** tab adds one row per wall or excavation layer.

1. Select **Add Nailing** or **Add Shoring**. The button text follows the active templates.
2. Enter a unique **Wall / layer mark**, such as `W1` or `L2`.
3. Optionally select **Ground** from the configured classes: S1 soft soil, S2 medium soil, S3 dense soil, WR1 highly weathered rock, WR2 moderately weathered rock, R1 slightly weathered rock and R2 fresh or sound rock.
4. Enter the design values for that template.
5. Use **Duplicate** to copy a row for a similar wall. Use **Remove** to delete an unsaved row.
6. For a Shoring row, use **Add anchor layer** to add each anchor layer separately. Each layer has its own strand count and drilling length.

### Nailing inputs

| Input | Unit | Used for |
| --- | --- | --- |
| wall | m | Wall length; nail count and area |
| depth | m | Wall height; shotcrete area and mesh |
| spacing | m | Nail spacing along the wall |
| drilling | m | Drilling length of one nail |
| bars | no | Bars per nail |
| diameter | mm | Nail bar diameter |
| angle | deg | Recorded inclination |
| horizontal | mm | Horizontal mesh bar diameter |
| horizontalGap | mm | Horizontal mesh spacing |
| vertical | mm | Vertical mesh bar diameter |
| verticalGap | mm | Vertical mesh spacing |
| beamWidth | cm | Nail beam width |
| beamHeight | cm | Nail beam depth |
| mainCount | no | Main bars in the beam |
| mainDia | mm | Main bar diameter |
| stirrup | mm | Stirrup diameter |
| pitch | mm | Stirrup spacing |

### Shoring inputs

| Input | Unit | Used for |
| --- | --- | --- |
| wall | m | Wall length |
| excavation | m | Excavation depth |
| foundation | m | Foundation level; signed value allowed |
| embed | m | Pile embedment below the wall depth |
| spacing | m | Pile spacing along the wall |
| pileDia | mm | Pile diameter |
| mainCount | no | Main cage bars |
| mainDia | mm | Main bar diameter |
| spiral | mm | Spiral bar diameter |
| pitch | mm | Spiral pitch |
| cover | mm | Concrete cover |
| stiffener | mm | Stiffener ring diameter |
| stiffGap | m | Stiffener spacing |
| layers | no | Number of tie or waler levels where the template uses it |

Each Shoring row also has tie and waler beam inputs: width, height, count, bar diameter, stirrup diameter, pitch and cover.

### Anchor inputs

Each Shoring row has zero or more anchor layers. Each layer records:

- `strands` — number of strands.
- `drill` — drilling length in metres.

## 5.5 Calculated quantities

Select **Calculate**. YOS evaluates the active formulas for the selected option and shows the **Calculations** tab. Every result shows the variable, the value, the unit and the formula or input that produced it.

### Nailing

| Result | Formula |
| --- | --- |
| Nail count | `ROUNDUP(wall / spacing, 0)` |
| Bar length per nail | `drilling + nailExtra` |
| Total drilling | `nails × drilling` |
| Total bar length | `nails × barLength` |
| Bar weight | `diameter² / steel × barTotal × bars × (1 + nailWaste)` |
| Base plates | `nails` |
| Beam length | `wall` |
| Wall area | `wall × depth` |
| Galvanized mesh area | `wallArea × (1 + meshWaste)` |
| Shotcrete volume | `wallArea × thickness` |
| Mesh weight | Horizontal and vertical bar grids with stock laps |
| Beam steel | Main bars with stock laps, plus stirrups when a stirrup diameter is set |

### Shoring

| Result | Formula |
| --- | --- |
| Wall depth | `excavation + foundation` |
| Pile depth | `wallDepth + embed` |
| Pile count | `ROUNDUP(wall / spacing, 0)` |
| Pile length | `piles × (pileDepth − foundation)` |
| Concrete volume | `PI() × (pileDia / 2)² × pileLength` |
| Wall area | `wall × wallDepth` |
| Shotcrete area | `(spacing − pileDia) × wallDepth × piles` |
| Shotcrete volume | `shotArea × thickness` |
| Stock laps | `MAX(0, ROUNDUP(pileDepth / stock, 0) − 1)` |
| Main cage weight | `mainCount × (pileDepth + laps × lap × mainDia) × mainDia² / steel` |
| Spiral circumference | `PI() × (pileDia − 2 × cover)` |
| Spiral cage weight | Spiral length from circumference and pitch, plus lap allowances |
| Stiffener weight | Rings from pile depth and stiffener gap |
| Total cage | `piles × (cageMain + cageSpiral + cageRings)` |
| Waler length | `wall × layers` |

### Anchor

| Result | Formula |
| --- | --- |
| Anchor count | Parent pile count |
| Strand length | `(drill + strandExtra) × anchors` |

### Parameters

The calculation uses the active parameters. The initial values are:

| Parameter | Value | Meaning |
| --- | --- | --- |
| steel | 162 | Steel density factor, mm²·m/kg |
| stock | 12 | Stock bar length, m |
| lap | 50 | Lap factor |
| hook | 20 | Hook factor |
| nailExtra | 0.5 | Extra nail bar length, m |
| nailWaste | 3 | Nail steel waste, % |
| meshWaste | 10 | Mesh waste, % |
| strandExtra | 1 | Strand extra length, m |
| beamDeduction | 50 | Beam cover deduction, mm |
| thickness | 100 | Shotcrete thickness, mm |
| mobilization | 1 | Mobilization lump sum |
| vat | 15 | VAT, % |
| moneyDigits | 2 | Money rounding |

Markup, discount, overhead, risk and contingency start at 0 percent until management configures them.

> The initial release is supplied for review. Engineering and commercial managers must validate it before operational use. Check the Shoring foundation sign, stiffener spacing, concrete-bearing length and the AH52 waler volume.

## 5.6 Worked calculation example

A soil-nailing wall has these inputs:

| Input | Value |
| --- | --- |
| Wall length | 30 m |
| Spacing | 1.5 m |
| Drilling length | 8 m |
| Nail extra | 0.5 m |
| Nail diameter | 32 mm |
| Bars per nail | 1 |
| Nail waste | 3 % |
| Steel factor | 162 |

| Quantity | Work | Result |
| --- | --- | --- |
| Nails | ROUNDUP(30 / 1.5) | 20 |
| Drilling total | 20 × 8 | 160 m |
| Bar length per nail | 8 + 0.5 | 8.5 m |
| Bar total | 20 × 8.5 | 170 m |
| Bar weight | 32² / 162 × 170 × 1 × 1.03 | 1,106.51 kg |

Compare the system result on the Calculations tab with this independent work. A difference means a different parameter, unit or active release.

## 5.7 Quotation overrides

Use **Add override** only when the offer needs a value different from the active parameter. Enter the parameter code and the new value. Enter a **Reason for overrides or VAT exemption**. The reason is mandatory in practice: an unexplained override cannot be defended in review.

Set VAT to 0 only for a documented exemption. Enter percentages as whole numbers, for example 3 for three percent.

## 5.8 Generate and check the BOQ

Select **Calculate**, then open the **BOQ & pricing** tab. YOS maps calculated quantities to BOQ activities from the release.

Each activity row shows:

- Activity code and description.
- Unit.
- Design quantity, or **Manual** where the release requires a manual value.
- Source and reference from the workbook.
- Include checkbox.
- Rate-only checkbox.
- Quoted quantity and unit rate.
- Pricing mode: **Direct** or **Cost**.
- Adjustment reason.
- Specification.

### Quantity rules

| Rule | Effect |
| --- | --- |
| Leave quoted quantity blank | Follows the design quantity |
| Enter a quoted quantity | Overrides the design quantity for this offer |
| Rate-only | Quantity is not part of the priced total; the activity carries a rate |
| Manual | The estimator enters the quantity and a reason |
| Grouping | One item per distinct value, for example each pile diameter or strand count |
| Pricing choice | Only one variant per family, for example drilling combined or split |

Shoring mesh (`SH-64`) is manual because the workbook reference is inconsistent. Enter a validated quantity and a reason, or exclude the line with a documented reason.

> Design quantity, quoted quantity, signed quantity and executed quantity are four different numbers. Design comes from the calculation. Quoted is what the offer proposes. Signed is what the contract registers. Executed is what the daily logs record. YOS keeps them separate and never infers one from another.

## 5.9 The supply matrix

Open the **Supply matrix** tab.

1. Select **Add supply item** for a free-text item.
2. Select **Add from catalogs** to pick a maintained item.
3. Set **Supplied by** to YAFRA, Client or Main contractor.
4. Use **Remove** on an unsaved row.

Supply responsibility changes cost-based pricing. Only YAFRA-supplied materials contribute cost to the offer. A client-supplied material has zero material cost in the YAFRA price and must be shown in the offer so the client sees the boundary.

## 5.10 Direct pricing

Direct pricing uses a unit rate.

1. Set **Pricing** to **Direct**.
2. Enter the **Unit rate ETB**.
3. Confirm the quantity.
4. The line amount is quantity × rate, rounded to the configured money digits.

Direct pricing is appropriate when a verified market rate exists. It gives no cost breakdown, so the offer cannot show expected profit unless resources are added.

## 5.11 Cost-based pricing

Cost-based pricing builds the rate from resources.

1. Set **Pricing** to **Cost** for the activity.
2. Select **Add resource**.
3. Enter the resource name, an optional supply link, the basis, the usage or output, the cost and the waste percentage.
4. Select **Catalog rate** to read a maintained rate.
5. Select **Production history** to use a productivity suggestion from accessible checked logs.

| Basis | Calculation |
| --- | --- |
| Consumption | Cost × quantity |
| Productivity | Hourly cost ÷ output per hour |

Waste is applied per resource. Only YAFRA-supplied materials add material cost.

### Pricing sequence

The verified calculation order is:

1. Resource cost per unit.
2. Overhead percentage, applied to running cost.
3. Risk percentage, applied to the result.
4. Contingency percentage.
5. Markup percentage.
6. Unit rounding to money digits.
7. Line amount = quantity × rounded rate.
8. Subtotal of included lines.
9. Discount percentage, subtracted.
10. Net amount.
11. VAT percentage on the net amount.
12. Grand total.
13. Expected profit = net amount − resource cost.

Overhead, risk, contingency and markup compound in that order. Discount precedes VAT. Changing the order changes the result.

> If a resource has no cost breakdown, the comparison shows a dash for expected profit. A dash is not zero profit.

## 5.12 Alternatives

Use **Duplicate option** to copy an option. Rename the option in the header. At least three alternatives are useful in a real tender:

| Alternative | Supply matrix | Expected effect |
| --- | --- | --- |
| A | Client supplies major materials | Lower YAFRA material cost, lower price, different risk |
| B | Shared responsibility | Mixed cost and interface risk |
| C | YAFRA supplies all materials | Higher cost and price, wider scope |

Compare the options on the **Compare** tab: subtotal, discount, VAT, gross, base cost and expected profit. Then choose the option to submit.

## 5.13 Approval workflow

A draft moves through these statuses:

1. **Draft** — the author edits, calculates and saves.
2. **Review** — the author selects **Submit for review**. The stage order is Technical, then Commercial, then Management.
3. **Approved** — the last reviewer approves. A system administrator marks **Mark issued**.
4. **Issued** — the offer is recorded as issued.
5. **Accepted** or **Rejected** — the administrator records the client decision and the selected option.
6. **Converted** — an accepted option becomes a project once.
7. **Superseded** — a new revision replaces the old revision.

The reviewer roles come from the active release: Technical Director for Technical, Estimator/QS for Commercial, General Manager for Management. A Superadministrator can act at any stage.

Actions:

| Action | Who | Result |
| --- | --- | --- |
| Submit for review | Author | Status Review, stage Technical |
| Approve | Current stage role | Moves to the next stage or Approved |
| Return | Current stage role | Back to Draft with a required note |
| New revision | Author or manager | New revision from a non-draft offer |
| Mark issued | System administrator | Status Issued |
| Accept selected option | System administrator | Status Accepted with the selected option |
| Reject | System administrator | Status Rejected with a reason |
| Convert to project | System administrator with project-creation authority | One project from the accepted option |

A decision, return or client reference requires a note. The note is stored in the quotation history with the account, role, action and time.

## 5.14 The offer document

Open the **Quotation** tab after a complete calculation. The preview shows:

- YAFRA logo and the quotation revision.
- Project, client and option.
- BOQ rows grouped by work type with a subtotal per work type.
- Subtotal, discount, total excluding VAT, VAT and grand total.
- Supply matrix.
- Specifications for included lines.

Select **Excel** to download the workbook. Select **Print / save PDF** to open the print view. The browser print dialog saves the PDF.

> **Mark issued** records the issue inside YOS. It does not send the offer to the client. Delivery is a separate business action outside the system.

## 5.15 Quotation analytics

Management reports show the latest revision of each offer: status counts, acceptance rate, approved pipeline, monthly offer value, signed contract value, value by work type, expected profit, cost-to-price bridge, and design-to-quotation, quotation-to-contract and contract-to-execution variance. Material and productivity comparisons appear only when the offer has a linked cost breakdown. A blank comparison means missing source data, not zero variance.

# 6. Contract reconciliation and project registration

## 6.1 Two ways to create a project

| Method | Use when | Starting point |
| --- | --- | --- |
| Convert an accepted quotation | The offer is accepted and the signed contract follows it | Engineering & quotation |
| Direct registration | There is no YOS quotation, or the contract is registered from source documents | Projects |

Only the configured **project creation authority** or a Superadministrator can create a project. The default authority is Technical Director.

## 6.2 Convert an accepted quotation

1. Open the accepted quotation in **Engineering & quotation**.
2. Select **Convert to project**.
3. Confirm the project identity: project name, category, site name, location, Google Maps link, client, main contractor, consultant, project manager, site engineer, foreman, scope, contract number and dates.
4. Review the transferred BOQ lines. Each line carries its item number, description, unit, design or quoted quantity, contract quantity, contract rate and specification.
5. Enter the signed quantities and rates from the signed contract. Do not copy the offer if the contract differs.
6. Set the supply matrix and material ownership from the signed documents.
7. Complete **Signed amount reconciliation**.
8. Select **Create active project**.

The quotation is marked Converted. Conversion happens once. The project keeps its link to the quotation for analytics.

## 6.3 Reconciliation

The reconciliation panel compares the signed contract with the offer.

| Field | Meaning |
| --- | --- |
| Signed amount basis | VAT-inclusive or VAT-exclusive comparison basis |
| Contract VAT % | VAT rate in the contract |
| Approved adjustment ETB | Approved change; enter a negative value for a discount |
| Approval reference | The signed document or approval that supports the adjustment |
| Reason for adjustment, variance or changed terms | Required explanation |

The check is:

```
BOQ subtotal
+ approved adjustments
- contract discount
= signed contract amount
```

The difference between the computed amount and the entered signed amount is the **reconciliation difference**.

### Worked example

| Item | ETB |
| --- | --- |
| Offer BOQ subtotal | 4,000,000.00 |
| Approved adjustment (additional dewatering) | 120,000.00 |
| Discount agreed with the client | -80,000.00 |
| Net before VAT | 4,040,000.00 |
| VAT at 15 percent | 606,000.00 |
| VAT-inclusive total | 4,646,000.00 |

If the signed contract states 4,646,000.00, the difference is zero. If it states 4,600,000.00, the difference is -46,000.00. Do not force the figure. Find the document that explains the difference, enter the approved adjustment or the corrected quantity, and record the approval reference.

A mismatch is a warning to resolve before operation. It does not stop daily records, but it makes the contract value wrong for every later report.

## 6.4 Direct project registration

Open **Projects** and select **New project**. Complete every section.

### Identity and location

| Field | Notes |
| --- | --- |
| Project name | Unique; required |
| Category | Primary work type |
| Site name | Required |
| Location | Required |
| Google Maps link | Optional link to the site |
| Client | Required |
| Main contractor | Required; enter Direct client if none |
| Consultant | Optional |
| Project Manager | Required active user |
| Site Engineer | Required active user |
| Foreman | Optional name |
| Scope | Additional work types in the contract |

### Contract terms

| Field | Notes |
| --- | --- |
| Contract number | Required |
| Original contract ETB | Required |
| Contract date | Required |
| Handover date | Required |
| Commencement | Required |
| Original completion | Required |
| Payment terms | Required |
| Advance / retention note | Optional but important |

### BOQ

Select **Add BOQ activity** for each line.

- Select **Work type** and, where available, **From quotation BOQ**.
- Enter the item number, unit and description.
- Enter the **Design quantity (if known)** only from the source. Do not guess it.
- Enter the **Contract quantity** and **Contract rate (ETB)** from the signed BOQ.
- Select a workbook specification or enter the signed project specification.
- Enter a drawing or specification reference.

The BOQ picker offers Piling and Shoring activities from the shoring workbook and Soil Nailing activities from the nailing workbook, filtered by category and scope. Pile construction rows go to Piling; shotcrete, anchors, beams and shoring mobilization go to Shoring.

### Matrices

Assign the responsibility, supply and material ownership matrices from the maintained catalogs. The server rejects creation when the material ownership matrix does not cover a required catalog item.

A project matrix is fixed at registration. Later changes require an approved addendum and the matrix amendment flow.

## 6.5 After registration

- The project appears in the portfolio and on the Overview page.
- The Project Manager and Site Engineer see it in their assigned work.
- The BOQ lines become available to Civil daily logs.
- Requests link to the project and, when required, to a BOQ line.
- Equipment can be registered against the project.
- Reports include the project.

> A project with no BOQ line cannot support Civil production. Register the BOQ before asking the site team to enter daily work.
