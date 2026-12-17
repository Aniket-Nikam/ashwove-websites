# Night Garden · Spatial hierarchy and motion · 17 December 2026

[Approved source checkpoint](https://github.com/Aniket-Nikam/ashwove-websites/commit/411876a9b5b5bdd533a19ef4f7a7c74aba5fb195) · [Local preview](http://127.0.0.1:4320/) · review/Chapters.html contains the new local films and full-resolution stills. The release and rollback instructions in RELEASE.md still apply. The current evidence uses the final- prefix. Keep the shell and arrival.js together when promoting or rolling back. No change to the three standalone codebases, prices or brief logic.

## Findings and evidence

- Reviewed rc-1440-projects.mp4 at each founder timestamp. The live frame faded up underneath a still-visible moving copy. Different transforms made both the deck and mirror appear twice. The garden source and the animated school are different illustrations. Fading between them superimposed the children and trees.
- Cinema Seat Preview in CREATIVE-ENGINEERING.md, selected via DESIGN-ENGINEERING-INDEX.md, informed the reversible pose calculation. Viewer.tsx moves the selected scene immediately while assets prepare. motion.ts uses a separate light layer and complementary step timing for the moving art and live frame. Supporting objects enter separately through arrival.js. No added wait. Cancel stays stationary. The 8.5-second readiness fallback remains.
- FREQUENCY registers the player against the unrotated dimensions and centre of its package, with the tray taking shape behind it. VELLUM matches the portrait crop and rotates the rim independently of the face. Little Rill follows the roof through the portrait or landscape crop, then lifts the same poster inside the live theatre to uncover its actors. The return runs in reverse. Compare register, arrival, leave and release in each project group. Stills sample paused parent animations. Use the films for the actual timing.
- SYLVAIN in REFERENCE-STUDIES.md informed optical grouping. flow.css uses a small spacing unit, grouped gaps and separate chapter intervals. The Selected Work label is now a full Italiana heading. Compare bridge, catalogue, all three plates, studio, fees, brief1 and footer at each width. Lighting varies along the existing blue range. main.tsx eases movement at the edges and holds secondary artwork still around the reading position. No pinned sections or added scroll controls.
- The return action now leads with a left arrow, Kept Light and the actual Ashwove lettering. The demo caution moved to the portfolio introduction and individual cases. Compare open, hover and focus stills. The 320px touch check verifies the button clears the live frame.

## QA

Chromium on Windows at 1440×900, 1024×768, 768×1024, 390×844 and 320×844. Production build, type checking, six catalogue tests and lint completed with no errors. Repository lint still reports 162 warnings and 112 informational findings. The review exercised scrolling in both directions, reduced motion, a saved and edited brief, direct visits, case returns, browser history, keyboard escape, retry, cancellation, resize and double activation. Standalone checks exercised audio playback, colour and appointment selection, and an invalid local visit request.

journeys.mjs sampled computed opacity during 12 cold and warm legs. Every sampled pair had exactly one visible owner and each leg switched once. This assertion checks the two layers in the parent. It cannot certify every compositor frame inside a separate document. Standalone subpages without the original hero cannot provide the same matched geometry. Real devices, other browser engines and hosted networks remain independent QA work. No new spending or deployment.


## Unrecorded frame timing

Run node night-check.mjs --perf and repeat with --phone. Each cell is median / p95 / maximum in milliseconds, followed by the count over 50 ms. Two visits per project. These are local requestAnimationFrame intervals. Phone figures use a Chromium viewport on the same machine.

| Journey | 1440 × 900 | 390 × 844 |
| --- | --- | --- |
| Down and up | 16.7 / 16.8 / 33.4 · 0 | 16.7 / 16.7 / 16.8 · 0 |
| FREQUENCY in | 16.7 / 33.4 / 50 · 0 | 16.7 / 16.8 / 16.8 · 0 |
| FREQUENCY out | 16.7 / 33.4 / 33.4 · 0 | 16.7 / 16.7 / 16.8 · 0 |
| VELLUM in | 16.7 / 33.3 / 33.4 · 0 | 16.7 / 16.7 / 16.8 · 0 |
| VELLUM out | 16.7 / 33.3 / 50.1 · 1 | 16.7 / 16.7 / 16.8 · 0 |
| Little Rill in | 33.3 / 50 / 116.7 · 4 | 16.7 / 16.8 / 50.1 · 2 |
| Little Rill out | 33.3 / 50 / 66.6 · 2 | 16.7 / 16.7 / 16.8 · 0 |

Little Rill remains the slowest desktop handoff. Its local CMS and live theatre took up to 3.02 seconds to prepare in the case checks. Preparation is visible and cancellable. The gallery check verified 197 local media references and the four studio routes.
