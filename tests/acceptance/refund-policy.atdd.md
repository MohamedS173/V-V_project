# ATDD Acceptance Cases — Tiered Cancellation Refund Policy

Defined **prior to implementation** based on [docs/tdd-feature-spec.md](../../docs/tdd-feature-spec.md).

| ATDD ID | Customer / Business Scenario | Inputs (`amountPaid`, `hoursUntilEvent`) | Expected Acceptance Outcome |
|---|---|---|---|
| **ATDD-REF-01** | **Early cancellation (`>= 72h`):** Attendee cancels a `200 EGP` booking `72` hours before the event. | `amountPaid = 200`, `hoursUntilEvent = 72` | `refundRate = 1`, `refundAmount = 200`, `policyLabel = 'full_refund'`, `isRefundable = true` |
| **ATDD-REF-02** | **Mid-window cancellation (`24h <= t < 72h`):** Attendee cancels a `200 EGP` booking `48` hours before the event. | `amountPaid = 200`, `hoursUntilEvent = 48` | `refundRate = 0.5`, `refundAmount = 100`, `policyLabel = 'partial_refund_50'`, `isRefundable = true` |
| **ATDD-REF-03** | **Last-minute cancellation (`< 24h`):** Attendee cancels a `200 EGP` booking `12` hours before the event. | `amountPaid = 200`, `hoursUntilEvent = 12` | `refundRate = 0`, `refundAmount = 0`, `policyLabel = 'no_refund'`, `isRefundable = false` |
| **ATDD-REF-04** | **Zero-paid booking:** Attendee cancels a free/zero-paid booking `100` hours before the event. | `amountPaid = 0`, `hoursUntilEvent = 100` | `refundRate = 0`, `refundAmount = 0`, `policyLabel = 'no_refund'`, `isRefundable = false` |
