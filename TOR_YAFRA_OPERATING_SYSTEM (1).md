# TERMS OF REFERENCE (TOR)

## DEVELOPMENT OF YAFRA INTEGRATED OPERATIONAL MANAGEMENT SYSTEM (YOS)

* **Document:** System Development ToR – Initial Phase
* **Project Owner:** YAFRA Engineering Solutions Plc
* **System Name:** YAFRA Operating System (YOS)
* **System Type:** Integrated Web-Based and Mobile Application
* **TOR Ref. No.:** YAFRA-TOR-001-26
* **Date:** November 21, 2026
* **Initial Scope:** Project Reporting, Planning, Budgeting, Requests & Approvals, and Incentive Management.

## Table of Contents

| Section | Page |
| ----- | ----- |
| **DEVELOPMENT OF YAFRA INTEGRATED OPERATIONAL MANAGEMENT SYSTEM (YOS)** | 5 |
| **INTRODUCTION AND BACKGROUND** | 5 |
| **GENERAL OBJECTIVE** | 6 |
| **SYSTEM ARCHITECTURE** | 7 |
| — General Structure | 7 |
| — Integration Principle | 8 |
| **INITIAL DEVELOPMENT SCOPE** | 9 |
| **MODULE 01 – PROJECT REPORTING** | 9 |
| — Objective | 9 |
| — Project Registration | 9 |
| — Daily Project Reporting | 10 |
|   • General Information | 10 |
|   • Work Progress | 10 |
|   • Manpower | 10 |
|   • Equipment | 11 |
|   • Materials | 11 |
|   • Site Conditions and Challenges | 11 |
|   • HSE and Quality | 11 |
| — Documentation | 12 |
| — Reporting and Monitoring | 12 |
| — Reporting Approval | 12 |
| **MODULE 02 – PLANNING AND SCHEDULING** | 13 |
| — Objective | 13 |
| — Company-Level Planning | 13 |
| — Project-Level Planning | 13 |
| — Mechanical Planning | 14 |
| — Planning Dashboard | 14 |
| **MODULE 03 – BUDGETING AND COST CONTROL** | 15 |
| — Objective | 15 |
| — Annual Company Budget | 15 |
| — Project Budgeting | 15 |
| — Budget Monitoring | 16 |
| — Equipment Cost Allocation | 16 |
| **MODULE 04 – REQUESTS AND APPROVALS** | 17 |
| — Objective | 17 |
| — Request Categories | 17 |
| — Request Information | 18 |
| — Approval Workflow | 18 |
| — Request Status | 19 |
| — Notifications | 19 |
| **MODULE 05 – EMPLOYEE INCENTIVE MANAGEMENT** | 19 |
| — Objective | 19 |
| — General Requirements | 20 |
| — Calculation Requirements | 20 |
| — Incentive Approval | 20 |
| **MANAGEMENT DASHBOARD** | 21 |
| — Company Dashboard | 21 |
| — Civil Dashboard | 21 |
| — Mechanical Dashboard | 22 |
| **USER MANAGEMENT AND ACCESS CONTROL** | 22 |
| **GENERAL TECHNICAL REQUIREMENTS** | 23 |
| — Platform Accessibility | 23 |
| — Centralized Database | 23 |
| — Data Security | 24 |
| — Connectivity | 24 |
| — Data Export | 24 |
| — Scalability | 24 |
| **DEVELOPMENT APPROACH AND IMPLEMENTATION PHASES** | 25 |
| **REQUIRED DELIVERABLES FROM THE IT DEVELOPER** | 26 |
| **TESTING AND ACCEPTANCE REQUIREMENTS** | 27 |
| **FUTURE DEVELOPMENT** | 28 |
| **FINAL DEVELOPMENT PRINCIPLE** | 29 |
| **USER MANAGEMENT, ACCESS RIGHTS AND PRIVILEGE CONTROL** | 30 |
| — General Requirement | 30 |
| — Organizational User Hierarchy | 31 |
| — Access and Privilege Definitions | 32 |
| — Module-Based Access and Privilege Matrix | 33 |
|   • Project Reporting | 33 |
|   • Planning and Scheduling | 34 |
|   • Budgeting and Cost Control | 35 |
|   • Requests and Approvals | 36 |
|   • Incentive Management | 37 |
|   • Management Dashboard | 38 |
| — Civil and Mechanical Departmental Separation | 38 |
| — Configurable Approval Authority | 39 |
| — User Administration and System Security | 40 |
| — Mandatory Access Control Rules | 41 |
| — Required Development Deliverable | 42 |
| **MOCKUPS** | 43 |

## INTRODUCTION AND BACKGROUND

YAFRA Engineering Solutions Plc is an Ethiopian engineering and construction company specializing in geotechnical engineering, deep foundation construction, structural piling, shoring, and soil protection works.

The company's principal operational activities include:

* Structural foundation piling.
* Different shoring systems.
* Soil nailing.
* Micro piling.

The company operates through two principal operational divisions:

1. **Civil Wing**
2. **Mechanical Wing**

* **The Civil Wing** is primarily responsible for engineering, project acquisition, project execution, contract administration, and project delivery.
* **The Mechanical Wing** is responsible for equipment management, machinery operations, maintenance, mechanical resources, and fabrication activities.

Although these divisions have separate operational responsibilities, their activities are highly interconnected. Consequently, the company requires an integrated digital management system that facilitates coordination, information sharing, accountability, and centralized management oversight.

The proposed system shall be known as the **YAFRA Operating System (YOS)**.

## GENERAL OBJECTIVE

The primary objective is to develop an integrated web-based and mobile-accessible management platform that digitizes and automates YAFRA's principal operational and administrative processes.

The system shall:

