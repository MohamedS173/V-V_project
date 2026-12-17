# Master Test Plan — Elshaboury Events (CSC411 Term Project)

**System Under Test (SUT):** Elshaboury Events (AI Event Management & Ticket Booking Platform)  
**Version:** `1.0.0` (repository baseline commit `77a0d3c` + local working tree)  
**Team Members:**
- Mohamed Abdelaty (`320230191`) — Test Lead, Checkout/Wallet/Vault & White-Box Testing
- Mohamed Emad (`320230165`) — API Integration, Static Analysis, Performance & CI/CD
- Omar Mohamed (`320230162`) — E2E System/Acceptance, Socket.IO Chat, TDD/BDD & Defect Tracking

**Timeline:** 3-day compressed execution window (Batches 1–4).

---

## 1. Objectives
1. Independently verify and validate **Elshaboury Events** against its 34 documented Functional Requirements (`FR-01`..`FR-34`) across 16 feature groups.
2. Prioritize testing depth on **high-risk financial, security, and state-machine modules** (checkout, wallet/vault, booking cancellation/refunds, card withdrawals, admin lockdown), while applying lighter smoke/regression coverage to lower-risk public/engagement features.
3. Apply black-box design techniques (EP, BVA, Decision Table, State Transition) before inspecting implementation logic, and white-box coverage analysis on `computePerTicketPromoTotals` (`promoPricing.js`) and `withdrawalEligibility` (`eventVaultService.js`).
4. Deliver an evidence-based Go/No-Go release recommendation backed by real execution logs, coverage reports, Locust performance measurements, and GitHub Actions CI runs.

---

## 2. Scope & Risk-Based Prioritization

### 2.1 In-Scope (All 16 Feature Groups, Risk-Prioritized)
| Priority Tier | Feature Groups (FRs) | Depth of Testing |
|---|---|---|
| **P0 — Critical (Deep Testing)** | 05. Multi-Tier Seat Reservation & Checkout (`FR-09`–`FR-10`), 06. Booking Cancellation & Wallet Refunds (`FR-11`–`FR-12`), 09. Digital Wallet & Card Withdrawals (`FR-17`–`FR-18`), 11. Organizer Event Vault & Analytics (`FR-21`–`FR-22`), 16. Admin Control Panel & Financial Oversight (`FR-31`–`FR-34`) | Full black-box design (EP/BVA/Decision Table/State Model), white-box coverage cycles, component + integration + system + acceptance + TDD/BDD (cancellation policy), performance testing. |
| **P1 — High (Targeted Functional + Integration)** | 01. Auth & Session (`FR-01`–`FR-02`), 04. Organizer Event Management (`FR-07`–`FR-08`), 07. Ticket Check-In (`FR-13`–`FR-14`), 08. Promo Codes & Waitlist (`FR-15`–`FR-16`), 10. Event Publishing Payments (`FR-19`–`FR-20`), 15. AI Feasibility & Marketing (`FR-29`–`FR-30` with test doubles) | API integration tests, white-box promo pricing tests, mocked AI service boundary tests. |
| **P2 — Standard (Smoke & Regression)** | 02. User Profile (`FR-03`–`FR-04`), 03. Public Discovery & Seat Maps (`FR-05`–`FR-06`), 12. Favorites, Reviews, Followers & Notifications (`FR-23`–`FR-24`), 13. Real-Time Event Chat (`FR-25`–`FR-26`), 14. Support, FAQs & Subscriptions (`FR-27`–`FR-28`) | BVA checks on bounded inputs (rating 1–5, support subject/message lengths), smoke API/Socket.IO/UI checks. |

### 2.2 Exclusions
- **Live paid external APIs:** Real OpenAI API calls and live Python Flask ML model training/inference are excluded; deterministic test doubles/mocks are used to test application integration boundaries (`FR-29`, `FR-30`).
- **Live payment gateways:** Real credit card processing is excluded; simulated card inputs are used.
- **Production database:** `event_registration_db` is never modified by tests; all tests target the isolated `event_registration_test_db` schema.
- **Load testing against external hosts:** Locust runs strictly against `http://127.0.0.1:5000`.

---

## 3. Test Environment & Tools

### 3.1 Runtime Environment
- **OS:** Windows 11 (local execution) & Ubuntu Latest (GitHub Actions CI with MySQL 8.0 service container)
- **Node.js:** `v22.23.2` / npm `10.9.8`
- **Database:** Local XAMPP MariaDB `10.4.32` (MySQL-compatible) on `127.0.0.1:3306`, isolated schema `event_registration_test_db` reset via `node scripts/db-reset.js`
- **Python:** `3.13.9` with `locust 2.47.0`

