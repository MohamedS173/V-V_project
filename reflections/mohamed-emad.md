# Individual Reflection — Mohamed Emad (`320230165`)

> **DRAFT NOTICE:** This is a structured draft based on project artifacts and commits. **You must rewrite this in your own words before final submission.**

## 1. My Contributions
- **Test Environment & DB Automation:** Built `scripts/db-reset.js` (`3994b15`) to isolate all tests on `event_registration_test_db` and handle the MariaDB `10.4.32` `expires_at` dialect difference (`ENV-01`).
- **Static Analysis & FR Review:** Configured `eslint.config.mjs` (`1587860`) eliminating `17` config-noise errors without disabling any rule, leaving `57` genuine warnings (`STAT-01`, `STAT-02`), and documented `REV-01`–`REV-14` in [requirements-review.md](../docs/review/requirements-review.md).
- **Performance & CI/CD:** Defined pre-execution criteria ([performance-criteria.md](../docs/performance-criteria.md)), ran Locust `v1`, `v2`, catalog-only isolation, and steady-state `v3` (`7215931`, `5cc9be2`, `86d491b`), and built the staged `mysql:8.0` GitHub Actions workflows (`.github/workflows/ci.yml`, `performance.yml`, `8c3fc5c`).

## 2. Challenges Faced
- **CI Baseline Discrepancy (`CI-BASE-01`):** Our first CI push (`3ef20ee`) failed ESLint on `venueOwnerEscrowService.js` because 18 pre-existing SUT files were uncommitted locally. Committing them (`4d31204`) brought CI to green (`50147326987`).
- **Diagnosing `PERF-01`:** `v1` and `v2` failed L2/L3 p95 targets; isolating catalog/seat-map (`13ms` p95 at 30 users) and `v3` steady-state (`92.71 req/s`, `21ms` p95) proved `bcryptjs` login bursts—not `connectionLimit: 10`—caused the bottleneck.

## 3. Lessons Learned
- Clean-checkout CI is indispensable for catching local working-tree drift.
- Never relax performance acceptance criteria after seeing bad numbers; instead isolate variables one at a time (`v1` -> isolation -> `v2` -> `v3`) to find the true root cause.
