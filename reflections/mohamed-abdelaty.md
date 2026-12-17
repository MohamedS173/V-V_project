# Individual Reflection — Mohamed Abdelaty (`320230191`)

> **DRAFT NOTICE:** This is a structured draft based on project artifacts and commits. **You must rewrite this in your own words before final submission.**

## 1. My Contributions
- **Planning & Risk Analysis:** Co-authored [test-plan.md](../docs/plan/test-plan.md) and [risk-register.md](../docs/risks/risk-register.md) (`3994b15`, `1587860`), establishing the risk-based prioritization of `P0` financial/admin modules over `P2` public features.
- **Black-Box Test Design:** Derived [ep-bva-design.md](../test-design/ep-bva/ep-bva-design.md), [checkout-decision-table.md](../test-design/decision-table/checkout-decision-table.md), and [withdrawal-state-model.md](../test-design/state-model/withdrawal-state-model.md) (`bac74b7`) strictly from revised requirements prior to inspecting source code.
- **Component, Integration & White-Box Testing:** Automated `22` black-box component tests (`2dd378d`), `7` API/financial/lockdown integration tests (`ed8c008`), and the white-box coverage cycle (`30ec2d8`, `17bef4a`, `063460e`) lifting `promoPricing.js` to `100%` statements / `91.17%` branches and `eventVaultService.js` to `58.84%` statements / `46.32%` branches.

## 2. Challenges Faced
- **Unexported Helper Testing:** `withdrawalEligibility` in `eventVaultService.js` was not exported directly, requiring careful DB mocking through `getVaultOverviewForHost` and `withdrawEventVaultToHost` to exercise its branches.
- **Unspecified HTTP Status Codes (`REV-14`):** Requirements omitted exact REST status codes (`201` on top-up, `423` on lockdown, `400` vs `403` on vault ownership), which initially caused assertion mismatches until documented in `test-cases.md` (`2b004fa`).

## 3. Lessons Learned
- Designing black-box cases before reading code prevents confirmation bias.
- Achieving `100%` statement coverage on `promoPricing.js` still does not guarantee business correctness if edge-case requirements (such as negative `discountValue` rejection) are unspecified.
