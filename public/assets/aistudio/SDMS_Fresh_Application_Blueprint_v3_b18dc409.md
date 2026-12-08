# SDMS — Fresh Application Blueprint (Version 3.0)
## Source-faithful requirements, roles, permissions, complete modules, workflows and Google AI Studio build plan

**Primary source:** User-uploaded `SDMS_Google_AI_Studio_Complete_Project_Blueprint(1).md`  
**Project:** College Student Database Management System (Semi-ERP)  
**Target scale:** Approximately 1,000 student accounts  
**First-release roles:** Admin and Student only  
**Frontend:** React + TypeScript  
**Backend:** Firebase Authentication, Cloud Firestore, Firebase Storage, trusted Cloud Functions/server-side operations  
**Build environment:** Google AI Studio

---

# 0. Critical instructions

This is a **new application from a clean project**. Do not continue, patch, import or assume any previous generated code, architecture, role model or module implementation.

The uploaded SDMS blueprint is the source of truth for required roles, fields, values, status labels, module names and business rules. Preserve them exactly.

## 0.1 Source-faithful rules

1. First release has exactly two user roles: **Admin** and **Student**.
2. Student Dashboard has exactly seven default modules, in the exact order in Section 4.
3. Preserve every source profile field, certificate field, attendance field, fee category, mark statement document type, OD field, category, status and upload restriction.
4. UG has six semesters. PG has four semesters.
5. Attendance is editable by Admin and read-only for Student.
6. Upload source requirement is JPEG between 50 KB and 100 KB. Implement as configurable policy; do not silently relax it. College must confirm whether it applies to every file type before production.
7. Source specifies fee receipt upload and verification, not online payment gateway integration.
8. Source specifies in-app notifications for first release. Email, SMS and WhatsApp are optional future integrations.
9. Do not invent college name, logo, departments, courses, student details, register numbers, UMIS numbers, marks, attendance, fee amounts, due dates or scholarship records.
10. Do not add unrelated ERP modules such as payroll, transport, library, hostel billing, timetable, online examination, procurement or general accounting.
11. Optional future role extensions mentioned by the source—Super Admin, Department Staff and Accounts Staff—must not become mandatory first-release roles. First release exposes Admin and Student only.
12. Technical recommendations must not overwrite source business requirements.

## 0.2 Definition of a complete module

A module is not complete merely because its page, card, table or form is visible. It is complete only when it has:
- Correct source fields and labels.
- Correct role permissions.
- Create/read/update behaviour appropriate to the role.
- Input validation and database persistence.
- Private file storage where required.
- Correct status transitions.
- Approval/rejection and remarks where required.
- Resubmission/history where required.
- Notifications where required.
- Loading, empty, success and error states.
- Search/filter/report behaviour where relevant.
- Security enforcement in backend/database/storage, not just frontend.
- Acceptance tests proving the workflow.

---

# 1. Product scope

## 1.1 Objective

Build a secure, responsive and user-friendly College Student Database Management System (SDMS), a semi-ERP for approximately 1,000 student accounts.

The application centralizes:
- Student master data.
- Student-submitted documents.
- Attendance visibility and Admin entry/editing.
- Scholarship information and supporting documents.
- Fee receipt submission and verification.
- Semester mark statements and additional mark documents.
- On Duty submissions.
- Student/account/document/configuration administration.
- Notifications and announcements.
- Audit trail for important administrative actions.
- Database backup and recovery options.

## 1.2 First-release scope

**Included:** Admin login and control panel; individual Student login; seven Student modules; student master management; academic setup for multiple batches, UG and PG programmes; profile fields and profile completion; private file uploads; Admin verification queue; attendance; fee receipt verification; marks statements; scholarships; certificates; OD; Admin announcements; in-app notifications; search, filters and pagination; dynamic modules/fields/categories/semester configuration; activity logs; backup/recovery procedures.

**Not included unless separately approved:** full accounting/ledger, online payment gateway, payroll/HR, timetable, examination paper/result processing, LMS/online classes, transport, library, hostel, inventory/procurement, parent portal, SMS/WhatsApp/email provider integrations.

## 1.3 Success criteria

Production release is acceptable only when:
1. Admin can create, update, search, activate/deactivate and manage student accounts.
2. Each Student can securely access only their own permitted records.
3. Students can submit required documents in the correct module.
4. Admin can review, approve or reject submissions and enter remarks.
5. Pending and rejected items are shown to the relevant Student.
6. Attendance is entered/edited by Admin and read-only for Students.
7. UG/PG semester sections are generated according to programme configuration.
8. Desktop, tablet and mobile layouts work.
9. Approximately 1,000 accounts are supported with efficient queries and pagination.
10. Sensitive data and uploaded files are protected.
11. All seven default Student modules work end to end.
12. Dynamic configuration does not corrupt existing records.
13. Important Admin activity is logged.
14. Backup and restore have been tested.

---

# 2. Roles and permissions

## 2.1 First-release roles

### Admin

Admin can:
- View and manage all authorized student records.
- Add, edit, view and delete student records, subject to audit and retention policy.
- Create student login accounts and issue/reset access.
- Activate and deactivate student accounts.
- Review, approve, reject and download submitted documents.
- Add remarks to approved or rejected submissions.
- Manage attendance records.
- Manage fee receipts and verification status.
- Manage semester mark statements and certificates.
- Manage On Duty submissions.
- Search and filter student records.
- Configure academic years, batches, departments, courses and semesters.
- Manage dashboard modules, profile fields and document categories.
- Publish Admin announcements.
- Review activity logs.
- Manage categories and optional modules.
- Review operational dashboard counts.
- Configure upload policy and system settings where authorized.

### Student

Student can:
- Sign in with an individual account.
- View own dashboard and notifications.
- View own profile.
- Edit only fields permitted by Admin.
- Upload required documents.
- View own attendance and attendance history.
- View scholarship details and upload scholarship documents.
- Upload fee receipts for applicable fee items.
- Upload semester mark statements and additional mark documents.
- Submit On Duty details and supporting certificates.
- View submission status and Admin remarks.
- Change password using supported authentication flow.

Student must never:
- View another student's profile or documents.
- Edit attendance.
- Approve own submissions.
- Change verification status.
- Access Admin pages or administrative APIs.
- Change protected identity, academic or financial fields unless explicitly permitted.

## 2.2 Exact first-release permission matrix

| Capability | Admin | Student |
|---|---:|---:|
| Sign in | Yes | Yes |
| View all student records | Yes | No |
| View own profile | Yes | Yes |
| View another student's profile | Yes, for administration | No |
| Edit all profile fields | Yes | No |
| Edit permitted profile fields | Yes | Yes |
| Create student account | Yes | No |
| Activate/deactivate account | Yes | No |
| Reset/invite student access | Yes | No |
| Upload own documents | Optional Admin upload | Yes |
| Review/approve/reject documents | Yes | No |
| Add review remarks | Yes | No |
| View own attendance | Yes | Yes |
| View all student attendance | Yes | No |
| Edit attendance | Yes | No |
| Manage fee receipt verification | Yes | No |
| View own fee status | Yes | Yes |
| Configure academic structure | Yes | No |
| Manage modules and fields | Yes | No |
| Manage categories | Yes | No |
| Publish announcements | Yes | No |
| View activity logs | Yes | No |
| View own notifications | Yes | Yes |
| View another student's notifications | Yes, where required for administration | No |

