# Static Requirements Review (`FR-01`–`FR-34`)

**Reviewed Artifact:** [functional-requirements.md](../requirements/functional-requirements.md) (verbatim from `CSC411_SUT_Documentation_Black.pdf`)  
**Method:** Manual inspection of all 34 Functional Requirements for **ambiguity**, **contradiction**, **missing boundaries/constraints**, and **untestability** prior to dynamic testing.

---

## 1. Summary of Review Coverage
- **19 FRs** are clear and directly testable as written (`FR-01`, `FR-02`, `FR-06`, `FR-09`, `FR-13`, `FR-14`, `FR-15`, `FR-16`, `FR-17`, `FR-18`, `FR-19`, `FR-20`, `FR-22`, `FR-25`, `FR-27`, `FR-28`, `FR-31`, `FR-33`, `FR-34`).
- **15 FRs** (`FR-01/04` pair, `FR-03`, `FR-05`, `FR-07`, `FR-08/11/12`, `FR-10`, `FR-21`, `FR-23`, `FR-24`, `FR-26`, `FR-29`, `FR-30`, `FR-32`) have findings `REV-01`–`REV-13` documented below with exact locations, explanations, and resolutions.

---

## 2. Detailed Findings (`REV-01`–`REV-13`)

| Finding ID | Location (FR & Module) | Issue Type | Explanation | Resolution |
|---|---|---|---|---|
| **REV-01** | `FR-01` vs `FR-04` (`accountController.register` vs `profileController`) | **Contradiction / Asymmetry** | `FR-01` requires registration passwords `>= 6` chars (no complexity rule), whereas `FR-04` requires password changes `>= 8` chars and 3 of 4 character classes. | Mark as intentional asymmetry in `revised-requirements.md`; test `>= 6` on registration and `>= 8` + 3/4 classes on password change. |
| **REV-02** | `FR-03` (`profileController.updatePersonalInfo`) | **Missing Rule** | States "and other profile field constraints" without listing which optional fields (`phone_number`, `date_of_birth`, `gender`, `governorate`) or their bounds. | Enumerate testable constraints in `revised-requirements.md` (valid phone format, non-future DOB, allowed gender values). |
| **REV-03** | `FR-05` (`Event.getAll`, `eventController.getAll`) | **Ambiguity** | Mentions "availability/urgency indicators" and "reported venue-confirmation gate" without defining the numeric urgency threshold or exact gate condition. | Clarify gate condition (`venue_type === 'platform_booked'` requires confirmed venue booking) and seat-remaining urgency indicator. |
| **REV-04** | `FR-07` (`eventController.create`, `eventSeating`, `platformFeeService`) | **Missing Rule** | Requires "positive total seat capacity" and "compute listing fee" without stating whether `standard_seats + special_seats + vip_seats === max_seats` or fee source. | Specify tier-sum consistency and server-side `platformFeeService` settings (`platform_fee_type`, `platform_fee_value`). |
| **REV-05** | `FR-08`, `FR-11`, `FR-12` (`bookingController`, `calculateRefundPolicy`) | **Ambiguity** | `FR-12` states "transfer the applicable paid amount" without specifying the refund percentage/cutoff policy (full vs partial refund by time before event). | Clarify refund policy in `revised-requirements.md` and implement the small policy change via TDD/ATDD/BDD in Batch 3. |
| **REV-06** | `FR-10` (`walletController.payForBooking`) | **Missing Boundary** | Supports "split payments; enforce balance and split constraints" without stating exact numeric conditions for split mode. | Specify split preconditions (`walletAmount > 0`, `walletAmount <= wallet_balance`, `total - walletAmount > 0`) for the Checkout Decision Table. |
| **REV-07** | `FR-21` (`eventController.getVault`, `getPostEventSummary`) | **Ambiguity** | States "restrict... to the organizer as applicable" and "after an event ends" without defining organizer ownership vs. event-end flag. | Clarify `organizer_id === req.user.id` and `lifecycle_status === 'expired'` (or `event_date < NOW()`). |
| **REV-08** | `FR-23` (`organizerController`) | **Untestable Rule** | Mentions "calculate the reported organizer verification badge" without specifying the threshold formula. | Treat badge calculation as an implementation-defined display field verified via smoke test; document criteria gap. |
| **REV-09** | `FR-24` (`eventLifecycleService`) | **Ambiguity** | Lists background jobs (expiry, vault release, reminder, review-prompt) without specifying cron intervals or reminder lead times. | Test job functions deterministically rather than waiting for wall-clock cron ticks. |
| **REV-10** | `FR-26` (`chatCleanupService`) | **Ambiguity** | States "seven-day post-expiry period" without specifying whether the 7 days start from `expired_at` or `event_date`. | Clarify `expired_at + 7 days` (with `event_date + 7 days` fallback) in `revised-requirements.md`. |
| **REV-11** | `FR-29` (`aiDecisionService`) | **Ambiguity** | States "approval threshold of 0.5" without specifying `>= 0.5` vs `> 0.5` or behavior when `< 0.5`. | Clarify `approval_probability >= 0.5` approves (subject to venue gate) and Flask error/timeout retains `pending`. |
| **REV-12** | `FR-30` (`aiController`, `marketingController`, `openAiMarketingService`) | **Untestable Rule** | "rule-based AI assistant responses" and "appropriate marketing input" lack exact expected text schemas. | Test structural invariants (HTTP 200, non-empty output, paid-event gate HTTP 403/400) with mocked OpenAI. |
| **REV-13** | `FR-32` (`adminController.updateEventApproval`) | **Ambiguity** | "enforce access and event-state rules" does not enumerate allowed admin event transitions. | Enumerate allowed transitions (`pending` / `pending_admin_approval` → `approved` / `rejected`) with audit logging. |
| **REV-14** | `FR-17`, `FR-22`, `FR-34` (API Controllers & Middleware) | **Missing Rule / Ambiguity** | HTTP status codes are unspecified in FRs (e.g., `200` vs `201` on wallet top-up, `403` vs `423` vs `503` on platform lockdown, `400` vs `403` on non-owner vault withdrawal). | Document accepted REST status ranges in `revised-requirements.md` (`201` for created top-up, `423` for platform lockdown, `400/403` for non-owner vault access). |
