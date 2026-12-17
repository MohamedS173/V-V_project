# Individual Reflection — Omar Mohamed (`320230162`)

> **DRAFT NOTICE:** This is a structured draft based on project artifacts and commits. **You must rewrite this in your own words before final submission.**

## 1. My Contributions
- **System & Acceptance Testing:** Implemented `5` Playwright E2E system tests (`tests/system/e2e.system.test.js`) and `3` end-to-end business acceptance tests (`tests/acceptance/uat.acceptance.test.js`, `c7bfde1`), plus Socket.IO real-time chat verification (`TC-INT-07`).
- **TDD / ATDD / BDD Feature Delivery:** Authored [tdd-feature-spec.md](../docs/tdd-feature-spec.md) (`3b052ee`), `4` ATDD cases (`9b38023`), `4` executable Cucumber BDD scenarios (`19a399e`), and `3` full Red → Green → Refactor Git cycles (`d00173a`..`5a0a44d`) implementing the tiered `72h/24h` cancellation refund policy in `backend/utils/refundPolicy.js`.
- **Defect & Completion Reporting:** Maintained [defect-register.md](../evidence/defects/defect-register.md) (`93e7f12`..`0c1f860`), [traceability-matrix.md](../test-design/traceability/traceability-matrix.md) (`e093bfc`), and [completion-report.md](../docs/completion-report.md) (`9837019`).

## 2. Challenges Faced
- **Playwright UI Timing & Selectors:** `TC-SYS-03` initially timed out waiting on `#walletBalanceNumber` because `wallet.js` overwrote `#walletBalanceValue` and redirected to `wallet-topup-payment.html`. Inspecting the DOM and updating the locator fixed the flakiness.
- **Honest Defect Classification:** Distinguishing real code defects from static hygiene (`STAT-01/02`), environment dialect (`ENV-01`), CI baseline drift (`CI-BASE-01`), and `bcryptjs` design tradeoffs (`PERF-01`) required disciplined evidence over defect inflation.

## 3. Lessons Learned
- Writing ATDD and BDD specs before coding keeps business rules unambiguous across `bookingController.js` and `refundPolicy.js`.
- Maintaining strict Git discipline (failing `test(red)` logs before `feat(green)` and `refactor`) makes verification auditable.