Admin upload of documents is optional in the source access matrix. Keep it configurable. Student upload is supported.

## 2.3 Optional future role extensions

The source recommends preparing a permission foundation for **Super Admin, Admin, Department Staff and Accounts Staff**. These are future extensions only. Do not display or require them in initial role selection. First release exposes Admin and Student.

The architecture may use granular permission keys internally, but do not create extra mandatory user roles or change the source first-release model.

## 2.4 Security model

- Firebase Authentication identifies the signed-in user.
- Trusted user profile maps UID to `admin` or `student`.
- Admin assignment occurs only through trusted provisioning.
- Student account maps to one student master record.
- Student data access is restricted to that linked student record.
- Student cannot write role, account status, reviewer, verification status or attendance fields.
- Admin authorization is checked in trusted backend/database rules.
- Hiding a menu item is not a security control.
- Never trust a role value supplied by the browser.

---

# 3. Academic structure and master data

Support multiple:
- Academic years.
- Admission batches.
- Departments.
- UG programmes.
- PG programmes.
- Courses.
- Branches.
- Classes.
- Semester configurations.

Hierarchy:

```text
College
  └── Academic Year
       └── Department
            └── Programme / Course
                 └── UG or PG
                      └── Admission Batch
                           └── Class
                                └── Student
```

## 3.1 Academic configuration fields

**Academic Year:** academic year name (college-provided), start date, end date, active/inactive status.

**Department:** department name, department code (if supplied), active/inactive status.

**Programme/Course:** course name, degree/programme, branch, programme type (UG/PG), semester count, department mapping, active/inactive status.

**Batch:** admission batch/year, programme, expected completion year (if supplied), active/inactive status.

**Class:** academic year, department, course/programme, batch, class/year, section (if used), active/inactive status.

## 3.2 Semester rules

- UG: six semesters.
- PG: four semesters.
- Semester count is tied to programme configuration.
- Student sees only semesters applicable to their programme.
- Do not display or accept an unconfigured semester.
- Admin can configure semester sections.
- Configuration changes must not destroy historical submissions.

---

# 4. Student Dashboard — exact seven modules

Create exactly these seven default modules in this exact order:

1. Student Profile
2. Student Certificates
3. Attendance
4. Scholarship
5. Fee Payment
6. Marks Statement
7. On Duty Entry

Homepage also shows:
- Notification area for pending/rejected/approved submissions.
- Latest three days of attendance.
- Student name and register number.
- Pending document count.
- Recently updated submission statuses.

Notification area and attendance preview are dashboard widgets, not extra Student modules.

The seven modules are the mandatory baseline. Admin can add optional modules through dynamic configuration, but must not remove or rename the seven baseline modules without explicit college approval.

---

# 5. Authentication and account management

## 5.1 Login

Provide separate entry points:
- Admin Login.
- Student Login.

Requirements:
- Firebase Authentication or approved managed authentication.
- Secure login.
- Password reset.
- Secure logout.
- Protected routes.
- Correct dashboard redirect.
- Clear authentication errors.
- Disabled Student accounts cannot access the application.
- Users cannot select or self-assign Admin.
- No plain-text password storage in Firestore or application tables.

## 5.2 Admin account operations

1. Create student master record.
2. Create/invite corresponding authentication account.
3. Link Auth UID to student record.
4. Assign unique register number and login identifier.
5. Activate/deactivate account.
6. Trigger password reset.
7. View account status.
8. Record account actions in activity log.

Account creation must happen through trusted server-side function or secure Admin SDK environment. Never put service-account credentials in browser code.

## 5.3 Student account lifecycle

```text
Admin creates student master
          |
          v
Admin provisions/invites login
          |
          v
Auth UID linked to student record
          |
          v
Student signs in
          |
          v
Student sees own dashboard
          |
          v
Admin may activate/deactivate account
```

Do not import passwords from spreadsheets. Use secure account provisioning.

---

# 6. Student Profile module

## 6.1 Profile header
- Student photograph.
- Student name.
- Register number.
- Department.
- Course.

## 6.2 Personal details — preserve every source field

1. Name
2. Date of Birth
3. UMIS Number
4. Class
5. Date of Admission
6. Gender
7. Nationality
8. Religion
9. Caste
10. Blood Group
11. Aadhaar Number
12. Physical Disability
13. Mail ID
14. Contact Number
15. Mother Tongue
16. Identification Mark
17. Address
18. Hosteller or Day Scholar

## 6.3 Family details

**Father**
- Name
- Occupation
- Annual Income
- Contact Number
- Educational Qualification

**Mother**
- Name
- Occupation
- Annual Income
- Contact Number
- Educational Qualification

## 6.4 Educational details
- Name of Course
- Name of Institution
- 10th Mark Statement upload
- 12th Mark Statement upload

## 6.5 Profile behaviour

- Admin can view/edit all profile fields.
- Student can view permitted fields.
- Student can edit only fields enabled by Admin.
- Protected fields are read-only to Student.
- Field-level validation messages are shown.
- Missing mandatory information is clearly shown.
- Profile completion indicator is calculated from configured mandatory fields.
- Created/updated timestamps and updater identity are recorded.
- Educational document upload status is visible beside relevant fields.

## 6.6 Privacy

Aadhaar, caste, religion, disability and family income are sensitive.
- Collect only fields the college approves as necessary.
- Restrict sensitive fields to authorized Admin access.
- Mask Aadhaar in ordinary screens.
- Do not include sensitive values in logs, notifications, URLs or analytics.
- Do not expose sensitive fields in student search results.
- Confirm legal basis, notice/consent and retention policy before production.

---

# 7. Student Certificates module

## 7.1 Exact source fields
- Certificate Category
- Name of Sport / Event
- Event Date
- Achievement / Position
- Certificate Upload

## 7.2 Default categories
- Sports
- Cultural Events
- Technical Events
- Academic Achievements
- Extracurricular Activities
- Other Achievements

Admin can add/edit categories through configuration.

## 7.3 Student workflow

1. Open Student Certificates.
2. Select Certificate Category.
3. Enter Name of Sport / Event.
4. Enter Event Date.
5. Enter Achievement / Position.
6. Upload Certificate.
7. Review details.
8. Submit.
9. Submission becomes Pending.
10. View status and Admin remarks.

## 7.4 Admin workflow

1. Open document verification queue.
2. Filter certificate submissions.
3. Open student details and certificate file.
4. Review submitted values.
5. Approve or reject.
6. Add remarks.
7. Save review.
8. Record reviewer and timestamp.
9. Send in-app notification.

Rejected items can be corrected and resubmitted while retaining previous review history.

---

# 8. Attendance module

## 8.1 Permissions
- Admin can create and update attendance.
- Student can view only own attendance.
- Student cannot edit attendance.
- No Faculty attendance-entry role in first release unless the college separately approves a change.

## 8.2 Exact summary fields
- Opening Date
- Closing Date
- Total Working Days
- Present Days
- Absent Days
- OD Days
- Attendance Percentage

## 8.3 Exact daily/hourly table fields
- S.No
- Date
- Day
- Description
- 1st Hour
- 2nd Hour
- 3rd Hour
- 4th Hour
- 5th Hour
- 6th Hour

## 8.4 Exact status values
- Present
- Absent
- On Duty
- Holiday

## 8.5 Admin workflow

