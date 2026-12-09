# Database Schema Data Dictionary

> **Scope:** 29 active tables · 240+ normalized columns
> **Architecture:** UUID primary keys · Relational foreign keys · Complete audit trail

## Contents
- [Module 1: CORE / ORGANIZATION](#module-1-core-organization)
- [Module 2: EMPLOYEE INFORMATION & STATUTORY COMPLIANCE](#module-2-employee-information-statutory-compliance)
- [Module 3: ATTENDANCE & TIME TRACKING](#module-3-attendance-time-tracking)
- [Module 4: RATE CARDS & PAYROLL ENGINE](#module-4-rate-cards-payroll-engine)
- [Module 5: ADVANCES & AMORTIZATION](#module-5-advances-amortization)
- [Module 6: SYSTEM, AUDIT TRAIL & ALERTS](#module-6-system-audit-trail-alerts)

## Module 1: CORE / ORGANIZATION

### `company`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `company_id` | `UUID` | — | PK | NOT NULL |
| `company_code` | `VARCHAR(30)` | CC-0001 | UNIQUE | Contractor unique identifier |
| `company_name` | `VARCHAR(200)` | M/s Global Construction | - | Registered business name |
| `legal_name` | `VARCHAR(200)` | M/s Global Construction | - | Legal registered entity name |
| `contact_person` | `VARCHAR(150)` | — | - | Primary business contact |
| `mobile_no` | `VARCHAR(20)` | — | - | Primary contact number |
| `email` | `VARCHAR(150)` | — | - | Official corporate email |
| `address_line1` | `VARCHAR(250)` | — | - | Primary street address |
| `address_line2` | `VARCHAR(250)` | — | - | Suite / Landmark / Office |
| `city` | `VARCHAR(100)` | — | - | Headquarters city |
| `state` | `VARCHAR(100)` | — | - | Headquarters state |
| `pincode` | `VARCHAR(10)` | — | - | Postal PIN code |
| `gstin` | `VARCHAR(20)` | — | - | 15-digit GSTIN number |
| `pan` | `VARCHAR(20)` | — | - | 10-digit PAN card number |
| `status` | `VARCHAR(20)` | Active/Inactive | - | Default 'ACTIVE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Example Record

| Field | Sample Value |
| --- | --- |
| company_name | M/s Global Construction |
| contact_person | Manoj (Contractor / Contact Person) |
| industry | Construction & Plant Maintenance |
| status | ACTIVE |

### `user`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `user_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `employee_id` | `UUID` | — | FK | Nullable (References employee) |
| `username` | `VARCHAR(50)` | — | UNIQUE | System login username |
| `email` | `VARCHAR(150)` | — | UNIQUE | Login and notification email |
| `mobile_no` | `VARCHAR(20)` | — | - | Authentication mobile number |
| `password_hash` | `VARCHAR(255)` | — | - | Encrypted credential hash |
| `status` | `VARCHAR(20)` | Active/Inactive/Locked | - | ACTIVE' / 'SUSPENDED' |
| `last_login_at` | `TIMESTAMP` | — | - | Nullable login timestamp |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Authentication & Access

| Concept | Specification Details |
| --- | --- |
| Scope | Contractor tenant login accounts |
| Linkage | employee_id is nullable for pure system admins |
| Security | Bcrypt password hashing, JWT session auth |
| Status Control | Suspension prevents token generation |

### `role`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `role_id` | `UUID` | — | PK | NOT NULL |
| `role_code` | `VARCHAR(30)` | R-0001 | UNIQUE | Role identifier code |
| `role_name` | `VARCHAR(50)` | — | - | Display role title |
| `description` | `VARCHAR(255)` | — | - | Functional permission scope |

#### Rbac System Architecture

| Concept | Specification Details |
| --- | --- |
| Model | Role-Based Access Control (RBAC) |
| Granularity | Roles control UI tabs and API endpoints |
| Extensibility | Additional roles can be added dynamically |

### `user_role`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `user_id` | `UUID` | — | PK, FK | References user(user_id) |
| `role_id` | `UUID` | — | PK, FK | References role(role_id) |

#### Initial System Roles

| Role Code | Functional Responsibility |
| --- | --- |
| OWNER | Full organization master administrator |
| HR | Employee onboarding, statutory & documents |
| PAYROLL | Attendance verification, rate history & payout |
| SITE_SUPERVISOR | Daily attendance punching & overtime entry |
| ACCOUNTANT | Advance disbursements, bank payments & ledger |
| EMPLOYEE | Self-service payslips, leaves & advance requests |

### `client`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `client_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `client_code` | `VARCHAR(30)` | CLC-0001 | UNIQUE | Client code identifier |
| `client_name` | `VARCHAR(200)` | — | - | Client enterprise name |
| `contact_person` | `VARCHAR(150)` | — | - | Client liaison manager |
| `mobile_no` | `VARCHAR(20)` | — | - | Contact phone number |
| `email` | `VARCHAR(150)` | — | - | Official client email |
| `address` | `TEXT` | — | - | Client corporate headquarters |
| `gstin` | `VARCHAR(20)` | — | - | Client corporate GSTIN |
| `status` | `VARCHAR(20)` | Active/Inactive | - | ACTIVE' / 'INACTIVE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Architectural Rule & Example

| Aspect | Specification / Sample Value |
| --- | --- |
| Architecture Rule | Do not store client information inside employee |
| Separation | Clients own Sites; Employees are assigned to Sites |
| Example Client | Ultra Tech Cement Limited |
| Industry | Heavy Manufacturing / Cement & Infrastructure |

### `site`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `site_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `client_id` | `UUID` | — | FK | References client(client_id) |
| `site_code` | `VARCHAR(30)` | SITC-0001 | UNIQUE | Site code identifier |
| `site_name` | `VARCHAR(200)` | — | - | Construction site / plant name |
| `location` | `VARCHAR(200)` | — | - | Geographic location / area |
| `address` | `TEXT` | — | - | Physical site address |
| `city` | `VARCHAR(100)` | — | - | City name |
| `state` | `VARCHAR(100)` | — | - | State name |
| `pincode` | `VARCHAR(10)` | — | - | Postal PIN code |
| `contract_start_date` | `DATE` | — | - | Work commencement date |
| `contract_end_date` | `DATE` | — | - | Scheduled completion date |
| `status` | `VARCHAR(20)` | Active/Completed/Suspended/On Hold | - | ACTIVE' / 'COMPLETED' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Example Site Record

| Field | Sample Value |
| --- | --- |
| site_name | Site A |
| client_name | ULTRA TECH CEMENT LIMITED |
| location | Bangalore |
| status | ACTIVE |

### `department`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `department_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `department_code` | `VARCHAR(30)` | DPC-0001 | UNIQUE | Department identifier code |
| `department_name` | `VARCHAR(100)` | — | - | Display department name |
| `status` | `VARCHAR(20)` | Active/Inactive | - | ACTIVE' / 'INACTIVE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Department Structure

| Concept | Specification Details |
| --- | --- |
| Scope | Internal contractor functional divisions |
| Examples | Mechanical, Civil, Electrical, Safety, Admin |
| Assignment | Inherited by employee or site deployment |

### `designation`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `designation_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `designation_code` | `VARCHAR(30)` | DGC-00001 | UNIQUE | Designation code |
| `designation_name` | `VARCHAR(100)` | — | - | Job title / designation |
| `description` | `VARCHAR(255)` | — | - | Scope of work description |
| `status` | `VARCHAR(20)` | Active/Inactive | - | ACTIVE' / 'INACTIVE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Standard Designations

| Category | Designation Examples |
| --- | --- |
| Supervisory | Supervisor, Foreperson, In-Charge |
| Skilled Trades | Fabricator, Fitter, Welder, Rigger |
| Support & Ops | Helper, G/Man, Cleaner, Khalasi |
| Rate Mapping | Mapped to rate_card grades for wage tiers |

### `employee`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `employee_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `employee_code` | `VARCHAR(30)` | EMP-0001 | UNIQUE | Unique employee badge / payroll ID |
| `first_name` | `VARCHAR(100)` | — | - | Worker first name |
| `middle_name` | `VARCHAR(100)` | — | - | Worker middle name (Nullable) |
| `last_name` | `VARCHAR(100)` | — | - | Worker surname / family name |
| `father_name` | `VARCHAR(150)` | — | - | Father / Husband name (Statutory) |
| `date_of_birth` | `DATE` | — | - | Birth date (Age verification) |
| `gender` | `VARCHAR(20)` | Male/Female/Other | - | MALE' / 'FEMALE' / 'OTHER' |
| `marital_status` | `VARCHAR(30)` | Single/Married/Other | - | SINGLE' / 'MARRIED' / 'OTHER' |
| `mobile_no` | `VARCHAR(20)` | — | - | Contact mobile number |
| `blood_group` | `VARCHAR(10)` | A+/A-/B+/B-/O+/O-/AB+/AB- | - | Emergency blood group |
| `department_id` | `UUID` | — | FK | References department(department_id) |
| `designation_id` | `UUID` | — | FK | References designation(designation_id) |
| `grade` | `VARCHAR(30)` | Skilled/Semi-skilled/Unskilled | - | Skill grade (Skilled/Semi/Unskilled) |
| `joining_date` | `DATE` | — | - | First hire / joining date |
| `termination_date` | `DATE` | — | - | Relieving / Exit date (Nullable) |
| `status` | `VARCHAR(20)` | Active/Inactive/Suspended/Terminated | - | ACTIVE' / 'TERMINATED' / 'ON_LEAVE' |
| `gate_pass_no` | `VARCHAR(50)` | — | - | Base plant gate pass identifier |
| `billable_status` | `VARCHAR(30)` | Billable / Non billable | - | BILLABLE' / 'NON_BILLABLE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Master Worker Specification

| Concept | Specification Details |
| --- | --- |
| Master Entity | Central worker profile across all plant sites |
| Normalisation | Statutory, Banking & IDs split into 1:1 / 1:N |
| Mobility | Assignments track movement without changing master |
| Billing | Billable flag drives client recovery invoicing |

### `employee_assignment`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `assignment_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `site_id` | `UUID` | — | FK | References site(site_id) |
| `supervisor_employee_id` | `UUID` | — | FK | References employee (Supervisor) |
| `designation_id` | `UUID` | — | FK | References designation(designation_id) |
| `department_id` | `UUID` | — | FK | References department(department_id) |
| `start_date` | `DATE` | — | - | Deployment start date |
| `end_date` | `DATE` | — | - | Deployment end date (Nullable) |
| `billable_status` | `VARCHAR(30)` | — | - | Site-specific billable status |
| `gate_pass_no` | `VARCHAR(50)` | — | - | Site-specific gate pass number |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'COMPLETED' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Deployment & Historical Flow

| Flow Item | Deployment Specification & ERD |
| --- | --- |
| Deployment Model | Gives complete historical site deployment |
| Relationship ERD | EMPLOYEE ───< ASSIGNMENT >─── SITE ──> SUPERVISOR |
| Dynamic Rotation | An employee can rotate between sites continuously: |
| • Rotation 1 | Site A → January |
| • Rotation 2 | Site B → March |
| • Rotation 3 | Site C → July |
| Site Compliance | Site gate pass and billable status are tracked per assignment |

## Module 2: EMPLOYEE INFORMATION & STATUTORY COMPLIANCE

### `employee_identification`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `identification_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `identification_type` | `VARCHAR(50)` | — | - | Document category (AADHAAR/PAN) |
| `identification_number` | `VARCHAR(100)` | — | - | Official identification number |
| `name_on_document` | `VARCHAR(150)` | — | - | Name matching identity proof |
| `issue_date` | `DATE` | — | - | Issuing authority date |
| `expiry_date` | `DATE` | — | - | Expiry date (Nullable for PAN/Aadhaar) |
| `verification_status` | `VARCHAR(30)` | — | - | VERIFIED' / 'PENDING' / 'REJECTED' |
| `document_id` | `UUID` | — | FK | Nullable (References employee_document) |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Identity Verification

| Concept | Specification Details |
| --- | --- |
| Supported IDs | Aadhaar Card, PAN Card, Voter ID, Driving Licence |
| Verification Flow | PENDING → IN_REVIEW → VERIFIED / REJECTED |
| Document Link | document_id FK nullable references digital scan |

### `employee_statutory`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `statutory_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `uan_number` | `VARCHAR(30)` | — | - | Universal Account Number (12 digits) |
| `pf_number` | `VARCHAR(30)` | — | - | Provident Fund member ID |
| `esic_number` | `VARCHAR(30)` | — | - | ESIC insurance registration number |
| `pf_applicable` | `BOOLEAN` | — | - | TRUE if PF deduction enabled |
| `esic_applicable` | `BOOLEAN` | — | - | TRUE if ESIC deduction enabled |
| `pf_join_date` | `DATE` | — | - | PF coverage start date (Nullable) |
| `esic_join_date` | `DATE` | — | - | ESIC coverage start date (Nullable) |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'INACTIVE' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Statutory Registrations

| Component | Statutory Rule & Thresholds |
| --- | --- |
| EPF / PF | 12% Employee + 12% Employer (Wage ceiling ₹15,000) |
| ESIC | 0.75% Employee + 3.25% Employer (Wage ceiling ₹21,000) |
| Applicability | pf_applicable & esic_applicable flags drive payroll run |

### `employee_bank_account`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `bank_account_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `bank_name` | `VARCHAR(100)` | — | - | Commercial banking institution |
| `account_holder_name` | `VARCHAR(150)` | — | - | Name registered on passbook/cheque |
| `account_number` | `VARCHAR(50)` | — | - | Bank account number |
| `ifsc_code` | `VARCHAR(20)` | — | - | 11-character Indian Financial Code |
| `upi_id` | `VARCHAR(100)` | — | - | Virtual Payment Address (Nullable) |
| `account_type` | `VARCHAR(30)` | — | - | SAVINGS' / 'CURRENT' |
| `is_primary` | `BOOLEAN` | — | - | TRUE for default payout account |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'INACTIVE' |
| `verified_at` | `TIMESTAMP` | — | - | Bank penny-drop verification time |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Bank Account Policy

| Rule Item | Banking Policy Specification |
| --- | --- |
| Multi-Account Policy | Allow multiple bank accounts per employee |
| Primary Constraint | Exactly ONE account per worker has is_primary = TRUE |
| Default Routing | Payroll disbursements auto-select the primary account |
| UPI Support | upi_id allows automated instant micro-settlements |

### `employee_emergency_contact`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `emergency_contact_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `name` | `VARCHAR(150)` | — | - | Emergency contact individual |
| `relationship` | `VARCHAR(50)` | — | - | Relationship to employee |
| `mobile_no` | `VARCHAR(20)` | — | - | Primary contact number |
| `alternate_mobile_no` | `VARCHAR(20)` | — | - | Secondary contact number (Nullable) |
| `address` | `TEXT` | — | - | Home / Local address |
| `is_primary` | `BOOLEAN` | — | - | TRUE for immediate first-call |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Emergency Contact Safety

| Concept | Specification Details |
| --- | --- |
| Safety Compliance | Plant safety protocol requires ≥ 1 primary contact |
| Relationship | Family / Kinship (Spouse, Father, Mother, Brother) |
| Redundancy | Includes alternate mobile number for failover |

### `employee_document`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `document_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `document_type` | `VARCHAR(50)` | — | - | Category (KYC, Medical, GatePass) |
| `document_name` | `VARCHAR(150)` | — | - | Display document title |
| `file_name` | `VARCHAR(255)` | — | - | Original physical file name |
| `file_url` | `TEXT` | — | - | Secured cloud storage reference URL |
| `file_size` | `BIGINT` | — | - | File size in bytes |
| `mime_type` | `VARCHAR(100)` | — | - | e.g. application/pdf, image/jpeg |
| `issue_date` | `DATE` | — | - | Issuing date (Nullable) |
| `expiry_date` | `DATE` | — | - | Document expiration date (Nullable) |
| `verification_status` | `VARCHAR(30)` | — | - | PENDING' / 'VERIFIED' / 'REJECTED' |
| `verified_by` | `UUID` | — | FK | Nullable (References user) |
| `verified_at` | `TIMESTAMP` | — | - | Timestamp of document approval |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Storage Architecture & Rules

| Concept | Specification Details |
| --- | --- |
| Storage Decoupling | Actual files should normally live in object storage (S3/GCS) |
| Database Role | The database stores metadata, hash & pre-signed URL |
| Expiry Tracking | expiry_date powers automated proactive alert triggers |
| Auditability | verified_by and verified_at provide statutory compliance |

## Module 3: ATTENDANCE & TIME TRACKING

### `attendance`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `attendance_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `site_id` | `UUID` | — | FK | References site(site_id) |
| `attendance_date` | `DATE` | — | - | Calendar work date |
| `attendance_status` | `VARCHAR(30)` | — | - | Enumeration code |
| `check_in_time` | `TIMESTAMP` | — | - | Punch in timestamp (Nullable) |
| `check_out_time` | `TIMESTAMP` | — | - | Punch out timestamp (Nullable) |
| `regular_hours` | `NUMERIC(4,2)` | — | - | Standard hours worked |
| `half_day_hours` | `NUMERIC(4,2)` | — | - | Half-day hours worked (Nullable) |
| `remarks` | `TEXT` | — | - | Supervisor attendance remarks |
| `source` | `VARCHAR(30)` | — | - | Capture channel (BIOMETRIC, WEB, etc.) |
| `approved_by` | `UUID` | — | FK | Nullable (References user) |
| `approved_at` | `TIMESTAMP` | — | - | Approval timestamp (Nullable) |
| `status` | `VARCHAR(20)` | — | - | SUBMITTED' / 'APPROVED' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Attendance Statuses & Sources

| Category | Allowable Enumerations / Sources |
| --- | --- |
| Attendance Status | PRESENT, ABSENT, HALF_DAY |
| Leave / Rest | LEAVE, HOLIDAY, WEEK_OFF |
| Ingestion Sources | WEB, MOBILE, BIOMETRIC, IMPORT, API |
| Multi-Punch | check_in_time & check_out_time can be NULL for manual days |
| Wage Calculation | regular_hours and half_day_hours drive daily wage pro-rata |

### `overtime`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `overtime_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `attendance_id` | `UUID` | — | FK | References attendance(attendance_id) |
| `site_id` | `UUID` | — | FK | References site(site_id) |
| `overtime_date` | `DATE` | — | - | Date overtime performed |
| `hours` | `NUMERIC(4,2)` | — | - | Approved overtime hours |
| `rate` | `NUMERIC(10,2)` | — | - | Applied overtime hourly rate |
| `amount` | `NUMERIC(10,2)` | — | - | Calculated overtime compensation |
| `status` | `VARCHAR(20)` | — | - | PENDING' / 'APPROVED' / 'REJECTED' |
| `approved_by` | `UUID` | — | FK | Nullable (References user) |
| `approved_at` | `TIMESTAMP` | — | - | Approval timestamp (Nullable) |
| `remarks` | `TEXT` | — | - | Reason for overtime authorization |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Data Relationship & Rules

| Concept | Specification Details |
| --- | --- |
| Relationship ERD | ATTENDANCE 1 ──────── 0..N OVERTIME |
| Strict Coupling | Every overtime entry must reference an attendance record |
| Formula Rule | amount = hours * overtime_rate |
| Approval Gate | Requires field supervisor sign-off before payroll lock |

### `holiday_calendar`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `holiday_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `site_id` | `UUID` | — | FK | Nullable (References site for local off) |
| `holiday_date` | `DATE` | — | - | Calendar date of holiday |
| `holiday_name` | `VARCHAR(100)` | — | - | Holiday name (e.g. Republic Day) |
| `holiday_type` | `VARCHAR(50)` | — | - | NATIONAL' / 'STATE' / 'FESTIVAL' |
| `is_paid` | `BOOLEAN` | — | - | TRUE for paid company holiday |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'CANCELLED' |

#### Payroll Calculation Rules

| Holiday Type | Payroll Compensation Treatment |
| --- | --- |
| Standard Holiday | Paid mandatory off day (credited as regular daily wage) |
| Worked Holiday | Employee worked on holiday; gets holiday pay + OT multiplier |
| Extra Work | Rest-day or emergency work compensated at premium rate |
| Site Specificity | site_id NULL applies to all sites; else site-specific |

### `leave_request`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `leave_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `site_id` | `UUID` | — | FK | References site(site_id) |
| `leave_type` | `VARCHAR(50)` | — | - | CASUAL' / 'MEDICAL' / 'EARNED' |
| `from_date` | `DATE` | — | - | First day of leave period |
| `to_date` | `DATE` | — | - | Final day of leave period |
| `total_days` | `NUMERIC(4,1)` | — | - | Calculated leave days count |
| `reason` | `TEXT` | — | - | Worker justification notes |
| `status` | `VARCHAR(20)` | — | - | APPLIED' / 'APPROVED' / 'REJECTED' |
| `requested_at` | `TIMESTAMP` | — | - | Submission timestamp |
| `approved_by` | `UUID` | — | FK | Nullable (References user) |
| `approved_at` | `TIMESTAMP` | — | - | Approval timestamp (Nullable) |
| `remarks` | `TEXT` | — | - | Approver / Supervisor notes |

#### Leave Management Workflow

| Workflow Step | Specification Details |
| --- | --- |
| Leave Types | CASUAL, SICK / MEDICAL, EARNED / PRIVILEGE |
| Lifecycle | APPLIED → UNDER_REVIEW → APPROVED / REJECTED |
| Payroll Impact | Approved leave days automatically sync into attendance |
| Balance Check | System validates remaining leave quota before submission |

## Module 4: RATE CARDS & PAYROLL ENGINE

### `rate_card`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `rate_card_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `rate_card_name` | `VARCHAR(100)` | — | - | Template title (e.g. Standard Plant Rate) |
| `grade` | `VARCHAR(30)` | — | - | Worker skill level classification |
| `general_rate_per_hour` | `NUMERIC(10,2)` | — | - | Standard hourly billing rate |
| `normal_rate_per_day` | `NUMERIC(10,2)` | — | - | Base daily shift rate (8 hours) |
| `overtime_rate_per_hour` | `NUMERIC(10,2)` | — | - | Hourly overtime compensation rate |
| `minimum_wage_per_day` | `NUMERIC(10,2)` | — | - | Statutory minimum wage threshold |
| `effective_from` | `DATE` | — | - | Start date of rate applicability |
| `effective_to` | `DATE` | — | - | End date of rate applicability (Nullable) |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'EXPIRED' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Wage Structure Benchmarks

| Concept | Specification Details |
| --- | --- |
| Role Grades | Skilled, Semi-Skilled, Unskilled, Highly Skilled |
| Rates Defined | Normal per day, Hourly base, Overtime multiplier |
| Statutory Guardrail | minimum_wage_per_day enforces government statutory compliance |
| Validity Window | effective_from to effective_to tracks revision schedule |

### `employee_rate_history`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `employee_rate_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `rate_card_id` | `UUID` | — | FK | Nullable (References rate_card) |
| `effective_from` | `DATE` | — | - | Period effective start date |
| `effective_to` | `DATE` | — | - | Period effective end date (Nullable) |
| `basic_rate` | `NUMERIC(10,2)` | — | - | Basic salary component |
| `daily_rate` | `NUMERIC(10,2)` | — | - | Agreed worker daily rate |
| `hourly_rate` | `NUMERIC(10,2)` | — | - | Derived / agreed hourly rate |
| `overtime_rate` | `NUMERIC(10,2)` | — | - | Agreed overtime rate |
| `minimum_wage` | `NUMERIC(10,2)` | — | - | Statutory wage check at assignment |
| `status` | `VARCHAR(20)` | — | - | ACTIVE' / 'HISTORICAL' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |

#### Rate Progression Example

| Period / Term | Wage Rate Progression |
| --- | --- |
| Jan–Jun 2026 | ₹800 / day (Initial assignment rate) |
| Jul–Dec 2026 | ₹850 / day (Mid-year increment rate) |
| Audit Rationale | Historical payroll calculations lock in the rate active at work date |
| Integrity | Ensures recalculating past months never alters historical pay slips |

### `payroll_run`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `payroll_run_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `payroll_month` | `INT` | — | - | Month number (1 to 12) |
| `payroll_year` | `INT` | — | - | Calendar year (e.g. 2026) |
| `period_start` | `DATE` | — | - | Cycle start date (e.g. 2026-09-01) |
| `period_end` | `DATE` | — | - | Cycle end date (e.g. 2026-09-30) |
| `status` | `VARCHAR(30)` | — | - | Workflow state enumeration |
| `total_employees` | `INT` | — | - | Count of employees in this run |
| `total_gross` | `NUMERIC(12,2)` | — | - | Sum of gross compensation |
| `total_pf` | `NUMERIC(12,2)` | — | - | Total PF employee deduction sum |
| `total_esic` | `NUMERIC(12,2)` | — | - | Total ESIC employee deduction sum |
| `total_advance` | `NUMERIC(12,2)` | — | - | Total advance recovered in this run |
| `total_deductions` | `NUMERIC(12,2)` | — | - | Gross deductions sum |
| `total_net_payable` | `NUMERIC(12,2)` | — | - | Total net salary disbursement |
| `calculated_at` | `TIMESTAMP` | — | - | Calculation execution timestamp |
| `calculated_by` | `UUID` | — | FK | Nullable (References user) |
| `approved_at` | `TIMESTAMP` | — | - | Approval timestamp (Nullable) |
| `approved_by` | `UUID` | — | FK | Nullable (References user) |
| `finalized_at` | `TIMESTAMP` | — | - | Lock / finalization timestamp (Nullable) |
| `finalized_by` | `UUID` | — | FK | Nullable (References user) |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Payroll Lifecycle Workflow

| Workflow State | Lifecycle Phase & Operations |
| --- | --- |
| DRAFT | Initial pay cycle created; parameters selected |
| CALCULATED | System computes days, wages, PF/ESIC & advances |
| UNDER_REVIEW | HR & Accounts verify line-item variances |
| APPROVED | Management sign-off granted for disbursement |
| FINALIZED | Ledger locked; bank transfer files generated |
| CANCELLED | Aborted cycle; discarded prior to finalization |

### `payroll_detail`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `payroll_detail_id` | `UUID` | — | PK | NOT NULL |
| `payroll_run_id` | `UUID` | — | FK | References payroll_run(payroll_run_id) |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `working_days` | `NUMERIC(4,1)` | — | - | Month calendar working days count |
| `present_days` | `NUMERIC(4,1)` | — | - | Days marked present |
| `absent_days` | `NUMERIC(4,1)` | — | - | Unexcused absent days |
| `half_days` | `NUMERIC(4,1)` | — | - | Half-day count (0.5 credit) |
| `leave_days` | `NUMERIC(4,1)` | — | - | Approved paid leave count |
| `holiday_days` | `NUMERIC(4,1)` | — | - | Paid holiday count |
| `basic_amount` | `NUMERIC(10,2)` | — | - | Basic salary earned |
| `wage_amount` | `NUMERIC(10,2)` | — | - | Attendance proportional wages |
| `overtime_amount` | `NUMERIC(10,2)` | — | - | Approved overtime earnings |
| `bonus_amount` | `NUMERIC(10,2)` | — | - | Incentive / bonus additions |
| `gross_amount` | `NUMERIC(10,2)` | — | - | Total gross compensation |
| `pf_employee` | `NUMERIC(10,2)` | — | - | Employee EPF contribution (12%) |
| `esic_employee` | `NUMERIC(10,2)` | — | - | Employee ESIC contribution (0.75%) |
| `advance_recovery` | `NUMERIC(10,2)` | — | - | Installment deducted against advance |
| `other_deductions` | `NUMERIC(10,2)` | — | - | Canteen, penalties, etc. |
| `total_deductions` | `NUMERIC(10,2)` | — | - | Sum of all deductions |
| `net_payable` | `NUMERIC(10,2)` | — | - | Final take-home salary |
| `bank_account_id` | `UUID` | — | FK | Nullable (References bank account) |
| `status` | `VARCHAR(20)` | — | - | CALCULATED' / 'APPROVED' / 'PAID' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Purpose & Compensation Equation

| Component | Formula & Calculation Logic |
| --- | --- |
| Core Purpose | Represents: "What did employee X earn in month Y?" |
| Gross Pay | basic_amount + overtime_amount + bonus_amount |
| Total Deductions | pf_employee + esic_employee + advance_recovery + others |
| Net Payable | gross_amount - total_deductions |
| Bank Linkage | bank_account_id references verified payout details |

### `payroll_adjustment`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `adjustment_id` | `UUID` | — | PK | NOT NULL |
| `payroll_detail_id` | `UUID` | — | FK | References payroll_detail |
| `adjustment_type` | `VARCHAR(50)` | — | - | Adjustment classification code |
| `description` | `VARCHAR(255)` | — | - | Audit memo / reason for adjustment |
| `amount` | `NUMERIC(10,2)` | — | - | Monetary amount (+ or -) |
| `calculation_type` | `VARCHAR(30)` | — | - | FLAT' / 'PERCENTAGE' |
| `percentage` | `NUMERIC(5,2)` | — | - | Rate if percentage (Nullable) |
| `status` | `VARCHAR(20)` | — | - | APPLIED' / 'REJECTED' |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |

#### Allowable Adjustment Types

| Type Category | Allowable Enumerations |
| --- | --- |
| Earnings (+) | BONUS, INCENTIVE, REIMBURSEMENT, OTHER_EARNING |
| Deductions (-) | OTHER_DEDUCTION, CANTEEN, PENALTY |
| Calculation Logic | calculation_type: FLAT (fixed ₹) or PERCENTAGE (% of basic) |
| Traceability | Directly linked to individual worker's monthly detail line |

### `payroll_payment`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `payment_id` | `UUID` | — | PK | NOT NULL |
| `payroll_detail_id` | `UUID` | — | FK | References payroll_detail |
| `payment_date` | `DATE` | — | - | Disbursement execution date |
| `payment_method` | `VARCHAR(30)` | — | - | BANK_TRANSFER' / 'UPI' / 'CASH' / 'CHEQUE' |
| `amount` | `NUMERIC(10,2)` | — | - | Actual amount paid out |
| `bank_reference` | `VARCHAR(100)` | — | - | Bank UTR / Transaction reference |
| `transaction_reference` | `VARCHAR(100)` | — | - | Internal ERP voucher reference |
| `payment_status` | `VARCHAR(20)` | — | - | INITIATED' / 'PAID' / 'FAILED' |
| `remarks` | `TEXT` | — | - | Payment remarks / exceptions |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Disbursement Methods

| Channel | Disbursement Methods & Handling |
| --- | --- |
| BANK_TRANSFER | Automated batch payout (NEFT / RTGS / IMPS) |
| UPI | Instant mobile payout to worker upi_id |
| CASH | Physical cash payout signed on site muster roll |
| CHEQUE | Physical paper cheque issued with cheque number |

## Module 5: ADVANCES & AMORTIZATION

### `advance`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `advance_id` | `UUID` | — | PK | NOT NULL |
| `employee_id` | `UUID` | — | FK | References employee(employee_id) |
| `site_id` | `UUID` | — | FK | References site(site_id) |
| `request_date` | `DATE` | — | - | Date employee applied for advance |
| `amount_requested` | `NUMERIC(10,2)` | — | - | Amount applied for by worker |
| `amount_approved` | `NUMERIC(10,2)` | — | - | Sanctioned advance amount |
| `purpose` | `TEXT` | — | - | Reason (Medical / Festival / Personal) |
| `status` | `VARCHAR(20)` | — | - | REQUESTED' / 'APPROVED' / 'DISBURSED' |
| `approved_by` | `UUID` | — | FK | Nullable (References user) |
| `approved_at` | `TIMESTAMP` | — | - | Approval timestamp (Nullable) |
| `payment_date` | `DATE` | — | - | Actual disbursement date (Nullable) |
| `payment_reference` | `VARCHAR(100)` | — | - | Bank reference / Voucher number |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |
| `updated_at` | `TIMESTAMP` | — | - | Last modification timestamp |

#### Advance Disbursement Policy

| Concept | Specification Details |
| --- | --- |
| Eligibility Gate | Subject to supervisor & accounts dual authorization |
| Disbursement | Payment reference recorded on physical payout |
| Lifecycle | REQUESTED → APPROVED → DISBURSED / REJECTED |
| Recovery Link | Recoupment tracked in advance_recovery table |

### `advance_recovery`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `recovery_id` | `UUID` | — | PK | NOT NULL |
| `advance_id` | `UUID` | — | FK | References advance(advance_id) |
| `payroll_detail_id` | `UUID` | — | FK | Nullable (References payroll_detail) |
| `recovery_date` | `DATE` | — | - | Scheduled recovery date |
| `amount` | `NUMERIC(10,2)` | — | - | Monthly deduction amount |
| `remarks` | `TEXT` | — | - | Deduction memo / schedule note |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |

#### Installment Recovery Model

| Month / Event | Installment Recovery Schedule |
| --- | --- |
| Initial Advance | Advance = ₹10,000 lump sum disbursed |
| September | September = ₹2,000 recovery |
| October | October = ₹2,000 recovery |
| November | November = ₹2,000 recovery |
| December | December = ₹2,000 recovery |
| January | January = ₹2,000 recovery |
| Integrity Rule | Deductions amortize without modifying original advance record |

## Module 6: SYSTEM, AUDIT TRAIL & ALERTS

### `notification`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `notification_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `user_id` | `UUID` | — | FK | References user(user_id) |
| `notification_type` | `VARCHAR(50)` | — | - | Classification category |
| `title` | `VARCHAR(200)` | — | - | Notification alert headline |
| `message` | `TEXT` | — | - | Detailed alert message body |
| `reference_type` | `VARCHAR(50)` | — | - | Target table (e.g. 'advance') |
| `reference_id` | `UUID` | — | - | Target record UUID |
| `is_read` | `BOOLEAN` | — | - | Default FALSE; TRUE on click |
| `read_at` | `TIMESTAMP` | — | - | Read timestamp (Nullable) |
| `created_at` | `TIMESTAMP` | — | - | System creation timestamp |

#### System Notification Triggers

| Trigger Domain | Real-Time Alert Examples |
| --- | --- |
| Advance Requests | 3 advance requests pending supervisor approval |
| Attendance Punch | 5 attendance corrections pending review |
| Payroll Pipeline | Payroll ready for review & final management sign-off |
| Statutory / KYC | Employee document expiring (Gate pass / Medical / ID) |
| Delivery Channels | In-app notification bell, SMS, WhatsApp alert |

### `audit_log`

#### Columns

| Column | Data type | Example | Key | Constraints / description |
| --- | --- | --- | --- | --- |
| `audit_id` | `UUID` | — | PK | NOT NULL |
| `company_id` | `UUID` | — | FK | References company(company_id) |
| `user_id` | `UUID` | — | FK | References user(user_id) |
| `action` | `VARCHAR(50)` | — | - | INSERT' / 'UPDATE' / 'DELETE' |
| `entity_type` | `VARCHAR(50)` | — | - | Target table name (e.g. 'rate_card') |
| `entity_id` | `UUID` | — | - | Target record primary key |
| `old_value` | `JSONB` | — | - | Pre-change field state snapshot |
| `new_value` | `JSONB` | — | - | Post-change field state snapshot |
| `ip_address` | `VARCHAR(45)` | — | - | Client IP / Terminal address |
| `created_at` | `TIMESTAMP` | — | - | Event immutable timestamp |

#### Forensic Audit Use Cases

| Critical Event | Forensic Inquiry Answered |
| --- | --- |
| Compensation Change | Who changed employee salary / wage rate? |
| Attendance Override | Who modified attendance or overtime punch? |
| Cash Approvals | Who approved worker advance request? |
| Payroll Lock | Who finalized or unfinalized the payroll run? |
| Banking Security | Who changed employee bank account / IFSC? |
| Immutability | Append-only log; captures full JSON diff (old_value, new_value) |
