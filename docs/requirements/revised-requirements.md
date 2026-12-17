# Revised Requirements (Clarifications & Resolutions)

This document records clarifications to [functional-requirements.md](./functional-requirements.md) resulting from the static requirements review ([requirements-review.md](../review/requirements-review.md)). Original FR text is never silently overwritten.

| Req ID | Revision / Clarification |
|---|---|
| **FR-01 / FR-04** | Retain distinct password rules as specified: registration (`FR-01`) requires `>= 6` characters; profile password change (`FR-04`) requires `>= 8` characters with at least 3 of 4 character classes (uppercase, lowercase, digit, special char). |
| **FR-03** | Profile updates validate `full_name` (`2–100` chars), `username` (`3–30` chars), valid email (requiring `currentPassword` when email changes), and optional `phone_number` / `date_of_birth` / `gender` / `governorate` formats. |
| **FR-05** | Public event listing shows `approved` events; `platform_booked` venue events require confirmed venue booking (`venue_booking_id` / confirmed status) before public display. |
| **FR-07** | Event creation requires `standard_seats + special_seats + vip_seats === max_seats > 0` (or positive total capacity across tiers) and computes listing fee server-side via `platformFeeService`. |
| **FR-10** | Split payment requires: `paymentMethod === 'split'`, `walletAmount > 0`, `walletAmount <= user.wallet_balance`, and `totalAmount - walletAmount > 0` (charged to simulated card). |
| **FR-12** | Refunds transfer the calculated refundable amount from `event_vaults` to the attendee's `users.wallet_balance` with ledger entries in `event_vault_transactions` and `wallet_transactions`. *(Note: Refund policy cutoff rules are further refined and implemented via TDD/BDD in Batch 3.)* |
| **FR-21 / FR-22** | Vault and post-event analytics are restricted to the event's `organizer_id`; vault withdrawal requires `lifecycle_status === 'expired'` (or event ended), vault `status === 'released'`, and `released_balance > 0`, and is permitted once (`withdrawn`). |
| **FR-26** | Chat cleanup removes messages for events whose `expired_at` (or `event_date`) is older than 7 days. |
| **FR-29** | AI feasibility evaluation approves when `approval_probability >= 0.5` (subject to venue-gate rules) and retains `pending` / `pending_admin_approval` on Flask ML service errors or timeouts. |
| **FR-30** | AI marketing generation is restricted to events with `payment_status === 'paid'`; OpenAI calls are mocked in the test environment. |
| **FR-32** | Admin event approval transitions `pending` / `pending_admin_approval` events to `approved` or `rejected` and records an entry in `admin_audit_logs`. |