1. Select academic year.
2. Select department.
3. Select course/programme.
4. Select class.
5. Select date.
6. Load relevant student list.
7. Enter six hourly attendance values.
8. Enter description where applicable.
9. Review entries.
10. Save attendance.
11. Validate duplicates and permissions.
12. Record Admin UID and timestamp.

## 8.6 Student workflow

1. Open Attendance.
2. View summary fields.
3. View complete attendance history.
4. View daily/hourly attendance.
5. See latest three days on homepage.
6. Cannot edit any attendance field.

## 8.7 Attendance rules

- Do not count holidays as ordinary working sessions.
- Prevent duplicate records for same student/date/session.
- Keep audit record of changes.
- Calculate percentage from configured working-day/session rules.
- Source lists six hourly slots but does not define whether percentage is based on days or periods.
- Confirm official college formula before using percentage for eligibility decisions.
- Confirm how OD is treated in percentage calculation.

---

# 9. Scholarship module

## 9.1 Exact source fields
- Scholarship Name
- Scholarship Category
- Scholarship Document Upload

## 9.2 Admin capabilities
- Configure scholarship names.
- Configure scholarship categories.
- View submissions.
- Review supporting document if verification is required.
- Approve/reject and add remarks.
- View submission status/history.

## 9.3 Student workflow

1. Open Scholarship.
2. View available scholarship details.
3. Select relevant scholarship.
4. Select/confirm category.
5. Upload supporting document.
6. Submit.
7. View Pending/Approved/Rejected status.
8. View Admin remarks.
9. Correct and resubmit if rejected.

Do not invent scholarship schemes, eligibility, amounts or government policy. Use college-provided information.

---

# 10. Fee Payment module

## 10.1 Exact source fee categories
- Semester Fees
- Examination Fees
- Condonation Fees

## 10.2 Semester rules
- UG: six semester sections.
- PG: four semester sections.

## 10.3 Fee item fields
- Fee Category
- Academic Year
- Semester, where applicable
- Receipt/document
- Submission Date
- Verification Status
- Admin Remarks
- Reviewed By
- Reviewed At

Fee amount and due date are not provided by source. Admin may configure them only after the college supplies approved values.

## 10.4 Student workflow

1. Open Fee Payment.
2. System displays applicable fee items.
3. If receipt is missing, display **PENDING RECEIPT**.
4. Student uploads relevant receipt.
5. Status becomes Pending Verification.
6. Student sees submission date and status.
7. If rejected, Student sees Admin remarks.
8. Student can resubmit corrected receipt if permitted.

## 10.5 Admin workflow

1. Open Fee Management.
2. Filter by fee category, department, course, semester and status.
3. Open submitted receipt.
4. Verify against college records.
5. Approve or reject.
6. Enter remarks.
7. Save verification.
8. Notify Student.
9. Preserve receipt and review history.

## 10.6 Important rules

- Keep separate receipt submission for each applicable semester fee.
- Do not invent fee amounts or due dates.
- Do not mark receipt verified merely because a file was uploaded.
- Source requests receipt upload and verification, not online payment gateway integration.
- Do not build a payment gateway in first release unless separately approved.
- Keep receipt history and review history.

---

# 11. Marks Statement module

## 11.1 Student identity fields
- Candidate Name
- Degree
- Branch
- Date of Birth
- Register Number

## 11.2 Semester sections
- UG: six semesters.
- PG: four semesters.

Each semester section contains:
- Semester Mark Statement
- Mark Statement Upload
- Submission Date

## 11.3 Additional documents
- Consolidated Mark Statement
- Provisional Mark Statement
- Degree Mark Sheet

## 11.4 Student workflow

1. Open Marks Statement.
2. View candidate identity details.
3. View only applicable semester sections.
4. Upload relevant semester mark statement.
5. System records submission date.
6. Status becomes Pending.
7. View review status and Admin remarks.
8. Upload additional documents when applicable.

## 11.5 Admin workflow

1. Open Marks Statements.
2. Filter by department/course/class/semester/status.
3. Review uploaded statement.
4. Approve, reject or replace as permitted.
5. Add remarks.
6. Preserve previous document/review history.
7. Student sees latest status.

Do not create semester sections beyond programme structure. Do not implement mark calculation, grade processing or university result integration unless separately approved.

---

# 12. On Duty Entry module

## 12.1 Exact source fields
- Date
- Day
- Event Name
- Event Category
- Participation Certificate
- Certificate of Achievement
- Description

## 12.2 Student workflow

1. Open On Duty Entry.
2. Enter Date.
3. Select/confirm Day.
4. Enter Event Name.
5. Select Event Category.
6. Upload Participation Certificate.
7. Upload Certificate of Achievement, if available.
8. Enter Description.
9. Review.
10. Submit.
11. Status becomes Pending.
12. View Admin decision and remarks.

## 12.3 Admin workflow

1. Open On Duty submissions.
2. Filter by student/date/event category/status.
3. Review event details and evidence.
4. Approve or reject.
5. Add remarks.
6. Save review.
7. Notify Student.
8. Preserve review history.

Do not automatically modify attendance from an OD request. Attendance is updated only through authorized attendance workflow after college approval process.

---

# 13. Admin Control Panel

Use these destinations. They organize source-required Admin functions and do not change Student's seven modules.

1. Dashboard
2. Students
3. Document Verification
4. Attendance
5. Fee Management
6. Marks Statements
7. Certificates
8. Scholarships
9. On Duty
10. Announcements
11. Academic Setup
12. Module & Field Settings
13. Activity Logs
14. System Settings

## 13.1 Admin dashboard

Operational summary cards:
- Total Students
- Active Student Accounts
- Inactive Student Accounts
- Documents Awaiting Review
- Rejected Submissions
- Pending Fee Receipts
- Pending Mark Statements
- Pending On Duty Submissions

Below cards:
- Recent submissions
- Items awaiting verification
- Recent Admin activity
- Search Students shortcut

Dashboard counts must come from actual database queries/aggregations. Do not hardcode production totals. If no data exists, show zero and a helpful empty state.

## 13.2 Student management

Admin can:
- Add Student
- Edit Student
- View Student
- Delete Student, subject to retention/audit rules
- Search Student
- Generate Student Login Credentials / invite account
- Reset Student Password through supported authentication flow
- Activate / Deactivate Student Accounts

Student list columns:
- Student Name
- Register Number
- UMIS Number
- Department
- Course
- Class
- Academic Year
- Account Status
- Profile Completion
- Action

Features:
- Server-side search.
- Filters.
- Pagination.
- Sortable columns.
- Confirmation before destructive actions.
- Validated bulk import only after template and duplicate checks are implemented.

## 13.3 Document verification

Unified queue fields:
- Student Name
- Register Number
- Document Category
- Submission Date
- File Preview/Download
- Current Status
- Review Action
- Remarks
- Reviewer
- Review Date

Statuses:
- Not Submitted
- Pending
- Approved
- Rejected

Admin actions:
- Open/preview document.
- Download where authorized.
- Approve.
- Reject with remarks.
- Replace document where permitted.
- View previous submissions and review history.

## 13.4 Attendance administration

- Select academic year.
- Select department.
- Select course.
- Select class.
- Select date.
- Find students.
- Enter daily/hourly attendance.
- Update attendance.
- View class summaries.
- View individual attendance history.
- Prevent duplicates.
- Record who created/changed each entry.

## 13.5 Fee administration

