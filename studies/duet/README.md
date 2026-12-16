# Ashwove / Two studies for review

Approval gate only. Turn and Imprint remain at 64d4020 and 6ed3b39. Both routes address owners who already have a site. Each offers one way to decide whether to start a redesign.

## Proof — what comes into focus?

At /proof the studio name separates around a photographed eye. A keyboard range moves the patch of photographic detail through ink dots sampled from VELLUM. Scrolling shifts the word halves in opposite directions as the cassette rotates into alignment with its printed shadow. The same print logic sets the scale of the page count and repeats the quoted fee as offset ink. The page selector and optional Care update the scope, total and terms from src/catalog. The estimate is local and does not prefill the existing planner.

This is my stronger candidate for the studio. The visitor directly controls what is legible, and the same visual idea survives a change from an image to a price. The largest risk is that VELLUM's portrait could make the first glance read as beauty editorial. Keep the redesign statement prominent. I separated the dark letterforms from the eye, removed accumulated lens trails and replaced the initial plain estimate with the printed count and price.

## Night Garden — what survives the redesign?

At /garden translucent flowers are drawn from seeded petal contours, fine veins and scattered stamens. A flower travels from behind the wordmark to the point where a redesign brief branches. Brand, content and systems can be kept or removed independently. A selected branch opens into a different gold seed head. The phone layout retains the seed heads and checkmarks while omitting the long connecting stems. Save notes creates a local text file. Nothing is submitted.

This study makes discovery more approachable, especially for someone worried about losing the useful parts of their site. The flower is strongest when it becomes part of the brief. Its link to the portfolio is weaker. I removed the evenly spaced blooms, varied the scale and used a receding botanical imprint behind the project names.

## Evidence and decisions

Selected via Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md. These are design interpretations. No third-party layout, source or pixels were imported from the studies.

- SYLVAIN in REFERENCE-STUDIES.md — group type by reading task. Compare the 1440 and 390 opening PNGs. Proof keeps the focus handle beside the business statement on phones. Garden relocates the flower centres above and below the name.
- Reva in REFERENCE-STUDIES.md — give the identity a job in the controls. Compare business and selection PNGs. The seed heads mark actual decisions. In Proof the same dot changes from a photographic sample to a page-count glyph.
- Cinema Seat Preview in CREATIVE-ENGINEERING.md — derive the moving subject and its context from the same state. The passive scroll listener measures section positions once per requested frame. CSS uses the two progress values for foreground, type and background. Compare transition and return PNGs and both directions in the recordings. No camera library, scroll capture, pinning or timed autoplay. Reduced motion rounds progress and removes tweening.

## Portfolio handoffs

The studies switch authentic project art, story and links together. Frequency tilts into view, VELLUM develops from a portrait and Little Rill separates the paper bird from the school garden. The existing viewer, case studies and planner open in separate tabs. Close the tab to resume the selection. New cross-site choreography is deferred until direction approval.

Proposed forward and reverse matches for the selected direction

1. F–01 FREQUENCY — converge ink dots or pollen onto the two visible reel hubs. Align with the real deck before handing off. On return, follow the hubs out into their original print or flower positions.
2. VELLUM — track the photographed eye as the ink or translucent petal texture clears across the portrait toward the manicure. Reverse along the same two facial and colour landmarks into the selected portrait.
3. Little Rill — let the separate paper bird lead the eye into the school garden as the surrounding grain resolves into cut paper. Return with the bird leading back to its perch above the selected name.

Use saved scroll, project and focused link for return. Skip motion when requested or when destination art is unavailable. No standalone site changed.

## Run and verify

Start the existing local preview with npm run preview on 4310 and its existing project adapters. Run node studies/duet/preview.mjs from the repository root. Visit http://127.0.0.1:4330/proof or http://127.0.0.1:4330/garden. The study only proxies /art from 4310. It references the existing f/f01.webp, v/13020889.webp, l/garden-desktop.webp and l/paper-bird.webp. Existing Fontsource packages supply DM Sans and Italiana. Vite emits the license list with the local build. No new packages or paid assets.

Run node studies/duet/review.mjs for PNGs and assertions. Add --movie for Chromium video. Encode the four review/{proof,garden}-{1440,390}.webm files as MP4 with the same stems and run node studies/duet/album.mjs. The review/Duet.html album and media stay local outside version control.

Checked Chromium at 1440×900, 1024×768, 768×1024, 390×844 and 320×844. Both routes passed for navigation, visible keyboard focus, reduced-motion navigation, three project choices, horizontal fit and return to top. Project switching had zero measured vertical drift after correcting the bird positioning. Checked brief download contents, lens endpoints, all four fees and Care. Extended terms continue below the fold on small screens. The album includes the extra scroll position. Build, strict study type check, error-level lint and six repository tests passed. Physical devices, other browsers and screen readers are unverified.

A four-second 1440×900 headless Chromium scroll sample measured median / p95 requestAnimationFrame intervals of 16.7 / 16.7 ms for Proof and 33.3 / 50.1 ms for Garden. Garden had eight intervals above 50 ms. Forcing extra compositing layers was slower in a trial and was omitted. This local sample cannot predict device frame rates. Garden needs performance work before wider use. Both studies retained their heading and all three choices when art requests were blocked, although Proof loses the eye. Opened all six local viewer links and verified the originating scroll and selected button after closing each tab. This checks handoff context only.
