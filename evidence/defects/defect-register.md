# Defect Register & Root Cause Analysis — Elshaboury Events

**Scope:** Genuine, reproducible code/system defects discovered during Static Analysis (Batch 1), Functional Testing (Batch 2), and Performance Testing (Batch 3).  
*Note: Requirement ambiguities (`REV-01`–`REV-14` in [requirements-review.md](../../docs/review/requirements-review.md)) are classified as **requirement issues**, not code defects.*

---

## 1. Defect Register Summary
**Zero open test-found code defects remain.**
- **Functional & Integration Testing (`55` Jest tests + `4` Cucumber BDD scenarios):** `0` code defects found.
- **Static Analysis & CI (`CI-BASE-01`):** Exposed one pre-existing baseline discrepancy between the committed `3ef20ee` branch and the local working tree (`booking` out of scope in `venueOwnerEscrowService.js`), resolved by committing the pre-existing local SUT state (`4d31204`). Not claimed as a test-found defect.
- **Static Hygiene (`STAT-01`, `STAT-02`):** `33` `no-empty` (best-effort `rollback()` cleanup / fallbacks) and `24` `no-unused-vars` warnings — accepted risk / code hygiene, no runtime failure.
- **Performance (`PERF-01`, formerly `DEF-01`):** Reclassified as a **design tradeoff / test-workload artifact**, not a code defect (details below).

---

## 2. Performance Investigation (`PERF-01`, Formerly `DEF-01`)

| ID | Req / Test Ref | Classification | Root Cause Evidence | Decision |
|---|---|---|---|---|
| **PERF-01** | `FR-02`, `FR-05`, `FR-17`, `FR-31` / Locust L2 & L3 | **Design Tradeoff / Test-Workload Artifact (Not a Code Defect)** | 1. **Catalog/Seat-Map Isolation (`30` users, no login):** `78.1 req/s`, `p95 = 13.0ms`, `0.000%` errors — proves `connectionLimit: 10` in `backend/config/database.js` is **not** a bottleneck.<br>2. **Workload v2 (`login` once in `on_start`):** L2 `p95 = 2466.7ms`, L3 `p95 = 9800.0ms` because `bcryptjs` (pure-JS, `10` rounds user = `110–156ms`, `12` rounds admin = `355ms`) runs synchronously on the single Node.js event loop for all `30` users simultaneously inside a `15s` window on one shared machine. | **No production code change.** `connectionLimit: 10` left untouched; documented as a CPU-bound `bcryptjs` design tradeoff + `15s` burst workload artifact. |

---

## 3. Baseline Discrepancy Found by CI (Not a Test-Found Defect)
- **CI-BASE-01 (`backend/services/venueOwnerEscrowService.js` — `booking` out of scope in `3ef20ee`):**
  - GitHub Actions CI checked out `3ef20ee` and failed ESLint (`6` `no-undef` errors at lines `445, 453, 456, 459`, reproduced in [def02-ci-repro.txt](./def02-ci-repro.txt)). Resolved by committing the pre-existing local SUT state (`4d31204`).

---

## 4. Environment Issues (Not Code Defects)
- **ENV-01 (`database/create-all-tables.sql:291` — `expires_at TIMESTAMP NOT NULL`):**
  - Fails on **MariaDB 10.4.32** (`ER_INVALID_DEFAULT`) when `explicit_defaults_for_timestamp=OFF`, whereas **MySQL 8.0** accepts it. Handled locally in `scripts/db-reset.js`.
