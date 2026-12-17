# Test Completion Report — Elshaboury Events (CSC411)

**System Under Test:** Elshaboury Events (`1.0.0`, baseline `4d31204`)  
**Test Period:** 3-day term project execution (Batches 1–4)  
**Test Team:** Mohamed Abdelaty (`320230191`), Mohamed Emad (`320230165`), Omar Mohamed (`320230162`)

---

## 1. Execution Summary (Real Observed Numbers)

| Test Suite / Activity | Command | Result | Evidence |
|---|---|---|---|
| **Static Requirements Review** | Manual inspection | `34` FRs reviewed; `14` review findings (`REV-01`–`REV-14`) documented | [requirements-review.md](./review/requirements-review.md) |
| **Static Code Analysis** | `npm run lint` | `0` errors, `57` warnings (`33` `no-empty`, `24` `no-unused-vars`) | [eslint-refined.txt](../evidence/logs/eslint-refined.txt) |
| **Functional Suite (Jest)** | `npm test` | **6/6 suites, 55/55 tests passed** (`22` component black-box, `13` white-box, `5` TDD, `7` integration/Socket.IO, `5` Playwright system, `3` acceptance) | [batch3-functional-suite.txt](../evidence/logs/batch3-functional-suite.txt) |
| **BDD Acceptance (Cucumber)** | `npm run test:bdd` | **4/4 scenarios, 24/24 steps passed** (`0` skipped) | [bdd-run.txt](../evidence/logs/bdd-run.txt) |
| **TDD Git History** | `git log` | **3 complete red → green → refactor cycles** on `refundPolicy.js` | `d00173a`..`5a0a44d` |
| **CI Pipeline (GitHub Actions)** | Push to `main` / `ci-failure-demo` | Passing run (`50147326987`) + Controlled failure (`50149111430/job/154641653433`) on `mysql:8.0` | [evidence/ci/README.md](../evidence/ci/README.md) |

---

## 2. White-Box Coverage Summary (Initial vs. Final)

| Target Module | Initial Stmts | Final Stmts | Initial Branch | Final Branch | Report |
|---|---|---|---|---|---|
| `backend/utils/promoPricing.js` (`computePerTicketPromoTotals`) | `88.00%` | **`100.00%`** | `44.11%` | **`91.17%`** | [whitebox-coverage-report.md](../evidence/coverage-final/whitebox-coverage-report.md) |
| `backend/services/eventVaultService.js` (`withdrawalEligibility`) | `41.15%` | **`58.84%`** | `32.03%` | **`46.32%`** | [whitebox-coverage-report.md](../evidence/coverage-final/whitebox-coverage-report.md) |
| **Combined** | `45.81%` | **`62.94%`** | `33.58%` | **`52.07%`** | — |

---

## 3. Performance Summary (Locust, Local, 3 Runs/Level × 15s)

| Workload | L1 (1 user) | L2 (10 users) | L3 (30 users) | Error Rate | Verdict & Classification |
|---|---|---|---|---|---|
| **v1 (login in `on_start` + `@task`)** | `3.23 req/s`, `130ms` p95 | `20.32 req/s`, `1633.3ms` p95 | `4.67 req/s`, `9433.3ms` p95 | `0.000%` | L1 met; L2/L3 p95 missed due to `bcryptjs` login burst (`PERF-01`) |
| **v2 (login once in `on_start`)** | `3.49 req/s`, `24.3ms` p95 | `19.58 req/s`, `2466.7ms` p95 | `2.82 req/s`, `9800.0ms` p95 | `0.000%` | Confirms `on_start` `bcryptjs` burst dominates `15s` window |
| **Isolation (L3 catalog+seat-map, no login)** | — | — | **`78.1 req/s`, `13.0ms` p95** | `0.000%` | Proves `connectionLimit: 10` is **not** a bottleneck |
| **v3 (steady-state, pre-authenticated)** | `3.63 req/s`, `27.7ms` p95 | **`33.21 req/s`, `17.3ms` p95** | **`92.71 req/s`, `21.0ms` p95** | `0.000%` | Linear scaling; all steady-state criteria met |

- **PERF-01 Classification:** Design tradeoff (`bcryptjs` pure-JS `10/12` rounds blocking the single event loop) + `15s` burst workload artifact on a shared single machine, **not** a code defect. Acceptance criteria in [performance-criteria.md](./performance-criteria.md) were not altered.

