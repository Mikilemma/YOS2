# Administrator exercise

**Purpose:** configure and verify a clean YOS environment without touching operational data.

**Environment:** isolated training database. Use the UAT commands. Never use the operational port or database.

## Part A: start and secure

1. Confirm the Node version meets the minimum.
2. Start the training server on its own port.
3. Sign in as the Technical Director test account.
4. Create a named test account with the Site Engineer role.
5. Sign in as the test account and change the temporary password.
6. Deactivate the test account. Record what happens.
7. Reset the test account password and reactivate it.

## Part B: access

1. Create a project manager test account.
2. Grant it one training project under **Project assignments**.
3. Sign in as that account and confirm it sees that project and not the others.
4. Revoke the grant and confirm the project disappears.

## Part C: configuration

1. Set the idle percentage to 40 percent effective today, with a reason.
2. Confirm a new Mechanical daily report uses 40 percent.
3. Confirm an older report keeps its saved percentage.
4. Set the fuel issue/use tolerance to 5 litres.
5. Enter a 10-litre difference without a remark and record the result.
6. Add the remark and save.
7. Add a revenue target for the current month.

## Part D: approval bands

1. Create a Civil material band from 0 to 50,000 ETB with two steps.
2. Create a second band above 50,000 ETB with two different steps.
3. Create two test requests at 10,000 and 100,000 ETB.
4. Submit and price each. Record the approver at each step.
5. Remove both bands and confirm a new priced request waits for configuration.

## Part E: calculation rules

1. Open the quotation rules.
2. Note the current nail waste and the bar weight for a test wall.
3. Change nail waste from 3 to 5 percent.
4. Run the test calculation with the same inputs.
5. Compare the bar weight with the independent value in the guide.
6. Propose a release for a future effective date with a reason.
7. Approve it with a second manager account.
8. Open a new quotation and confirm it uses the new release.
9. Open an old draft and confirm it keeps its release until refreshed.

## Part F: audit and recovery

1. Open the audit log and find the release approval.
2. Find the role change or account creation.
3. Stop the training server.
4. Copy the training data folder to a dated backup.
5. Start the copy on another port.
6. Confirm a recent record exists.
7. Stop the copy.

## Part G: incident exercise

Read this incident and write the response.

> A Project Manager reports that the weekly equipment cost is higher than the site record. The Mechanical Manager says the report is correct.

Answer:

1. Which report and filters do you reproduce?
2. Which source records do you open?
3. Which saved values do you compare?
4. Which audit entries do you check?
5. What would make the report correct even when the site record looks lower?
6. What would you record as the finding?

## Review questions

1. Why is an effective date required for an idle-rate change?
2. Why can the same person not propose and approve a release?
3. Why does a backup need the write-ahead files and attachments?
4. Why is a missing approval band a configuration defect?
5. Why can a project actual overhead be unavailable?