1. Establish standardized operational reporting.
2. Improve project planning and resource allocation.
3. Establish project and departmental budget monitoring.
4. Digitize internal requests and approval procedures.
5. Automate employee incentive calculations based on approved company policies.
6. Improve coordination between Civil and Mechanical operations.
7. Provide management with reliable and timely operational information.
8. Establish accountability through traceable transactions and approval records.
9. Reduce dependence on manual reporting, spreadsheets, and paper-based administrative processes.

The system shall be developed as an expandable company management platform capable of accommodating additional modules in subsequent development phases.

## SYSTEM ARCHITECTURE

### General Structure

The system shall consist of one integrated platform with two distinct operational wings.

#### A. CIVIL WING

Responsible for:

* Civil Operations Management.
* Design Engineering.
* Tender and Estimation.
* Contract Administration.
* Office Engineering.

#### B. MECHANICAL WING

Responsible for:

* Mechanical Operations Management.
* Equipment Operations.
* Equipment Maintenance.
* Fabrication Workshop.

#### C. CENTRAL MANAGEMENT

The central management layer shall provide oversight and access according to organizational authority.

Principal management positions:

* Managing Director (MD).
* General Manager (GM).
* Technical Director (TD).

Finance and Administration shall have access to relevant financial, budgetary, and administrative functions.

### Integration Principle

The Civil and Mechanical Wings shall **NOT** be developed as independent applications or databases. They shall operate within one integrated system, sharing relevant information through a centralized database.

For example, when Civil Operations requests a drilling rig:

1. Civil submits an equipment request.
2. Mechanical receives the request.
3. Mechanical checks equipment availability.
4. Mechanical confirms the proposed equipment allocation.
5. The request proceeds through the applicable approval process.
6. Equipment deployment and operating records are maintained by Mechanical.
7. Relevant equipment information becomes accessible to the Civil project team.
8. The system records the associated equipment costs.

Both divisions shall have their own dashboards, functions, and access permissions while maintaining integration.

## INITIAL DEVELOPMENT SCOPE

The initial development shall focus on the following five principal modules:

| NO. | MODULE | PRIMARY PURPOSE |
| ----- | ----- | ----- |
| **01** | **Project Reporting** | Capture and monitor project execution information. |
| **02** | **Planning** | Plan projects, activities, resources, and production targets. |
| **03** | **Budgeting** | Establish and monitor operational and project budgets. |
| **04** | **Requests & Approvals** | Digitize internal requests and authorization workflows. |
| **05** | **Incentive Management** | Calculate and monitor employee incentives. |

These modules shall be developed as interconnected components rather than independent applications.

## MODULE 01 – PROJECT REPORTING

### Objective

To establish a standardized project reporting system through which project teams can submit operational information, monitor progress, and communicate project performance to management. Each secured project shall have a unique digital project record.

### Project Registration

The system shall allow authorized personnel to register projects with the following information:

* Project identification number.
* Project name.
* Client name.
* Project location.
* Google Maps location reference.
* Project category.
* Contract amount.
* Contract commencement date.
* Contract completion date.
* Project manager.
* Assigned site engineer.
* Assigned foreman.
* Assigned equipment.
* Project status.

Project information shall be accessible to both Civil and Mechanical personnel according to their respective responsibilities.

### Daily Project Reporting

The system shall allow authorized site personnel to submit daily project reports using mobile devices. The daily reporting form shall include:

#### General Information

* Project name and identification number.
* Reporting date.
* Reporting personnel.
* Weather conditions, where relevant.
* Working hours.

#### Work Progress

* Activities performed.
* Planned daily production.
* Actual daily production.
* Completed quantities.
* Work locations or structural elements completed.

#### Manpower

* Number of engineers.
* Number of foremen.
* Number of operators.
* Number of skilled and unskilled workers.
* Other personnel.

#### Equipment

* Equipment deployed.
* Equipment operating hours.
* Idle hours.
* Downtime.
* Reason for downtime.
* Equipment production information.

#### Materials

* Materials received.
* Materials consumed.
* Remaining material quantities.
* Material shortages.
* Material wastage, where applicable.

#### Site Conditions and Challenges

* Technical challenges.
* Site accessibility.
* Ground conditions.
* Construction interruptions.
* Delays and their causes.
* Required management intervention.

#### HSE and Quality

* Safety observations.
* Incidents and accidents.
* Quality inspections.
* Nonconformities.
* Corrective actions.

### Documentation

* Site photographs.
* Supporting documents.
* Inspection records.
* Relevant attachments.

### Reporting and Monitoring

The system shall automatically generate:

* Daily project reports.
* Weekly project reports.
* Monthly project reports.
* Project progress summaries.
* Planned versus actual production.
* Equipment utilization summaries.
* Project delay reports.
* Material consumption summaries.
* Manpower utilization summaries.

Management shall be able to view the overall performance of all active projects.

### Reporting Approval

The reporting workflow shall be configurable. A proposed arrangement is:

$$
\text{Site Engineer / Foreman} \rightarrow \text{Project Manager} \rightarrow \text{Civil Operations Management} \rightarrow \text{Technical Director}
$$

Mechanical operating reports shall follow a separate Mechanical reporting hierarchy. Approved reports shall become part of the official project record.

## MODULE 02 – PLANNING AND SCHEDULING

### Objective

To establish a centralized planning system that connects company targets, project schedules, equipment availability, and actual production.

### Company-Level Planning

Authorized management shall be able to establish:

* Annual company targets.

### Project-Level Planning

Each project shall have an associated project execution plan (Weekly). The system shall allow authorized personnel to define:

* Project activities.
* Work breakdown structure.
* Activity commencement dates.
* Activity completion dates.
* Planned durations.
* Planned quantities.
* Daily production targets.
* Weekly production targets.
* Required manpower.
* Required equipment.
* Required materials.
* Critical milestones.

