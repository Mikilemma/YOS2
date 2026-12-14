# YOS User Training - Narration Script

## [00:00:00] Opening

Welcome to the YAFRA Operating System user training. This course teaches you how to do your daily work in YOS. It follows the left-side menu, from the first sign-in to the project closing review.

YOS connects four things that used to live in separate files: the engineering estimate, the signed contract, the daily site record and the management report. When you enter a record, you create the source for every report that follows. That is why accuracy matters more than speed.

This course uses fictional training records. Never practise on the live company database.

## [00:01:10] Chapter 1: The system and the workflow

YOS is a local application for project, Civil, Mechanical, Supply, equipment, cost and reporting records. It runs on one computer inside YAFRA. It is not an internet service.

The system covers the full operational chain. Engineering design produces quantities. Quantities become a quotation. The quotation is reviewed, approved and issued. The client accepts an option. The signed contract is reconciled and registered as a project. Civil and Mechanical teams record daily work. Requests carry site needs through Supply pricing and purchase approval. Reports turn the same records into management information. The closing export consolidates the project.

Look at the workflow diagram. Each arrow is a record link, not a copy. The BOQ line you see on a Civil log is the same line that carries the contract rate into the report. The equipment asset on a Mechanical report is the same asset that was allocated to a request.

This design has one consequence for you. A wrong source record cannot be corrected by a report. It must be corrected at the source, with a reason, and the correction stays in the history.

## [00:03:20] Chapter 2: Sign in and account security

Start YOS from the project folder with the start command. Open the local address in your browser.

The sign-in card has a username, a password and an eye button. Use the eye button only when you are alone at the screen. It shows the typed password so you can check a typing error.

At your first sign-in, YOS asks you to replace the temporary password. Use at least twelve characters. Choose something you do not use on another system. Save the password, then the workspace opens.

To change your password later, open the account menu at the upper right and select Change password. Sign out from the same menu when you leave the computer, especially on a shared station.

If the sign-in fails, check the username with your administrator. Do not keep trying; a locked or inactive account will not open with more attempts.

Your role controls what you see and what you can save. A hidden menu is not the only control. The server checks every save against your role and your project assignments. If a save is refused, read the message. It names the rule that stopped it.

## [00:06:00] Chapter 3: The interface

The screen has a left sidebar, a top bar and a content area.

The sidebar groups menus under Workspace, Operations, Insight and Administration. Workspace holds Overview, Engineering and quotation, and Projects. Operations holds Requests, Pile and tie-back, Civil daily log, Equipment, Maintenance, Mechanical log and Production standards. Insight holds HSE and quality, Reports, and Indirect costs. Administration holds Configuration, Audit log and User accounts.

The top bar shows the breadcrumb, a search button, the request alert bell and your account menu. The breadcrumb tells you where you are. The bell opens current actions and warnings.

Most pages follow the same pattern. A heading explains the page. A filter card narrows the data. A table shows the records. Buttons in the card heading export, print or add a record.

In a form, a red asterisk marks a required field. The asterisk appears when a field becomes required, including after you change a selection. Dropdowns show only the values your role and the current record allow.

Add-row buttons add a line to a section. Remove deletes an unsaved line. Saved lines are corrected through the correction flow, not removed.

A toast message confirms a save or shows a server error. Read the exact sentence. The message is written to tell you which rule failed.

Dates use the business date in the company time zone. Money is in ETB. Units come from the catalog item or the BOQ line.

Exports produce an Excel file of the filtered rows. Print opens the browser print dialog, where you can choose the PDF printer.

## [00:09:30] Chapter 4: Overview

The Overview page answers three questions: what is running, what is waiting, and where the portfolio stands.

Active projects counts the active projects in your scope. Month BOQ value is the earned value of Civil work this month. It uses executed quantity and the contract rate effective on each log date. Open requests counts requests that are not processing, completed or rejected. Logs awaiting check counts daily records without a management check.

The project portfolio table shows each project, its client, its progress and its status. Progress is physical execution from linked BOQ quantities and Civil entries. It is not a payment figure.

Needs your attention lists requests and checks that need your role. The bell counts the same items. Select Open on an alert to go to the source record.

The dashboard does not show profit. Use the financial summary in Reports and read its incomplete flags.

## [00:12:00] Chapter 5: Engineering and quotation

Engineering and quotation is available to the Technical Director, General Manager, Superadministrator, Design Engineer and Estimator or Quantity Surveyor.

