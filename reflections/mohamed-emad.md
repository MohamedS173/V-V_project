# Individual Reflection — Mohamed Emad (`320230165`)


## 1. Project Context (Verified Facts)
- **System Under Test:** Elshaboury Events (`1.0.0`), verified against `FR-01`–`FR-34` with risk-based prioritization on checkout, wallet/vault, cancellation/refunds, card withdrawals, and admin lockdown.
- **Tooling & Results:** ESLint (`0` errors, `57` warnings), Jest + Supertest + `socket.io-client` + Playwright (`6` suites, `55/55` tests passing), Cucumber BDD (`4/4` scenarios, `24/24` steps), `3` TDD Red–Green–Refactor cycles on `backend/utils/refundPolicy.js`, white-box coverage on `promoPricing.js` (`100%` stmts / `91.17%` branch) and `eventVaultService.js` (`58.84%` stmts / `46.32%` branch), Locust performance (`v1`/`v2`/`v3` + isolation diagnosing `PERF-01`), GitHub Actions CI (`mysql:8.0`), and clean-clone verification (`npm run setup` + `db:reset`).

## 2. My Personal Contribution
- I worked with my team on the Locust performance experiment (1, 10 and 30 users), the TDD cycles for the tiered refund policy, and the GitHub Actions pipeline with a controlled failing run.
- In the defense I will explain the Locust performance experiment and the PERF-01 analysis (v1, v2, v3), the TDD cycles for the tiered refund policy, and the GitHub Actions pipeline with the controlled failing run.

## 3. Challenges Faced
- The hardest problem was that the project passed on our machine but failed on a clean clone. We found that the backend dependencies were not installed by the root install, and that the admin default password differed between the database reset script and the tests.

## 4. Lessons Learned
- I learned that 100% coverage does not prove correctness, because tests can execute every line without checking the right business rules.
