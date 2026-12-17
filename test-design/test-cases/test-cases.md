# Master Test Case Specification

*Note: Black-box cases (`TC-CMP-*`, `TC-INT-*`, `TC-SYS-*`, `TC-ACC-*`) were derived from revised requirements prior to code inspection. Actual results will be populated after execution.*

| Test ID | Level | Req ID | Technique | Inputs / Preconditions | Expected Result | Actual Result | Status | Justification |
|---|---|---|---|---|---|---|---|---|
| **TC-CMP-01** | Component | `FR-17` | BVA | `topUpAmount = 49.99` | Validation fails (`< 50`) | Pending | Not Run | Lower boundary `-1` |
| **TC-CMP-02** | Component | `FR-17` | BVA | `topUpAmount = 50` | Validation passes | Pending | Not Run | Lower boundary |
| **TC-CMP-03** | Component | `FR-17` | BVA | `topUpAmount = 10000` | Validation passes | Pending | Not Run | Upper boundary |
| **TC-CMP-04** | Component | `FR-17` | BVA | `topUpAmount = 10000.01` | Validation fails (`> 10000`) | Pending | Not Run | Upper boundary `+1` |
| **TC-CMP-05** | Component | `FR-18` | BVA | `cardNumber` 11 digits vs 12 digits | 11 rejected, 12 accepted | Pending | Not Run | Card lower bound |
| **TC-CMP-06** | Component | `FR-18` | BVA | `cardNumber` 19 digits vs 20 digits | 19 accepted, 20 rejected | Pending | Not Run | Card upper bound |
| **TC-CMP-07** | Component | `FR-24` | BVA | `rating = 0, 1, 5, 6` | `0` & `6` rejected; `1` & `5` accepted | Pending | Not Run | Rating bounds |
| **TC-CMP-08** | Component | `FR-27` | BVA | `subject` len `0, 1, 255, 256` | `0` & `256` rejected; `1` & `255` accepted | Pending | Not Run | Support subject bounds |
| **TC-CMP-09** | Component | `FR-27` | BVA | `message` len `0, 1, 500, 501` | `0` & `501` rejected; `1` & `500` accepted | Pending | Not Run | Support message bounds |
| **TC-CMP-10** | Component | `FR-10` | Decision Table | `DT-CHK-01..08` payment rules | Matches checkout rules | Pending | Not Run | Checkout payment matrix |
| **TC-CMP-11** | Component | `FR-18, FR-33` | State Model | `ST-WD-02..09` withdrawal transitions | Valid allowed, terminal/backward rejected | Pending | Not Run | Withdrawal state machine |
| **TC-INT-01** | Integration | `FR-01, FR-02` | EP | Register + Login + Verify JWT | `201`/`200` with valid JWT | Pending | Not Run | Auth lifecycle |
| **TC-INT-02** | Integration | `FR-09, FR-10` | Decision Table | Split/Wallet/Card checkout on seeded event | Atomic booking, wallet debit, vault credit | Pending | Not Run | Core checkout atomicity |
| **TC-INT-03** | Integration | `FR-11, FR-12` | State/Black-Box | Cancel confirmed booking + waitlist | Seat restored, vault->wallet refund | Pending | Not Run | Refund & waitlist flow |
| **TC-INT-04** | Integration | `FR-18, FR-33` | State Model | Withdraw -> Admin `failed` -> retry transition | Single refund; terminal transition rejected | Pending | Not Run | Withdrawal state & refund |
| **TC-INT-05** | Integration | `FR-29, FR-30` | Mocked AI | Mocked Flask `>=0.5` & error fallback; Paid marketing gate | `approved` vs `pending` fallback; unpaid `403` | Pending | Not Run | AI integration boundary |
| **TC-INT-06** | Integration | `FR-34` | Security/Auth | Admin lockdown ON -> user API blocked, admin API allowed | Non-admin `403/503`, admin `200` | Pending | Not Run | Platform lockdown |
| **TC-INT-07** | Integration | `FR-25, FR-26` | Socket.IO | Chat connect, >500 chars, lock enforcement | Authorized join, >500 rejected, lock blocks non-host | Pending | Not Run | Real-time chat |
| **TC-SYS-01** | System | `FR-01, FR-02` | E2E UI | Sign up / Sign in via Playwright | Redirects to dashboard with token | Pending | Not Run | User onboarding UI |
| **TC-SYS-02** | System | `FR-05, FR-06` | E2E UI | Browse events & seat map in Playwright | Event card & seat map rendered | Pending | Not Run | Discovery & seat map UI |
| **TC-SYS-03** | System | `FR-17` | E2E UI | Wallet top-up in Playwright | Balance updates in UI | Pending | Not Run | Wallet UI |
| **TC-SYS-04** | System | `FR-09, FR-10` | E2E UI | Seat reservation & checkout flow | Booking confirmation rendered | Pending | Not Run | Checkout E2E UI |
| **TC-SYS-05** | System | `FR-27, FR-28` | E2E UI | Submit support ticket in Playwright | Ticket appears in user list | Pending | Not Run | Support UI |
| **TC-ACC-01** | Acceptance | `FR-09..12` | UAT | Attendee books seat then cancels for wallet refund | Seat freed & wallet refunded end-to-end | Pending | Not Run | Attendee business journey |
| **TC-ACC-02** | Acceptance | `FR-07, FR-19, FR-21` | UAT | Organizer creates event, pays fee, views vault | Event paid & vault initialized | Pending | Not Run | Organizer business journey |
| **TC-ACC-03** | Acceptance | `FR-31..34` | UAT | Admin logs in, reviews withdrawal & toggles lockdown | Audit logged & lockdown enforced | Pending | Not Run | Admin business journey |
