# Project 300: Moonmoon Hostel Management System
Metropolitan University, Dept. of CSE. Course instructor: Abdul Wadud Shakib.

## 1. Problem and objectives
**Problem (offline to online):** Hostel work (seat/room info, meal planning, bills, complaints, visitor entry, notices) is done on paper and verbally, so records get lost and students wait for answers.

**Objectives**
1. Give students one portal for room info, mess planning, payments, complaints, visitor requests and notices.
2. Give the hostel manager one dashboard to manage students, meals, payments, requests, visitors, notices, rules and contracts.
3. Store data in a database with secure login (hashed passwords).
4. Reduce paperwork and response time.

## 2. Functional requirements
| Role | Features |
|---|---|
| Student | Register/login, overview, room and seat info, roommates, mess planner (skip meals), payments and receipts (pay due), complaints, room-change request, visitor requests, profile and emergency info, rules and contacts |
| Manager | Overview, student list, meal menu and skipped meals, payments, gate/room/complaint requests, visitor approval, notices, rules and contracts |
| System | Role-based login, password hashing, data saved in SQLite, offline fallback with localStorage |

**Languages:** JavaScript (JSX), HTML, CSS, SQL.
**Front-end framework:** React.js 19 (components, SPA) + Tailwind CSS + lucide-react icons.
**Back-end framework:** Express.js (Node.js) REST API, SQLite database (`sql.js`).
**IDE:** Visual Studio Code. **Platform:** Node.js 20.19+, Vite dev server. **Version control:** Git/GitHub.

## 3. Non-functional requirements
- **Documentation:** this file, README.md, code comments.
- **Time constraints:** see plan below.
- **Hardware:** any PC with 4 GB RAM, dual-core CPU, 500 MB free disk; modern browser (Chrome/Edge/Firefox). Phone-friendly responsive UI.
- **Team management:** 2 members (or 1). Member A: front-end (student portal, auth UI). Member B: back-end, database, manager dashboard. Both: testing and documentation. Work on separate Git branches, merge by pull request.
- **Security:** scrypt password hashing, signed tokens (24 h), input validation.
- **Usability/Performance:** responsive layout, pages load under 2 s locally.

| Week | Work |
|---|---|
| 1 | Topic, objectives, requirements |
| 2 | Use case, sequence diagrams, wireframes |
| 3-5 | Front-end (student + manager) |
| 6-7 | Back-end API + database |
| 8 | Testing, bug fixing, documentation, submission |

## 4. Use case diagram
```mermaid
flowchart LR
  S([Student]) --- U1(Register / Login)
  S --- U2(View room and seat)
  S --- U3(Plan / skip meals)
  S --- U4(Pay bills, view receipts)
  S --- U5(Submit complaint)
  S --- U6(Request room change)
  S --- U7(Request visitor entry)
  S --- U8(Edit profile and emergency info)
  M([Hostel Manager]) --- U1
  M --- U9(Manage students)
  M --- U10(Set meal menu)
  M --- U11(Verify payments)
  M --- U12(Handle complaints and room requests)
  M --- U13(Approve visitors)
  M --- U14(Post notices)
  M --- U15(Edit rules and contacts)
```

## 5. System sequence diagrams
**Login**
```mermaid
sequenceDiagram
  actor U as User
  participant UI as React UI
  participant API as Express API
  participant DB as SQLite
  U->>UI: Enter ID + password
  UI->>API: POST /api/auth/login
  API->>DB: Find user, verify scrypt hash
  DB-->>API: User record
  API-->>UI: Token + user
  UI->>API: GET /api/state
  API-->>UI: Hostel data
  UI-->>U: Open student or manager dashboard
```
**Submit complaint**
```mermaid
sequenceDiagram
  actor S as Student
  participant UI as React UI
  participant API as Express API
  participant DB as SQLite
  actor M as Manager
  S->>UI: Fill complaint form
  UI->>UI: Save complaint in shared data
  UI->>API: PUT /api/state
  API->>DB: Save data
  M->>UI: Open Requests
  UI-->>M: Show complaint, update status
```
**Skip meal / Pay bill** follow the same pattern: student action, data saved via `PUT /api/state`, manager sees it in Meals / Payments.

## 6. Wireframes
```
LOGIN                      STUDENT DASHBOARD                 MANAGER DASHBOARD
+------------------+       +------+---------------------+   +------+---------------------+
| Hostel name      |       |Logo  Name        [Logout]  |   |Logo  Manager     [Logout]  |
| [Student|Manager]|       +------+---------------------+   +------+---------------------+
| ID    [_______]  |       |Menu  | Greeting, date      |   |Menu  | Stats cards         |
| Pass  [_______]  |       |Over- | [Room][Meal][Dues]  |   |Over- | Students, dues,     |
| [ Log in ]       |       |view  | Notices | Complaints|   |view  | requests            |
| Create account   |       |Room  |                     |   |Stud. | Tables + action     |
+------------------+       |Mess  | Quick actions       |   |Meals | buttons             |
                           +------+---------------------+   +------+---------------------+
```
High-level prototype: the running React application (`npm start`).

## 7. Database (SQL)
`users(id, role, identifier, full_name, email, hostel_block, password_hash, created_at)`
`shared_state(id=1, data JSON text, updated_at)`: complaints, meals, notices, visitors, payments, rules, contacts.

## 8. Final submission and evaluation checklist
Source code (zip, without node_modules), this documentation, demo run, GitHub repository link.
