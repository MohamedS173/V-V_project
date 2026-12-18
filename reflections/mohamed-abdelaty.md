# Individual Reflection — Mohamed Abdelaty (`320230191`)

> **STUDENT ACTION REQUIRED:** This template contains verified project facts and `[STUDENT: ...]` fill-in fields. **You must complete every `[STUDENT: ...]` field and rewrite this reflection in your own words before final submission.**

## 1. Project Context (Verified Facts)
- **System Under Test:** Elshaboury Events (`1.0.0`), verified against `FR-01`–`FR-34` with risk-based prioritization on checkout, wallet/vault, cancellation/refunds, card withdrawals, and admin lockdown.
- **Tooling & Results:** ESLint (`0` errors, `57` warnings), Jest + Supertest + `socket.io-client` + Playwright (`6` suites, `55/55` tests passing), Cucumber BDD (`4/4` scenarios, `24/24` steps), `3` TDD Red–Green–Refactor cycles on `backend/utils/refundPolicy.js`, white-box coverage on `promoPricing.js` (`100%` stmts / `91.17%` branch) and `eventVaultService.js` (`58.84%` stmts / `46.32%` branch), Locust performance (`v1`/`v2`/`v3` + isolation diagnosing `PERF-01`), GitHub Actions CI (`mysql:8.0`), and clean-clone verification (`npm run setup` + `db:reset`).

## 2. My Personal Contribution
- `[STUDENT: Describe in 2–4 sentences the parts of the project you personally worked on or led (e.g., planning, test design, test implementation, review, CI, or defense preparation).]`
- `[STUDENT: Note your assigned defense presentation sections from docs/defense/team-split.md.]`

## 3. Challenges Faced
- `[STUDENT: Describe 1–2 concrete technical or process challenges you personally encountered (for example: unexported helpers in white-box testing, unspecified HTTP status codes in FRs, CI-BASE-01 uncommitted SUT drift, PERF-01 bcryptjs diagnosis, or clean-clone setup issues) and how they were resolved.]`

## 4. Lessons Learned
- `[STUDENT: State 1–2 key lessons you learned from this V&V project in your own words.]`
