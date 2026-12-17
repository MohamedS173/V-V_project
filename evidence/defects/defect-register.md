# Defect Register & Root Cause Analysis — Elshaboury Events

**Scope:** Genuine, reproducible code/system defects discovered during Static Analysis (Batch 1), Functional Testing (Batch 2), and Performance Testing (Batch 3).  
*Note: Requirement ambiguities (`REV-01`–`REV-14` in [requirements-review.md](../../docs/review/requirements-review.md)) are classified as **requirement issues**, not code defects. Environment SQL dialect differences (`ENV-01`) and non-failing static analysis warnings (`STAT-01`, `STAT-02`) are classified separately below.*

---

## 1. Defect Register

| Defect ID | Req / Test Ref | Environment | Steps to Reproduce | Expected Result | Actual Result | Severity | Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| **DEF-01** | `FR-02`, `FR-05`, `FR-17`, `FR-31` / Locust L2 & L3 | Windows 11, Node `v22.23.2`, MariaDB `10.4.32`, `PORT=5056` | Run `python scripts/run_locust_suite.py` at 10 users (`L2`) and 30 users (`L3`) for `15s` against `127.0.0.1:5056`. | Aggregate `p95 <= 400ms` (L2) and `<= 800ms` (L3); `GET /api/wallet` `p95 <= 350ms`; throughput scales from L2 to L3. | L2 `p95 = 1633.3ms` (`GET /api/wallet = 860ms`); L3 `p95 = 9433.3ms`, throughput collapses `20.32 -> 4.67 req/s`. | **High (Design Tradeoff / Workload Artifact)** | **Root Cause Verified (Awaiting Decision)** | [performance-report.md](../performance/performance-report.md), [v2_summary.json](../performance/v2_summary.json) |

*(Note: Zero functional defects were found in Batches 2–3 across all 55 automated Jest tests and 4 Cucumber BDD scenarios. Root cause evidence for `DEF-01`: `bcryptjs` pure-JS hashing (`10` rounds user = `110–156ms`, `12` rounds admin = `355ms` at 1 user) blocks the single Node.js thread during simultaneous `on_start` logins; L3 catalog+seat-map without login achieved `78.1 req/s` and `13.0ms` p95, proving `connectionLimit: 10` is not the bottleneck. Single-machine CPU contention also applies.)*

---

## 2. Baseline Discrepancy Found by CI (Not a Test-Found Defect)
- **CI-BASE-01 (`backend/services/venueOwnerEscrowService.js` — `booking` out of scope in `3ef20ee`):**
  - **How it was found:** GitHub Actions CI checked out commit `3ef20ee` and failed at ESLint with `6` `no-undef` errors (`'booking' is not defined` at lines `445, 453, 456, 459`, reproduced in [def02-ci-repro.txt](./def02-ci-repro.txt)).
  - **Explanation:** The committed baseline (`3ef20ee`) had a genuine `ReferenceError: booking is not defined` in `handleAdminEventRejectionRefund`, while the local working tree already contained an uncommitted fix (along with 14 other modified SUT files and 3 untracked files) from before Batch 1.
  - **Resolution:** Reclassified as a **baseline discrepancy found by CI** (not claimed as a defect discovered by our tests) and resolved by committing the pre-existing local SUT state in commit `4d31204`.

---

## 2. Static Analysis Findings Reclassified (Not Functional Defects)

| Static ID | Former Ref | ESLint Rule & Count | Classification & Rationale |
|---|---|---|---|
| **STAT-01** | Former `DEF-02` | `no-empty` (`33` warnings: `32` backend, `1` frontend) | **Static Finding / Accepted Risk (No Defect):** Inspection of all `33` occurrences in [eslint-refined.txt](../logs/eslint-refined.txt) shows `26` are `try { await connection.rollback(); } catch (_) {}` inside outer `catch (error)` blocks (best-effort connection cleanup before `connection.release()` so a secondary rollback failure on a closed socket does not mask the primary error or leak the pool connection; the primary financial error is still logged and returned as `500`/thrown). The remaining `7` (`adminController.js:276`, `venueController.js:53`, `eventController.js:1947`, `socketHandler.js:361,380`, `reserve-seat-flow.js:656`) are best-effort `JSON.parse` CSV fallbacks or Socket.IO typing indicators. No empty `catch` swallows a failed financial write. |
| **STAT-02** | Former `DEF-03` | `no-unused-vars` (`24` warnings in refined run) | **Static Finding (Code Hygiene, Not a Defect):** Dead imports and unused variables (e.g., `venueOwnerEscrowService.js:164,284,361`, `eventController.js:15-27`) with no reproducible runtime failure. |

---

## 3. Environment Issues (Not Code Defects)
- **ENV-01 (`database/create-all-tables.sql:291` — `expires_at TIMESTAMP NOT NULL`):**
  - Fails on **MariaDB 10.4.32** (`ER_INVALID_DEFAULT`) when `explicit_defaults_for_timestamp=OFF`, whereas **MySQL 8.0** defaults `explicit_defaults_for_timestamp=ON` and accepts the schema. Handled locally in `scripts/db-reset.js`. Classified as an **environment dialect issue**, not a code defect.