- Configure applicable fee categories.
- Configure academic year and semester applicability.
- View pending receipts.
- Review uploaded receipts.
- Approve/reject with remarks.
- View receipt history.
- Filter by department, course, semester and status.

## 13.6 Announcements

Fields:
- Title
- Message
- Audience: all students or selected academic group
- Publish Date
- Expiry Date, if required
- Active/Inactive Status

Students see applicable announcements in notification area.

---

# 14. Dynamic module and academic configuration

Source-required Admin capabilities:
- Add New Dashboard Modules
- Edit Existing Modules
- Enable/Disable Modules
- Add New Profile Fields
- Add New Certificate Categories
- Add New Document Categories
- Add New Semester Sections
- Add New Fee Categories
- Add New Scholarship Categories

Configurable field properties:
- Field Label
- Internal Key
- Data Type: text, number, date, email, phone, select, checkbox, file
- Required or Optional
- Visible to Student or Admin Only
- Editable by Student or Admin Only
- Validation Rules
- Display Order
- Active/Inactive Status

Academic setup:
- Academic Years
- Admission Batches
- Departments
- UG/PG Programme Type
- Course Names
- Branches
- Classes
- Semester Count
- Active Semester Sections

Safeguards:
- Preserve seven baseline Student modules.
- Use stable internal keys, not labels, as database field identifiers.
- Do not silently corrupt existing student data.
- Restrict configuration to Admin.
- Log changes.
- Validate semester counts and programme mappings.
- Deactivate used categories rather than deleting historical references.
- Warn before changing semester configuration affecting existing records.
- Keep configuration history where practical.

---

# 15. Search, filters and notifications

## 15.1 Admin search fields
- Student Name
- Register Number
- UMIS Number
- Department
- Course
- Class
- Academic Year

## 15.2 Admin filters
Source filters:
- Pending Documents
- Attendance
- Fees
- Verification Status

Recommended additional operational filters:
- Document Category
- Department
- Programme Type
- Semester
- Submission Date Range
- Account Status

## 15.3 Notification types
- Pending Profile Details
- Missing Educational Documents
- Pending Certificates
- Pending Fee Receipts
- Pending Mark Statements
- Pending Scholarship Documents
- Pending On Duty Certificates
- Rejected Documents
- Admin Announcements
- Approved Submissions

## 15.4 Notification rules
- Show relevant notifications on Student homepage.
- Notify Student when submission is rejected.
- Notify Student when submission is approved.
- Remove approved items from pending list.
- Keep notification history where appropriate.
- Never expose one student's information to another Student.
- Use in-app notifications in first release.
- Email/SMS/WhatsApp are future optional integrations, not assumed.

---

# 16. Upload and storage requirements

The source specifies JPEG files between 50 KB and 100 KB for uploads, including student photos, certificates, fee receipts and mark statements.

Implement this as a configurable upload policy until college confirms whether it applies to every document type. Do not silently relax it.

Validation:
- Validate actual file type/content where possible, not only filename extension.
- Validate file size.
- Reject unsupported files with clear message.
- Show upload progress.
- Show upload success/failure.
- Allow retry after interrupted upload.
- Store files in private storage.
- Save metadata and storage path in database.
- Never make sensitive student documents publicly readable.
- Use authorized file access or short-lived download URLs.
- Restrict access by Student ownership and Admin permission.
- Scan uploads where suitable service is available.
- Keep document versions and review history when replacement is allowed.

File metadata:
- studentId
- documentType
- category
- storagePath
- originalFileName
- mimeType
- sizeBytes
- uploadedBy
- uploadedAt
- status
- reviewedBy
- reviewedAt
- remarks
- version

Do not store file blobs directly in Firestore.

---

# 17. Common workflow engine

## 17.1 Source status lifecycle

Use source labels consistently:
- Not Submitted
- Pending
- Approved
- Rejected

Optional internal technical states:
- Superseded
- Archived

Do not show extra states to users unless college approves.

## 17.2 Generic submission lifecycle

```text
NOT SUBMITTED
      |
      | Student submits
      v
   PENDING
    /   \
   /     \
  v       v
APPROVED REJECTED
             |
             | Student corrects and resubmits
             v
          PENDING
```

## 17.3 Submission rules

- Student creates submission only for own student ID.
- Student cannot set or change review status.
- Student cannot set reviewer identity or review date.
- Only Admin can approve/reject.
- Rejection remarks must be clear and visible to Student.
- Resubmission preserves previous review history.
- Approval removes item from pending queue.
- Status change generates in-app notification.

Use trusted transaction/state checks so two Admin sessions cannot unknowingly overwrite a newer review decision.

---

# 18. Database and Firestore architecture

Use stable document IDs, references and typed entities. Avoid one huge student document.

## 18.1 Recommended collections

```text
users/{uid}
students/{studentId}

academicYears/{academicYearId}
departments/{departmentId}
programmes/{programmeId}
classes/{classId}

studentDocuments/{documentId}
studentCertificates/{certificateId}
scholarshipSubmissions/{submissionId}
feeItems/{feeItemId}
feeReceipts/{receiptId}
markStatements/{markStatementId}
odSubmissions/{odSubmissionId}

attendanceRecords/{attendanceId}
attendanceSummaries/{summaryId}

notifications/{notificationId}
announcements/{announcementId}

moduleConfigurations/{moduleId}
profileFieldConfigurations/{fieldId}
documentCategories/{categoryId}
certificateCategories/{categoryId}
feeCategories/{categoryId}
scholarshipCategories/{categoryId}

adminActivityLogs/{logId}
systemSettings/{settingId}
```

## 18.2 Example users/{uid}

```json
{
  "uid": "AUTH_UID",
  "role": "student",
  "studentId": "STUDENT_DOCUMENT_ID",
  "accountStatus": "active",
  "createdAt": "SERVER_TIMESTAMP",
  "updatedAt": "SERVER_TIMESTAMP"
}
```

For Admin use `role: "admin"` and assign only through trusted process.

## 18.3 Example students/{studentId}

```json
{
  "registerNumber": "COLLEGE_REGISTER_NUMBER",
  "umisNumber": "UMIS_NUMBER",
  "name": "STUDENT_NAME",
  "dateOfBirth": null,
  "departmentId": "DEPARTMENT_ID",
  "programmeId": "PROGRAMME_ID",
  "programmeType": "UG",
  "classId": "CLASS_ID",
  "academicYearId": "ACADEMIC_YEAR_ID",
  "admissionDate": null,
  "email": "STUDENT_EMAIL",
  "contactNumber": "STUDENT_PHONE",
  "profilePhotoPath": null,
  "profileCompletion": 0,
  "accountStatus": "active",
  "createdAt": "SERVER_TIMESTAMP",
  "updatedAt": "SERVER_TIMESTAMP"
}
```

## 18.4 Example studentDocuments/{documentId}

```json
{
  "studentId": "STUDENT_DOCUMENT_ID",
  "documentType": "tenth_mark_statement",
  "category": "educational",
  "storagePath": "private/studentId/documentId/file.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 75000,
  "status": "pending",
  "uploadedAt": "SERVER_TIMESTAMP",
  "reviewedBy": null,
  "reviewedAt": null,
  "remarks": null,
  "version": 1
}
```

## 18.5 Example attendanceRecords/{attendanceId}

