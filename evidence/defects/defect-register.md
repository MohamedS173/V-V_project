# Defect Register & Root Cause Analysis — Elshaboury Events

**Scope:** Genuine, reproducible code/system defects discovered during Static Analysis (Batch 1), Functional Testing (Batch 2), and Performance Testing (Batch 3).  
*Note: Requirement ambiguities (`REV-01`–`REV-13` in [requirements-review.md](../../docs/review/requirements-review.md)) are classified as **requirement issues**, not code defects. Environment SQL dialect differences (`ENV-01`) are classified separately below.*

---

## 1. Defect Register

| Defect ID | Req / Test Ref | Environment | Steps to Reproduce | Expected Result | Actual Result | Severity | Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| **DEF-01** | `FR-02`, `FR-05`, `FR-17`, `FR-31` / Locust L2 & L3 | Windows 11, Node `v22.23.2`, MariaDB `10.4.32`, `PORT=5056` | Run `python scripts/run_locust_suite.py` at 10 users (`L2`) and 30 users (`L3`) for `15s` against `127.0.0.1:5056`. | Aggregate `p95 <= 400ms` (L2) and `<= 800ms` (L3); `GET /api/wallet` `p95 <= 350ms`; throughput scales from L2 to L3. | L2 `p95 = 1633.3ms` (`GET /api/wallet = 860ms`); L3 `p95 = 9433.3ms`, throughput collapses `20.32 -> 4.67 req/s`. | **High** | **Open (Fix Proposed)** | [performance-report.md](../performance/performance-report.md), [summary.json](../performance/summary.json) |
| **DEF-02** | `FR-10`, `FR-12`, `FR-18`, `FR-22`, `FR-33` / ESLint `no-empty` | Static Analysis (`ESLint v10.17.0`) | Run `npm run lint` on `backend/`. | Caught errors in financial/booking DB rollback & audit paths are logged or rethrown for observability. | `26` empty `catch (_) {}` blocks silently swallow rollback/cleanup errors (e.g., `walletController.js:235,360,694`, `bookingController.js:401,576,867`, `eventVaultService.js:667`, `platformWalletService.js:185`, `adminController.js:249,872,1434,1742`). | **Medium** | **Open** | [eslint-refined.txt](../logs/eslint-refined.txt), [eslint-report.md](../../docs/static-analysis/eslint-report.md) |
| **DEF-03** | `FR-07`, `FR-08`, `FR-20` / ESLint `no-unused-vars` | Static Analysis (`ESLint v10.17.0`) | Run `npm run lint` on `backend/services/venueOwnerEscrowService.js` & `backend/controllers/eventController.js`. | Dead/unused financial parameters (`forceFullRefund`, `pendingPlatformFee`, `listingFee`, `calculateListingFee`) are either wired or removed. | `31` unused variables/imports remain in production files, risking incomplete financial logic or maintenance confusion. | **Low** | **Open** | [eslint-refined.txt](../logs/eslint-refined.txt) |

---

## 2. Environment Issues (Not Code Defects)
- **ENV-01 (`database/create-all-tables.sql:291` — `expires_at TIMESTAMP NOT NULL`):**
  - Fails on **MariaDB 10.4.32** (`ER_INVALID_DEFAULT`) when `explicit_defaults_for_timestamp=OFF`, because MariaDB disallows a second `TIMESTAMP NOT NULL` column without an explicit `DEFAULT`.
  - **MySQL 8.0** defaults `explicit_defaults_for_timestamp=ON`, so `create-all-tables.sql` is valid on the proposal's target engine (`mysql:8.0`, verified in CI). Handled locally in `scripts/db-reset.js` (`DATETIME NOT NULL` normalization). Classified as an **environment dialect issue**, not a code defect.

---

## 3. Root Cause Analysis (Serious Defects)

### DEF-01: Performance Degradation & Throughput Collapse Under 10–30 Concurrent Users
1. **Evidence:** Locust L3 Run 1 stats ([summary.json](../performance/summary.json)) show `/api/auth/login [init]` (`30` reqs, `p95 = 8500ms`) and `/api/Admin/auth/login [init]` (`18` reqs, `p95 = 9500ms`) consumed almost the entire `15s` window, leaving only `4` `GET /api/events` (`p95 = 3000ms`) and `3` `GET /api/wallet` (`p95 = 3000ms`). At L2, `GET /api/wallet` hit `p95 = 860ms` and `GET /api/Admin/reports/revenue` hit `520ms`.
2. **Root Causes (Code Inspection):**
   - **DB Pool Bottleneck (`backend/config/database.js:30`):** `connectionLimit: 10` is hardcoded, forcing `30` concurrent users (`3×` pool size) to queue for MySQL connections.
   - **CPU-Bound `bcrypt` Saturation (`accountController.js`, `adminController.js`):** `bcrypt.compare` runs on Node's 4-thread `libuv` pool; 60 concurrent startup logins saturate CPU/libuv threads.
3. **Proposed Fix (Awaiting Approval):** Increase `connectionLimit` in `backend/config/database.js` from `10` to `Number(process.env.DB_CONNECTION_LIMIT || 30)` (configurable, 1-line change) to eliminate DB pool queueing at 30 users, then re-run Locust L3 (3×) to measure the before/after impact.

### DEF-02: Silent Empty `catch` Blocks in Financial Rollback Paths
1. **Evidence:** `eslint-refined.txt` flags `26` `no-empty` warnings across `walletController.js`, `bookingController.js`, `eventVaultService.js`, `platformWalletService.js`, `adminController.js`, and `venueOwnerEscrowService.js`.
2. **Root Cause:** Defensive `try { await connection.rollback(); } catch (_) {}` blocks suppress rollback/audit failures without `console.error`, making production transaction failures invisible in logs.
3. **Proposed Resolution:** Replace empty `catch (_) {}` blocks in financial controllers/services with `console.error(...)` logging (deferred or applied if approved).