Open the portfolio. Each row shows the quotation revision, the project, the client, the status and the gross value. A new quotation starts from the New quotation button. A quotation can start only when a calculation release is effective.

Create a draft, then enter the project name and client. The draft holds one or more options. An option is a design alternative.

On the Design inputs tab, add a Nailing or Shoring row for each wall or excavation layer. Give each row a clear mark, such as W1. Select the ground class when it applies. Enter the wall, depth, spacing and design values.

For Shoring, add each anchor layer separately and enter its strand count and drilling length.

Select Calculate. The Calculations tab shows every result with its unit and its formula. Check the nail count, the total drilling, the bar weight, the mesh area, the shotcrete volume and the cage weight.

Here is a worked check. A wall is thirty metres long with nails at one point five metres. Thirty divided by one point five is twenty; rounded up, twenty nails. At eight metres of drilling each, the total is one hundred and sixty metres. With half a metre extra per nail, the bar length is eight point five metres per nail, or one hundred and seventy metres in total. At thirty-two millimetres and the steel factor of one hundred and sixty-two, the bar weight is about one thousand one hundred and six kilograms. Confirm the screen result against this work.

Open the BOQ and pricing tab. YOS maps the calculated quantities to activities. Review every line: the code, the unit, the design quantity, the include flag, the rate-only flag and the specification. Leave the quoted quantity blank to follow the design, or enter an override with a reason.

Shoring mesh is manual because the workbook reference is inconsistent. Enter a confirmed quantity and a reason, or exclude the line with a documented reason.

The supply matrix records who supplies each item: YAFRA, the client or the main contractor. Only YAFRA-supplied materials add cost to a cost-based price.

Pricing has two modes. Direct pricing uses a unit rate. Cost pricing builds the rate from resources. A consumption resource multiplies cost by quantity. A productivity resource divides hourly cost by output per hour. Overhead, risk, contingency and markup compound in that order. Discount comes before VAT.

The comparison tab shows each option side by side: subtotal, discount, VAT, gross, base cost and expected profit. A dash for profit means the option has no cost breakdown.

Submit the draft for review. The stages are Technical, Commercial and Management. Each reviewer can approve or return with a note. After approval, a system administrator marks the offer issued, records the client decision, and converts an accepted option to a project.

The Quotation tab previews the offer. Export Excel or print to PDF. Mark issued records the issue inside YOS; it does not send the offer to the client.

## [00:18:30] Chapter 6: Contract reconciliation and project registration

There are two ways to create a project: convert an accepted quotation, or register directly.

To convert, open the accepted quotation and select Convert to project. Confirm the project identity and team, then review the transferred BOQ. Enter the signed quantities and rates from the contract. Do not copy an offer value when the signed contract differs.

Complete the reconciliation. Choose the signed amount basis, enter the contract VAT, any approved adjustment and the approval reference. The check is BOQ subtotal, plus approved adjustments, minus discount, then VAT. The difference from the signed amount is shown. A difference needs a reason and a reference.

For example, a subtotal of four million plus one hundred and twenty thousand, minus eighty thousand, is four million and forty thousand. At fifteen percent VAT, the total is four million six hundred and forty-six thousand. If the contract states a different figure, explain it before you save.

Direct registration follows the same fields without a quotation. Complete identity, location, client, contractor, consultant, team, contract dates and payment terms. Add each BOQ activity with its unit, quantity, rate and specification. Assign the responsibility, supply and material matrices. The server rejects a project whose material matrix does not cover a required item.

## [00:22:10] Chapter 7: Projects and contracts

Open Projects and select a project.

The detail page shows the contract, the team, the BOQ, progress and links. Progress compares executed quantity with the approved or revised contract quantity. The time status compares elapsed time with progress against the configured thresholds.

Each BOQ line keeps a stable identity and a rate history. A rate change does not rewrite old logs. A log keeps the rate effective on its own date.

To correct a wrong name, client or team member, use Correct project details and give a reason. The prior values stay in history.

To record an approved contract change, use Record approved addendum. Enter the number, reference, effective date, amount change, reason and approval reference. For time, use Record approved EOT with the days, approval date and reference letter.

Matrix and BOQ changes use Amend project matrices or Amend BOQ. Both require an approved addendum, an effective date and a reason. Existing lines keep their identifiers and before-and-after values.

Attach the signed contract and drawings under Documents and photos. Supported files are PDF, images, text, Word and Excel up to six megabytes.

## [00:25:40] Chapter 8: Civil daily logs

