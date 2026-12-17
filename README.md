# Elshaboury Events — CSC411 Software Verification & Validation Project

**System Under Test (SUT):** Elshaboury Events (AI Event Management & Ticket Booking Platform)  
**SUT Version:** `1.0.0`  
**Course:** CSC411 — Software Verification and Validation (Term Project: Testing a Real System End to End)

---

## 1. Team Members & Contributions
| Student Name | Student ID | Primary Responsibilities |
|---|---|---|
| **Mohamed Abdelaty** | `320230191` | Test Plan, Risk Register, Black-Box Design (Checkout/Wallet/Vault), White-Box Coverage, Component & Integration Tests |
| **Mohamed Emad** | `320230165` | Environment & DB Seed/Reset Automation, Static Analysis (ESLint + FR Review), Locust Performance Testing, GitHub Actions CI/CD |
| **Omar Mohamed** | `320230162` | System & Acceptance Tests (Playwright), Real-Time Chat (`socket.io-client`), TDD/ATDD/BDD Cancellation Policy, Defect Tracking & Completion Report |

> **Git Authorship Note:** All 44 V&V commits on `main` were pushed from a single paired workstation under the Git identity `Mohamed Emad` (with 8 earlier SUT commits under `Elshaboury2005`). Individual role splits and reflections document each member's contribution; *[Team: update this table if additional commits are pushed from separate Git accounts before final submission]*.

---

## 2. Dependencies & Prerequisites
- **Node.js:** `v22.x` (`v22.23.2` verified) & **npm** (`10.9.8` verified)
- **Database (MUST BE RUNNING):** MySQL 8+ or MariaDB 10.4+ (e.g., **XAMPP MySQL started**) listening on **`127.0.0.1:3306`**
- **Python:** `3.13.x` with `locust 2.47.0` (only for local performance tests)
- **Test/Lint Packages (root `devDependencies`):** `eslint`, `jest`, `supertest`, `socket.io-client`, `playwright`, `@cucumber/cucumber`

---

## 3. Clean-Clone Setup & Isolated Test Database

### 3.1 One-Command Dependency Setup (Root + Backend)
```bash
npm run setup
```
This runs `npm ci` at both the repository root (test/lint tools) and `backend/` (SUT runtime dependencies such as `uuid`, `mysql2`, `bcryptjs`), cross-platform and safe with `&` in Windows paths.

### 3.2 Configure Environment (Optional)
See [`.env.example`](.env.example) for safe test defaults (`DB_HOST=127.0.0.1`, `DB_USER=root`, `DB_PASSWORD=`, `DB_NAME=event_registration_test_db`). Tests automatically target the isolated schema `event_registration_test_db` (never `event_registration_db`).

### 3.3 Reset & Seed Isolated Test Database
Ensure MySQL/MariaDB is **running on port 3306**, then run:
```bash
npm run db:reset
```
This drops/recreates `event_registration_test_db`, applies `database/init.sql` and `database/create-all-tables.sql` (normalizing `expires_at TIMESTAMP NOT NULL` to `DATETIME NOT NULL` for MariaDB 10.4 compatibility), runs backend `setupDatabase`, `setupAdminDatabase`, and migrations, and seeds deterministic test users (`organizer@test.local`, `attendee@test.local`) and a sample approved event.

### 3.4 Start the SUT Locally
```powershell
$env:DB_HOST="127.0.0.1"; $env:DB_NAME="event_registration_test_db"; $env:PORT="5000"; npm start
```
Verify health endpoint: `GET http://127.0.0.1:5000/api/health` → `{"status":"OK","message":"Server is running"}`.

---

## 4. Verification Commands
- **Static Analysis (ESLint):** `npm run lint`
- **Functional Test Suite (One Command):** `npm test` (runs 6 Jest suites / 55 tests: component, white-box, TDD, integration, Playwright system, acceptance)
- **BDD Acceptance Scenarios (Cucumber):** `npm run test:bdd` (runs 4 scenarios / 24 steps)
- **Database Reset & Seed:** `npm run db:reset`

---

## 5. Repository Structure
- `docs/{plan,risks,requirements,architecture,review,static-analysis,defense}/` — Planning, risk, requirements, architecture, review, ESLint report, and defense kit
- `test-design/{ep-bva,decision-table,state-model,test-cases,traceability}/` — Black-box designs, test cases, and traceability matrix
- `tests/{component,integration,system,acceptance,bdd}/` — Automated test suites
- `evidence/{logs,coverage-initial,coverage-final,performance,defects}/` — Real execution logs, coverage reports, Locust CSVs, and defect evidence
- `.github/workflows/` — CI pipeline configuration
- `reflections/` — Individual student reflections