```json
{
  "studentId": "STUDENT_DOCUMENT_ID",
  "academicYearId": "ACADEMIC_YEAR_ID",
  "date": "YYYY-MM-DD",
  "description": "",
  "periods": {
    "hour1": "Present",
    "hour2": "Present",
    "hour3": "Absent",
    "hour4": "Present",
    "hour5": "Present",
    "hour6": "Present"
  },
  "createdBy": "ADMIN_UID",
  "updatedBy": "ADMIN_UID",
  "updatedAt": "SERVER_TIMESTAMP"
}
```

The UI must use exact source labels: Present, Absent, On Duty, Holiday. Internal values may be normalized if mapping is stable.

## 18.6 Example feeReceipts/{receiptId}

```json
{
  "studentId": "STUDENT_DOCUMENT_ID",
  "feeCategoryId": "FEE_CATEGORY_ID",
  "academicYearId": "ACADEMIC_YEAR_ID",
  "semesterNumber": 1,
  "storagePath": "private/studentId/feeReceipts/receiptId.jpg",
  "status": "Pending",
  "submittedAt": "SERVER_TIMESTAMP",
  "reviewedBy": null,
  "reviewedAt": null,
  "remarks": null
}
```

## 18.7 Example notifications/{notificationId}

```json
{
  "recipientUid": "USER_UID",
  "studentId": "STUDENT_DOCUMENT_ID",
  "type": "document_rejected",
  "title": "Document needs correction",
  "message": "Please review the Admin remarks and submit the document again.",
  "relatedEntityType": "studentDocument",
  "relatedEntityId": "DOCUMENT_ID",
  "isRead": false,
  "createdAt": "SERVER_TIMESTAMP"
}
```

## 18.8 Data rules
- Firebase Auth UID is authentication identity.
- Link one student record to one authentication UID.
- Enforce unique register number through trusted backend logic.
- Enforce UMIS uniqueness where applicable.
- Use server timestamps.
- Use transactions for multi-document operations that must remain consistent.
- Paginate large lists.
- Create indexes for actual filter/sort combinations.
- Avoid loading every student/attendance record into browser.
- Keep sensitive fields separate or tightly restricted.
- Define retention/deletion policy before permanent deletion.

---

# 19. Security architecture

## 19.1 Firestore Rules must enforce
- Admin can access permitted administrative collections.
- Student can read only own student record.
- Student can read only own attendance.
- Student can read only own documents, fee receipts, marks, scholarship, certificates and OD records.
- Student can create own submissions.
- Student cannot set status to Approved or Rejected.
- Student cannot set reviewedBy/reviewedAt.
- Student cannot modify attendance.
- Student cannot modify role/accountStatus.
- Student cannot change protected academic/financial identity fields unless explicitly permitted.

## 19.2 Storage Rules
- Private files only.
- Student uploads to own authorized file path.
- Student reads only own files.
- Admin can read/review files.
- Validate authenticated identity, ownership and file constraints.
- Do not rely on unguessable URLs as security.
- Do not make student documents public.

## 19.3 Trusted backend
Use Cloud Functions/server-side operations for:
- Admin account provisioning.
- Role assignment.
- Unique register/UMIS validation.
- Approval/rejection.
- Status transition validation.
- Notification creation.
- Audit logs.
- Operations requiring Admin SDK privileges.

Never trust browser-supplied role, reviewer UID, status or authoritative timestamps.

## 19.4 Audit logs

Log:
- Student created/updated/deactivated.
- Account created/reset.
- Profile fields changed.
- Attendance created/updated.
- Document approved/rejected/replaced.
- Fee receipt verified/rejected.
- Academic configuration changed.
- Module/field/category configuration changed.

Each log includes actor UID, actor role, action, target entity type/ID, timestamp and safe summary. Do not log passwords, full Aadhaar, document contents or unnecessary sensitive values.

---

# 20. UI/UX requirements

## 20.1 Visual direction
- Primary colour: deep navy or indigo.
- Secondary colour: blue.
- Background: very light neutral grey.
- Cards: white with subtle borders and restrained shadows.
- Approved: green.
- Pending: amber.
- Rejected: red.
- Not Submitted: grey.
- Typography: readable sans-serif such as Inter.
- Consistent spacing, labels, fields and buttons.
- Icons must have text labels.
- Avoid excessive gradients, animations, decorative charts and unnecessary widgets.
- Responsive desktop/tablet/mobile.
- Accessible colour contrast.
- Clear empty/loading/error/success states.

## 20.2 Admin layout
- Left sidebar.
- Top bar with page title, global search, notification icon and account menu.
- Main content.
- Breadcrumbs for nested pages.
- Collapsible responsive sidebar.

## 20.3 Student layout
- Simple top bar with college identity, notification icon and profile menu.
- Welcome panel with student name and register number.
- Pending/rejected notification area.
- Seven module cards in exact source order.
- Latest three days attendance preview.
- Clear status badges and next-action prompts.
- Mobile-friendly stacked cards.

## 20.4 Forms and tables

Forms require field labels, required/optional indication, validation, helpful errors, save/submit and cancel/back actions, loading state, success feedback and protection against double submission.

Large Admin lists require search, filters, sorting, pagination, empty/loading/error states, row actions and confirmation for destructive actions.

---

# 21. Reports and dashboard calculations

## 21.1 Admin dashboard values
- Total Students.
- Active Student Accounts.
- Inactive Student Accounts.
- Documents Awaiting Review.
- Rejected Submissions.
- Pending Fee Receipts.
- Pending Mark Statements.
- Pending On Duty Submissions.

## 21.2 Admin reports
- Student directory.
- Account status.
- Profile completion.
- Missing educational documents.
- Document verification.
- Attendance.
- Fee receipt status.
- Marks statement completion.
- Scholarship submissions.
- Certificate submissions.
- OD submissions.
- Admin activity.

Reports must use actual records and respect Admin permissions. Do not fabricate counts.

## 21.3 Student dashboard
- Student identity.
- Notification area.
- Seven module cards.
- Latest three days attendance.
- Pending document count.
- Recently updated submission statuses.

---

# 22. Search, pagination and performance

Target approximately 1,000 student accounts.
- Server-side search.
- Indexed queries.
- Pagination.
- Debounced search.
- Avoid loading all records at once.
- Avoid unnecessary real-time listeners on large collections.
- Optimize photos and document previews.
- Use efficient dashboard summary queries.
- Add Firestore indexes for real filter/sort combinations.
- Ensure filters compose correctly.

Search fields:
- Student Name.
- Register Number.
- UMIS Number.
- Department.
- Course.
- Class.
- Academic Year.

---

# 23. Error handling and edge cases

Handle and test:
- Duplicate register number.
- Duplicate UMIS where uniqueness is enabled.
- Student record without linked Auth UID.
- Disabled Student attempts sign-in.
- Student accesses another student's record by changing URL.
- Student direct Firestore read of another student.
- Student unauthorized file download.
- Student attendance edit attempt.
- Student verification status change attempt.
- Admin approves already approved record.
- Two Admin sessions review same Pending record.
- Invalid file type or size.
- Interrupted upload.
- Double-click Submit.
- Inactive academic year.
- Semester not applicable to programme.
- Category deactivated after historical records exist.
- Rejected document resubmission.
- Network failure during approval.
- Notification points to archived record.
- Student deactivated during active session.
- Permanent deletion when related records exist.

Do not show success until backend confirms success. Preserve data after recoverable errors.

---

# 24. Data import plan

The source does not contain actual student records.