For example, a structural piling project may include:

1. Site mobilization.
2. Platform preparation.
3. Survey and setting out.
4. Pile drilling.
5. Reinforcement fabrication.
6. Reinforcement installation.
7. Concreting.
8. Testing and documentation.
9. Demobilization.

The system shall compare planned progress against actual progress obtained from project reports.

### Mechanical Planning

The Mechanical Wing shall have independent planning functions covering:

* Equipment availability.
* Equipment allocation.
* Equipment mobilization.
* Preventive maintenance schedules.
* Breakdown maintenance.
* Equipment operators.
* Equipment utilization.
* Equipment requirements for upcoming projects.

Civil Operations shall be able to view relevant equipment availability when preparing project schedules.

### Planning Dashboard

The system shall provide:

* Upcoming activities.
* Delayed activities.
* Project completion forecasts.
* Planned versus actual production.
* Equipment allocation schedules.
* Equipment availability.
* Resource requirements.

## MODULE 03 – BUDGETING AND COST CONTROL

### Objective

To establish a digital budgeting and expenditure monitoring system that allows management to compare approved budgets against actual costs. The system shall support both company-level and project-level budgeting.

### Annual Company Budget

The system shall allow preparation and monitoring of:

* Annual revenue targets.

### Project Budgeting

Each secured project shall have an approved project budget (Weekly). The budget structure shall accommodate:

| Cost Category | Description |
| ----- | ----- |
| **Equipment** | Equipment operation and utilization costs |
| **Mobilization** | Transportation and mobilization expenses |
| **Manpower** | Salaries, wages, and labor-related costs |
| **Materials** | Concrete, reinforcement, steel strands, and other materials |
| **Consumables** | Drilling tools, bits, lubricants, and other consumables |
| **Subcontractors** | Subcontracted services |
| **Other Expenses** | Other project-specific costs |

The system shall allow authorized users to create, revise, and approve budgets.

### Budget Monitoring

The system shall automatically calculate:

* Approved budget.
* Actual expenditure.
* Remaining budget.
* Budget utilization percentage.
* Cost variance.
* Project cost per production unit.
* Estimated cost at completion.

Project financial performance shall be accessible to authorized management and Finance personnel.

### Equipment Cost Allocation

The system shall incorporate YAFRA's equipment cost ownership arrangement. The initial operational principle is:

| EQUIPMENT STATUS | COST RESPONSIBILITY |
| ----- | ----- |
| **OPERATING** | Civil project cost / Mechanical operating income |
| **IDLE** | Civil cost |
| **DOWNTIME** | Mechanical responsibility; not charged to Civil project cost |

The system shall maintain equipment operating hours, idle hours, and downtime separately. Equipment-related costs and income shall be calculated using approved rates maintained in the system. The rates shall be configurable by authorized personnel.

## MODULE 04 – REQUESTS AND APPROVALS

### Objective

To digitize internal company requests and approval procedures and establish a traceable authorization system. All requests shall have unique reference numbers and identifiable approval histories.

### Request Categories

The initial system shall accommodate:

#### Civil Wing

* Material requests.
* Manpower requests.
* Equipment requests.
* Fuel requests.
* Project-related procurement requests.
* Payment requests.
* Administrative requests.

#### Mechanical Wing

* Equipment maintenance requests.
* Spare parts requests.
* Lubricant and fuel requests.
* Workshop material requests.
* Equipment mobilization requests.
* Equipment procurement requests.

### Request Information

Each request shall include:

* Request reference number.
* Requesting employee.
* Department.
* Project identification.
* Request category.
* Description.
* Quantity.
* Estimated cost, where applicable.
* Justification.
* Required date.
* Supporting attachments.

### Approval Workflow

The approval process shall be configurable according to:

* Request category.
* Requesting department.
* Project allocation.
* Financial amount.
* Position and authorization level.

**Proposed workflow:**

$$
\text{Employee / Site Personnel} \rightarrow \text{Department Supervisor} \rightarrow \text{Department Manager} \rightarrow \text{Finance / Authorized Management} \rightarrow \text{Processing}
$$

The exact approval sequence shall be defined for each request category.

### Request Status

Each request shall have a traceable status:

* Draft.
* Submitted.
* Under Review.
* Returned for Revision.
* Approved.
* Rejected.
* Processing.
* Completed.
* Closed.

The system shall record the date, time, responsible person, and remarks associated with every approval or rejection.

### Notifications

The system shall notify relevant users when:

* A new request is submitted.
* An approval is pending.
* A request is returned.
* A request is approved or rejected.
* A request remains pending beyond the defined period.

## MODULE 05 – EMPLOYEE INCENTIVE MANAGEMENT

### Objective

To automate employee incentive calculations based on YAFRA's approved incentive policy. The system shall use verified information from project reporting, planning, and budgeting modules wherever applicable.

### General Requirements

The system shall accommodate:

* Employee information.
* Department and position.
* Incentive eligibility.
* Assigned projects.
* Applicable incentive category.
* Performance records.
* Calculation period.
* Incentive calculation.
* Verification and approval.
* Payment records.

### Calculation Requirements

The calculation engine shall be configurable to accommodate the company's approved incentive formulas.

The system must not introduce new incentive percentages, thresholds, or eligibility conditions without management authorization.

The actual incentive package, including its calculation formulas and distribution rules, shall be provided and approved by YAFRA before this module is finalized.

### Incentive Approval

Proposed workflow:

1. Collection of relevant performance information.
2. Automated incentive calculation.
3. Verification by the responsible department.
4. Management review and approval.
5. Finance processing.
6. Generation of individual incentive statements.

The system shall maintain historical incentive records and provide an audit trail for adjustments.

## MANAGEMENT DASHBOARD

