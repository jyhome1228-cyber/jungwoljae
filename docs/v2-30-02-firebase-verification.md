# V2-30-02 Firebase emulator verification — 2026-12-07

Evidence: https://github.com/jyhome1228-cyber/jungwoljae/actions/runs/47761093414
Verified candidate: b0489f6d1e451820c5bad6f0a554bfb7b98eff26
Firebase job: 146435474436, conclusion success, 270 assertions passed.
The reserved service field access was changed to map.get('service', '') without broadening the allowlist. Rule compiler and emulator authorization suite now pass. Permission-denied output from deliberately prohibited operations is expected.
All technical CI jobs (routes, content structure, calendar, browser, regression, firebase) passed. Editorial release gate remains failed.
Scope: isolated demo project; no production Firebase rules deployment, live telemetry receipt, real account integration, live domain deployment or release approval. Legacy reviews and legacy reading event writes need separate compatibility coverage. Public telemetry writes still require abuse-risk review.
Next: verify actual telemetry writer against emulator, including seven services and missing stage diagnostics; verify admin aggregation against persisted records. Production release remains HOLD.
