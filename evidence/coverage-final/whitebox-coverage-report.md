# White-Box Coverage Report

**Targets (per CSC411 Proposal):**
1. `computePerTicketPromoTotals` in `backend/utils/promoPricing.js`
2. `withdrawalEligibility` in `backend/services/eventVaultService.js`

---

## 1. Initial vs. Final Coverage Comparison

| Target File | Initial Stmts | Final Stmts | Initial Branch | Final Branch | Initial Evidence | Final Evidence |
|---|---|---|---|---|---|---|
| `backend/utils/promoPricing.js` | **88.00%** | **100.00%** | **44.11%** | **91.17%** | [coverage-initial.txt](../coverage-initial/coverage-initial.txt) | [coverage-final.txt](./coverage-final.txt) |
| `backend/services/eventVaultService.js` | **41.15%** | **58.84%** | **32.03%** | **46.32%** | [coverage-initial.txt](../coverage-initial/coverage-initial.txt) | [coverage-final.txt](./coverage-final.txt) |
| **Combined** | **45.81%** | **62.94%** | **33.58%** | **52.07%** | — | — |

---

## 2. Exact Uncovered Lines/Branches & Reasons

1. **`promoPricing.js` (Remaining 8.83% branch gap — lines `17–22, 31`):**
   - Defensive `|| 0` short-circuit fallbacks on `roundMoney(explicitUnitPrice) || 0` and `Number(discountValue || 0)` when `discountValue` is falsy inside the `percent` branch.
2. **`eventVaultService.js` (Remaining 41.16% stmt / 53.68% branch gap):**
   - **Inside `withdrawalEligibility` (lines `456–484`):** Only lines `458` (`!event`) and `467` (`!vault`) remain uncovered because `withdrawalEligibility` is an **unexported internal helper** and both callers (`getVaultOverviewForHost`, `withdrawEventVaultToHost`) already guard `if (!event)` and `if (!vault)` before invoking it.
   - **Other functions in `eventVaultService.js`:**
     - `66–67`: `ensureVaultSchema` error-catch branch when `ALTER TABLE` fails unexpectedly.
     - `190–219`, `264–267`, `271`, `278`, `280`: `buildLegacySnapshot` & `ensureEventVaultRow` legacy migration backfill when an existing event has no `event_vaults` row.
     - `340–444`: `addBookingPaymentToVault` and `processRefundFromVault` (exercised end-to-end in integration tests `TC-INT-02`, `TC-INT-03`, `TC-ACC-01` rather than isolated unit mocks).
     - `493, 501, 596–597`: `getVaultOverviewForHost` / `withdrawEventVaultToHost` defensive `!event` / `!vault` branches when `ensureEventVaultRow` returns null.
     - `534–571`: `getVaultTransactionsForHost` and `releaseEventVaultIfExpired` (cron lifecycle batch release).
     - `666–670`: `withdrawEventVaultToHost` `catch` rollback block on unexpected DB exception.

---

## 3. Why 100% Coverage Does Not Prove Correctness
Even `100%` statement or branch coverage on `promoPricing.js` does not prove correctness:
- Coverage measures **executed paths**, not specification completeness (e.g., missing rules for negative `discountValue`, promo stacking, or currency rounding policies).
- Incorrect business assertions or omitted boundary requirements can still achieve 100% code coverage while failing user expectations.
