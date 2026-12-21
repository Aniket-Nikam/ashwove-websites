# Stillstand

Multi-brand motorcycle showroom and separate photographic atlas. Use Node 22 or newer. From apps/stillstand run `npm ci`, `npm test`, `npm start`. Open http://127.0.0.1:8177/ or append #showroom/kawasaki, #showroom/honda, #collection, #gt or #compare/gt/uk. The server binds only to loopback. Build output in dist is disposable.

## Three machines at rest

What can a parked motorcycle tell you about the way it moves? Select Profile to read the silhouette, then Cockpit to compare where the bars sit relative to the tank. Change manufacturers without losing the selected preset. Rim lighting traces the outline. Studio lighting reveals the construction. Drag, arrow keys and zoom explore beyond the presets. Home restores framing. Each artist model is framed independently. These are visual studies, unsuitable for calibrated fit or measurements.

The opening uses local Three.js, meshopt GLBs and an HDR environment. Only the active model is requested. The photographic catalogue covers different motorcycles and retains its own saved and comparison flows. See [model rights](credits.txt) and [photo rights](SOURCES.md). The Honda and Kawasaki received custom material assignments because their source files provided only one material. These are interpretive finishes. All three files retain source attribution in asset.extras.

The [Guggenheim exhibition](https://www.guggenheim.org/exhibition/the-art-of-the-motorcycle-3) prompted a study of each machine as sculpture. [Little Workshop's Cowboy production](https://www.littleworkshop.fr/projects/cowboy/) informed close inspection and geometry optimisation. The Ashwove fieldbook's Video-64501 frames 249–264 keep a reference point through changes of view. Here gallery.js uses a common target, interruptible camera moves and persistent presets across model swaps. A layout plan would add little to this question, so the transferable element is orientation. Test a half-finished cockpit move followed by a different make. The new model should open at its own controls. No generated poster is shipped.

## Earlier photographic collection

A silhouette-first visitor wants to see how a bike is put together. A shared-link visitor needs the correct market and edition. Both should reach a manufacturer document with the selection intact. A user can also compare or save locally. The editorial owner must refresh a record when its source changes.

I tested three premises against RustyOldShip’s GT image and the line “Follow the sloping spring behind the side cover.” A location series would preserve the gravel and late sun, but the Grom photo is indoors. A print annual could set “804 mm / 1398 mm” beautifully, but these cameras do not match. The walkaround wins because a single, complete silhouette can support two honest, legible crops even at phone width. The annual contributes the typesetting. These were concept tests, not three implemented sites.

Daylight from the left catches the spring reservoir and leaves the tyre shadows on real gravel. Paper, dark green ink and an oxide underline frame the image. Barlow Condensed carries long model names. Tabular Arial carries measurements. KŌDO proof/1440.jpg shows lettering behind the bike. The founder rejected the cover, reason not supplied. My diagnosis is that overlapping type competes with the outline. Here they occupy separate spaces.

## Frame studies and falsification

All paths relative to Ashwove-Design-Research/Cinematic-Web-Fieldbook. These studies inform behaviour only.

| Original frames | Observation and implementation | Reject if |
| --- | --- | --- |
| Apex 47, frames/0-{2.67,3.5,4.5,9.17,9.83,10.67,11.17}.jpg | Silhouette gives way to a readable machine. Broadside reconnects the details. Keep type outside the photograph, hold the spring at 21%, 48% through a 1.95× crop, then restore identity transform. | A wheel is cropped on entry, the spring jumps or return changes the edition. |
| Six-Films/clad.jpg 155–170 and door.jpg 230–245 | The surface changes before the explanation. The pin locates the spring, the crop starts immediately and the preload note fades in after 270 ms. | The caption leads the first visual change, the spring disappears, or the caption could describe any component. |
| Six-Films/plan.jpg 249–264 and route.jpg 477–492 | Orientation persists as the selection changes. Hash state selects both records, pressed state updates immediately, CSS retargets the crop, Escape restores the profile. | Rapid selections leave an old caption or Back loses a filtered card. |

The two-bike proof preceded expansion. Initial close-up copy duplicated the introduction and the square Grom needed its own image bounds. Both were revised. The GT shock and upper controls are distinct in the settled frames. Other models include exhibition backgrounds, small originals and angled views. The 650 × 817 Meteor is especially limited. No authenticated matching rider-view series or matched orthogonal set was secured. No free orbit, hidden parts, guessed ergonomics or inferred axle registration. The diagram uses a common 1700 × 950 coordinate space and ground line. Dots indicate horizontal wheelbase endpoints, the vertical mark indicates seat height only. No user comprehension study.

## Maintaining the edition

See [photographs and specifications](SOURCES.md). 12 models, 13 regional records. India, UK and US are sales markets. This includes historical models. A shared photo is never proof of regional equipment. GT figures are from different documents and the UK year is unspecified.

1. In bikes.js add a unique permanent slug, regional source and row in the order destructured in app.js. Use null for unknown year or output. Preserve trim, fuel basis, raw imperial values and any contradictions in the note. Use only trusted editorial text, escaped for HTML. Never repurpose a slug. Update SOURCES.md with the actual check date and photo evidence. The current edition shares one date in app.js, split dates by record for partial refreshes.
2. Use a cleared photograph and record author, original and licence in credits.js. Add full and s-suffix WebP files, the width/height ratio in app.js and a short opening cue. Set both crop landmarks as percentages of the upright photograph. Inspect every crop and the fallback. Keep derivatives under the linked terms.
3. Use manufacturer metric values where printed. For Kawasaki multiply inches by 25.4, pounds by 0.45359237, hp by 0.7457 and lb-ft by 1.35582. Round distance to mm, mass to kg and outputs to tenths. Honda seat 30 inches × 25.4. Retain Honda’s own rounded metric wheelbase and curb weight. Compare mass only on matching bases. Never infer a cause from a regional difference.
4. Run tests and rebuild. Check direct entry, inspection, return, replacement, reload, local saves and the regional link. The browser paths require JavaScript for interaction. The no-script opening offers the photograph, credit and source.

## Verification

Headless Chromium on Windows, emulated 1440×900, 1024×768, 768×1024, 390×844 and 320×844. Inspected opening and comparison captures, checked horizontal overflow on all three routes at each size and on all model pages at 320. Tested touch emulation, reduced motion, Enter, Escape, rapid view changes, failed WebP requests, invalid comparison, replacement, direct reload, saved removal after reload, empty search, reset, Back and filtered focus restoration. The 320 CSS zoom overflow was corrected and retested at 200%. Native browser zoom, hardware, assistive technology and other engines remain unverified.

One cold localhost run at 100 ms artificial latency and 200,000 bytes/s gave 2.47 s load event, about 347 kB of subresources plus HTML. A scripted inspection took 11 ms to the second animation frame on this run. These are lab observations, not field metrics. All manufacturer destinations returned successful direct responses except the two Honda US PDFs. Both PDFs were readable via web research, but automated requests received 403. The linked 2022 manual p.116 and brochure p.3 disagree. Manual values take precedence.
