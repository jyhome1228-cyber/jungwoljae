# V2 release and rollback runbook — 2026-12-07

## Status: HOLD
Default branch: main. Candidate: renewal/v2. CNAME: jungwoljae.com.
Observed main HEAD at planning time: 48c21f56414320bcfecf6a9825a7f0516577ee35.
This is a reference SHA, not proof of the currently deployed revision. Refresh before release.
GitHub Pages publishing source and actual production revision are not confirmed.

## Release prerequisites
- Install dependencies, review and commit lockfile.
- Run npm run qa:routes, qa:content, qa:release, qa:calendar, qa:firebase, qa:browser.
- Require passing results; do not substitute mock calendar browser tests for real calendar validation.
- Review unfinished natal, compatibility, work-money and annual editorial content; keep incomplete services restricted.
- Verify actual staging authentication, archive, telemetry and admin read permissions using synthetic profiles.
- Review legacy PII collection, abuse protection and Firebase budget controls.
- Confirm hosting publishing source, custom domain, HTTPS and current live revision.
- Obtain explicit production release approval.

## Backup
Record live site revision, candidate revision, hosting settings and published Firebase rules. Preserve a backup branch/tag at the verified live revision and securely retain the published rules separately. Never include user records or credentials in Git.

## Release
1. Verify rules compatibility with both old and new clients in emulator and staging.
2. Publish approved compatible rules only after backup and approval.
3. Merge reviewed candidate using normal pull request, without force push.
4. Confirm hosting deployment status and domain.
5. Smoke test all enabled routes, results, mobile layout, saving and admin logs; use authorized test accounts and synthetic data.
6. Observe errors and telemetry completeness; compare with pre-release baseline.

## Stop and rollback
Stop on any privacy exposure, cross-account access, inability to generate a result, repeated stuck loading, broken sign-in/saving or unexpected production log failure. Investigate telemetry delays rather than assuming abandonment.
Revert the release commit through a reviewed PR and verify the previous site revision is served. If rules caused the incident, restore the verified saved rules after assessing compatibility with currently served clients. Preserve data; never clear collections or force-reset main. Verify recovery and document incident.

## Current release evidence
Only source changes, selected synthetic assertions, and test source preparation are confirmed. Actual Node full suite, Firestore emulator, real package tests, browser suite, production rules and deployment remain unverified. No merge, tag, backup branch or production modification has been performed.
