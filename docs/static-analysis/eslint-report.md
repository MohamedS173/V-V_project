# Static Code Analysis Report (ESLint)

**Tool:** ESLint `v10.17.0` (`eslint.config.mjs`)  
**Targets:** `backend/**/*.js` and `frontend/js/**/*.js`  
**Raw Logs:**
- Initial un-tuned run: [eslint-initial.txt](../../evidence/logs/eslint-initial.txt) (`134` problems: `17` errors, `117` warnings)
- Refined config run: [eslint-refined.txt](../../evidence/logs/eslint-refined.txt) (`57` problems: `0` errors, `57` warnings)

---

## 1. ESLint Configuration: Before vs. After

| Aspect | Before (Initial Run) | After (Refined Run) | Proof That No Real Rule Was Disabled |
|---|---|---|---|
| **Enabled Rules** | `no-undef: error`, `no-dupe-keys: error`, `no-unreachable: error`, `no-unused-vars: warn`, `no-constant-condition: warn`, `eqeqeq: warn`, `no-empty: warn` | **Identical** (`no-undef`, `no-dupe-keys`, `no-unreachable`, `no-unused-vars`, `no-constant-condition`, `eqeqeq`, `no-empty` all remain active) | Zero rules were turned off or downgraded. |
| **Backend Globals** | `require`, `module`, `exports`, `process`, `console`, `Buffer`, timers, `URL`, `fetch` | Added `AbortController` | `aiDecisionService.js:141` uses Node 22 built-in `AbortController`. |
| **Frontend Globals** | Browser DOM/storage/timers, `io`, `Chart` | Added `performance`, `requestAnimationFrame`, `L` | `post-event-dashboard.js:68-75` uses standard browser timing APIs; `create-event-page.js:435-471` uses Leaflet `L` loaded via `<script>`. |
| **ES Module Scope** | All `frontend/js/**/*.js` parsed as `sourceType: "script"` | Added override `sourceType: "module"` for `frontend/js/mvc/**/*.js` | `mvc/` files are loaded as `<script type="module">` and use ES `import`/`export`. |
| **Unused-Vars Option** | `argsIgnorePattern: "^_"`, `varsIgnorePattern: "^_"` | Added `caughtErrorsIgnorePattern: "^_"` | Eliminated 60 false-positive warnings on intentional `catch (_)` blocks while keeping all unused `err` / `e` / dead variable warnings active. |

---

## 2. Proof: Initial 17 Errors Were Config Noise
Every single one of the `17` initial errors in [eslint-initial.txt](../../evidence/logs/eslint-initial.txt) came from missing environment metadata, not defective code:
1. **1 `no-undef` (`AbortController`)** in `backend/services/aiDecisionService.js:141` (Node 22 global).
2. **8 `no-undef` (`L`)** in `frontend/js/create-event-page.js:435,439,448,449,462,463,467,471` (Leaflet global).
3. **3 `no-undef` (`performance`, `requestAnimationFrame`)** in `frontend/js/post-event-dashboard.js:68,73,75` (Browser Web APIs).
4. **5 Parsing errors (`import`/`export` with `sourceType: script`)** in `frontend/js/mvc/common/headerMenuController.js:1`, `mvc/support/bootstrap.js:1`, `supportController.js:1`, `supportModel.js:17`, `supportView.js:31`.

**Rules Turned Off:** None. Only `caughtErrorsIgnorePattern: "^_"` was added to `no-unused-vars` so intentional `catch (_)` blocks are not flagged as warnings.

---

## 3. Genuine Findings vs. Noise (Refined Run: 0 Errors, 57 Warnings)

| Finding Category | Count (Initial → Refined) | Classification | Location & Explanation | Proposed Resolution |
|---|---|---|---|---|
| Missing globals & ES module `sourceType` | 17 errors → 0 | **Noise (Config)** | Listed in Section 2 above. | Resolved in `eslint.config.mjs` without disabling rules. |
| Intentional `catch (_)` | 60 warnings → 0 | **Noise (Style)** | Underscore-prefixed ignored catch parameters. | Configured `caughtErrorsIgnorePattern: "^_"`. |
| **Empty `catch` blocks (`no-empty`)** | **26 warnings** | **Genuine Issue** | Silent `catch {}` blocks in financial/booking code (`walletController.js:235,360,694`, `bookingController.js:401,576,867`, `eventVaultService.js:667`, `platformWalletService.js:185`, `adminController.js:249,872,1434,1742`, `venueOwnerEscrowService.js:141,353,516,855`, `socketHandler.js:361,380`) can swallow rollback or error signals. | Log caught errors or explicitly handle rollback failures. |
| **Unused imports / variables (`no-unused-vars`)** | **31 warnings** | **Genuine Issue (Dead Code / Hygiene)** | E.g., `eventController.js:15-27,218,868` (`ensureWalletInfrastructure`, `creditWalletRefundInTransaction`, `processRefundFromVault`, `estimateBookingAmountFromEventPricing`, `listingFee`), `paymentController.js:8` (`confirmVenueBookingAfterPayment`, `calculateListingFee`), `venueOwnerEscrowService.js:164,284,361` (`forceFullRefund`, `pendingPlatformFee`, `adminUserId`), `reserve-seat-flow.js:10` (`currentStep`). | Remove unused imports/variables or audit whether `forceFullRefund` / `pendingPlatformFee` indicate incomplete logic. |

---

## 4. CI Gate Policy
`npm run lint` exits non-zero on any ESLint `error` (`0` errors required). Legacy `no-empty` and `no-unused-vars` warnings remain visible in CI logs and tracked here.
