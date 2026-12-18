# Elshaboury Events — CSC411 Software Verification & Validation Project

**System Under Test (SUT):** Elshaboury Events (AI Event Management & Ticket Booking Platform)  
**SUT Version:** `1.0.0`  
**Course:** CSC411 — Software Verification and Validation (Term Project: Testing a Real System End to End)

---

## 1. Team Members & Contributions
| Student Name | Student ID |
|---|---|
| **Mohamed Abdelaty** | `320230191` |
| **Mohamed Emad** | `320230165` |
| **Omar Mohamed** | `320230162` |

The three team members collaborated jointly across all phases of the project: planning and risk analysis, test design (black-box and white-box), test execution and review of results, defect and performance analysis, CI setup, and preparation for the defense.

> **Git Authorship Note:** All V&V commits were made from a single shared workstation under the Git author `Mohamed Emad` (with earlier SUT commits under `Elshaboury2005`). Git authorship therefore does not reflect individual contribution. Who explains each section during the defense is defined in [`docs/defense/team-split.md`](docs/defense/team-split.md).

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
