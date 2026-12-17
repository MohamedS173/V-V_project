# Decision Table — Checkout Payment (`FR-10` Revised)

Derived from [revised-requirements.md](../../docs/requirements/revised-requirements.md) (`FR-10`, `REV-06`) **before inspecting implementation**.

## Conditions
- **C1:** `paymentMethod` (`card` | `wallet` | `split`)
- **C2:** `walletAmount > 0` (Positive requested wallet contribution)
- **C3:** Sufficient wallet balance (`walletAmount <= wallet_balance` for split, or `total <= wallet_balance` for wallet)
- **C4:** `total - walletAmount > 0` (Positive card remainder for split)

## Feasible Decision Rules

| Rule ID | C1: Method | C2: `walletAmount > 0` | C3: Sufficient Wallet | C4: `cardRemainder > 0` | Expected Outcome | Justification |
|---|---|---|---|---|---|---|
| **DT-CHK-01** | `card` | N/A | N/A | N/A | **Accept (`200/201`)**: Charge full `total` to card, wallet unchanged (`0` debit), credit vault, confirm booking | Pure card payment ignores wallet balance |
| **DT-CHK-02** | `wallet` | N/A | `True` (`total <= balance`) | N/A | **Accept (`200/201`)**: Debit `total` from wallet, credit vault, confirm booking | Full wallet payment with sufficient funds |
| **DT-CHK-03** | `wallet` | N/A | `False` (`total > balance`) | N/A | **Reject (`400`)**: Insufficient wallet balance; no booking/vault/wallet change | Prevents overdraft on wallet-only checkout |
| **DT-CHK-04** | `split` | `True` | `True` | `True` | **Accept (`200/201`)**: Debit `walletAmount` from wallet, charge `total - walletAmount` to card, credit vault `total`, confirm booking | Valid split payment |
| **DT-CHK-05** | `split` | `False` (`<= 0`) | N/A | N/A | **Reject (`400`)**: Split requires positive wallet contribution | Rejects degenerate zero/negative wallet split |
| **DT-CHK-06** | `split` | `True` | `False` (`walletAmount > balance`) | `True` | **Reject (`400`)**: Insufficient wallet balance; atomic rollback | Prevents partial wallet overdraft |
| **DT-CHK-07** | `split` | `True` | `True` | `False` (`walletAmount >= total`) | **Reject (`400`)**: Split requires positive card remainder | Prevents split mode with zero/negative card part |
| **DT-CHK-08** | Invalid (e.g. `"crypto"`) | N/A | N/A | N/A | **Reject (`400`)**: Unsupported payment method | Rejects unknown payment mode |