The system shall provide a centralized management dashboard accessible to authorized management personnel. The dashboard shall consolidate information from both operational wings.

### Company Dashboard

Principal indicators:

* Total secured project portfolio.
* Active projects.
* Annual revenue target versus achievement.
* Monthly revenue performance.
* Total project expenditure.
* Overall project profitability.
* Civil Wing performance.
* Mechanical Wing performance.
* Equipment utilization.
* Pending approvals.
* Overall operational performance.

### Civil Dashboard

* Active projects.
* Project progress.
* Planned versus actual production.
* Project delays.
* Project expenditure.
* Project budget utilization.
* Project profitability.
* Pending project requests.

### Mechanical Dashboard

* Total equipment fleet.
* Available equipment.
* Operating equipment.
* Idle equipment.
* Equipment under maintenance.
* Equipment downtime.
* Equipment utilization.
* Maintenance expenditure.
* Equipment allocation by project.
* Pending equipment requests.

Dashboards shall support filtering by date, project, department, and other relevant parameters.

## USER MANAGEMENT AND ACCESS CONTROL

The system shall have role-based access control. Each employee shall have an individual account with permissions corresponding to their position and responsibilities.

The system shall accommodate the following user categories:

| USER CATEGORY | PRINCIPAL ACCESS |
| ----- | ----- |
| **MANAGING DIRECTOR** | Company-wide oversight and authorized approvals |
| **GENERAL MANAGER** | Company-wide operational and administrative oversight |
| **TECHNICAL DIRECTOR** | Civil and Mechanical operational oversight |
| **CIVIL OPERATIONS MANAGEMENT** | Civil project management |
| **MECHANICAL OPERATIONS MANAGEMENT** | Mechanical operations and equipment management |
| **DESIGN ENGINEERING** | Design-related project information |
| **TENDER & ESTIMATION** | Tendering and estimation |
| **CONTRACT ADMINISTRATION** | Contracts and payment administration |
| **OFFICE ENGINEERING** | Project reporting and documentation |
| **FINANCE** | Budgets, costs, and financial information |
| **PROJECT MANAGERS** | Assigned project management |
| **SITE ENGINEERS** | Assigned project reporting |
| **FOREMEN** | Assigned site reporting and requests |
| **EQUIPMENT OPERATORS** | Assigned equipment operational records |
| **OTHER EMPLOYEES** | Functions assigned according to authorization |

Access shall be restricted by organizational role, department, and project assignment. The system shall maintain a record of user activities, approvals, and changes to important information.

## GENERAL TECHNICAL REQUIREMENTS

The application shall meet the following requirements:

### Platform Accessibility

* Web-based application accessible through desktop browsers.
* Mobile-friendly application accessible through Android devices.
* Responsive interface suitable for different screen sizes.
* Simple user interface requiring minimal technical knowledge.

### Centralized Database

All modules shall use a centralized database with appropriate relationships between projects, employees, equipment, requests, budgets, and reports. Information shall not be unnecessarily duplicated between the Civil and Mechanical Wings.

### Data Security

* Individual user authentication.
* Role-based access permissions.
* Secure data storage.
* Regular database backup.
* Activity logs.
* Approval history.
* Protection against unauthorized modification or deletion.

### Connectivity

Considering that project sites may have limited internet connectivity, the developer shall assess the possibility of offline or low-connectivity reporting. Daily reports should be capable of being saved temporarily and synchronized when connectivity becomes available.

### Data Export

The system shall support exporting relevant information into:

* Microsoft Excel.
* PDF.
* Printable reports.

### Scalability

The application shall be developed with an expandable architecture to accommodate future modules without requiring a complete redesign.

## DEVELOPMENT APPROACH AND IMPLEMENTATION PHASES

The development shall follow a modular and incremental approach. The proposed sequence is:

| PHASE | DEVELOPMENT SCOPE |
| ----- | ----- |
| **PHASE 1** | System architecture, user management, project database, and project reporting |
| **PHASE 2** | Planning and scheduling |
| **PHASE 3** | Budgeting and cost control |
| **PHASE 4** | Requests and approvals |
| **PHASE 5** | Incentive management |
| **PHASE 6** | Integration, testing, deployment, and optimization |

The five principal modules shall ultimately function as one integrated system. The developer shall present the proposed implementation schedule and identify dependencies between modules.

## REQUIRED DELIVERABLES FROM THE IT DEVELOPER

Before beginning full-scale programming, the developer shall prepare and submit:

1. Proposed system architecture.
2. System navigation structure and module hierarchy.
3. Database design and entity relationships.
4. User roles and access permission matrix.
5. Proposed user interface designs and dashboard mockups.
6. Reporting form layouts.
7. Planning and budgeting workflow designs.
8. Request and approval workflow diagrams.
9. Proposed technology stack.
10. Development schedule and implementation plan.

Upon approval of the proposed architecture, development shall proceed incrementally. Each completed module shall be demonstrated and tested by YAFRA's designated representatives before proceeding to the next development stage.

## TESTING AND ACCEPTANCE REQUIREMENTS

The system shall not be considered complete merely because the application is operational. Each module must be tested against actual YAFRA operational requirements.

The following shall be verified:

* Civil and Mechanical users can access their respective functions.
* Relevant information is shared between both wings.
* Project information is entered once and reused across relevant modules.
* Daily reports generate the required summaries.
* Planned and actual project progress can be compared.
* Approved budgets can be compared against actual expenditure.
* Requests follow the defined approval hierarchy.
* Approval records and transaction histories are maintained.
* Incentive calculations follow the approved company policy.
* Management dashboards display accurate consolidated information.
* User access restrictions function correctly.
* Reports can be exported and printed.

Final acceptance shall be subject to successful demonstration and approval by YAFRA.