The Site Engineer records Civil daily logs. A coordinator or manager checks them. A check is a management control; it does not hide the record from reports.

Open Civil daily log and select the project and report date. Enter the weather, temperature, shift and site status. Enter the work start, work end and break hours. YOS calculates the net hours.

Select the BOQ activity and enter the planned and executed quantities. Executed quantity drives progress, earned value and turnover. Enter it from a measured site record, in the BOQ unit.

Add manpower lines. Enter the trade, persons, normal hours, overtime hours and hourly rate. The cost is total hours times the rate. The rate is saved on the log, so a later rate change does not rewrite it. Only Project allocation enters project direct cost.

Add material movements. Select the material and the allowed supply source. Enter the receipt, the delivery note and the issue. Enter wastage with a reason and a shortage with its effect. A YAFRA diesel receipt needs the actual price per litre. Consumption and wastage cannot exceed the stock. Fuel and material cost belong here, not in the expense section.

Add expense lines for subcontract, transport, equipment hire, accommodation, petty cash or other. Use either quantity times unit cost or a direct amount. A subcontract needs a named subcontractor.

Add constraints with the cause, start and end time, affected activity, programme effect, action owner and status. Lost hours are calculated.

Add HSE and quality records with the record type, description, result, corrective action, photo caption and location tag. A photo needs a caption and a location tag.

Select Record entry. The server checks the project, quantities, rates, stock and fuel split.

To fix a saved log, select Correct, change the fields and give the reason. The prior revision is kept and the management check resets.

## [00:31:20] Chapter 9: Field records, HSE and quality

Pile and tie-back records capture the field sheet. Choose a project, enter the log or data-sheet number and date, and record concrete deliveries: truck, volume, level, time, slump and cube identifiers. Save, check and print the sheet.

The HSE and quality register reads the events from the Civil logs. It does not hold a second copy. If an event is missing, check its parent log.

Design, field and reported quantities are different values. Do not overwrite the design quantity with a field measurement.

## [00:33:30] Chapter 10: Constraints

A constraint starts on a Civil log or a Mechanical downtime line. It records the cause, lost time, affected work, effect, action owner and status.

Update an action from the source record or the register. The update appends to the history. Report 4 filters the register by date, project, wing, work type and check status. Use it to see the largest lost-hour cause and the open actions.

## [00:36:00] Chapter 11: Requests

A request records a site need. Open Requests and select New request.

Choose the category. Categories include Civil equipment, manpower, material, fuel, procurement, transport, payment and administrative needs, and Mechanical maintenance, spare parts, lubricant, workshop material and mobilization. Some categories allow no project link; spare parts and lubricant require a mobilized equipment link.

Enter the summary, priority, required date, work location and significance. For equipment, add the equipment type, crew, work location and needed period.

Add item lines with item, unit, quantity and estimated unit cost. Use a catalog item where possible. A free-text item needs a reason. The estimate is the sum of quantity times estimated cost.

Submit for project review. A coordinator or manager approves, returns or rejects with a comment. A return goes to the requester for correction. Rejection needs a reason.

For equipment, Mechanical allocates an available asset for the requested type and dates. If the asset is not yet on site, the request waits for mobilization; then Mechanical confirms it.

Supply prices every line with the source, supplier, unit price, currency, lead time and references. Pricing is separate from approval. The summed ETB price selects the approval band. A returned request clears the prices, so Supply prices it again.

Approval bands use wing, category and either amount or significance. Steps run in order and can name a role or one active account. A substitute role prevents self-approval. A missing band leaves the request waiting for configuration; it does not skip approval.

When the request reaches processing, the responsible wing fulfils it and records the movement. The final status is completed.

## [00:40:40] Chapter 12: Supply and materials

Supply sees requests awaiting pricing and the records needed to process them. Price every line. Use exact supplier and quotation references.

Stock is recorded on the Civil daily log. The ledger shows opening balance, receipt, issue, wastage, shortage, closing balance and material cost. A receipt needs a delivery note. A YAFRA diesel receipt needs its price.

The material stock report exports the filtered ledger. Use it to find a negative balance, an unpriced receipt or a blocking shortage. An unpriced record stays visible; do not invent a price to hide it.

## [00:42:50] Chapter 13: Mechanical operations

The Mechanical Manager registers equipment against an equipment type. Enter the asset ID, name, ownership, project and initial meter. A rented asset needs the approved quotation, supplier and hire dates. The idle percentage and handling rate come from configuration.

