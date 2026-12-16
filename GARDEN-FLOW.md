# Night Garden · Spatial revision

The previous implementation remains at 2268f6fe30ee6f71becc3ca71b78e952f3005833. See NIGHT-GARDEN.md for the local preview setup. Open review/Garden-Flow.html locally for the six films and full-size stills. Generated review media stay outside source control.

## Design decisions and evidence

Owners considering a redesign need to see what can change, what will survive and how scope affects cost. The primary action is preparing an editable brief. Night Garden now carries the visitor's choices from Discovery to the closing arrangement. The existing palette, typography and botanical assets remain. Kept Light remains a proposal in navigation, return controls and the footer.

Selected through Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md. These are applications of principles, with verification from the local build.

- SYLVAIN, REFERENCE-STUDIES.md. Group related editorial content by reading order. Exhibition.tsx and flow.css give the sleeves, mirror and school landscape different scales and text positions. Each article places both actions within reach on a continuous page. Compare the three project stills at 1440 and 320 and the reverse scroll in the project films. The click selector and repeated full-height pairs were removed to keep every project discoverable.
- Reva, REFERENCE-STUDIES.md. Give the identity a functional role. Cultivation.tsx and motion.ts trace the process along a stem as the reader advances. The closing bouquet lights for retained choices. Compare Discovery, Studio, closing and the first brief stage in the site films. Extra decorative flowers would make the selection signal ambiguous.
- Cinema Seat Preview, CREATIVE-ENGINEERING.md. Keep a shared spatial reference through a change of state. Passive scroll progress drives the compositions. Viewer.tsx positions project artwork against measured destination anchors, waits for readiness and reverses to the initiating article with scroll and focus preserved. The sleeve layers, mirror ornaments and separate boat and bird have different paths. Corrected the bird origin and mobile school landscape crop. Compare both directions in the project films and intermediate stills. No pinned panels or scroll capture are needed.

## Scope and delivery

Revenue-HQ/SERVICE-CATALOG.md informs the price comparison and editable review. Homepage refresh $299, Starter up to four pages $599, Professional up to eight $999, Advanced up to twelve from $1,299. Custom work requires a quote. Optional Care is $59 per month for up to 30 minutes. The summary separates one-time estimates, recurring charges and items requiring a quote. Basic keyword and competitor review guides page structure on Professional and applicable Advanced work. One conversion event applies only where relevant and authorised. No marketing or AI service is offered.

Discovery carries forward. Visitors can edit requirements, site, scope, budget and contact information without re-entering the brief. Copy and text download are available. Online delivery remains blocked until a verified enquiry destination is configured and tested. No real enquiry was submitted.

## Verification

- Production build, npm run check, six catalogue tests and error-level lint passed. Original standalone sources and dependencies are unchanged. No paid additions or public deployment.
- Chromium site review at 1440×900, 1024×768, 768×1024, 390×844 and 320×844 included sticky control clearance, text and artwork crops, selection persistence and editing. Desktop and phone recordings cover the full journey, project handoffs and cases. Checked keyboard return, Escape inside the frame, history, cancellation, retry, reduced motion and edited text export. No physical device, cross-browser or screen reader sign-off.
- FREQUENCY playback advanced to 0:01. VELLUM swatches and appointments worked. Little Rill rejected an invalid local visit request with HTTP 422. Cold and warm journeys completed for all three. The six films run in real time after trimming capture startup. Separate stills use paused test animations at 33% and 72% entering and 32% and 70% returning. All 173 media references passed the album check.
- Local Chromium frame intervals in milliseconds at 1440×900, two visits per project. Smaller is better. These are observations on one machine.

| Motion | Median | 95th percentile | Max | Frames over 50 ms / total |
| --- | ---: | ---: | ---: | ---: |
| Down and up | 16.7 | 16.8 | 50 | 0 / 342 |
| FREQUENCY in | 16.7 | 33.4 | 50.1 | 1 / 114 |
| FREQUENCY out | 16.7 | 33.4 | 33.4 | 0 / 116 |
| VELLUM in | 16.7 | 50 | 83.4 | 5 / 114 |
| VELLUM out | 16.7 | 33.4 | 49.9 | 0 / 132 |
| Little Rill in | 33.3 | 50.1 | 83.4 | 6 / 84 |
| Little Rill out | 33.3 | 50.1 | 83.4 | 5 / 73 |

Little Rill took roughly 1.5–2.9 seconds to prepare in local checks. Feedback is visible while waiting. The readiness limit is 8.5 seconds. Occasional long frames remain, especially on Little Rill.

## Repeating the review

With local services running and review/ available, run the following from the repository root.

```sh
npm run build
npm run check
npm test
node night-check.mjs
node night-check.mjs --perf
node journeys.mjs
node standalone.mjs
node night-review.mjs site 320 768 1024 1440 390
node night-review.mjs projects 1440 390
node night-review.mjs cases 1440 390
node night-review.mjs film-site 1440 390
node night-review.mjs film-projects 1440 390
node night-review.mjs film-cases 1440 390
```

Encode the six WebM captures as H.264 MP4 with the same stems before running node night-album.mjs. The local review used FFmpeg with 0.58 seconds of startup trimmed.
