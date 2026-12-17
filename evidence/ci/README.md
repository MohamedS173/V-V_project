# CI Execution Evidence Checklist

After pushing `main` and `ci-failure-demo` to `origin` (`https://github.com/MohamedS173/V-V_project.git`), save the following artifacts in `evidence/ci/`:

1. **Passing CI Run (`main`):**
   - [ ] GitHub Actions Run URL (e.g. `https://github.com/MohamedS173/V-V_project/actions/runs/...`)
   - [ ] Screenshot showing all stages green (`ESLint`, `db:reset` on MySQL 8.0, `Component`, `Integration`, `System & Acceptance`, `Cucumber BDD`)
   - [ ] Downloaded raw workflow log (`evidence/ci/ci-pass-run.log`)

2. **Controlled Failing CI Run (`ci-failure-demo`):**
   - [ ] GitHub Actions Run URL showing pipeline stopping on the required test stage (`Stage 1 - Component & White-Box Tests`)
   - [ ] Screenshot showing `CONTROLLED FAILURE FOR CI EVIDENCE` and skipped downstream stages (`Integration`, `System & Acceptance`, `Cucumber BDD`)
   - [ ] Downloaded raw workflow log (`evidence/ci/ci-fail-run.log`)