Record a daily report for an asset, project and date. Enter the meter start and end, then the operating, idle, downtime and standby hours. The meter change must equal the four buckets. A report that does not balance is rejected.

Enter the production quantity. The effective production standard gives the performance index when the metric and unit match.

Enter the total fuel and split it across the BOQ activities where it was used. The split must equal the total. Add a variance remark when the configured tolerance is exceeded.

Add operating cost lines for lubricant, bits, wear parts, spare parts, repairs, mobilization, operator and crew, or other. Fuel stays in the fuel ledger.

When downtime is above zero, record the cause side, corrective action, action owner and status.

Correct a saved report through the correction flow. The saved rate, meter and assignment stay linked, and the check resets.

Production standards are effective-dated. A report keeps the standard that applied on its date.

## [00:47:10] Chapter 14: Fuel

Diesel is stock with a receipt price and an issue. Record receipts on the Civil log with the delivery note and actual price. Record use on the Mechanical report as a total and an activity split.

Report 6 compares issued and used diesel by project and date. It shows the configured tolerance, the FIFO cost of a YAFRA issue and any remark. It also shows litres per BOQ unit and compares soil-nail drilling with the two point five litres per metre reference when applicable.

Historical fuel without a receipt price stays unpriced. Historical logs without an activity split stay unallocated. Neither is filled by assumption.

## [00:49:30] Chapter 15: Maintenance

Maintenance work orders cover preventive maintenance, breakdown repair and inspection. Select the equipment, event type, fault code and start time. The work order number is generated.

Close the order with the end time, calculated downtime, labour hours and cost, linked spare-parts requests, root cause for a breakdown, return-to-service date and meter, and an approver.

Labour is counted once in the cost reports. Parts stay in their requests. Downtime is excluded from equipment charges.

## [00:52:00] Chapter 16: Financial management

Turnover is executed Civil quantity times the contract rate effective on the log date.

Manpower cost is total hours times the saved rate. Equipment cost is operating hours times the saved rate, plus idle hours at the configured percentage. Material and fuel costs come from YAFRA issues valued first in, first out. Subcontract and other site expenses come from the Civil expense lines.

Direct cost is the sum of those components. Overhead is a percentage of direct cost, or recorded actual indirect cost. Total expense is direct cost plus overhead. Gross profit is turnover minus total expense. Margin is profit divided by turnover.

Profit stays blank when a rate is missing or overhead is not calculated. A blank is a warning, not a zero.

## [00:55:40] Chapter 17: Reports

Open Reports and set the filters: from, through, project, wing, work type, equipment and check status. Week is Monday through Sunday. Dates include both ends.

Preview the report before you export. The preview, Excel and print view use the same rows.

Period reports cover daily, current week, project weekly sheet, monthly, annual and custom range. The financial summary shows turnover, cost components, overhead, profit and the counts of missing rates and unchecked logs.

Report 4 is the delay and constraints register. Report 6 is fuel issue and use. Report 7 is actual indirect costs. Detail reports cover Civil expenses, Civil manpower and Mechanical operating costs.

Management charts show turnover and expenses, cost composition and check status. Read the incomplete counts before the totals.

Quotation analytics show offer status, acceptance, pipeline, value by work type, profitability and variance between design, quotation, contract and execution.

If a number looks wrong, reopen the source record, check the rate snapshot, the date and the check status.

## [00:59:20] Chapter 18: Project closing

Project closing consolidates the contract, addenda, BOQ execution, Civil and Mechanical costs, stock and fuel, equipment performance, constraints and assigned indirect costs.

Filter to the project and its full period. Preview the reports. Clear every missing rate and unpriced line. Review unchecked logs, open requests and open work orders. Then export the closing workbook and print the pack.

The closing report does not certify completion and does not close the project. It shows what is captured and what is missing.

## [01:01:30] Chapter 19: Common mistakes

Most problems have a small cause. A request waits because no approval band matches. A report total is wrong because a filter is wrong or a rate is missing. A material movement is rejected because the delivery note or source is missing. A Mechanical report is rejected because the meter does not balance or the fuel split does not equal the total. A fuel cost is missing because the receipt has no price. A project is missing because the account has no assignment.

For each one, go to the source, read the exact message, correct the cause and save again. Do not create a second record to avoid a validation.

## [01:03:30] Close

You have now seen the complete YOS user workflow: design, quotation, contract, project, daily records, requests, supply, equipment, fuel, maintenance, reports and closing.

Use the quick reference card for your role. Practise in the training database with the exercises. When you enter a record, remember that it becomes the source for every report that follows.
