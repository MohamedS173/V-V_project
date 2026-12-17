# Final Traceability Matrix (`FR-01`–`FR-34`)

Links every original Functional Requirement ([functional-requirements.md](../../docs/requirements/functional-requirements.md)) to its Revised Requirement ([revised-requirements.md](../../docs/requirements/revised-requirements.md)), Automated Test(s), Actual Execution Result, Defects/Findings, and Honest Coverage Depth.

| Orig FR | Revised FR / Review | Risk Tier | Automated Test ID(s) / Technique | Actual Result | Defects / Findings | Coverage Status |
|---|---|---|---|---|---|---|
| **FR-01** | `REV-01` (password `>=6`) | P1 | `TC-INT-01` (EP) | Pass (`201/200` on valid reg) | `REV-01` | **Smoke / Partial** |
| **FR-02** | `FR-02` | P1 | `TC-INT-01`, `TC-SYS-01`, Locust `v1/v2` | Pass (`200` JWT, `401` invalid) | `PERF-01` (`bcryptjs` burst) | **Deeply Covered** |
| **FR-03** | `REV-02` (profile fields) | P2 | *None automated* | Not Run | `REV-02` | **Not Covered** (low-risk exclusion) |
| **FR-04** | `REV-01` (password `>=8` + 3/4) | P2 | *None automated* | Not Run | `REV-01` | **Not Covered** (low-risk exclusion) |
| **FR-05** | `REV-03` (venue gate) | P2 | `TC-SYS-02`, Locust `v1/v2/v3` | Pass (seeded event rendered; `13ms` p95 at 30u) | `REV-03` | **Smoke / Partial** |
| **FR-06** | `FR-06` | P2 | `TC-CMP-SEAT-02`, `TC-SYS-02`, `TC-SYS-04`, Locust `v1/v2/v3` | Pass (capacities & seat map rendered) | None | **Deeply Covered** |
| **FR-07** | `REV-04` (tier sum + fee) | P1 | `TC-CMP-SEAT-01`, `TC-INT-05`, `TC-ACC-02` | Pass (`201` event created, tier sum exact) | `REV-04` | **Deeply Covered** |
| **FR-08** | `REV-05` | P1 | `TC-INT-03`, `TC-ACC-01` (booking cancel) | Event-level bulk cancel not automated | `REV-05` | **Smoke / Partial** |
| **FR-09** | `FR-09` | P0 | `TC-CMP-SEAT-02`, `TC-INT-02`, `TC-SYS-04`, `TC-ACC-01` | Pass (valid seats booked; bad split `400`) | None | **Deeply Covered** |
| **FR-10** | `REV-06` (split constraints) | P0 | `TC-INT-02`, `TC-ACC-01` (Decision Table) | Pass (atomic debit `2000->1880` + vault credit) | `REV-06`, `STAT-01` | **Deeply Covered** |
| **FR-11** | `REV-05` (refund policy) | P0 | `TC-INT-03`, `TC-ACC-01`, `refundPolicy.tdd`, `BDD` | Pass (preview `200`, cancel `200`, repeat `400`) | `REV-05` | **Deeply Covered** |
| **FR-12** | `REV-05` (tiered refund) | P0 | `TC-INT-03`, `TC-ACC-01`, `ATDD-REF-01..04`, `BDD` (`4/4`), `TDD` (`5/5`) | Pass (seat restored, vault->wallet refund, tiered `72h/24h`) | `REV-05`, `STAT-01` | **Deeply Covered** |
| **FR-13** | `FR-13` | P1 | *None automated* | Not Run | None | **Not Covered** (prioritized P0 financial/admin) |
| **FR-14** | `FR-14` | P1 | *None automated* | Not Run | None | **Not Covered** (prioritized P0 financial/admin) |
| **FR-15** | `FR-15` | P1 | `WB-PROMO-01..04` (`promoPricing.js` White-Box) | Pass (`100%` Stmt, `91.17%` Branch) | None | **Deeply Covered** (pricing logic) |
| **FR-16** | `FR-16` | P1 | *None automated* | Not Run | None | **Not Covered** |
| **FR-17** | `REV-14` (`201 Created`) | P0 | `TC-CMP-01..04` (BVA/EP), `TC-SYS-03`, Locust `GET /api/wallet` | Pass (`49.99->400`, `50/10000->201`, `10000.01->400`) | `REV-14` | **Deeply Covered** |
| **FR-18** | `FR-18` | P0 | `TC-CMP-05..06` (BVA), `TC-INT-04` (State Model) | Pass (`11/20->400`, `12/19->201`, concurrent `400`) | `STAT-01` | **Deeply Covered** |
| **FR-19** | `FR-19` | P1 | `TC-ACC-02` | Pass (tampered `amount: 1` ignored; server fee used) | None | **Deeply Covered** |
| **FR-20** | `FR-20` | P1 | `TC-ACC-02` | Pass (payment recorded, event marked paid) | None | **Smoke / Partial** |
| **FR-21** | `REV-07` (organizer/ended) | P0 | `TC-ACC-02`, `WB-VAULT-01..09` | Pass (vault `200`; CSV/PDF export not automated) | `REV-07` | **Smoke / Partial** |
| **FR-22** | `REV-07`, `REV-14` | P0 | `WB-VAULT-01..09` (`eventVaultService.js` White-Box) | Pass (`58.84%` Stmt, `46.32%` Branch; single payout verified) | `REV-07`, `REV-14` | **Deeply Covered** |
| **FR-23** | `REV-08` (badge formula) | P2 | *None automated* | Not Run | `REV-08` | **Not Covered** (low-risk exclusion) |
| **FR-24** | `REV-09` (lifecycle jobs) | P2 | *None automated* | Not Run | `REV-09` | **Not Covered** (low-risk exclusion) |
| **FR-25** | `FR-25` | P2 | `TC-INT-07` (Socket.IO) | Pass (room join, broadcast, `501`-char rejected/suppressed) | None | **Smoke / Partial** |
| **FR-26** | `REV-10` (`expired_at+7d`) | P2 | *Chat lock/cleanup not automated* | Not Run | `REV-10` | **Not Covered** (low-risk exclusion) |
| **FR-27** | `FR-27` | P2 | `TC-CMP-08..09` (BVA), `TC-SYS-05` | Pass (`0/256/501->400`, `1/255/500->201`, UI list updated) | None | **Deeply Covered** |
| **FR-28** | `FR-28` | P2 | *None automated* | Not Run | None | **Not Covered** (low-risk exclusion) |
| **FR-29** | `REV-11` (`>=0.5` / fallback) | P1 | `TC-INT-05` (Mocked Flask unreachable) | Pass (event retained `pending` on Flask error) | `REV-11` | **Smoke / Partial** |
| **FR-30** | `REV-12` (paid-event gate) | P1 | `TC-INT-05` (Mocked OpenAI) | Pass (unpaid event marketing rejected `400/403`) | `REV-12` | **Smoke / Partial** |
| **FR-31** | `FR-31` | P0 | `TC-ACC-03`, Locust `GET /api/Admin/reports/revenue` | Pass (admin UI login + JWT + revenue report `0%` err) | None | **Smoke / Partial** |
| **FR-32** | `REV-13` (event transitions) | P0 | `TC-ACC-03` (audit logs check) | Pass (audit logs `200`; `CI-BASE-01` fixed in `4d31204`) | `REV-13`, `CI-BASE-01` | **Smoke / Partial** |
| **FR-33** | `FR-33` | P0 | `TC-INT-04` (State Model) | Pass (`pending->processing->failed` single refund; `failed->completed` `400`) | None | **Deeply Covered** |
| **FR-34** | `REV-14` (`423 Locked`) | P0 | `TC-INT-06`, `TC-ACC-03` | Pass (`platform_lockdown=true` -> public `423`, admin `200`) | `REV-14` | **Deeply Covered** |
