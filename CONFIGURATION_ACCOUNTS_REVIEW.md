# Configuration and user accounts review

**Reviewed:** 2026-12-12  
**Source:** server authorization and validation, account and configuration screens, read-only inspection of `data/yos.sqlite`.

## How authority works

Accounts and configuration are stored separately. `users` holds each account's base role, active state and password state; `custom_roles` gives an account a display name tied to a base-role permission template. `sessions.acting_role` records a Superadministrator's temporary workflow role. `project_access` stores explicit project grants. Company rules and catalogs live in `app_state.settings` and `app_state.catalogs`, so changing a rule affects the company workflow rather than one user's account.

| Area | Current authority |
| --- | --- |
| Operating configuration, catalogs and rates | Technical Director, General Manager, Superadministrator. Mechanical Manager may add effective-dated production standards; TD and GM may also add them. |
| User accounts, audit log and explicit project grants | Technical Director, General Manager, Superadministrator. Account creation and reset have additional limits below. |
| Custom role creation and assignment | Superadministrator only. A custom role is a name attached to one existing base role; it has that base role's permissions. |
| Project creation | Configured project-creator role; Superadministrator can also create. Current value: Technical Director. |
| Approved contract changes | Configured contract-change approver; Superadministrator can also record. Current value: Technical Director. |
| Equipment income status | Any role in the configured list, plus Superadministrator. Current list: Finance Officer, Technical Director, General Manager, Superadministrator. |
| Project visibility | TD, GM and Superadministrator see all projects. Other roles use project assignments or explicit grants; Mechanical Manager sees relevant equipment and Mechanical reports. |

TD cannot create or manage TD/GM accounts. GM can manage ordinary TD/GM accounts. Either TD or GM can create the first Superadministrator; once a Superadministrator account exists, only a Superadministrator can create another. If every Superadministrator is inactive, TD/GM can recover an existing one. Deactivation is blocked for a user with active project or open-action assignments and for the final active system administrator.

A Superadministrator can select an operational **Perform workflow as** role. The account keeps its identity and company-wide project scope. Operational state changes are checked against the selected role. Administrator pages stay in the menu; opening one first returns the session to Superadministrator authority. This keeps configuration and account changes under the administrator role.

## Current operational database

- Nine accounts: eight active and one inactive Administrative Officer. No custom roles are defined. No Finance Officer account is active.
- Project creator and contract-change approver are both Technical Director.
- No purchase approval rules, revenue targets, production standards or overhead percentage are configured. Purchase approval routing and some target/cost indicators are therefore incomplete until those business values are supplied.
- The operational database is separate from the persistent scripted UAT database under `data/uat`. This review made no account or setting changes in the operational database.

## Permission mismatches found

1. Mechanical Manager could open the production-standard form, but the server discarded the resulting setting change. The state merge now carries only that setting for Mechanical Manager, and an isolated API test checks that it persists while project-creator authority stays protected.
2. The server previously accepted project-creator and contract-change approver roles that Configuration did not offer. Server validation now uses the same role choices as the UI. Isolated tests reject unsupported choices.
3. Purchase approval role choices now include every role accepted by the server. A rule may also name an active account. The server now sends the relevant pending request and approval rules to its current role or named approver. Production-standard editing now appears for Mechanical Manager, TD, GM and Superadministrator, matching server authority.
