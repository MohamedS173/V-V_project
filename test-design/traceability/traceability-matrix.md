# Traceability Matrix (Draft — Batch 2)

Links original Functional Requirements (`FR-01`..`FR-34`) to Test Design Artifacts, Automated Tests, and Execution Status.

| Orig FR | Risk Tier | Design / Technique | Automated Test ID(s) | Batch 2 Status | Notes |
|---|---|---|---|---|---|
| `FR-01` | P1 | EP | `TC-INT-01` | Pass | Registration + hashed password |
| `FR-02` | P1 | EP / E2E | `TC-INT-01`, `TC-SYS-01` | Pass | Login, JWT verify, bad creds |
| `FR-03`–`FR-04` | P2 | Smoke | *(Scheduled / covered via auth/profile)* | Covered in Batch 3/4 | Lower risk tier |
| `FR-05` | P2 | E2E UI | `TC-SYS-02` | Pass | Public event listing & details |
| `FR-06` | P2 | Component / E2E | `TC-CMP-SEAT-02`, `TC-SYS-02`, `TC-SYS-04` | Pass | Seat map capacities |
| `FR-07` | P1 | Component / UAT | `TC-CMP-SEAT-01`, `TC-ACC-02` | Pass | Event creation & tier sum |
| `FR-08` | P1 | Smoke | *(Covered via cancellation/refunds)* | Covered in Batch 3 | Organizer event management |
| `FR-09` | P0 | BVA / Integration / E2E | `TC-CMP-SEAT-02`, `TC-INT-02`, `TC-SYS-04`, `TC-ACC-01` | Pass | Seat reservation validation |
| `FR-10` | P0 | Decision Table | `TC-INT-02`, `TC-ACC-01` | Pass | Split/wallet/card atomicity |
| `FR-11` | P0 | State / Black-box | `TC-INT-03`, `TC-ACC-01` | Pass | Cancel preview & repeat rejection |
| `FR-12` | P0 | Black-box | `TC-INT-03`, `TC-ACC-01` | Pass | Vault->wallet refund & seat restore |
| `FR-13`–`FR-14` | P1 | Integration | *(Planned in regression/Batch 3)* | Pending | Check-in flows |
| `FR-15` | P1 | White-box | `WB-PROMO-*` (White-box cycle) | Pending WB | `computePerTicketPromoTotals` |
| `FR-16` | P1 | Integration | *(Waitlist notification)* | Pending | Waitlist FIFO |
| `FR-17` | P0 | BVA / EP / E2E | `TC-CMP-01..04`, `TC-SYS-03` | Pass | Wallet top-up `50–10,000` EGP |
| `FR-18` | P0 | BVA / State | `TC-CMP-05..06`, `TC-INT-04` | Pass | Card `12–19` digits & concurrency |
| `FR-19`–`FR-20` | P1 | UAT | `TC-ACC-02` | Pass | Server-calculated listing fee |
| `FR-21` | P0 | UAT | `TC-ACC-02` | Pass | Organizer vault access |
| `FR-22` | P0 | White-box | `WB-VAULT-*` (White-box cycle) | Pending WB | `withdrawalEligibility` |
| `FR-23`–`FR-24` | P2 | BVA | *(Rating 1–5 BVA in WB/Batch 3)* | Pending | Engagement features |
| `FR-25`–`FR-26` | P2 | Socket.IO | `TC-INT-07` | Pass | Real-time chat & 500-char limit |
| `FR-27`–`FR-28` | P2 | BVA / E2E | `TC-CMP-08..09`, `TC-SYS-05` | Pass | Support ticket `1–255` / `1–500` |
| `FR-29`–`FR-30` | P1 | Mocked AI | `TC-INT-05` | Pass | Flask fallback & paid marketing gate |
| `FR-31`–`FR-32` | P0 | UAT | `TC-ACC-03` | Pass | Admin login & audit logs |
| `FR-33` | P0 | State Model | `TC-INT-04` | Pass | Withdrawal state transitions & refund |
| `FR-34` | P0 | Security / Auth | `TC-INT-06`, `TC-ACC-03` | Pass | Platform lockdown enforcement |
