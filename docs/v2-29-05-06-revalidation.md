# V2-29-05-06 integrated content revalidation — 2026-12-07
Evidence: https://github.com/jyhome1228-cyber/jungwoljae/actions/runs/47752803530
Candidate commit: 27004b3f589548efabce154050527c2981321508
Actual GitHub Actions run #16: routes, content, calendar, browser and regression passed; release and Firebase failed.
Calendar: 225 assertions. Browser: 30/30 using mock calendar and isolated external traffic.
| Service | Samples | Valid | Editorial ready | Body chars |
|---|---:|---:|---:|---|
| Daily |1200|1200|1200|821–1079|
| Tomorrow |1200|1200|1200|948–1212|
| Natal |1200|1200|0|1789–2252|
| Compatibility |1200|1200|0|1390–2180|
| Work money |1200|1200|720|1418–1605|
| Annual |1200|1200|0|713–764|
| Guide |1200|1200|1200|391–515|
Total: 8400 structurally valid, 4320 editorial-ready (51.43%). Previous baseline 3260/8400 (38.81%).
No repeated sentence warnings in this sample. Annual generic calendar planning is not calculated monthly fortune and does not count toward editorial length or monthly period completeness.
Firebase compilation remains failed at review service allowlist line 60 and subsequent parser errors. Production rules and live deployment not tested or changed.
Release hold: maintain existing criteria; do not pad content or reduce security conditions solely to obtain green status. Next: resolve actual rules compiler issue, then expand meaningful natal/compatibility/work-money material and verify independently sourced monthly calendar boundaries before annual predictions. Browser pass is not production Firebase confirmation.