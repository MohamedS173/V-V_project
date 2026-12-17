# Static Requirements Review (`FR-01`–`FR-34`)

**Reviewed Artifact:** [functional-requirements.md](../requirements/functional-requirements.md) (verbatim from `CSC411_SUT_Documentation_Black.pdf`)  
**Method:** Manual inspection of all 34 Functional Requirements for **ambiguity**, **contradiction**, **missing boundaries/constraints**, and **untestability**.

---

## 1. Summary of Review Coverage
All 34 requirements (`FR-01`–`FR-34`) across 16 feature groups were reviewed prior to dynamic test execution:
- **19 FRs** are clear and directly testable as written (`FR-01`, `FR-02`, `FR-06`, `FR-09`, `FR-13`, `FR-14`, `FR-15`, `FR-16`, `FR-17`, `FR-18`, `FR-19`, `FR-20`, `FR-22`, `FR-25`, `FR-27`, `FR-28`, `FR-31`, `FR-33`, `FR-34`).
- **15 FRs** contain ambiguities, missing operational thresholds, or potential contradictions documented below and clarified in [revised-requirements.md](../requirements/revised-requirements.md).

---

## 2. Detailed Findings

| Finding ID | Req ID | Issue Type | Description of Finding | Proposed Resolution |
|---|---|---|---|---|
| **REV-01** | `FR-01` vs `FR-04` | **Contradiction / Inconsistency** | `FR-01` requires registration passwords of **at least 6 characters** (no complexity rule), whereas `FR-04` requires password changes of **at least 8 characters and 3 of 4 character classes**. | Document this intentional asymmetry explicitly; test registration with ≥6 chars and password-change with ≥8 chars + 3/4 character classes. |
| **REV-02** | `FR-03` | **Ambiguity / Missing Rule** | States "and other profile field constraints" without enumerating which fields (`phone_number`, `date_of_birth`, `gender`, `governorate`) or their allowed formats/bounds. | Clarify testable constraints (valid phone format, non-future DOB, allowed gender enum) in revised requirements before BVA/EP. |
| **REV-03** | `FR-05` | **Ambiguity** | Refers to "availability/urgency indicators" and "the reported venue-confirmation gate" without specifying the numeric urgency threshold (e.g., seats remaining) or gate condition. | Define explicit observable indicators (sold-out / low-seat threshold) and venue-confirmation gate rule (`venue_type = 'platform_booked'` requires confirmed venue booking). |
| **REV-04** | `FR-07` | **Missing Rule** | Requires "positive total seat capacity" and "compute listing fee", but does not specify whether `standard_seats + special_seats + vip_seats` must equal `max_seats`, or how listing fee is computed (fixed vs percentage). | Specify tier sum consistency and reference server-side `platformFeeService` settings (`platform_fee_type`, `platform_fee_value`). |
| **REV-05** | `FR-08`, `FR-11`, `FR-12` | **Ambiguity** | `FR-12` states "transfer the applicable paid amount from vault to attendee wallet" without defining the refund percentage/cutoff policy (full vs partial refund by time before event). | Define explicit refund policy tiers (e.g., 100% before cutoff, 0% or partial after) in `revised-requirements.md` and target this area for TDD/ATDD/BDD in Batch 3. |
| **REV-06** | `FR-10` | **Missing Boundary** | Supports "card, wallet and split payments; enforce balance and split constraints" without stating exact split constraints (e.g., `walletAmount > 0`, `walletAmount <= wallet_balance`, `cardAmount = total - walletAmount > 0`). | Specify exact split-payment preconditions for the Checkout Decision Table. |
| **REV-07** | `FR-21` | **Ambiguity** | States "restrict vault and post-event analytics access to the organizer as applicable" without defining when a co-organizer/team member vs creator has access or what "after an event ends" means (`event_date < NOW()` vs `lifecycle_status = 'expired'`). | Clarify organizer ownership check (`organizer_id === req.user.id`) and post-event completion trigger (`lifecycle_status = 'expired'` or past `event_date`). |
| **REV-08** | `FR-23` | **Untestable / Missing Threshold** | Mentions "calculate the reported organizer verification badge" without specifying the exact criteria (followers count, completed events, or rating). | Specify the verification badge formula or mark it as an implementation-defined display rule to verify via smoke test. |
| **REV-09** | `FR-24` | **Ambiguity** | Mentions "execute event expiry, vault release, reminder and review-prompt jobs" without specifying cron intervals or reminder lead times. | Document cron/lifecycle job triggers and test deterministic job functions directly rather than waiting for wall-clock cron schedules. |
| **REV-10** | `FR-26` | **Ambiguity** | States "remove chat messages after the reported seven-day post-expiry period" — unclear whether 7 days is measured from `event_date` or `expired_at`. | Clarify `expired_at + 7 days` (or `event_date + 7 days` fallback) for cleanup job tests. |
| **REV-11** | `FR-29` | **Ambiguity** | Applies "approval threshold of 0.5" without specifying whether `score >= 0.5` or `score > 0.5` approves, and what happens when `score < 0.5` (pending vs rejected). | Clarify boundary at `0.5` (`>= 0.5` approves) and fallback to `pending` on Flask service error. |
| **REV-12** | `FR-30` | **Untestable Rule** | "provide rule-based AI assistant responses" and "send the appropriate marketing input to the configured AI service" lack exact expected response text or schema. | Test structural invariants (HTTP 200, non-empty response, paid-event gate HTTP 403/400 for unpaid events) using mocked OpenAI. |
| **REV-13** | `FR-32` | **Ambiguity** | "enforce access and event-state rules" does not list allowed admin event transitions (`pending` → `approved`/`rejected`). | Enumerate allowed admin event transitions explicitly. |