## FUTURE DEVELOPMENT

The initial development scope is not intended to represent the entire future YAFRA management system. The architecture should accommodate additional modules, including:

* Equipment fleet and asset management.
* Inventory and warehouse management.
* Procurement and supplier management.
* Human resource management.
* Employee attendance and payroll integration.
* Tender and estimation management.
* Contract administration.
* Design management and document control.
* Quality assurance and quality control.
* HSE management.
* Financial and accounting integration.
* Client and subcontractor management.
* Business intelligence and performance analytics.

These shall be considered future development components and shall not unnecessarily complicate the initial implementation.

## FINAL DEVELOPMENT PRINCIPLE

The YAFRA Operating System shall be developed as an integrated management and operational control platform, not merely as a digital reporting application.

The system must reflect YAFRA's actual organizational structure, operational procedures, and management requirements.

The Civil and Mechanical Wings shall maintain their respective operational responsibilities while sharing relevant information through one centralized platform.

The ultimate objective is to establish a company management system that improves operational efficiency, transparency, accountability, resource utilization, and management decision-making.

## USER MANAGEMENT, ACCESS RIGHTS AND PRIVILEGE CONTROL

### General Requirement

The YAFRA Operating System (YOS) shall incorporate a comprehensive Role-Based Access Control (RBAC) mechanism to regulate user access, responsibilities, data visibility, and authorization privileges across the entire system.

Access rights shall be determined by three independent factors:

1. **Organizational Role:** The user's position and responsibilities within YAFRA.
2. **Data Access Scope:** The departments, projects, equipment, and records the user is authorized to access.
3. **Action and Approval Authority:** The operations the user is permitted to perform, including creating, editing, submitting, reviewing, recommending, and approving records.

The system shall not rely solely on organizational hierarchy to determine access rights. Permissions must be configurable according to the actual responsibilities and authorization limits of each position.

### Organizational User Hierarchy

The system shall accommodate the following organizational levels and functional positions:

| LEVEL | POSITION / USER CATEGORY | PRIMARY ACCESS SCOPE |
| ----- | ----- | ----- |
| **1** | Foreman / Site Supervisor | Assigned site and activities |
| **2** | Site Engineer | Assigned project |
| **3** | Project Manager | Assigned projects |
| **4** | Department Officers | Assigned department and relevant projects |
| **5** | Civil Operations Manager | All Civil Wing operations |
| **6** | Mechanical Operations Manager | All Mechanical Wing operations |
| **7** | Technical Director | Company-wide technical and operational oversight |
| **8** | General Manager | Company-wide operational and administrative oversight |
| **9** | Managing Director | Full management and strategic oversight |
| **10** | Finance / Administration Personnel | Authorized financial and administrative functions |
| **11** | System Administrator | Technical configuration and user administration |

The system shall additionally accommodate functional roles under both operational wings, including:

* **Civil Wing:**
  * Design Engineering
  * Tender and Estimation
  * Contract Administration
  * Office Engineering
  * Civil Operations Management

* **Mechanical Wing:**
  * Equipment Operations
  * Equipment Maintenance
  * Fabrication Workshop
  * Mechanical Operations Management

### Access and Privilege Definitions

The developer shall implement the following standard permission codes:

| CODE | PERMISSION | DESCRIPTION |
| ----- | ----- | ----- |
| **V** | View | View authorized information and records |
| **C** | Create | Create new records |
| **E** | Edit | Modify records within authorized scope |
| **S** | Submit | Submit records for review or approval |
| **R** | Review | Examine and verify submitted records |
| **A** | Approve | Formally approve records or transactions |
| **X** | Full Control | Configure and administer authorized system functions |
| **—** | No Access | No permission to access the function |

*Note: Review, recommendation, and approval shall be treated as separate actions.*

### Module-Based Access and Privilege Matrix

The following matrices establish the minimum recommended privileges. The developer shall implement these as configurable permissions rather than permanently hard-coded rules.

#### 1. Project Reporting

| USER ROLE | DAILY REPORTS | PROGRESS | MANPOWER | EQUIPMENT | MATERIALS | HSE / QUALITY |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| **FOREMAN** | C, E, S | C, E | C, E | V | C, E | C, E |
| **SITE ENGINEER** | V, C, E, S | V, C, E | V, C, E | V | V, C, E | V, C, E |
| **PROJECT MANAGER** | V, R | V, R | V, R | V, R | V, R | V, R |
| **CIVIL OPERATIONS** | V, R | V, R | V, R | V, R | V, R | V, R |
| **MECHANICAL OPERATIONS** | $V^*$ | $V^*$ | $V^*$ | V, R | $V^*$ | $V^*$ |
| **TECHNICAL DIRECTOR** | V, R, A | V, R, A | V, R | V, R | V, R | V, R |
| **GENERAL MANAGER** | V | V | V | V | V | V |
| **MANAGING DIRECTOR** | V | V | V | V | V | V |

*\*Mechanical personnel shall access only relevant equipment and operational information from Civil project reports.*

#### 2. Planning and Scheduling

| USER ROLE | COMPANY PLANNING | DEPARTMENT PLANNING | PROJECT PLANNING | EQUIPMENT PLANNING | PROGRESS MONITORING |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **FOREMAN** | — | — | V | — | C |
| **SITE ENGINEER** | — | — | C, E | V | C, E |
| **PROJECT MANAGER** | — | V | C, E, S | V, R | V, R |
| **CIVIL OPERATIONS** | — | C, E | V, R, A | V, R | V, R |
| **MECHANICAL OPERATIONS** | — | C, E | V | C, E, A | V, R |
| **TECHNICAL DIRECTOR** | V, R | V, R, A | V, R, A | V, R, A | V, R, A |
| **GENERAL MANAGER** | V, R | V, R, A | V, R | V, R | V, R |
| **MANAGING DIRECTOR** | V, A | V, A | V, A | V, A | V |

