# Live Defense Demo Script (~7 Minutes)

## Pre-Flight Check (Before Entering Room)
1. Ensure XAMPP MySQL/MariaDB is **running** on `127.0.0.1:3306`.
2. On a fresh clone, run `npm run setup` first (installs root + `backend/` dependencies via `npm ci`).
3. Open a PowerShell terminal in the repository root.

---

## Step-by-Step Commands

| Step | Duration | Exact Command | Expected Output |
|---|---|---|---|
| **1. Git History & Test-First Proof** | `1m` | `git log --oneline -n 20` | Shows `bac74b7` (black-box design) before tests, `d00173a..5a0a44d` (3 TDD Red->Green->Refactor cycles), and tags `batch-1`..`final-submission`. |
| **2. Isolated DB Reset & Seed** | `30s` | `npm run db:reset` | `[db-reset] Recreating isolated test schema: event_registration_test_db` ... `[db-reset] Done.` |
| **3. Static Analysis (ESLint)** | `30s` | `npm run lint` | `0 errors, 57 warnings` (`no-empty`, `no-unused-vars`), exit code `0`. |
| **4. Cucumber BDD Scenarios** | `30s` | `npm run test:bdd` | `4 scenarios (4 passed)`, `24 steps (24 passed)`. |
| **5. Full Functional Suite** | `1m` | `npm test` | `6 passed, 6 total` suites, `55 passed, 55 total` tests (Component, White-Box, TDD, Integration/Socket.IO, Playwright E2E, Acceptance). |
| **6. White-Box & Performance Evidence** | `1.5m` | Open `evidence/coverage-final/whitebox-coverage-report.md` and `evidence/performance/performance_comparison.png` | Shows `promoPricing.js` `100%/91.17%`, `eventVaultService.js` `58.84%/46.32%`, and Locust `v1` vs `v3` (`92.71 req/s`, `21ms` p95). |
| **7. GitHub Actions CI Evidence** | `1m` | Open `evidence/ci/ci-green-main.png` and `evidence/ci/ci-red-demo.png` | Shows green run `50147326987` (`mysql:8.0`) and controlled failing run `50149111430`. |

---

## Fallback Plan (If Live DB or Server Fails)
1. **If MySQL/MariaDB refuses to start:** Run `node node_modules/jest/bin/jest.js tests/component --runInBand` and `npm run test:bdd` (both run 100% in-memory with zero DB dependency) and `npm run lint`.
2. **If live network/GitHub is unavailable:** Present the committed raw logs (`evidence/logs/batch3-functional-suite.txt`, `evidence/logs/bdd-run.txt`, `evidence/logs/eslint-refined.txt`), Locust CSVs (`evidence/performance/`), and CI screenshots (`evidence/ci/`).
