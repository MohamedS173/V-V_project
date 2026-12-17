# CI Execution Evidence

**Repository:** `https://github.com/MohamedS173/V-V_project`  
**Workflows:**
- Functional & Static CI (`.github/workflows/ci.yml`): runs on every `push` against a `mysql:8.0` service container (`ESLint` -> `db:reset` -> `Component & White-Box` -> `Integration & Socket.IO` -> `System & Acceptance` -> `Cucumber BDD`).
- Performance (`.github/workflows/performance.yml`): manual `workflow_dispatch` only.

---

## 1. Recorded GitHub Actions Runs

| Run Type | Branch / Commit | Run URL | Outcome & Details |
|---|---|---|---|
| **Passing Run (Required)** | `main` (`239081b`) | https://github.com/MohamedS173/V-V_project/actions/runs/50147326987 | **PASSED** — All stages green on `mysql:8.0`: `npm run install:all`, `npm run lint` (`0` errors), `npm run db:reset`, Component/White-Box, Integration/Socket.IO, Playwright System/Acceptance, and Cucumber BDD. |
| **Controlled Failing Run (Required)** | `ci-failure-demo` (`0318fe0`) | https://github.com/MohamedS173/V-V_project/actions/runs/50149111430/job/154641653433 | **FAILED (Expected)** — Stopped at `Stage 1 - Component & White-Box Tests` on `tests/component/ci-failure-demo.test.js` (`CONTROLLED FAILURE FOR CI EVIDENCE`); downstream stages (`Integration`, `System & Acceptance`, `Cucumber BDD`) did not run. |
| **Earlier Baseline Discovery Run** | `main` (`3ef20ee`) | *(Initial push before `4d31204`)* | **FAILED at ESLint** — Exposed `CI-BASE-01` (pre-existing uncommitted SUT changes locally vs. `booking` out-of-scope `ReferenceError` in committed `3ef20ee`). Not the controlled failure; resolved by committing the local SUT state (`4d31204`). |

---

## 2. Screenshots & Logs
- [ci-green-main.png](./ci-green-main.png) — **Present** (screenshot of passing run `50147326987`).
- [ci-red-demo.png](./ci-red-demo.png) — **Present** (screenshot of controlled failing job `154641653433`).