Recommended import workbook sheets:
1. Students
2. Family Details
3. Academic Details
4. User Accounts Mapping
5. Fee Configuration
6. Scholarship Categories
7. Departments and Courses
8. Academic Years and Batches

Import safeguards:
- Validate required columns.
- Validate register number uniqueness.
- Validate UMIS uniqueness where applicable.
- Validate course, department and class references.
- Validate UG/PG semester configuration.
- Preview records before import.
- Report rejected rows and reasons.
- Require Admin confirmation before committing.
- Keep import audit record.
- Do not import passwords from spreadsheets.
- Provision authentication accounts securely.

---

# 25. Non-functional requirements

**Performance:** approximately 1,000 accounts; pagination/indexed queries; efficient dashboard summaries; avoid unnecessary listeners; optimize images; show upload progress.

**Reliability:** useful errors; network interruption handling; retry failed uploads; prevent duplicate submissions; server timestamps and transactions; backup/recovery procedures.

**Accessibility:** responsive desktop/tablet/mobile; keyboard-accessible forms/navigation; clear labels/validation; adequate contrast; status not communicated by colour alone; confirmation for destructive actions; college-approved date format; mobile-friendly table alternatives.

**Backup/recovery:** define backup frequency, retention duration, database export, storage-file backup, recovery owner/procedure and periodic restore testing. A backup is not verified until restore is tested.

---

# 26. Technology and code architecture

## 26.1 Technology
- React.
- TypeScript.
- Responsive component system.
- Firebase Authentication.
- Cloud Firestore.
- Firebase Storage.
- Cloud Functions for Firebase / trusted server-side operations.
- Firebase Hosting or approved web host.
- Firebase Emulator Suite for rules/workflow tests.

Use current supported package versions. Never put service-account credentials or private secrets in frontend code.

## 26.2 Suggested project structure

```text
src/
  app/
    App.tsx
    router.tsx
    providers/
  components/
    common/
    forms/
    tables/
    feedback/
    layout/
  features/
    auth/
    admin-dashboard/
    student-dashboard/
    students/
    profile/
    certificates/
    attendance/
    scholarships/
    fees/
    marks-statements/
    on-duty/
    documents/
    notifications/
    announcements/
    academic-configuration/
    module-configuration/
    activity-logs/
  lib/
    firebase/
    validation/
    permissions/
    date/
  hooks/
  types/
  styles/
  utils/

functions/
  src/
    auth/
    students/
    documents/
    notifications/
    audit/
    index.ts

firestore.rules
firestore.indexes.json
storage.rules
```

Keep one Firebase initialization. Avoid duplicate components/services. Use typed interfaces for every major entity.

---

# 27. Fresh development roadmap

Do not generate the entire production application in one uncontrolled prompt.

## Phase 1 — New project foundation
- New React + TypeScript application.
- Routing and shared layout.
- Design tokens and reusable components.
- Firebase project placeholders.
- Environment variables.
- Demo mode.
- Linting, type checking and folder structure.
- Admin layout.
- Student layout.
- Login entry points.
- Placeholder routes for all required modules.

**Deliverable:** Responsive application shell with complete navigation. Demo data only. No false persistence claims.

## Phase 2 — Authentication and exact two-role access
- Firebase Authentication.
- Admin login.
- Student login.
- User profile/role mapping.
- Protected routes.
- Trusted Admin provisioning.
- Disabled account handling.
- Firestore Security Rules.
- Storage Security Rules.
- Emulator tests.

**Deliverable:** Secure Admin and Student access. No extra mandatory roles.

## Phase 3 — Academic setup and Student Management
- Academic years.
- Departments.
- Programmes.
- Branches.
- Classes.
- Batches.
- UG/PG semester count.
- Student list.
- Add/edit/view student.
- Search/filter/pagination.
- Account linking.
- Activate/deactivate.

**Deliverable:** Admin manages student master records.

## Phase 4 — Student Profile and private files
- Every source profile field.
- Personal/family/educational sections.
- Admin editing.
- Configurable Student editing.
- Sensitive field handling.
- Profile completion.
- Private Storage.
- Upload validation and retry.

**Deliverable:** Complete Student Profile.

## Phase 5 — Common document workflow
- Status lifecycle.
- Admin verification queue.
- Remarks.
- Approve/reject.
- Resubmission.
- Version history.
- Notification creation.
- Audit logs.

**Deliverable:** Shared approval foundation.

## Phase 6 — Certificates, Scholarship and OD
- All source fields.
- Default categories.
- Student submission.
- Admin review.
- Status and remarks.
- Resubmission/history.

**Deliverable:** Three complete submission workflows.

## Phase 7 — Fee Management
- Semester Fees.
- Examination Fees.
- Condonation Fees.
- UG six semester sections.
- PG four semester sections.
- Separate applicable receipt records.
- PENDING RECEIPT display.
- Admin verification and remarks.
- Receipt history.

**Deliverable:** Receipt upload and verification. No payment gateway.

## Phase 8 — Marks Statement
- Candidate identity.
- UG/PG semester sections.
- Semester Mark Statement.
- Mark Statement Upload.
- Submission Date.
- Consolidated Mark Statement.
- Provisional Mark Statement.
- Degree Mark Sheet.
- Admin review and history.

**Deliverable:** Complete marks document workflow.

## Phase 9 — Attendance
- Admin attendance entry/edit.
- Date/day/description.
- Six hourly slots.
- Present/Absent/On Duty/Holiday.
- Student read-only history.
- Latest three days dashboard widget.
- Duplicate prevention.
- Audit logs.
- College-approved percentage formula.

**Deliverable:** Correctly permissioned Attendance module.

## Phase 10 — Dashboards, notifications and announcements
- Actual Admin counts.
- Student dashboard.
- Exact seven modules.
- Pending/rejected/approved notifications.
- Admin announcements.
- Latest three days attendance.
- Recent submission statuses.

**Deliverable:** Complete dashboard experience.

## Phase 11 — Dynamic configuration
- Optional modules.
- Profile fields.
- Certificate categories.
- Document categories.
- Semester sections.
- Fee categories.
- Scholarship categories.
- Validation and visibility.
- Audit trail.
- Historical data safeguards.

**Deliverable:** Admin-managed extensibility.

## Phase 12 — Reports, backup and production QA
- Search/filter verification.
- Reports.
- Pagination.
- Security rules tests.
- Storage tests.
- Role isolation tests.
- Workflow tests.
- Mobile/tablet tests.
- Performance tests.
- Backup/restore.
- Deployment guide.
- Admin user guide.

**Deliverable:** College acceptance candidate.

---

# 28. Acceptance test checklist

## Authentication
- [ ] Admin can sign in.
- [ ] Student can sign in.
- [ ] Student cannot access Admin routes.
- [ ] Unauthenticated user cannot access protected pages.
- [ ] Deactivated Student cannot access application.
- [ ] Password reset works.
- [ ] Logout clears session.
- [ ] Student cannot change own role.

## Student data security
- [ ] Student A cannot read Student B profile.
- [ ] Student A cannot read Student B documents.
- [ ] Student A cannot read Student B fee receipts.
- [ ] Student A cannot read Student B attendance.
- [ ] Student cannot change account status.
- [ ] Sensitive fields are restricted.
- [ ] Student cannot access Admin APIs.

