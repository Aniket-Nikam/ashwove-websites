# Little Rill representative pages: visual approval milestone

7 December 2026. Founder approved the scope in principle from baseline ce0112e, with a stop before extending remaining pages. **These are rendered implementations awaiting visual approval**, not a finished Advanced site. ₹0; no public deployment/account/customer contact.

- <http://127.0.0.1:8091/programmes/>: native CMS programme chapters, botanical opening, two illustrated age groups, practical learning moments and programme-prefilled visit links.
- <http://127.0.0.1:8091/plan-a-visit/>: substantial visit/admissions experience with a garden postcard, practical expectations, synthetic planner, honest receipt explanation and return journey.

The same Fraunces/Atkinson hierarchy, island navigation, yellow rounded controls, green/blue paper and garden artwork extend into distinct layouts. The programmes page reads as illustrated chapters; the visit page is a welcoming postcard and functional planner. Ordinary copy is still, with restrained botanical/hover/feedback motion and reduced-motion fallback. Existing homepage composition/content stays intact; primary visit links now lead to the real route and Programmes navigation retains its original position. No new design research or universal DESIGN.md.

## Editing and reliability

Native Pages IDs 44/45 hold titles, lead blocks and excerpts. Programmes IDs 48/49 hold title/body plus age, form label, image URL, learning focus and moments. Open Programmes in WP admin, then its bottom **Meta Boxes** drawer; focus its label and Enter if needed. Save/reload/frontend updates were verified through actual native controls. Existing administrator only; no additional account or limited-role certification. Additional secondary template copy/art layers remain code-managed in this milestone; do not claim every art layer is editable.

The form pulls programme choices from CMS records. `request_id` identifies one sample attempt; an atomic WordPress option insert locks delivery, successful retries replay the stored result for ten minutes, changed-payload key reuse is rejected. Explicit “Try another sample request” resets the UUID. Nonce, allowlists, honeypot and eight-per-ten-minute hashed-IP bucket bound requests; expired request options are cleaned in bounded batches. No raw IP or child details stored. Rate/expiry tests use reserved synthetic identities and clean only fixture keys. Missing private mail isolation fails honestly, rather than claiming success. Final production spam/destination policy is not implied.

`scripts/representative-pages.php` is additive and refuses a nonprivate demo. It never reseeds Home or overwrites an existing slug. Do not rerun installation against editor changes. New scope requires backups/selective migration, not a stale full DB import.

## Evidence / current acceptance

Local evidence: `../../evidence/representative-pages/2026-12-07/`.

- `rill-programmes-{1440,768,390,320}.png`, `rill-visit-{1440,768,390,320}.png`: exact URL full-resolution captures.
- `functional-checks.json`: prefill, real duplicate/invalid/replay protection, UI fixture failure/retry and fresh-key reset.
- `cms-ui-checks.json`, `rill-programme-editor-save.png`, `rill-programme-edited-frontend.png`: real editing proof; originals restored.
- `little-rill-home-editor-unobscured.png`: improved authoring preview, no Home save.
- `browser-qa.json`: Chromium/Firefox/WebKit across desktop/390/320, single H1, no overflow/loaded-image error/page error; axe at 390/320 has no listed A/AA violations. WebKit is not actual Safari/iOS. Full manual WCAG/physical-device acceptance is not claimed.
- `backup-check.json`, `restore-check.json`: independent pre-change restore preserves five original entries, 35 upload files, 56 receipts. Later new entries still need final current-state release/restore rehearsal.
- `lighthouse-rill-programmes.json`: one local desktop run (13.7.0): 99 performance, 100 accessibility, 100 best practices, 69 SEO. Staging noindex is intentionally retained. No ranking/field/certification promise.

Remaining approved pages, current-data restore, role-based handover and real production delivery/HTTPS are later gates. No real booking or external email. Preserve the existing fictional school safeguards. Stop here for founder visual review.
