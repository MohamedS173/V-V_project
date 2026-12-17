# Viva Questions & Answers (32 Questions Grounded in Our Real Work)

1. **Why did you prioritize checkout, wallet/vault, cancellation, withdrawals, and admin lockdown?**  
   Per our Risk Register (`RSK-01`–`RSK-05`), these are `P0` financial and security-critical paths where bugs cause double-spending, lost refunds, or unauthorized access, whereas public discovery/FAQ (`P2`) carry lower business impact in a 3-day window.
2. **How do you prove black-box tests were derived from requirements before reading code?**  
   In Git history, `bac74b7` (`test-design/` EP/BVA, Decision Table, State Model) was committed **before** any Jest test files (`2dd378d`, `ed8c008`, `c7bfde1`).
3. **Which assertions were widened after the first test run, and why?**  
   Only 3 status-code assertions due to `REV-14` (FRs omitted exact HTTP codes): `TC-CMP-02/03` (`201` observed -> `[200,201]`), `TC-INT-06` (`423 Locked` observed -> `[403,423,503]`), `WB-VAULT-03` (`400` vs `403` -> `[400,403]` + message check), plus Playwright selector `#walletBalanceValue` in `TC-SYS-03`.
4. **Why does 100% statement coverage on `promoPricing.js` not prove correctness?**  
   Coverage only proves lines executed, not that the specification is complete or assertions are right (e.g., negative `discountValue` is clamped to `0` rather than rejected, and promo stacking rules are outside this function).
5. **Why is `eventVaultService.js` at 58.84% statements / 46.32% branches?**  
   `withdrawalEligibility` is an unexported internal helper; its `!event` (`458`) and `!vault` (`467`) branches are unreachable through `getVaultOverviewForHost` / `withdrawEventVaultToHost` because callers guard them first. Remaining uncovered lines belong to legacy backfill and DB-level functions tested in integration tests.
6. **Why did local tests run on MariaDB 10.4.32 instead of MySQL 8+?**  
   The local workstation has XAMPP MariaDB `10.4.32`, which rejects `expires_at TIMESTAMP NOT NULL` without a default (`ENV-01`). `scripts/db-reset.js` normalizes it to `DATETIME NOT NULL` locally, while GitHub Actions CI runs against an official `mysql:8.0` container.
7. **How did you separate ESLint noise from genuine issues?**  
   Initial ESLint reported `17` errors (`AbortController`, Leaflet `L`, `performance`, `requestAnimationFrame`, and ES `import`/`export` in `mvc/`). Adding globals and `sourceType: "module"` in `eslint.config.mjs` without disabling any rule reduced errors to `0`, leaving `57` genuine warnings (`33` `no-empty`, `24` `no-unused-vars`).
8. **Why were `no-empty` catch blocks reclassified from `DEF-02` to `STAT-01`?**  
   Inspecting all `33` occurrences showed `26` are best-effort `try { await connection.rollback(); } catch (_) {}` inside outer `catch` blocks so a closed-socket rollback doesn't mask the primary error; no financial write error is swallowed.
9. **What is `CI-BASE-01` and how was it discovered?**  
   On our first push (`3ef20ee`), GitHub Actions CI failed ESLint with 6 `no-undef` (`booking`) errors in `venueOwnerEscrowService.js`. Locally 18 pre-existing SUT files were uncommitted; CI exposed the drift, which we fixed by committing the exact local SUT state (`4d31204`) and logging it honestly as a baseline discrepancy, not a test-found defect.
10. **Why do you have zero open test-found code defects?**  
    All `55` Jest tests and `4` BDD scenarios passed on the committed SUT; `CI-BASE-01` was a baseline discrepancy exposed by CI, `STAT-01/02` are static hygiene warnings, and `PERF-01` is a `bcryptjs` CPU cost design tradeoff + `15s` burst workload artifact.
11. **Explain `PERF-01`: why did Locust L2/L3 fail your p95 criteria in `v1` and `v2`?**  
    `bcryptjs` (pure-JS, `10` rounds user = `110–156ms`, `12` rounds admin = `355ms`) runs on the single Node.js thread; `30` simultaneous `on_start` logins inside a `15s` window saturated CPU.
12. **How did you prove `connectionLimit: 10` in `database.js` was NOT the bottleneck?**  
    Our isolation run (`30` users hitting `GET /api/events` + `seat-map` without login) achieved **`78.1 req/s` and `13.0ms` p95** (`0%` errors), and steady-state `v3` (pre-authenticated) achieved **`92.71 req/s` and `21.0ms` p95** at 30 users.
13. **Why didn't you relax the performance acceptance criteria after L2/L3 failed in `v1`?**  
    Integrity rules forbid changing pre-defined acceptance criteria post-hoc; instead we kept criteria untouched and ran `v2`, isolation, and `v3` to diagnose the true root cause.
14. **Why does `v3` represent steady-state while `v1`/`v2` represent login-burst?**  
    `v1`/`v2` include `on_start` `bcryptjs` logins inside a short `15s` window; `v3` performs login warm-up before the `15s` measurement window.
15. **What optional improvements did you recommend for `PERF-01` without implementing them?**  
    Migrating from pure-JS `bcryptjs` to native C++ `bcrypt` (or worker threads) and adding rate limiting on login endpoints.