#### Environment Deviations
- **Local DB vs. Proposal:** The approved proposal specified **MySQL 8+**, whereas the local workstation runs **MariaDB 10.4.32 (XAMPP)**.
- **CI Alignment:** GitHub Actions CI will run against an official **`mysql:8.0`** service container (`ubuntu-latest`).
- **Why This Matters:**
  1. MariaDB 10.4 with `explicit_defaults_for_timestamp=OFF` rejects a second `TIMESTAMP NOT NULL` column without a default (`expires_at TIMESTAMP NOT NULL` in `database/create-all-tables.sql:291`), whereas MySQL 8.0 defaults `explicit_defaults_for_timestamp=ON`. `scripts/db-reset.js` normalizes that column to `DATETIME NOT NULL` so local resets succeed identically.
  2. Minor optimizer, `sql_mode`, and JSON/constraint differences can exist between MariaDB 10.4 and MySQL 8.0; running CI on `mysql:8.0` ensures parity with the proposal's target engine.
- **Uncommitted SUT Baseline Limitation & Lesson Learned:**
  - **Limitation:** Initial test evidence (Batches 1–3) was collected against a local working tree containing 18 pre-existing uncommitted SUT files (15 modified, 3 untracked).
  - **Discovery & Lesson Learned:** The GitHub Actions CI pipeline exposed this drift by failing ESLint on the older committed `venueOwnerEscrowService.js` (`CI-BASE-01`), proving why clean-checkout CI is essential. Resolved by committing the exact pre-existing SUT state in commit `4d31204`.

### 3.2 Tooling Stack (Aligned with Approved Proposal)
| Activity | Tool | Purpose |
|---|---|---|
| Static Analysis | `ESLint` | Source code linting (`backend/`, `frontend/js/`) |
| Component & White-Box | `Jest` | Unit/component isolation & statement/branch coverage |
| API Integration | `Supertest` + `Jest` | HTTP endpoint, DB transaction, and auth/middleware verification |
| Real-Time Chat | `socket.io-client` | WebSocket room join, rate-limit, lock, and message persistence |
| System & Acceptance | `Playwright` (headless) | End-to-end browser workflows |
| BDD / ATDD | `@cucumber/cucumber` | Executable Given-When-Then scenarios |
| Performance | `Locust` (headless) | Multi-level load testing (1 / 10 / 30 users) + CSV metrics |
| CI/CD | `GitHub Actions` | Automated install, lint, and test stages on push |

---

## 4. Responsibilities & Schedule (3-Day Plan)
| Batch | Day | Activities | Owner(s) |
|---|---|---|---|
| **Batch 1** | Day 1 AM | Environment setup, DB reset/seed script, Test Plan, Risk Register, Static Testing (FR review + ESLint) | All (Lead: M. Emad & M. Abdelaty) |
| **Batch 2** | Day 1 PM – Day 2 AM | Black-box design (EP, BVA, Decision Table, State Model), Component/Integration/System/Acceptance automation (`npm test`), White-box coverage cycle | M. Abdelaty, O. Mohamed |
| **Batch 3** | Day 2 PM | Locust performance experiment (1/10/30 users), TDD/ATDD/BDD cancellation-refund policy change (3+ Git cycles) | M. Emad, O. Mohamed |
| **Batch 4** | Day 3 | Defect register & root cause analysis + fixes/regression, GitHub Actions CI evidence (pass + controlled fail), Traceability, Completion Report, Defense Kit & Reflections | All |

---

## 5. Entry and Exit Criteria

### 5.1 Entry Criteria
- SUT backend starts cleanly and responds `200 OK` on `GET /api/health`.
- Isolated test schema `event_registration_test_db` resets and seeds deterministically via `node scripts/db-reset.js`.
- All 34 FRs reviewed and ambiguities documented before dynamic test execution.

### 5.2 Exit Criteria
- `npm test` executes the full functional suite with zero skipped/disabled assertions.
- Minimum counts met: ≥10 component, ≥5 integration, ≥5 system, ≥3 acceptance tests; ≥3 ATDD cases, ≥3 BDD scenarios, ≥3 TDD red-green-refactor commits.
- Initial and final statement/branch coverage captured for both white-box targets.
- Locust 3-level performance comparison completed with raw CSVs and chart.
- All genuine defects logged; up to 3 serious defects root-caused, fixed (if feasible), and regression-tested.
- GitHub Actions CI evidence captured (1 passing run + 1 controlled failing run).
- Final Completion Report with Go/No-Go recommendation signed off.
