# Individual Reflection — Omar Mohamed (`320230162`)

> **NOTE:** Any remaining `[STUDENT: ...]` field must be completed by the student before final submission.

## 1. Project Context (Verified Facts)
- **System Under Test:** Elshaboury Events (`1.0.0`), verified against `FR-01`–`FR-34` with risk-based prioritization on checkout, wallet/vault, cancellation/refunds, card withdrawals, and admin lockdown.
- **Tooling & Results:** ESLint (`0` errors, `57` warnings), Jest + Supertest + `socket.io-client` + Playwright (`6` suites, `55/55` tests passing), Cucumber BDD (`4/4` scenarios, `24/24` steps), `3` TDD Red–Green–Refactor cycles on `backend/utils/refundPolicy.js`, white-box coverage on `promoPricing.js` (`100%` stmts / `91.17%` branch) and `eventVaultService.js` (`58.84%` stmts / `46.32%` branch), Locust performance (`v1`/`v2`/`v3` + isolation diagnosing `PERF-01`), GitHub Actions CI (`mysql:8.0`), and clean-clone verification (`npm run setup` + `db:reset`).

## 2. My Personal Contribution
- I worked with my team on the test plan, the risk register (13 risks), and the review of the 34 functional requirements, which produced 14 findings. I also helped analyze the ESLint results (0 errors, 57 warnings).
- `[STUDENT: Note your assigned defense presentation sections from docs/defense/team-split.md.]`

## 3. Challenges Faced
- The hardest problem was the first failed CI run. ESLint reported an undefined variable in the committed code, while our local copy had an uncommitted fix. This taught us that our evidence must come from the committed repository.

## 4. Lessons Learned
- I learned that test evidence is only reliable if it can be reproduced from a clean clone, and that undocumented local setup can hide problems.
