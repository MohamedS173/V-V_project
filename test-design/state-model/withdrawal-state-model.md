# State Transition Model — Card Withdrawal (`FR-18`, `FR-33`)

Derived from [functional-requirements.md](../../docs/requirements/functional-requirements.md) (`FR-18`, `FR-33`) **before inspecting implementation**.

```mermaid
stateDiagram-v2
    [*] --> pending : User submits valid withdrawal (FR-18)
    pending --> processing : Admin marks processing (FR-33)
    pending --> completed : Admin marks completed (FR-33)
    pending --> failed : Admin marks failed + single refund (FR-33)
    processing --> completed : Admin marks completed (FR-33)
    processing --> failed : Admin marks failed + single refund (FR-33)
    completed --> [*] : Terminal state
    failed --> [*] : Terminal state
```

## Transition Test Matrix

| Case ID | Initial State | Trigger / Target State | Expected Outcome | Justification |
|---|---|---|---|---|
| **ST-WD-01** | *(none)* | User submits valid withdrawal (`>= 100 EGP`, `12–19` digit card) | Created in `pending`; wallet debited | Initial state creation (`FR-18`) |
| **ST-WD-02** | `pending` | Admin updates to `processing` | **Valid (`200`)**; state becomes `processing`; no refund | Allowed transition (`FR-33`) |
| **ST-WD-03** | `pending` | Admin updates to `completed` | **Valid (`200`)**; state becomes `completed`; no refund | Direct completion (`FR-33`) |
| **ST-WD-04** | `pending` | Admin updates to `failed` | **Valid (`200`)**; state becomes `failed`; wallet refunded once | Rejection with single refund (`FR-33`) |
| **ST-WD-05** | `processing` | Admin updates to `completed` | **Valid (`200`)**; state becomes `completed`; no refund | Normal completion (`FR-33`) |
| **ST-WD-06** | `processing` | Admin updates to `failed` | **Valid (`200`)**; state becomes `failed`; wallet refunded once | Failure after processing with single refund (`FR-33`) |
| **ST-WD-07** | `completed` | Admin updates to `failed` / `processing` / `pending` | **Rejected (`400`)**; state remains `completed`; no refund | `completed` is terminal (`FR-33`) |
| **ST-WD-08** | `failed` | Admin updates to `completed` / `processing` / `failed` | **Rejected (`400`)**; state remains `failed`; no second refund | `failed` is terminal; prevents double refund (`FR-33`) |
| **ST-WD-09** | `processing` | Admin updates to `pending` | **Rejected (`400`)**; state remains `processing` | Backward transition disallowed (`FR-33`) |
| **ST-WD-10** | `pending` | User submits a second concurrent withdrawal | **Rejected (`400/409`)**; only one active `pending`/`processing` allowed | Concurrency guard (`FR-18`) |