#### 3. Budgeting and Cost Control

| USER ROLE | PROJECT BUDGET | DEPARTMENT BUDGET | ACTUAL EXPENDITURE | COST ANALYSIS | COMPANY BUDGET |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **FOREMAN** | — | — | — | — | — |
| **SITE ENGINEER** | V | — | $V^*$ | — | — |
| **PROJECT MANAGER** | V, C | — | V | V | — |
| **CIVIL OPERATIONS** | V, C, E | V | V | V, R | — |
| **MECHANICAL OPERATIONS** | V, C, E | V | V | V, R | — |
| **FINANCE** | V, E | V, E | C, E | V, R | V, E |
| **TECHNICAL DIRECTOR** | V, R, A | V, R | V | V, R | V, R |
| **GENERAL MANAGER** | V, R, A | V, R, A | V, R | V, R | V, R |
| **MANAGING DIRECTOR** | V, A | V, A | V | V | V, A |

*\*Site Engineers may record project-related expenses but shall not approve financial transactions unless specifically authorized.*

#### 4. Requests and Approvals

| USER ROLE | CREATE REQUEST | REVIEW | RECOMMEND | APPROVE | TRACK STATUS |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **FOREMAN** | C | — | — | — | V |
| **SITE ENGINEER** | C, S | V | — | — | V |
| **PROJECT MANAGER** | C, S | R | R | Configurable | V |
| **CIVIL OPERATIONS** | C | R | R | Configurable | V |
| **MECHANICAL OPERATIONS** | C | R | R | Configurable | V |
| **FINANCE** | C | R | R | Financial scope only | V |
| **TECHNICAL DIRECTOR** | C | R | R | Configurable | V |
| **GENERAL MANAGER** | C | R | R | Configurable | V |
| **MANAGING DIRECTOR** | C | R | R | Final authority | V |

#### 5. Incentive Management

| USER ROLE | PERFORMANCE DATA | INCENTIVE CALCULATION | VERIFICATION | APPROVAL | PAYMENT INFORMATION |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **EMPLOYEE** | Own records | Own statement | — | — | Own payment status |
| **FOREMAN** | Assigned team | — | — | — | — |
| **SITE ENGINEER** | Assigned project | — | R | — | — |
| **PROJECT MANAGER** | Assigned projects | V | R | — | — |
| **DEPARTMENT MANAGER** | Department | V | R | Recommend | — |
| **TECHNICAL DIRECTOR** | Operational departments | V, R | R | Recommend / Configurable | V |
| **GENERAL MANAGER** | Company-wide | V, R | R | Configurable | V |
| **MANAGING DIRECTOR** | Company-wide | V | R | Final approval | V |
| **FINANCE** | Authorized records | V, R | R | Financial processing | C, E |

*Note: Incentive calculations shall follow the formally approved YAFRA incentive package. The system shall not permit unauthorized modification of incentive formulas, percentages, eligibility requirements, or calculation parameters.*

#### 6. Management Dashboard

| DASHBOARD INFORMATION | PROJECT MANAGER | CIVIL OPERATIONS | MECHANICAL OPERATIONS | GM | MD | TD |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| **ASSIGNED PROJECT PERFORMANCE** | Full | Full | Relevant | Full | Full | Full |
| **CIVIL PROJECT PORTFOLIO** | Limited | Full | Relevant | Full | Full | Full |
| **MECHANICAL FLEET STATUS** | Assigned | Relevant | Full | Full | Full | Full |
| **COMPANY REVENUE** | Limited | Limited | Limited | Full | Full | Full |
| **PROJECT PROFITABILITY** | Assigned | Civil | Mechanical scope | Full | Full | Full |
| **DEPARTMENTAL BUDGET** | Limited | Civil | Mechanical | Full | Full | Full |
| **COMPANY EXPENDITURE** | — | Limited | Limited | Full | Full | Full |
| **PENDING APPROVALS** | Own scope | Civil | Mechanical | Full | Full | Full |
| **INCENTIVE SUMMARY** | Assigned projects | Civil | Mechanical | Full | Full | Full |

### Civil and Mechanical Departmental Separation

Although both wings shall operate within one integrated database, their operational responsibilities and access permissions shall remain distinct:

* **Civil personnel** shall manage project execution, technical reporting, project planning, material requirements, and Civil project budgets.
* **Mechanical personnel** shall manage equipment allocation, equipment operations, maintenance, breakdowns, workshop activities, and equipment-related costs.
* **Civil users** shall be able to submit equipment requests and monitor assigned equipment.
* **Mechanical users** shall be able to review equipment requests, allocate equipment, record operating hours, idle hours, downtime, and maintenance activities.
* **Technical Director, General Manager, and Managing Director** shall have the appropriate cross-departmental visibility.
* The system shall maintain a common project identification reference to ensure that Civil and Mechanical records remain linked to the same project without duplicate project registration.

### Configurable Approval Authority

Approval authority shall be independently configurable from departmental responsibilities. The approval workflow shall consider:

* Request category.
* Department.
* Project.
* Financial amount.
* Requester's organizational position.
* Authorized approval limit.
* Management-defined approval hierarchy.

Different request categories shall be permitted to follow different approval routes. For example, material procurement, equipment maintenance, fuel requests, project payments, and equipment procurement shall have independently configurable workflows.

The system shall support sequential approvals, parallel reviews, delegated approval authority, and escalation of overdue approvals where authorized.

**No user shall approve their own request unless a specific exception is formally authorized and recorded.**

### User Administration and System Security

The system shall provide authorized administrators with the ability to:

