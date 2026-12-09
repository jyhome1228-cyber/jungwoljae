# V3-01 UX source audit — 2026-12-07
Scope: main and renewal/v2. Source inspection only, not a live visual audit.
User feedback: browser date/time popup, misplaced region field on tomorrow, visible leap-month checkbox on solar, paragraph grouping and wrapping, insufficient daily reading depth.
| Service | main | renewal/v2 | Priority |
|---|---|---|---|
| Today | native date/time; dynamically injected region | date selects; mounted hour/minute; common region | P0 |
| Tomorrow | quick form, native date/time; dynamically injected region | same daily form module as today | P0 |
| Natal | no form | common daily form | P1 |
| Compatibility | separate AM/PM selectors | two profiles, common hour/minute mount | P1 |
| Work/money | separate form, text region | common daily form | P1 |
| Annual | absent | common daily form | P1 |
| Guide | separate form, text region | separate guide form, shared time mount | P1 |
| Five elements | legacy selectors and text region | legacy retained | P1 |
| Relationship | legacy selectors and text region | legacy retained | P1 |
| Lucky number / important day / moving day | quick native date/time | legacy retained | P1 |
Region position: main fortune-form.js and tomorrow-submit.js dynamically construct region fields; inspect container placement and CSS in V3-06. Exact rendered misalignment not proven by source alone. Solar leap visibility requires browser check of hidden overrides. V2 hidden original time input is protected by design-system [hidden] rule, but HTML still contains type=time as canonical value. New time selector tests must verify hour/minute selection, unknown toggle, save/load, and both profiles.
Content: V2 daily-report currently emits four blocks (narrative, interpretation, situation, advice); possible overlapping meaning. Result renderer emits each as p. reportToText joins paragraphs with single newline; preserve paragraph boundaries in copy/archive/print. Existing browser suite checks visibility and horizontal overflow, not semantic grouping or layout alignment. Add parity tests, paragraph counts and minimum meaningful content, no manual line breaks, no clipping, screenshots at 320/390/768/1024/1440.
V3-02 design tokens; 03 date; 04 time; 05 profile; 06 layout; 07 results; 08 editorial; 09–16 service content; 17–20 QA and release. Keep existing calculation/security contracts. No production merge. Use explicit preview approval and isolated QA data. Current audit does not claim deployed fixes or actual browser results for recent changes.
