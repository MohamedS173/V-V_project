# Revised Requirements (Clarifications & Resolutions)

This document records clarifications to [functional-requirements.md](./functional-requirements.md) resulting from the static requirements review ([requirements-review.md](../review/requirements-review.md)).  
Original FR text is preserved untouched. **Test design in Batch 2+ uses these revised FRs**, and the **traceability matrix links back to the original FR IDs (`FR-01`..`FR-34`)**.

| Original FR ID | Status | Revision / Clarification | Review Ref |
|---|---|---|---|
| **FR-01 / FR-04** | **Revised** | Retain distinct password rules: registration (`FR-01`) requires `>= 6` characters; profile password change (`FR-04`) requires `>= 8` characters with at least 3 of 4 character classes (uppercase, lowercase, digit, special char). | `REV-01` |
| **FR-03** | **Revised** | Profile updates validate `full_name` (`2–100` chars), `username` (`3–30` chars), valid email (requiring `currentPassword` when email changes), and optional `phone_number` / `date_of_birth` (non-future) / `gender` / `governorate` formats. | `REV-02` |
| **FR-05** | **Revised** | Public event listing shows `approved` events; `platform_booked` venue events require a confirmed venue booking before public display; urgency indicators reflect remaining seats. | `REV-03` |
| **FR-07** | **Revised** | Event creation requires `standard_seats + special_seats + vip_seats === max_seats > 0` (positive total capacity) and computes listing fee server-side via `platformFeeService`. | `REV-04` |
| **FR-08 / FR-11 / FR-12** | **Revised** | Refunds transfer the calculated refundable amount from `event_vaults` to the attendee's `users.wallet_balance` with ledger entries in `event_vault_transactions` and `wallet_transactions`. *(Cutoff/tier policy refined via TDD/BDD in Batch 3.)* | `REV-05` |
| **FR-10** | **Revised** | Split payment requires: `paymentMethod === 'split'`, `walletAmount > 0`, `walletAmount <= user.wallet_balance`, and `totalAmount - walletAmount > 0` (charged to simulated card). | `REV-06` |
| **FR-21 / FR-22** | **Revised** | Vault and post-event analytics are restricted to `event.organizer_id === req.user.id`; vault withdrawal requires `lifecycle_status === 'expired'` (or ended event), vault `status === 'released'`, and `released_balance > 0`, permitted once (`withdrawn`). | `REV-07` |
| **FR-23** | **Clarified** | Organizer verification badge is treated as an implementation-defined computed display attribute verified by smoke tests. | `REV-08` |
| **FR-24** | **Clarified** | Background lifecycle jobs (expiry, vault release, reminders, review prompts) are verified deterministically via direct job/service invocation. | `REV-09` |
| **FR-26** | **Revised** | Chat cleanup removes messages for events whose `expired_at` (or `event_date` fallback) is older than 7 days. | `REV-10` |
| **FR-29** | **Revised** | AI feasibility evaluation approves when `approval_probability >= 0.5` (subject to venue gate) and retains `pending` / `pending_admin_approval` on Flask ML service errors/timeouts. | `REV-11` |
| **FR-30** | **Revised** | AI marketing generation is restricted to events with `payment_status === 'paid'`; OpenAI calls are mocked in tests and verified via HTTP status + non-empty structured output. | `REV-12` |
| **FR-32** | **Revised** | Admin event approval transitions `pending` / `pending_admin_approval` events to `approved` or `rejected` and records an entry in `admin_audit_logs`. | `REV-13` |
| **FR-17 / FR-22 / FR-34** | **Clarified** | Explicit HTTP status codes: wallet top-up (`FR-17`) returns `201 Created`; platform lockdown (`FR-34`) returns `423 Locked`; non-owner vault withdrawal (`FR-22`) returns `400`/`403` with ownership error message. | `REV-14` |