1. Create, activate, suspend, and deactivate user accounts.
2. Assign organizational positions and departments.
3. Assign users to specific projects.
4. Define and modify user permissions.
5. Configure approval hierarchies and financial authorization limits.
6. Assign temporary or delegated responsibilities.
7. Review user activity and system audit logs.
8. Manage access to confidential financial, contractual, and management information.

The following functions shall be restricted:

| FUNCTION | AUTHORIZED ACCESS |
| ----- | ----- |
| **USER ACCOUNT CREATION** | System Administrator / Authorized Management |
| **ORGANIZATIONAL POSITION ASSIGNMENT** | Authorized HR / Management |
| **PROJECT ASSIGNMENT** | Authorized Department Management |
| **APPROVAL HIERARCHY CONFIGURATION** | Authorized Management |
| **FINANCIAL APPROVAL LIMIT MODIFICATION** | Managing Director / Authorized Management |
| **INCENTIVE FORMULA CONFIGURATION** | Authorized Management |
| **BUDGET CATEGORY CONFIGURATION** | Finance / Authorized Management |
| **SYSTEM CONFIGURATION** | System Administrator |
| **AUDIT LOG REVIEW** | Authorized Management / System Administrator |

### Mandatory Access Control Rules

The developer shall ensure the following requirements:

1. **Project-Based Access:** Personnel shall only access projects assigned to them, unless granted broader authority.
2. **Departmental Separation:** Civil and Mechanical shall maintain separate operational permissions within the shared database.
3. **Management Visibility:** Senior management shall have progressively broader access according to their assigned authority.
4. **Approval Separation:** Creating, reviewing, recommending, and approving shall be independently controlled.
5. **Record Protection:** Approved records shall not be directly overwritten or deleted. Corrections shall follow a controlled revision process.
6. **Audit Trail:** Every creation, modification, submission, review, approval, rejection, and deletion attempt shall be logged with user identification, date, time, and action.
7. **Configurable Permissions:** Authorized management shall be able to modify access rights and approval assignments without requiring software redevelopment.
8. **Data Confidentiality:** Sensitive financial, contractual, employee, and incentive information shall only be visible to authorized users.
9. **User Accountability:** Every user shall operate through an individual account. Shared accounts shall not be permitted.
10. **Authorization Enforcement:** Permissions shall be enforced at the data and application levels, not merely by hiding interface buttons.

### Required Development Deliverable

The developer shall submit a configurable **Role-Permission-Project Assignment Matrix** before finalizing the system architecture. The deliverable shall include:

* Organizational user hierarchy.
* Module-based permission matrix.
* Departmental access matrix.
* Project assignment and data visibility rules.
* Approval authority matrix.
* Financial authorization limits.
* User administration procedures.
* Security and audit trail configuration.

The proposed matrix shall be reviewed and approved by YAFRA management before implementation.

The system shall be designed to accommodate future organizational changes, additional departments, new projects, and expanded management responsibilities without requiring fundamental redevelopment.

The system shall be designed around YAFRA's operational requirements, rather than requiring YAFRA to adapt its operations to the limitations of the software.

## MOCKUPS

*(Reference UI/UX screens included in pages 43–46 of the original ToR)*

### 1. Mobile UI — Daily Project Report (Page 43)

* **Header:** YAFRA Engineering Solutions Plc (*"Build Today... Stronger Tomorrow"*), Notification Bell (3), User Profile.
* **Project Context Card:** Bole Lemi Office Complex | Project No: `YF-2024-017` | Addis Ababa, Ethiopia | Status: `Active`.
* **Form Fields:**
  * Reporting Date (`*`): `Apr 28, 2025`
  * Reporter: `Alemu Bekele` | Department: `Civil Operations`
  * Weather: `Sunny` | Working Hours: `8.00 hrs`
* **Work Progress Section:**
  * Activities Performed (`*`): `Pile drilling at grid B3-B5`
  * Planned Production: `50 m` | Actual Production: `52 m`
  * Completed Quantity: `52 m` | Work Location: `B3-B5`
* **Manpower Section:** Engineers (`2`), Foremen (`1`), Operators (`3`), Workers (`12`), Others (`1`).
* **Collapsible Status Accordions:**
  * Equipment: `2 Operating`
  * Materials: `On Track`
  * HSE & Quality: `No Incidents`
  * Site Conditions & Challenges: `Stable ground conditions. No major challenges.`
* **Attachments & Action:** Photo gallery thumbnails + `Add Photo` button, Primary CTA button: `Submit Report`.
* **Bottom Navigation:** `Home`, `Projects`, `Report` (Active), `Requests`, `More`.

### 2. Mobile UI — Budgeting & Cost Control (Page 44)

* **Header:** YAFRA Engineering Solutions Plc (*"Excellence, Integrity and Innovation"*).
* **Sub-Navigation Tabs:** `Overview` (Active), `Project Budget`, `Company Budget`, `Equipment Cost`.
* **KPI Summary Cards:**
  * Approved Budget (Selected Period): `ETB 180.0M`
  * Actual Expenditure: `ETB 142.5M`
  * Budget Utilization: `79%`
* **Project Budget Summary Table (Filter: All Projects):**

| Project | Budget (ETB) | Actual (ETB) | Variance | Status |
| ----- | ----- | ----- | ----- | ----- |
| Bole Lemi Office Complex | $45,000,000$ | $37,200,000$ | $\blacktriangledown\ 7.8\text{M}$ | On Track |
| Sarbet Foundation Works | $72,000,000$ | $59,500,000$ | $\blacktriangledown\ 12.5\text{M}$ | On Track |
| Unity Tower Piling | $40,000,000$ | $44,200,000$ | $\blacktriangle\ 4.2\text{M}$ | Over Budget |
| **Total** | $157,000,000$ | $141,900,000$ | $\blacktriangledown\ \mathbf{15.1\text{M}}$ | — |

