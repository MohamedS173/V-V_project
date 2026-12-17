# TDD / ATDD / BDD Feature Specification — Tiered Cancellation Refund Policy

**Related Requirements:** `FR-11`, `FR-12` (see [revised-requirements.md](./requirements/revised-requirements.md), `REV-05`)  
**Target Module:** `backend/utils/refundPolicy.js` (extracted from `bookingController.calculateRefundPolicy`)

---

## 1. Current Policy (Baseline Behavior)
In `backend/controllers/bookingController.js:60`, `calculateRefundPolicy(eventDateRaw, amountPaidRaw)` ignores `eventDateRaw` and returns:
- `0%` (`refundRate: 0`, `policyLabel: 'no_refund'`) when `amountPaid <= 0`.
- `100%` (`refundRate: 1`, `policyLabel: 'full_refund'`) for **all** paid bookings regardless of how close the cancellation occurs to the event start time.

---

## 2. New Tiered Refund Policy (Change Scope)
Introduce a time-to-event tiered refund schedule based on `hoursUntilEvent = (eventDate - now) / 3600000`:

| Condition | `refundRate` | `refundAmount` | `policyLabel` | `isRefundable` |
|---|---|---|---|---|
| `amountPaid <= 0` | `0` | `0` | `'no_refund'` | `false` |
| `hoursUntilEvent >= 72` | `1` | `roundMoney(amountPaid)` | `'full_refund'` | `true` |
| `24 <= hoursUntilEvent < 72` | `0.5` | `roundMoney(amountPaid * 0.5)` | `'partial_refund_50'` | `true` |
| `hoursUntilEvent < 24` | `0` | `0` | `'no_refund'` | `false` |

*Boundary rule:* Exact `72.0` hours qualifies for `100%`; exact `24.0` hours qualifies for `50%`; `< 24.0` hours (including past events) yields `0%`. Invalid/missing `eventDateRaw` defaults safely to `100%` for backward compatibility.