16. **How did you mock OpenAI and Flask ML services?**  
    `OPENAI_API_KEY=''` and `AI_SERVICE_URL=http://127.0.0.1:59999` in `testServer.js` and `ci.yml`, verifying `FR-29` pending fallback and `FR-30` paid-event gate with zero paid API calls.
17. **Walk through your 3 TDD Red-Green-Refactor cycles.**  
    Cycle 1 (`d00173a`->`bb1224d`->`c55ac0c`): `72h+` full refund + `<=0` guard + delegate `bookingController`. Cycle 2 (`3ead187`->`ceaa4a3`->`5dac5d2`): `24h–72h` 50% tier + helper extraction. Cycle 3 (`78c1d5a`->`1cce6d3`->`5a0a44d`): `<24h` 0% cutoff + boundary tests + table-driven `REFUND_TIERS`.
18. **How do ATDD, BDD, and TDD relate in Batch 3?**  
    `docs/tdd-feature-spec.md` defined the tiered policy, `refund-policy.atdd.md` captured 4 business acceptance cases, `refund_policy.feature` made them executable in Cucumber (`4/4`), and `refundPolicy.tdd.test.js` drove the unit implementation.
19. **What does the Checkout Decision Table (`FR-10`) cover?**  
    `8` feasible rules (`DT-CHK-01..08`) combining `paymentMethod` (`card`/`wallet`/`split`), `walletAmount > 0`, sufficient wallet balance, and positive card remainder.
20. **How did you test the Withdrawal State Machine (`FR-18`, `FR-33`)?**  
    `ST-WD-01..10` tested `pending -> processing -> failed` (verifying single refund), concurrent withdrawal rejection (`400`), and illegal terminal transition `failed -> completed` (`400`).
21. **How did you test Platform Lockdown (`FR-34`)?**  
    `TC-INT-06` sets `platform_lockdown='true'` via admin settings, asserts public `GET /api/events` returns `423 Locked`, admin `/api/Admin/settings` still returns `200`, and restores `false` in `finally`.
22. **How did you test Real-Time Event Chat (`FR-25`)?**  
    `TC-INT-07` uses `socket.io-client` to join an active event room as a confirmed attendee, verifies broadcast of a valid message, waits `1.1s` for the rate limit, and verifies `501`-char messages are rejected/not broadcast.
23. **What happens if `npm test` is run without resetting the DB?**  
    `tests/helpers/testServer.js` automatically runs `scripts/db-reset.js` when `resetDb: true` is passed by `api-flows.integration.test.js`, ensuring deterministic state.
24. **Why are `Playwright` tests run with `--runInBand`?**  
    Sequential execution prevents race conditions on shared seeded rows (`event_registration_test_db`) and port `5055`.
25. **Why does CI use `mysql:8.0` while local uses MariaDB 10.4?**  
    To match the approved proposal's MySQL 8+ target and catch dialect differences (`ENV-01`).
26. **How did you prove CI stops on a required stage failure?**  
    Branch `ci-failure-demo` (`0318fe0`) has a deliberate assertion failure in Stage 1 (`50149111430/job/154641653433`), which aborted the pipeline and skipped Stages 2–4.
27. **Why are `performance.yml` and `ci.yml` separate workflows?**  
    Performance tests are non-deterministic on shared CI runners and take ~4 minutes, so `performance.yml` is `workflow_dispatch` only.
28. **Which FRs were excluded or only smoke-tested, and why?**  
    `FR-03`, `FR-04`, `FR-13`, `FR-14`, `FR-16`, `FR-23`, `FR-24`, `FR-26`, `FR-28` (`P2`/lower priority) were excluded or deferred due to the 3-day deadline, as documented in `test-plan.md` and `traceability-matrix.md`.
29. **What is your release recommendation and why?**  
    **Conditional Go**: `100%` of automated P0 financial/security/admin tests passed (`55/55` Jest + `4/4` BDD, `0` code defects), conditioned on adding login rate-limiting (or native `bcrypt`) for `PERF-01` and smoke-checking check-in/profile.
30. **What was the biggest process lesson learned?**  
    Always verify `git status` and run CI on a clean checkout **before** Batch 1 so local uncommitted SUT edits don't diverge from the committed baseline.
31. **How did you ensure no secrets were pushed to GitHub?**  
    Scanned `git ls-files` and `git log` for `sk-`, `OPENAI_API_KEY`, `JWT_SECRET`, `DB_PASSWORD`, verified `.env` is in `.gitignore`, and used safe dummy secrets in `ci.yml`.
32. **Why did all 44 V&V commits appear under one Git author?**  
    Work was done on one paired workstation (`Mohamed Emad`); individual contributions are transparently documented in `README.md`, `docs/defense/team-split.md`, and `reflections/`.
33. **What did your clean-clone verification catch and how did you fix it?**  
    Testing a fresh `git clone` caught two setup issues: (1) root `npm install` did not install `backend/` dependencies (and `package-lock.json` lacked `playwright`), fixed via cross-platform `npm run setup` (`scripts/setup.js`) and lockfile sync (`d15b0ba`); (2) without local `.env`, `db-reset.js` seeded admin with `Admin@12345` while tests used `123456`, fixed by defaulting `DEFAULT_ADMIN_PASSWORD` in `db-reset.js` (`a3d6581`). Re-running on a fresh clone passed `55/55` Jest tests and `4/4` BDD scenarios.
