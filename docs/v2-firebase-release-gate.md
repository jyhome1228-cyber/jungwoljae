# Firebase release gate — V2-28-02

## Local verification (never production)
Use a supported Node.js version (22 LTS recommended) and a Java runtime compatible with the Firestore emulator.
```sh
npm install
npm run qa:firebase
npm run qa:routes
npm run qa:content
npm run qa:release
```
The Firebase QA command explicitly uses demo-jungwoljae-qa. No default production project alias is committed.
The release content gate currently has known failures; do not waive them automatically.
Commit a reviewed package-lock.json after resolving dependencies.

## Before production changes
- Confirm access to the exact Firebase project jungwoljae and the intended Firestore database.
- Export/copy the currently published rules from Firebase Console; retain the rollback version and compare with this branch.
- Run emulator tests; inspect actual rule compiler output. Test legacy clients separately because their record schema differs.
- Review public create access: exact shape checks do not prevent automated traffic or cost abuse. Use quotas/budget alerts and evaluate App Check, retention and migration of legacy PII logs.
- Confirm user-data retention and the privacy notice before any changes to production collection policy.
- No service-account key or credential should be committed.

## Staging smoke test
Use synthetic profiles only. Verify seven services from input to rendering; inspect request/calculated or partial/rendered and failure diagnostics. Verify signed-in private saving and account separation. Confirm unauthorized users cannot read telemetry. Check Korean midnight boundaries and admin query behavior. Confirm browser and calendar accuracy separately.

## Production release (manual approval)
After all prerequisites pass, an authorized operator may publish reviewed rules with:
```sh
npx firebase deploy --only firestore:rules --project jungwoljae
```
Do not execute before approval, backup and emulator success. This command is not executed by this commit.
Deploy site only after rule compatibility is confirmed. If failures appear, republish backed-up rules and revert the site release as appropriate; never delete live collections as a rollback mechanism.

## Current evidence
Configuration and emulator test source added to renewal/v2. No npm installation, emulator run, production console access, rules deployment, real log receipt or live account test has been verified. Public telemetry write abuse and legacy personal-data logging remain release-review items.
