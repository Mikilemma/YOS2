# YOS UAT Report

**Run date:** 2026-12-11 (Africa/Addis_Ababa)  
**Environment:** isolated temporary YOS database and server on port 3327. The operational server/data on port 3000 was left untouched.

## Result

**UAT remains incomplete.** The existing smoke suite passes and several browser screens and setup actions were verified. I did not verify all role workflows or end-to-end financial/report calculations, so this is not an acceptance sign-off.

## Verified in the browser

- The Technical Director account signed in after its password change; the password-change confirmation was visible.
- Created the synthetic active project `UAT North Piling` (`YOS-26-001`) with one BOQ line, assigned Project Manager and Site Engineer, project team access, and YAFRA diesel supply-matrix ownership. The project portfolio displayed the saved project and BOQ value.
- Signed in as Site Engineer and confirmed the assigned project appeared on the Civil daily log and project request forms.
- Opened the Civil daily log, selected the UAT project/BOQ line, and entered an executed quantity of 1 and operator name. The register continued to show no Civil entries after several submit attempts. **No successful log save was observed.** The app did not show a new row or a clear error, so the cause remains unconfirmed.
- Opened the Site Engineer new-request form. Confirmed the available categories and that the project supply item list was populated from the project catalog. Entered synthetic test details for a Diesel material request with a 10 L line and ETB 1 estimated unit price. No request was submitted.
- The required-date control is a native segmented date input. Opening its calendar picker made the Edge accessibility surface unavailable to the automation; therefore date entry, request submission, and subsequent approvals were not completed.

## Automated checks

Ran `npm.cmd test` after the Superadministrator and branding changes. The isolated smoke test passed account bootstrap and administrative access checks for Superadministrator, and verified that the logo asset is served as JPEG:

`YOS smoke checks passed: shared-script parsing, status workflow validation, isolated startup, logo asset routing, authentication, bootstrap, attachment, user management, Superadministrator bootstrap and administrative access.`

This is an API/structure smoke suite. It does not exercise every browser screen or role workflow. A fresh browser inspection attempt was blocked because the in-app browser host reported `The browser access host is unavailable`; no visual layout conclusion is claimed for the new logo treatment.

## Not verified end-to-end

- Site Engineer request → coordinator/manager review → Supply pricing → purchase approval → processing, including return/reject and resubmission.
- Civil log submission, management check, correction and reporting from a saved log.
- Mechanical daily log, meter/fuel reconciliation and BOQ fuel allocation.
- Material receipt, FIFO issue valuation, inventory movement, equipment lifecycle and maintenance closeout.
- Report totals and exports against independently calculated fixture values, including period and role filters.
- Full sign-in/workflow coverage for every initialized role.

## Next UAT step

Resolve the date-picker/accessibility interruption and investigate why the Civil log submit attempt produced no visible result. Then resume in the isolated environment, submit the log and request, and complete each approval using the separate assigned accounts. Compare report/export totals with independently prepared expected values before declaring acceptance.

The isolated UAT server was still running at report update time. Do not use its synthetic records as production data. The operational server and database on port 3000 were not changed.

## Automated project-to-reporting regression (2026-12-12)

Added `tests/operations-e2e.mjs` and included it in `npm.cmd test`. The test starts a separate server with a temporary database, creates a project with a BOQ line and specification, assigns Mechanical access, registers equipment, and saves one Civil and one Mechanical daily log. The Project Manager checks both logs. The test then runs the application's daily, weekly, financial, and project closing report calculations against the saved records and verifies their totals and wing filters. It also verifies that an inconsistent Mechanical meter report is rejected.

`npm.cmd test` passed both the structure smoke suite and the new operations test. The operations test verified ETB 500 turnover, ETB 2,500 manpower cost, ETB 10,000 equipment charge, ETB 30 Civil expense, ETB 50 Mechanical direct cost, ETB 1,253 overhead, and ETB -13,283 gross profit for its fixture.

This regression exercises API workflows and report calculation code with isolated test data. Browser form submission, request approval, inventory and fuel flows, and exported report files still require separate acceptance testing. The earlier browser observations above remain a record of that run.

## Browser UAT attempt (2026-12-12)

Started an isolated YOS server on port 3338 and confirmed its home page returned HTTP 200. The IDE's built-in browser could not connect: `The browser access host is unavailable`. After approval to use a separate local browser, the native computer-use service also failed with `Computer Use native pipe is unavailable`. The user restarted the service, but both errors persisted on retry. No browser forms, project submissions, reports, or exports were exercised in this attempt, so no UI pass result is claimed.

The isolated server and its temporary database were removed after the attempt. `npm.cmd test` passed again; that result does not replace the blocked browser UAT.

## Persistent scripted UAT (2026-12-12)

Added `npm.cmd run test:uat`, which exercises project creation, equipment registration, Civil and Mechanical daily logs, management checks, and report calculations through the YOS server. Unlike the disposable smoke suite, it retains the application records and report/result snapshots in `data/uat/yos.sqlite`. The script verifies the application records directly in SQLite after stopping its test server.

Three consecutive runs passed, including runs against the already populated database. `npm.cmd run uat:status` showed three saved projects, three Civil logs, three Mechanical logs, three equipment records, and three passing `uat_runs` entries. `npm.cmd run start:uat` started the application on port 3338 and its home page returned HTTP 200; the server was then stopped. Browser UI testing remains outstanding because the IDE browser-control service was unavailable.