## Student modules
- [ ] Seven modules appear in exact order.
- [ ] Profile contains all source fields.
- [ ] Student edits only permitted fields.
- [ ] Certificate upload/review works.
- [ ] Attendance is read-only.
- [ ] Scholarship submission works.
- [ ] Fee receipts are separate for applicable items.
- [ ] Missing receipt displays PENDING RECEIPT.
- [ ] UG shows six semester sections.
- [ ] PG shows four semester sections.
- [ ] Marks additional documents work.
- [ ] OD submission works.
- [ ] Pending/rejected/approved notifications work.

## Admin
- [ ] Admin can add/edit/search students.
- [ ] Duplicate register numbers blocked.
- [ ] Admin can provision/deactivate accounts.
- [ ] Admin can review/reject documents with remarks.
- [ ] Admin can update attendance.
- [ ] Admin can verify fee receipts.
- [ ] Admin can configure academic structure.
- [ ] Admin can manage categories and fields.
- [ ] Admin can publish announcements.
- [ ] Admin activity logs are created.

## Files
- [ ] Invalid file type rejected.
- [ ] Invalid file size rejected by configured policy.
- [ ] Unauthorized file access denied.
- [ ] Upload failure can be retried.
- [ ] Replaced files retain history.

## Operations
- [ ] Lists use pagination.
- [ ] Search and filters return correct records.
- [ ] Dashboard counts match database.
- [ ] Application works on mobile and desktop.
- [ ] Backup and restore tested.

---

# 29. Master prompt for Google AI Studio — fresh application

Copy this into a **completely new Google AI Studio project**.

## MASTER BUILD PROMPT

You are a senior full-stack software architect, React/TypeScript engineer, Firebase engineer, database designer, UI/UX designer, application security engineer and QA lead.

Build a fresh College Student Database Management System (SDMS), a college semi-ERP, from a clean project. Do not continue or assume any previous generated code, previous architecture, previous role model or previous module implementation.

Use this specification as the source of truth. Preserve every source field, role, permission, status, category, semester count, upload restriction and workflow.

### A. Exact product and roles
Product: College Student Database Management System (Semi-ERP).  
Target scale: approximately 1,000 student accounts.

First-release roles:
1. Admin
2. Student

Do not add mandatory Super Admin, HOD, Faculty, Accounts, Parent or other roles in first release. Source mentions possible future role extensions (Super Admin, Department Staff and Accounts Staff); prepare a flexible permission foundation but expose only Admin and Student initially.

Admin has source administrative permissions. Student has access only to own records and permitted actions.

### B. Exact seven Student modules
Create these default modules in exact order:
1. Student Profile
2. Student Certificates
3. Attendance
4. Scholarship
5. Fee Payment
6. Marks Statement
7. On Duty Entry

Do not rename, reorder or remove these baseline modules. Optional modules may be added later through Admin configuration.

### C. Preserve exact source values
- UG = six semesters.
- PG = four semesters.
- Attendance statuses = Present, Absent, On Duty, Holiday.
- Submission statuses = Not Submitted, Pending, Approved, Rejected.
- Fee categories = Semester Fees, Examination Fees, Condonation Fees.
- Certificate categories = Sports, Cultural Events, Technical Events, Academic Achievements, Extracurricular Activities, Other Achievements.
- Upload policy = JPEG, 50 KB to 100 KB, configurable but not silently relaxed.
- Attendance = Admin editable; Student read-only.
- Target capacity = approximately 1,000 students.

### D. Preserve every input field

**Student Profile**
- Name
- Date of Birth
- UMIS Number
- Class
- Date of Admission
- Gender
- Nationality
- Religion
- Caste
- Blood Group
- Aadhaar Number
- Physical Disability
- Mail ID
- Contact Number
- Mother Tongue
- Identification Mark
- Address
- Hosteller or Day Scholar
- Father: Name, Occupation, Annual Income, Contact Number, Educational Qualification
- Mother: Name, Occupation, Annual Income, Contact Number, Educational Qualification
- Educational: Name of Course, Name of Institution, 10th Mark Statement upload, 12th Mark Statement upload

**Certificates**
- Certificate Category
- Name of Sport / Event
- Event Date
- Achievement / Position
- Certificate Upload

**Attendance summary**
- Opening Date
- Closing Date
- Total Working Days
- Present Days
- Absent Days
- OD Days
- Attendance Percentage

**Attendance table**
- S.No
- Date
- Day
- Description
- 1st Hour
- 2nd Hour
- 3rd Hour
- 4th Hour
- 5th Hour
- 6th Hour

**Scholarship**
- Scholarship Name
- Scholarship Category
- Scholarship Document Upload

**Fee**
- Fee Category
- Academic Year
- Semester where applicable
- Receipt/document
- Submission Date
- Verification Status
- Admin Remarks
- Reviewed By
- Reviewed At

**Marks**
- Candidate Name
- Degree
- Branch
- Date of Birth
- Register Number
- Semester Mark Statement
- Mark Statement Upload
- Submission Date
- Consolidated Mark Statement
- Provisional Mark Statement
- Degree Mark Sheet

**OD**
- Date
- Day
- Event Name
- Event Category
- Participation Certificate
- Certificate of Achievement
- Description

Do not omit any field.

### E. Admin Control Panel
Implement:
- Dashboard
- Students
- Document Verification
- Attendance
- Fee Management
- Marks Statements
- Certificates
- Scholarships
- On Duty
- Announcements
- Academic Setup
- Module & Field Settings
- Activity Logs
- System Settings

Admin dashboard cards:
- Total Students
- Active Student Accounts
- Inactive Student Accounts
- Documents Awaiting Review
- Rejected Submissions
- Pending Fee Receipts
- Pending Mark Statements
- Pending On Duty Submissions

All values must come from database data, never hardcoded production numbers.

### F. Student management
Admin can Add Student, Edit Student, View Student, Delete subject to audit/retention policy, Search Student, Generate Student Login Credentials/invite account, Reset Student Password using supported authentication flow, Activate/Deactivate Student Accounts.

Student list columns:
- Student Name
- Register Number
- UMIS Number
- Department
- Course
- Class
- Academic Year
- Account Status
- Profile Completion
- Action

Implement search, filters, sorting and pagination.

### G. Exact workflows
All student submissions begin Pending. Admin reviews and approves/rejects with remarks. Rejected items can be corrected and resubmitted. Preserve history. Notify Student after approval/rejection.

Student cannot approve own submission, change verification status, edit attendance, access another Student's record, access Admin pages/APIs, change role/account status, or change protected identity/academic/financial fields unless explicitly permitted.

### H. Fee boundaries
Implement receipt upload and verification only. Do not add online payment gateway or invent fee amounts/due dates. If no receipt exists, display PENDING RECEIPT.

### I. Attendance boundaries
Admin alone can create/update attendance. Student has read-only access. Build six hourly slots and exact source statuses. Do not invent attendance percentage formula. Ask for college formula before using it for eligibility.

### J. Technology
Use React, TypeScript, Firebase Authentication, Cloud Firestore, Firebase Storage, trusted Cloud Functions/server-side operations and Firebase Hosting or approved host. Never put Admin SDK secrets/service-account keys in browser code.

### K. Security
Enforce Admin/Student role assignment through trusted process, Student record ownership, Student file ownership, Admin-only attendance writes, Admin-only review operations, Admin-only configuration, private Storage, Firestore Rules, Storage Rules, input validation, audit logs, sensitive field restrictions and server timestamps.

Never rely only on frontend hidden menus/buttons.