---

## 4. Defects, Open Risks & Limitations

### 4.1 Honest Defect Statement
**Zero open test-found code defects remain.**
- All `55` Jest tests and `4` Cucumber BDD scenarios passed.
- `CI-BASE-01` (`booking` out of scope in `3ef20ee`) was a **baseline discrepancy exposed by CI** because 18 pre-existing SUT files were uncommitted locally; resolved by committing `4d31204`.
- `STAT-01` (`33` `no-empty`) and `STAT-02` (`24` `no-unused-vars`) are static hygiene/accepted-risk findings.
- `PERF-01` is a `bcryptjs` CPU-bound design tradeoff + `15s` burst workload artifact.

### 4.2 Limitations
1. **Local DB Dialect (`ENV-01`):** Local workstation runs **MariaDB 10.4.32** (XAMPP) instead of **MySQL 8+**, requiring `DATETIME NOT NULL` normalization for `expires_at` in `scripts/db-reset.js`. Mitigated by running CI on `mysql:8.0`.
2. **Performance Environment:** Locust, Node.js, and MariaDB shared one workstation, and runs were `15s` each (excluded in-flight requests at `t=15s`).
3. **Mocked AI & Simulated Payments:** OpenAI and Flask ML calls were mocked/isolated (`AI_SERVICE_URL=http://127.0.0.1:59999`), and card payments used simulated inputs.
4. **Uncommitted-SUT Lesson:** Initial evidence was collected against an uncommitted local SUT state until CI caught `CI-BASE-01`.
5. **Clean-Clone Verification & Lesson Learned:** A clean-clone check initially failed because (a) `npm install` at root did not install `backend/` dependencies (`uuid`, `mysql2`), (b) `package-lock.json` was out of sync with `playwright`, and (c) `scripts/db-reset.js` lacked `DEFAULT_ADMIN_PASSWORD` fallback when `.env` is absent. Fixed via `npm run setup` (`scripts/setup.js`), `.env.example`, lockfile sync (`d15b0ba`), and `db-reset.js` defaults (`a3d6581`); verified on a real fresh clone with `55/55` Jest tests and `4/4` BDD scenarios passing.
6. **Risk-Prioritized Coverage Gaps:** Lower-risk `FR-03`, `FR-04`, `FR-13`, `FR-14`, `FR-16`, `FR-23`, `FR-24`, `FR-26`, `FR-28` were not automated within the 3-day window.

### 4.3 Open Risks
- **Login-Burst CPU Saturation (`PERF-01` / `RSK-12`):** Concurrent `bcryptjs` logins saturate the Node.js event loop; mitigated operationally by recommending native `bcrypt` and login rate-limiting post-release.
- **Unverified Low-Risk Modules:** Profile editing, check-in, waitlist FIFO, and lifecycle cron jobs rely on manual/smoke confidence rather than full automation.

---

## 5. Release Recommendation: **CONDITIONAL GO**
- **Justification:** All **P0 critical financial, security, and state-machine workflows** (multi-tier checkout atomicity, tiered cancellation/refunds, card withdrawals, vault eligibility, admin lockdown, and `mysql:8.0` CI) passed `100%` (`55/55` Jest + `4/4` BDD, `0` errors) with **zero open code defects** and linear steady-state scaling (`92.71 req/s`, `21ms` p95 at 30 users).
- **Conditions for Production:** (1) Deploy behind a login rate limiter (or migrate `bcryptjs` to native `bcrypt`) to mitigate `PERF-01`, and (2) complete smoke checks on `FR-13/14` (check-in) and `FR-03/04` (profile) before broad rollout.

---

## 6. Retrospective
- **What Went Well:** Black-box designs derived before code inspection prevented bias; `db-reset.js` made integration/E2E runs deterministic; GitHub Actions CI caught `CI-BASE-01` immediately; workload `v3` + isolation cleanly separated `bcryptjs` burst cost from steady-state API performance.
- **What Could Be Improved:** Commit or verify clean `git status` of the SUT baseline **before** Batch 1; verify clean-clone setup (`npm run setup` covering both root and `backend/` + lockfile sync) early rather than assuming local `node_modules` state; use `60s+` steady-state Locust runs alongside warm-up from the start; distribute Git commits across all 3 team members' Git identities.
