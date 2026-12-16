# Night Garden | Founder review

The approved Night Garden opening remains in Italiana with DM Sans, ivory on ultramarine, translucent petals and gold stamens. Kept Light and the finished applications are proposals for founder review. The isolated study at a4fe8f0, Imprint at 6ed3b39 and Turn at 64d4020 are recoverable. The previous entries and the studies remain in source. None of the three standalone repositories was edited.

## Review locally

Use the existing Node installation, dependencies and Chromium configured by browser.mjs. With the existing local WordPress lab on 8091, F–01 files, VELLUM build and Little Rill theme available, run npm run build and npm run preview from the repository root. The host reads FREQUENCY_DIR, VELLUM_DIST and RILL_IMAGES if these live outside their usual workspace locations. A fresh host starts all adapters. The --night-rill flag serves just 4315 when the earlier local preview is still running. Never start two listeners on the same port.

- http://127.0.0.1:4310/ — studio, discovery, selected work, process, pricing, brief and close
- http://127.0.0.1:4310/night/identity.html — concepts, reasoning, primary and wordmark SVGs, one-colour proofs and 16–48 px favicon tests
- /work/frequency, /work/vellum and /work/little-rill — case studies
- review/Night-Garden.html — local evidence album, kept out of Git alongside the recordings and original-size PNGs

## Identity

I drew three marks, compared their silhouettes at 158 and 16 CSS pixels and then lettered Ashwove as seven paths. Splice keeps a join between two changed edges, but looks architectural. Afterimage retains the outline of an earlier arch, but the narrow tips lose definition at favicon scale. Kept Light preserves a diamond between two opposing cuts. The silhouette can move without displacing its centre. The two pieces shift on hover and keyboard focus, with a still version for reduced motion. A slightly larger diamond helps the miniature icon.

The serif contrast in the custom signature relates to Italiana. The low crossbar, forward cut at the h, rounded s and repeated angles in w and v belong to the brand lettering. Compare the opening and footer PNGs with the three open-project PNGs. The return control uses the same symbol and clear language with different outer geometry and placement for the three projects. The wordmark, mark and logo variations are original SVG paths in public/night. This is a design proposal, without trademark clearance.

## From evidence to implementation

Selected from Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md. No other reference pixels or designs are bundled.

- SYLVAIN, REFERENCE-STUDIES.md — make text grouping work in portrait. The opening keeps its typography and moves navigation into a keyboard-operated menu on narrow screens. See opening, menu and keyboard PNGs at 390 and 320, compared with 1440.
- Reva, REFERENCE-STUDIES.md — identity should carry information. Discovery stems respond to actual keep choices and feed the brief. The same botanical vocabulary marks service selection and progress. See keep, care and brief1–3. The independent brand symbol stays separate from the botanical controls.
- Cinema Seat Preview, CREATIVE-ENGINEERING.md — derive forward and reverse poses from common measured coordinates. Flower position samples the discovery branch end. The transient portfolio layer uses the selected source and measured live destination bounds. Compare the two projects recordings in both directions and the matching stills. A still does not establish motion.

The earlier garden-1440.mp4 showed the old work visual being unmounted before the new image was decoded. The final selector keeps the three originals mounted, awaits decode and rejects superseded selections. VELLUM gets a defined reflective rim. Little Rill has an irregular paper edge and a separate flying bird. Source art stays visible while the chosen site loads. A modal owns focus, progress, failure, retry and exit. The 8.5 second readiness limit bounds initial loading. Origin and source checks constrain adapter messages. One temporary anchor travels while the real iframe stays at viewport size. Entry and exit reuse the same timeline. The moving deck aligns with the live player, the portrait turns toward the reflected manicure, and the bird leads into the paper theatre. Inner pages without a matching landmark use the last known framing or viewport fallback. The actual documents remain independent. No screenshot replacement or claim of uninterrupted rendering between origins.

The old fixed flower trajectory crossed the discovery controls. The revised trajectory uses the branch coordinates, changes contrast in transit and follows the branch out of view. Generated WebPs replace synchronous petal drawing on each visit. Run node night-assets.mjs to render them again from the original seeded botany.ts. Existing Fontsource packages retain their licence files. Vite emits bundle-licenses.md. Artwork for the three projects is served from the existing local sources. The adapter routes the school scene script and its image requests through one origin. A previous cross-origin WebGL texture failure disappeared and the local theatre reported two live rigs.

## Commercial scope

Checked against Revenue-HQ/SERVICE-CATALOG.md and BUSINESS.md. Existing src/catalog.ts supplies USD fees of $299 for one homepage, $599 up to four pages, $999 up to eight and Advanced from $1,299 up to twelve. A focused change requires a quote. Optional Care costs $59 per month for one site with a 30-minute cap, no rollover or emergency cover. The service details and downloaded brief include scope limits, revision rounds, access dependencies, external costs and the defect window. Unpriced additions stay separate.

Only the present site address is required. Preservation selections, requested functions, conditional tools, estimated cost and editable detail groups feed the local text download. In-page steps and browser history retain in-memory entries. A reload or leaving the page can clear the form. No contact endpoint is configured or asserted. The customer can copy or download a draft for their existing conversation. A verified recipient and authorized delivery test remain necessary before public enquiry intake.

## Verification

Chromium viewport sizes were 1440×900, 1024×768, 768×1024, 390×844 and 320×844. Tested the production build, keyboard focus, reduced motion, rapid selections, download contents, all base offers, Care, edit and back paths, conditional fields, history, interrupted entry, cancellation, failed readiness and retry. Verified same project and scroll on return from all three viewers and all three case studies at desktop and phone sizes. Direct interaction checks reached F–01 playback, VELLUM swatch selection and appointments, and Little Rill's WordPress visit page with a synthetic missing programme rejected locally. No real submission. Tests are not a full accessibility audit or a guarantee on other browsers or physical devices.

Two six-second headless 1440×900 scroll runs from the opening to work and back sampled 327 and 340 requestAnimationFrame callbacks. Both had a 16.7 ms median and 33.3 ms p95, with no intervals above 50 ms. The live applications are heavier. On the second run, measuring twice per direction, the parent frame intervals in milliseconds were

| Live destination | Entry median / p95 | Return median / p95 | Longest |
|---|---:|---:|---:|
| F–01 FREQUENCY | 16.7 / 33.3 | 16.7 / 33.4 | 50.1 |
| VELLUM | 16.7 / 50 | 16.7 / 50 | 83.4 |
| Little Rill | 33.3 / 50 | 33.3 / 50 | 66.7 |

Containment and limiting temporary transform layers helped the largest measured VELLUM outlier in the second sample, but do not establish causation. VELLUM's large moving portrait and the live WebGL theatre remain expensive. The local school usually needed about two to three seconds before entry. No continuous 60 fps claim. These timings exclude video recording and are distinct from load time.

A separate cold and warm pass in fresh Chromium contexts per project at 1280×800, device scale factor 0.75, checked all 12 directional runs. It verified the direction of the visibility change, moving anchor poses, dock timing, selected project, scroll restoration, the case route and Escape from the embedded document. The raw timings are in review/night-journeys.json.

Run npm run check, npm test, node night-check.mjs, node night-check.mjs --perf, node standalone.mjs and node journeys.mjs. Use node night-review.mjs site 1440 390 320 1024 768 and repeat with projects and cases for 1440 390. The film-site, film-projects and film-cases modes write WebM at 1440 and 390. Encode the same stems as H.264 MP4 and run node night-album.mjs. Older Turn-specific capture scripts use the old selectors. No public deployment or paid resource was used.