### L. Dynamic configuration
Admin can manage optional modules, profile fields, certificate categories, document categories, semester sections, fee categories and scholarship categories. Keep seven baseline modules. Use stable internal keys. Preserve historical data when categories are deactivated or configuration changes.

### M. Development process
Work phase by phase. Do not dump the whole application at once.

At the beginning of each phase:
1. Inspect current project files.
2. Identify files to create/modify.
3. Explain implementation plan.
4. Reuse working components.
5. Avoid duplicate code/Firebase initialization.

After each phase:
1. Run build/type checks.
2. Fix errors.
3. Test affected workflows.
4. Report completed features.
5. Report remaining gaps.
6. Do not claim persistence/security is complete until tested.

If a college value is missing, create a clearly labelled placeholder and ask for the real value. Never fabricate it.

### N. First task — Phase 1 only
Start with a completely new project.

Create:
- React + TypeScript foundation.
- Responsive Admin layout.
- Responsive Student layout.
- Admin and Student login entry.
- Admin navigation for all source destinations.
- Student dashboard with seven exact baseline modules.
- Placeholder routes for all modules.
- Reusable cards, buttons, forms, tables, status labels, dialogs and feedback.
- Design system based on source visual direction.
- Clearly labelled demo data only.

Do not claim Firebase authentication or database persistence is working until implemented and tested.

At the end, report files created, how to run the project, pages implemented, placeholder pages, configuration required and next phase.

---

# 30. Phase-by-phase Google AI Studio prompts

Use one at a time in the new project.

## Prompt 2 — Authentication and two-role security
Continue the fresh SDMS project. Do not rebuild UI. Implement Firebase Authentication for Admin and Student only. Create secure role mapping linked to authenticated UID. Admin assignment must use trusted provisioning. Implement protected routes and disabled account checks. Write Firestore and Storage Security Rules for Admin access and Student ownership. Student must never access another student's data or files. Add Emulator tests. Do not create extra mandatory roles.

## Prompt 3 — Academic setup and student master
Implement academic years, departments, programmes, branches, batches and classes. Support multiple batches. Configure UG six semesters and PG four semesters. Build Student CRUD, search, filters, sorting and pagination. Build account linking, activation/deactivation and unique register number validation through trusted backend. Preserve all Student list columns in this specification.

## Prompt 4 — Complete Student Profile
Implement every personal, family and educational field listed in this specification. Do not omit or rename fields. Implement Admin editing and configurable Student editing. Add profile completion. Protect sensitive fields and mask Aadhaar in ordinary views. Add 10th and 12th mark statement upload, student photo upload and private storage. Apply source JPEG 50–100 KB policy as configurable pending college confirmation.

## Prompt 5 — Certificates and shared document verification
Implement Certificate Category, Name of Sport/Event, Event Date, Achievement/Position and Certificate Upload. Add exact default categories. Implement Admin verification queue, approve/reject, remarks, notification, resubmission and review history. Keep document access private.

## Prompt 6 — Scholarship
Implement Scholarship Name, Scholarship Category and Scholarship Document Upload. Admin configures scholarship names/categories. Student submits and views status. Admin reviews where verification is required. Do not invent schemes or eligibility.

## Prompt 7 — Fee Payment
Implement Semester Fees, Examination Fees and Condonation Fees. Generate six UG and four PG semester sections. Keep separate receipt records for applicable fee items. Display PENDING RECEIPT when no receipt exists. Implement Admin receipt verification, rejection remarks, resubmission and history. Do not add a payment gateway or invented amounts/due dates.

## Prompt 8 — Marks Statement
Implement Candidate Name, Degree, Branch, Date of Birth and Register Number. Generate six UG or four PG semester sections. Each section has Semester Mark Statement, Mark Statement Upload and Submission Date. Add Consolidated Mark Statement, Provisional Mark Statement and Degree Mark Sheet. Implement Admin verification and history.

## Prompt 9 — On Duty Entry
Implement Date, Day, Event Name, Event Category, Participation Certificate, Certificate of Achievement and Description. Student submits. Admin reviews, approves/rejects and adds remarks. Keep history and notifications. Do not automatically update attendance from OD.

## Prompt 10 — Attendance
Implement Admin-only attendance entry/edit. Preserve Opening Date, Closing Date, Total Working Days, Present Days, Absent Days, OD Days and Attendance Percentage. Table must include S.No, Date, Day, Description and six hourly columns. Statuses exactly Present, Absent, On Duty, Holiday. Student sees own read-only history and latest three days on homepage. Prevent duplicates and log edits. Ask college for percentage formula before final calculation.

## Prompt 11 — Dashboards, notifications and announcements
Implement Admin dashboard cards using real data. Implement Student dashboard with seven baseline modules in exact order, pending/rejected notifications, latest three days attendance, pending count and recent status. Implement Admin announcements with Title, Message, Audience, Publish Date, Expiry Date and Active/Inactive status. Use in-app notifications.

## Prompt 12 — Dynamic configuration
Implement optional modules, profile fields, certificate categories, document categories, semester sections, fee categories and scholarship categories. Configurable field properties: label, key, type, required, visibility, edit permission, validation, order and active status. Preserve seven baseline modules. Prevent configuration changes from corrupting historical records.

## Prompt 13 — Search, reports and activity logs
Implement Admin search and filters using source fields. Add reports for students, account status, profile completion, documents, attendance, fees, marks, scholarships, certificates, OD and Admin activity. Use server-side pagination and indexed queries.

## Prompt 14 — Security and final QA
Test Admin/Student login, role protection, cross-student access, file access, sensitive field visibility, attendance write protection, approval permissions, upload type/size, resubmission history, semester rules, search, pagination, notifications and backup/restore. Fix critical issues. Provide final Firestore Rules, Storage Rules, indexes, deployment steps, environment variables, backup/restore procedure and Admin user guide. Do not claim production readiness if a critical test is incomplete.

---

# 31. Production release gate

College should approve production only after:
1. Admin and Student login work independently.
2. Student data is isolated by authenticated identity.
3. All seven default modules are present.
4. All required profile fields are available with approved visibility.
5. All certificate categories and fields are present.
6. Attendance is Admin-editable and Student read-only.
7. Scholarship submissions work.
8. Fee categories and UG/PG semester receipt sections work.
9. Marks statement semester sections and additional documents work.
10. On Duty submission and review work.
11. Admin can search/filter student records.
12. Admin can approve/reject documents with remarks.
13. Pending, approved and rejected notifications work.
14. Dynamic configuration works without corrupting records.
15. Upload validation and private file access work.
16. Sensitive fields are protected.
17. Activity logs are recorded.
18. Backup and restore have been tested.
19. Application works on mobile and desktop.
20. College-specific data and policies have been approved.

---

# 32. Decisions requiring college confirmation

Do not invent:
- College name and logo.
- Departments, courses, branches, classes and batches.
- Academic year format and dates.
- Real student records and verified register/UMIS numbers.
- Fee amounts and due dates.
- Scholarship names and categories.
- Approval authority for each document type.
- Whether JPEG 50–100 KB applies to every upload type.
- Whether Aadhaar is mandatory, optional, masked or excluded from general views.
- Attendance percentage formula and OD treatment.
- Whether notifications remain dashboard-only or add email/SMS/WhatsApp.
- Data retention rules.
- Backup frequency and recovery expectations.
- Whether online payment is required.

---

**End of Fresh SDMS Application Blueprint — Version 3.0**
