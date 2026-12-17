# Master Test Case Specification & Execution Results

*Executed via `npm test` ([batch2-functional-suite.txt](../../evidence/logs/batch2-functional-suite.txt)): `4` suites, `37` tests passed, `0` failed.*

| Test ID | Level | Req ID | Technique | Inputs / Preconditions | Expected Result | Actual Result | Status | Justification |
|---|---|---|---|---|---|---|---|---|
| **TC-CMP-SEAT-01..03** | Component | `FR-06, FR-07, FR-09` | EP / BVA | `eventSeating` tier sums, capacities, negative/non-finite | Exact sums & clamped integers | Passed (`3/3` assertions) | **Pass** | Seating config isolation |
| **TC-CMP-MONEY-01** | Component | `FR-17` | EP | `roundMoney(99.995, '49.99', 'abc')` | `100`, `49.99`, `null` | Passed | **Pass** | Money rounding helper |
| **TC-CMP-01..04 + TOP** | Component | `FR-17` | BVA / EP | `topUpAmount` `49.99, 50, 10000, 10000.01, -10, "abc"` | `400, 200/201, 200/201, 400, 400, 400` | Passed (`6/6` cases, `50`/`10000` return `201`) | **Pass** | Top-up `50–10,000` bounds |
| **TC-CMP-05..06** | Component | `FR-18` | BVA | `cardNumber` length `11, 12, 19, 20` | `400, 200/201, 200/201, 400` | Passed (`4/4` cases) | **Pass** | Card length `12–19` bounds |
| **TC-CMP-08..09** | Component | `FR-27` | BVA | `subject` `0,1,255,256`; `message` `0,1,500,501` | `0`/`256`/`501` -> `400`; `1`/`255`/`500` -> `201` | Passed (`8/8` cases) | **Pass** | Support ticket bounds |
| **TC-INT-01** | Integration | `FR-01, FR-02` | EP | Register + Login + Verify JWT + Bad Password | `201`/`200` + JWT; `401` on bad password | Passed | **Pass** | Auth lifecycle |
| **TC-INT-02** | Integration | `FR-09, FR-10` | Decision Table | Bad split (`9999`), valid split (`120` wallet + `80` card) | `400` on bad split; `200/201` + wallet `2000->1880` | Passed | **Pass** | Core checkout atomicity |
| **TC-INT-03** | Integration | `FR-11, FR-12` | State/Black-Box | Cancel preview + cancel + repeat cancel + seat map | `200`, repeat `400`, seat restored | Passed | **Pass** | Refund & waitlist flow |
| **TC-INT-04** | Integration | `FR-18, FR-33` | State Model | Withdraw -> concurrent -> `processing` -> `failed` -> `completed` | Concurrent `400`; single refund; terminal->`completed` `400` | Passed | **Pass** | Withdrawal state & refund |
| **TC-INT-05** | Integration | `FR-29, FR-30` | Mocked AI | Unreachable Flask ML + unpaid event marketing | Event created (`pending`); marketing `400/403` | Passed | **Pass** | AI integration boundary |
| **TC-INT-06** | Integration | `FR-34` | Security/Auth | Admin `platform_lockdown=true` -> `/api/events` vs `/api/Admin/settings` | Public `423` Locked; Admin `200` | Passed | **Pass** | Platform lockdown |
| **TC-INT-07** | Integration | `FR-25, FR-26` | Socket.IO | Join room, valid msg, `501`-char msg | Broadcast valid; `>500` suppressed/rejected | Passed | **Pass** | Real-time chat |
| **TC-SYS-01** | System | `FR-02` | E2E UI | Playwright sign-in on `signin.html` | Redirect + JWT in `localStorage` | Passed | **Pass** | User onboarding UI |
| **TC-SYS-02** | System | `FR-05, FR-06` | E2E UI | Playwright browse `index.html` & `event-details.html` | Seeded event rendered | Passed | **Pass** | Discovery & details UI |
| **TC-SYS-03** | System | `FR-17` | E2E UI | Playwright `wallet.html` balance + top-up submit | Balance > 0; redirects to payment page | Passed | **Pass** | Wallet UI |
| **TC-SYS-04** | System | `FR-06, FR-09` | E2E UI | Playwright `reserve-seat.html` seat map | Event & seat buttons rendered | Passed | **Pass** | Seat map UI |
| **TC-SYS-05** | System | `FR-27` | E2E UI | Playwright `support.html` ticket submit | Ticket appears in `#ticketsList` | Passed | **Pass** | Support UI |
| **TC-ACC-01** | Acceptance | `FR-09..12` | UAT | Attendee UI login -> book -> cancel -> wallet refund | Wallet balance restored | Passed | **Pass** | Attendee business journey |
| **TC-ACC-02** | Acceptance | `FR-07, FR-19, FR-21` | UAT | Organizer creates event, pays fee (tampered amt), checks vault | Server fee used; vault `200` | Passed | **Pass** | Organizer business journey |
| **TC-ACC-03** | Acceptance | `FR-31..34` | UAT | Admin UI login + audit logs check | Admin JWT issued; audit logs `200` | Passed | **Pass** | Admin business journey |

---

## Test Stability Notes (Batch 2)
- **Zero genuine defects** were discovered in Batch 2; all expected outcomes in `test-design/` were derived from [revised-requirements.md](../../docs/requirements/revised-requirements.md) prior to inspecting implementation.
- **Assertions adjusted only for HTTP status-code ambiguity (`REV-14`) or UI locator/flow differences:**
  1. `TC-CMP-02`, `TC-CMP-03` (`FR-17` top-up): `FR-17` did not specify `200` vs `201`. **Actual observed status:** `201 Created`. Adjusted expectation to `[200, 201]`.
  2. `TC-INT-06` (`FR-34` lockdown): `FR-34` did not specify the HTTP status code for locked non-admin requests or the setting key name. **Actual observed status:** `423 Locked` (using `platform_lockdown`). Adjusted expectation to `[403, 423, 503]`.
  3. `TC-SYS-03` (Playwright wallet UI): updated selector from `#walletBalanceNumber` (overwritten by `wallet.js`) to `#walletBalanceValue`, fixed `waitForFunction` options arg position, and asserted redirect to `wallet-topup-payment.html`.
  4. `WB-VAULT-03` (`FR-22` / `withdrawalEligibility`): `FR-22` did not specify `400` vs `403` for non-owner withdrawal rejection. **Actual observed status:** `400 Bad Request` from `withdrawEventVaultToHost` (`"Only the event host can withdraw"`), while `getVaultOverviewForHost` returns `403`. Adjusted expectation to `[400, 403]` + message match.