* **Budget by Category (79% Used):**
  * Equipment: `ETB 52.0M` ($79\%$)
  * Labor: `ETB 38.0M` ($72\%$)
  * Materials: `ETB 42.0M` ($84\%$)
  * Other Costs: `ETB 48.0M` ($75\%$)
* **Recent Budget Activities:**
  * *Budget Approved – Sarbet Foundation Works* (By Muse Alemseged (MD) • Apr 28, 2025 14:30) — `Approved`
  * *Budget Revision – Unity Tower Piling* (By Markos Zenawi (TD) • Apr 27, 2025 11:20) — `Revised`
  * *Budget Submitted – Bole Lemi Office Complex* (By Yonas Tadesse • Apr 26, 2025 16:45) — `Pending Approval`

### 3. Mobile UI — My Incentive Dashboard (Page 45)

* **User Profile Banner:** Markos Zenawi, Technical Director, YAFRA Engineering Solutions Plc | Employee No: `YAF-000123`.
* **Period Selector:** `Oct – Dec 2025`.
* **KPI Summary Cards:**
  * Performance Score: `92%` ($\uparrow +2\%$, Target $\ge 85\%$)
  * Your Incentive: `ETB 110,400` (Base: `ETB 100,000`)
  * Incentive Status: `Approved`
* **Performance Breakdown (92% Overall):**
  * Productivity (Weight $35\%$): $95\%$
  * Schedule/Completion (Weight $20\%$): $90\%$
  * Quality (Weight $15\%$): $93\%$
  * HSE Compliance (Weight $15\%$): $100\%$
  * Equipment Care (Weight $10\%$): $90\%$
  * Attendance & Reporting (Weight $5\%$): $95\%$
* **Incentive History:**

| Period | Performance | Incentive Amount | Status |
| ----- | ----- | ----- | ----- |
| Oct – Dec 2025 | $92\%$ | $\text{ETB } 110,400$ | Approved |
| Jul – Sep 2025 | $88\%$ | $\text{ETB } 95,200$ | Approved |
| Apr – Jun 2025 | $84\%$ | $\text{ETB } 88,000$ | Rejected |

* **Approval Matrix:**
  1. Project/Department Manager — Derek Alemu (Apr 2, 2025 10:15 AM) — `Approved`
  2. Technical Director — Markos Zenawi (Apr 2, 2025 12:30 PM) — `Approved`
  3. GM — Muse Alemseged (Apr 2, 2025 03:00 PM) — `Approved`
  4. Final Approval — Pending Approval by Managing Director — `Pending`
* **Rejected Incentives Log:**
  * Jul – Sep 2025 | Reason: `Quality Target Not Met (80% < 85%)` | Action: `View Details`

### 4. Web Desktop UI — Incentive Calculation & Dashboard (Page 46)

* **Sidebar Navigation:** Home, Projects, Budgeting, Cost Control, Incentives (Active), Reports, Analytics, Settings, Help.
* **Top Filters:** Year (`2025`), Period (`Oct – Dec 2025`), Project (`All Projects`), `Refresh`.
* **Top KPI Cards:**
  * Total Eligible Staff: `128` ($\uparrow +2\%$ vs last period)
  * Total Incentive Pool: `ETB 6,420,000` ($\uparrow +8\%$)
  * Average Incentive: `ETB 50,156` ($\uparrow +7\%$)
  * Performance Target: $\ge 85\%$ (`On Track`)
* **Analytics Widgets:**
  * **Overall Performance & Incentive Trend (Jul–Dec):** Monthly progression from $78\%$ (Jul) $\rightarrow 82\%$ (Aug) $\rightarrow 85\%$ (Sep) $\rightarrow 87\%$ (Oct) $\rightarrow 90\%$ (Nov) $\rightarrow 93\%$ (Dec).
  * **Incentive by Category:** Performance Bonus ($60\%$), Project Completion ($25\%$), Safety Bonus ($10\%$), Quality Bonus ($5\%$).
  * **Top Performers:**
    1. Dereje Abebe (Construction) — $98\%$ — `ETB 180,000`
    2. Fitsum Mekonnen (Equipment) — $96\%$ — `ETB 160,000`
    3. Tadesse Alemu (Design) — $95\%$ — `ETB 150,000`
* **Interactive Incentive Calculation Panel:**
  * Inputs: Employee (`Markos Zenawi`), Department (`Technical`), Project (`Bole Lemi Office Complex`), Performance Score (`92%`), Project Completion (`100%`), Safety Record (`No Incident`), Quality Rating (`Excellent`), Attendance (`100%`), Bonus Multiplier (`1.20x`).
  * Output: Calculated Incentive `ETB 129,600` (Breakdown: Performance: `ETB 77,760` | Project: `ETB 38,880` | Safety: `ETB 12,960`).
* **Incentive Details Table (Showing 1–5 of 128, with Export):**

| \# | Employee | Department | Project | Performance | Incentive (ETB) | Status |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| 1 | Markos Zenawi | Technical | Bole Lemi Complex | $92\%$ | $129,600$ | Approved |
| 2 | Dereje Abebe | Construction | Bole Lemi Complex | $98\%$ | $180,000$ | Approved |
| 3 | Fitsum Mekonnen | Equipment | Unity Tower Piling | $96\%$ | $160,000$ | Approved |
| 4 | Tadesse Alemu | Design | Unity Tower Piling | $95\%$ | $150,000$ | Approved |
| 5 | Abebe Kebede | Construction | Sarbet Foundation | $90\%$ | $112,000$ | Pending |

* **Footer Impact Summary:**
  * `+12%` Productivity Increase | `100%` Safety Compliance | `+15%` Project Delivery Rate | `View Full Report`.