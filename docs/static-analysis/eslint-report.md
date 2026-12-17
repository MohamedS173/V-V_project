# Static Code Analysis Report (ESLint)

**Tool:** ESLint `v10.17.0` (`eslint.config.mjs`)  
**Targets:** `backend/**/*.js` and `frontend/js/**/*.js`  
**Raw Logs:**
- Initial un-tuned run: [eslint-initial.txt](../../evidence/logs/eslint-initial.txt) (`134` problems: `17` errors, `117` warnings)
- Refined config run: [eslint-refined.txt](../../evidence/logs/eslint-refined.txt) (`57` problems: `0` errors, `57` warnings)

---

## 1. Separating Genuine Issues from Noise

| Finding Category | Count (Initial → Refined) | Classification | Explanation & Resolution |
|---|---|---|---|
| Missing runtime globals (`AbortController`, `L`, `performance`, `requestAnimationFrame`) | 12 errors → 0 | **Noise (Config)** | `backend/services/aiDecisionService.js:141` uses Node 22 built-in `AbortController`; `frontend/js/create-event-page.js:435-471` uses Leaflet `L`; `frontend/js/post-event-dashboard.js:68-75` uses browser `performance` & `requestAnimationFrame`. Resolved by declaring globals in `eslint.config.mjs`. |
| ES module `import`/`export` in `frontend/js/mvc/**/*.js` | 5 errors → 0 | **Noise (Config)** | `headerMenuController.js`, `bootstrap.js`, `supportController.js`, `supportModel.js`, `supportView.js` are loaded as `<script type="module">`. Resolved by setting `sourceType: "module"` for `frontend/js/mvc/**/*.js`. |
| Unused catch parameter `_` | 60 warnings → 0 | **Noise (Style)** | Intentional `catch (_)` blocks were flagged before adding `caughtErrorsIgnorePattern: "^_"`. |
| **Empty `catch` / block statements (`no-empty`)** | **26+ warnings (Refined)** | **Genuine Issue** | Silent `catch {}` blocks in financial and booking paths (e.g., `walletController.js:235,360,694`, `bookingController.js:401,576,867`, `eventVaultService.js:667`, `platformWalletService.js:185`, `adminController.js:249,872,1434,1742`, `venueOwnerEscrowService.js:141,353,516,855`) can swallow rollback or logging errors without diagnostic trace. **Proposed resolution:** Log errors or explicitly handle rollback failures rather than silently ignoring them. |
| **Unused imports / assigned variables (`no-unused-vars`)** | **31 warnings (Refined)** | **Genuine Issue (Code Hygiene / Dead Logic)** | Examples: `eventController.js:15-27,218,868` (`ensureWalletInfrastructure`, `creditWalletRefundInTransaction`, `processRefundFromVault`, `estimateBookingAmountFromEventPricing`, `listingFee`), `paymentController.js:8` (`confirmVenueBookingAfterPayment`, `calculateListingFee`), `venueOwnerEscrowService.js:164,284,361` (`forceFullRefund`, `pendingPlatformFee`, `adminUserId`), `reserve-seat-flow.js:10` (`currentStep`). **Proposed resolution:** Remove dead imports/variables or verify whether `forceFullRefund` / `pendingPlatformFee` indicate incomplete logic. |

---

## 2. CI Gate Policy
In `.github/workflows/`, `npm run lint` runs with ESLint's default error-on-exit-1 behavior (`0` errors required, warnings reported) so genuine syntax/undef errors block the pipeline while legacy `no-empty`/`no-unused-vars` warnings remain tracked.
