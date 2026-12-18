# Individual Reflection — Mohamed Abdelaty (`320230191`)

## 1. Project Context (Verified Facts)
- **System Under Test:** Elshaboury Events (`1.0.0`), verified against `FR-01`–`FR-34` with risk-based prioritization on checkout, wallet/vault, cancellation/refunds, card withdrawals, and admin lockdown.
- **Tooling & Results:** ESLint (`0` errors, `57` warnings), Jest + Supertest + `socket.io-client` + Playwright (`6` suites, `55/55` tests passing), Cucumber BDD (`4/4` scenarios, `24/24` steps), `3` TDD Red–Green–Refactor cycles on `backend/utils/refundPolicy.js`, white-box coverage on `promoPricing.js` (`100%` stmts / `91.17%` branch) and `eventVaultService.js` (`58.84%` stmts / `46.32%` branch), Locust performance (`v1`/`v2`/`v3` + isolation diagnosing `PERF-01`), GitHub Actions CI (`mysql:8.0`), and clean-clone verification (`npm run setup` + `db:reset`).

## 2. My Personal Contribution
- I worked with my team on deriving black-box tests from the requirements using equivalence partitioning, boundary value analysis, a checkout decision table, and a withdrawal state model, and on automating them with Jest, Supertest and Playwright (55 tests).
- In the defense I will explain how we derived the black-box tests from the requirements (equivalence partitioning, boundary value analysis, the checkout decision table and the withdrawal state model) and how we automated them with Jest, Supertest and Playwright.

## 3. Challenges Faced
- The hardest problem was explaining why the performance criteria were missed at 10 and 30 users. We isolated the cause by running a catalog-only test and a steady-state workload, and showed that the slowdown came from bcryptjs hashing during the login burst, not from the database pool.

## 4. Lessons Learned
- I learned to report results honestly: we kept the performance criteria unchanged after they were missed, and we recorded that no code defects were found by our tests.
