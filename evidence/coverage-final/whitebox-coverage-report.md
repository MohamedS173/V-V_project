# White-Box Coverage Report

**Targets (per CSC411 Proposal):**
1. `computePerTicketPromoTotals` in `backend/utils/promoPricing.js`
2. `withdrawalEligibility` in `backend/services/eventVaultService.js`

---

## 1. Initial vs. Final Coverage Comparison

| Target File | Initial Stmts | Final Stmts | Initial Branch | Final Branch | Initial Evidence | Final Evidence |
|---|---|---|---|---|---|---|
| `backend/utils/promoPricing.js` | **88.00%** | **100.00%** | **44.11%** | **91.17%** | [coverage-initial.txt](../coverage-initial/coverage-initial.txt) | [coverage-final.txt](./coverage-final.txt) |
| `backend/services/eventVaultService.js` | **41.15%** | **51.32%** | **32.03%** | **40.69%** | [coverage-initial.txt](../coverage-initial/coverage-initial.txt) | [coverage-final.txt](./coverage-final.txt) |
| **Combined** | **45.81%** | **56.17%** | **33.58%** | **47.16%** | — | — |

---

## 2. Gap Analysis & Remaining Uncovered Branches

1. **`promoPricing.js` (Remaining 8.83% branch gap — lines `17–22, 31`):**
   - Defensive `|| 0` fallback branches (e.g., `roundMoney(explicitUnitPrice) || 0` when `explicitUnitPrice > 0`, and `Number(discountValue || 0)` when `discountValue` is falsy inside the `percent` branch) are defensive short-circuit fallbacks.
2. **`eventVaultService.js` (Remaining 48.68% stmt / 59.31% branch gap):**
   - `withdrawalEligibility` is an **unexported internal helper** (`module.exports` exports `getVaultOverviewForHost` and `withdrawEventVaultToHost`).
   - Within `withdrawalEligibility` (lines `456–484`), lines `458` (`!event`) and `467` (`!vault`) are unreachable through `withdrawEventVaultToHost` and `getVaultOverviewForHost` because both callers already check `if (!event)` and `if (!vault)` before calling `withdrawalEligibility`.
   - Other uncovered lines in `eventVaultService.js` (`190–219`, `340–444`, `534–571`, `618–670`) belong to legacy snapshot backfill, `addBookingPaymentToVault`, `processRefundFromVault`, and `releaseEventVaultIfExpired`, which are exercised in integration tests rather than isolated `withdrawalEligibility` unit tests.

---

## 3. Why 100% Coverage Does Not Prove Correctness
Even achieving `100%` statement or branch coverage on `promoPricing.js` does not prove correctness:
- Coverage measures **which lines/branches executed**, not whether the business specification is right (e.g., missing requirements such as currency rounding rules, promo stacking restrictions, or expired-event edge cases).
- Incorrect assertions or missing boundary conditions (e.g., `discountValue < 0` in `computePerTicketDiscount` is only clamped at the end via `Math.max(0, ...)` rather than rejected) can still pass 100% coverage while violating business expectations.
