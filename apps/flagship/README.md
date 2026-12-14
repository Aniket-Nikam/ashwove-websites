# Ashwove Studio

## Local portfolio

Use Node 24. In this folder run `npm ci`, `npm run build`, `npm test`, then `npm run portfolio`. The loopback adapter serves four separate origins on 127.0.0.1. Use port 5210 for the flagship, 5211 for FREQUENCY, 5212 for VELLUM and 5213 for Little Rill. The isolated Vite preview has no configured live destinations.

- FREQUENCY_DIR points at the complete apps/frequency-audio directory from codex/frequency-audio (8fde639). Defaults to the existing frequency worktree.
- VELLUM_DIST points at the built VELLUM dist directory (codex/vellum b12f9ef). Defaults to the sibling workspace build. Its source uses npm ci and npm run build.
- Little Rill uses the populated 8091 lab with the theme from 48717f0. If stopped, run `docker start ash-little-rill-db-1 ash-little-rill-wordpress-1` after starting Docker Desktop. Do not reseed. The local public proxy keeps original CMS administration on the lab.

## Hosting handoff

Use four dedicated HTTPS origins under the founder’s domain. All projects have root-relative dependencies and two own their root route history. Prefix paths would require app URL, asset and WordPress permalink changes. Assign ASHWOVE_STUDIO, ASHWOVE_FREQUENCY, ASHWOVE_VELLUM and ASHWOVE_LITTLE_RILL as full origins. The local server is exclusively for loopback review.

At the hosting layer, import destinations and decorate from portfolio.mjs. Call `const sites = destinations(process.env)` at startup. Transform each public HTML response once via `decorate(html, id, sites)` before compression and caching. Use the keys studio, frequency, vellum and little-rill. Serve ashwove-nav.js directly from /ashwove-nav.js on the three demos. Keep the same-origin script and its shadow styles compatible with the host’s content policy. Exclude admin pages, AJAX, REST and binary assets from transformation. Never cache personalised or nonce-bearing responses. These are normal cross-origin links. Only the public project slug crosses into a new enquiry.

- Serve flagship dist with HTML fallback for /work/frequency, /work/vellum, /work/little-rill, /enquiry and /privacy. Exclude /api from rewrites.
- Serve FREQUENCY static HTML, scripts, styles and media with byte-range MP3 support. Keep its four music licences, sleeve credits and source links. Preserve player.html and design.html.
- Serve VELLUM dist with history fallback on /colour-atelier, /appointments, /studio and /treatments. Preserve search parameters. Keep its form-action restriction.
- Use a separate WordPress/PHP and database host with migrated approved blocks, theme, menus, uploads, permalink rules, private receipt storage and backups. Configure home/site URLs to the real HTTPS origin. Preserve preset-only visit requests and mail isolation. Keep CMS access private. Recheck admin-ajax, redirects and permissions after migration.
- Before release verify DNS, TLS, caching, licences, browser history, mobile controls and privacy disclosures on the approved origins. The temporary reviewer link does not configure a production domain or delivery provider.


## Production boundary

The form creates a local text download. No sender or public address is configured. Before release, confirm price wording, business identity, contact, privacy notice and retention with the founder. The unmounted intake.mjs expects an HTTPS origin, a trusted server-derived client key, shared rate limiter and durable queue. Connect these on the server only after approval. Limit request size and time at the edge. Disable body logging. Use fixed recipients and sender, plain text, authenticated queue access, bounded retries and deletion. Test failure, abuse controls, receipt and delivery separately with synthetic data before enabling a POST client. After approval, connect the client adapter in delivery.ts to a separate explicit send action and keep edits and download available on error. A queued response does not establish delivery. Verify the business inbox, provider delivery events and failure handling before changing the local-only copy.

## Source and rights

- Original procedural weave, monogram and lettering composition. Manrope from the research bundle, with the OFL notice in public. Runtime React and React DOM use MIT licences. Keep their bundled notices.
- Little Rill garden from the 1536 × 1024 garden-master.png. Both school scenes are direct WordPress captures.
- F–01 deck from codex/frequency-audio at 8fde639, plus final room, playing and keys captures. The original project credits its recordings in MUSIC-LICENSES.md. No recordings are copied into the flagship bundle. The live demo serves the original licensed recordings.
- VELLUM mirror, looks and estimate captured from the multi-treatment build. Illustrative portrait from VELLUM, [Pexels 13020889](https://www.pexels.com/photo/13020889/) under the [Pexels licence](https://www.pexels.com/license/). No endorsement implied. All three projects are self-initiated.

## Design evidence

The research index and Garcy opening informed the single central focal point and motion control. The SLSH expanded work and accordion captures informed the change from full artwork to detailed reading and the expandable service scopes. The accepted Halden comparison informed the repeated material motif through studio and brief. Check the crossing, artwork crops, open scopes and tied thread in desktop and phone renders. These are original motion decisions. No reference-site media ships.

Hydrogen studies B and D and material-scene.js informed depth-tested type, scroll projection, shader warm-up and rendering only in view. One WebGL2 mesh and text plane replace the moving host, transmissive lens and product tablets. The ribbed cloth uses procedural lighting, without a refraction pass. Verify reverse scroll and case return against the same canvas and check the static render with WebGL disabled.

## Temporary teammate review

With the builds above running, use node review.mjs from this directory. The existing workspace has an evidence/flagship directory alongside the repository. The first run writes Review-access.txt there. Keep that file private, outside the checkout and every served directory. Rotate it between reviews by stopping the gateway and moving the old file to private storage. Never put access details in URLs, issues or Git. Use only the HTTPS endpoint of ngrok http http://127.0.0.1:5220 --inspect=false after checking unauthenticated access returns 401. Share the password separately. The free visitor page can appear first. Do not expose ports 5210–5213 or 8091.

The gateway serves /, /frequency/, /vellum/ and /little-rill/. It rewrites the pinned VELLUM client routes and WordPress links in memory. Verify the route table and CMS assets again on any upstream change. Only the synthetic visit handler accepts a POST. It rebuilds a restricted payload, preserving the nonce and duplicate-request guard. Anonymous users cannot read assets. The authenticated review closes after seven days or the local request or transfer cap, whichever comes first. Stop the tunnel and gateway to withdraw it sooner. The URL depends on the running tunnel, laptop, Docker and local services. It can change on restart.

Use a clean verified checkout and rebuild before starting the gateway. Its X-Review-Revision header records HEAD at startup. It reads local builds, without automatic deployment. Stop review before updating any build, verify the new hashes and restart. The CMS database is live local demo state outside Git.

## Finishing review, 14 December 2026

The original Hydrogen material-scene.js uses eased motion and preparation before presentation. Keep the warmed procedural ribbon and continuous canvas on case return. Omit the reference tablets and lens. SLSH's expanded artwork informed the named view transition. Check the cover at entry, midway and on return. The F–01 springs into place, VELLUM catches light and the garden tilts from its lower edge. Disable the extra choreography for reduced motion. Use separate full-page navigation between demonstrations.

All eight case images were captured from the running projects at 1440 × 900 CSS pixels and DPR 2. WebP quality 92 at 2880 × 1800 and 90 at 1440 × 900 retain the 8:5 ratio. The smaller version served at 390 × 844 DPR 3 in a 351 × 219 slot. The larger served at 1440 DPR 2 in a 1313 × 821 slot and at 1920 DPR 1 in a 1471 × 919 slot. The deck uses original SVG. VELLUM selects 920 × 1150 or 1920 × 2400. The arch crops the 1536 × 1024 garden, quality 94, to 1114 × 733 at wide desktop and 335 × 359 at 390. It cannot supply full 2× detail on wide screens. No synthetic enlargement. The wordmark uses linear sampling at canvas resolution, without mipmaps, capped at DPR 2 and 2.3 million pixels. The fallback stills remain fixed resolution.

Chromium checks covered 320, 390, 768, 1024, 1440 and 1920 CSS pixels. Inspect the local evidence/flagship motion1440 and motion390 sheets, trip sheets, pixels.jpg and density.csv. On Intel UHD at 1440 × 900 the scroll and reversal runs had 7.1 ms p95 animation frame intervals. The first case round trip peaked near 90 ms, repeated trips near 14 ms. These are animation callback timings on a laptop and include cold rendering costs. They do not establish physical phone performance.

## Signature navigation review, 14 December 2026

The design index's disclosure study led to the Calendly accordion sequence in INTERACTION-STUDIES.md and Little Rill's updateTabs and showScene functions. Both distinguish the current selection from the content being revealed. Keep inactive choices legible and show a single active mark. No auto-rotation or repurposed reference media. The original Little Rill line beneath the project title informed the loop in Thread. The existing studio path stays scroll-driven so reversing the page reverses the drawing.

The former router bypassed view transitions on same-path jumps, delegated identical hashes to the browser and depended on viewport entry for the Studio drawing. Services only animated an open disclosure. The portfolio gateway also skipped incoming document transitions. There was no GSAP timeline to refresh. routing.ts now owns the current transition and ignores superseded callbacks. thread.tsx draws a bounded stroke on explicit arrival or section change, with a shorter repeat. The centered controls can dock at a section landing and release on scroll to avoid covering reading and accordion controls. Active location follows the viewport. Package scope and pricing are unchanged.

The shared portfolio script mounts one rail and a modal Projects panel in its shadow root. Its native anchors remain navigable while an optional SVG traces the departure. The HTML entry point recognizes only the three canonical project hashes and three case paths. It requests the original artwork immediately and unwinds the loop on app readiness and image decode, with timeouts for slow assets. Staging uses same-origin prefixes and browser document transitions where supported. Local ports use independent document effects. No animation waits before following the link. Stored review recordings stay outside Git. The authenticated /walkthrough.mp4 route serves only the reviewed export.

Verification in local evidence/flagship includes return1440 and trip390 for the three returns, sections1440 and sections390 for repeated navigation, routes sheets for principal pages, and the corrected reviewprivacy320 and reviewlearning-spaces320. An initial adapter rule shifted inner school headings by 44px. The offset now targets navigation headers. A mobile font swap displaced the first return by 125px. The initial anchor is rechecked after font readiness unless user input or another route supersedes it. The latest 390px HTTPS journey finished within half a CSS pixel on all three returns.

The Chromium regression covered 320, 390, 768, 1440 and 1920 CSS pixels. It included repeated Work, Services and Studio sequences, direct section URLs, case history, interruption and absent animation APIs. At 1440 × 900 on Intel UHD, the scroll runs measured 7.2 ms p95 frame intervals, with isolated peaks up to 153 ms. The rapid reversal run peaked at 7.2 ms. Three batches of 18 section changes held 818 DOM nodes and 208 listeners after collection, with JS heap use from 3.19 to 3.22 MB. These short tests do not guarantee long-session or device performance.

## Entry and section stabilization, 14 December 2026

This pass supersedes the signature review's departure and reveal timings. The design index's disclosure study and Little Rill updateTabs informed a single owner for each section selection. Explicit navigation takes precedence over scroll events. Cancel superseded animations, shorten revisits and leave copy unclipped. Work opens the thread, the service indicator bends on selection and a folded line points to the enquiry action. The scroll-driven Studio drawing stays reversible. A second WebGL scene and timed automatic rotation would compete with the existing hero and with visitor control.

The Little Rill scene readiness pattern informs arrival.mjs. Install a project-specific first frame before the stylesheet, prioritize visible artwork, then release on image decoding and font readiness. Keyboard input, page exit, asset failure and a 4.5 second deadline provide exits. The blue mirror identifies VELLUM before its portrait appears. This adapter applies to integrated portfolio pages. Independent exports retain their own startup code.

Local evidence under evidence/flagship includes check390vellumearly, check390vellum, check390little-rill, check1440studio and check1440footer JPEGs. In Chromium, 15 selections each at 1440, 768, 390 and 320 CSS pixels checked the selected link, alignment within one rounded pixel and unclipped content. The 320 run used reduced motion. All three local 1440 returns settled within one pixel of the project. These checks cover the named states and do not establish continuous frame rates.

## Flagship restraint review, 14 December 2026

This pass supersedes the decorative treatments above. Compared with 58b0e88, the Studio path retains its original geometry and scroll drawing. The additional rotation and width pulse are gone. The hero uses a dedicated renderer, so matching its material in Studio would require more than restyling the flat path. The earlier composition avoids another renderer and additional assets.

The design engineering index points to the Calendly disclosure sequence in INTERACTION-STUDIES.md and Little Rill updateTabs. Keep the current choice visible while only the selected content changes. In thread.tsx, arrive now settles the heading itself and cancels earlier visits. The disclosure uses its existing open state. The mirror changes brightness and scale without delaying image readiness. The shared toolbar retains its brand and functional controls.

Local evidence under evidence/flagship includes clean1440 and clean390 for headings, the garden, Studio and footer, restraint-actions for keyboard disclosure and the enquiry, entryLocal1440 for first frames, settled views and blocked image tests, and reviewed390 for the interactive journey. Browser history, rapid section changes and return positions were checked separately from the screenshots. The video for 0bee501 predates these changes.

## Artwork handoffs and section recovery, 14 December 2026

The comparison point is 58b0e88, the staging-only follow-up to 8aeabf9 before the signature navigation and decorative additions. That version already used selected-art for the cover and case route. Cross-origin media handoffs were missing. In 7ecfbbe the live link started a brightness change as native navigation left the page. The toolbar drew its logo, arrival put a title in front of the real hero and removed it at readiness, and same-page section changes skipped the document transition. See the seven sampled ranges in the local regression.jpg. The update keeps the original hero, cover geometry, case travel, clearer buttons, high-resolution sources, readiness gates and unadorned headings.

The design engineering index links the disclosure sequence in INTERACTION-STUDIES.md and Little Rill's tab and scene selection. One current choice survives changes in content. In thread.tsx one moving marker follows hover, focus or current section in the visible menu. In routing.ts the old section remains covered through the short reveal. Superseded visits cancel, and an ordinary jump remains available.

The two documents independently place the existing artwork at matching coordinates. The shared adapter validates the anchor against the configured project URL or the corresponding return path. It never accepts a destination from a query parameter. arrival.mjs measures the real cassette, mirror or theatre where visible. On an inner page the artwork enters from below the centre. The deck pivots into its tray, the mirror uses VELLUM's elliptical lens reveal and a crossing reflection, and the school arch tips open into the garden. Inline WebP previews in previews.mjs derive solely from the three credited original assets above. They cover the interval before full image decode. No cross-origin shared DOM or persistent visitor state is required.

For an isolated review run the Vite build API with build.outDir set to dist/candidate and build.copyPublicDir set to false, then run node local.mjs --candidate. Ports 5230 through 5233 map to the same sites as 5210 through 5213. The process snapshots its toolbar on startup. Keep the existing review adapter running while comparing versions. The protected staging video remains the earlier export.

Local evidence in evidence/flagship includes the six-direction recording, desktop and mobile frame sheets, recovery1440 and recovery390 for section states, and checked390 for the full keyboard, playback, appointment, school, return and enquiry journey. The browser checks include 320 reduced motion and 768 without the animation APIs. Cold document loads can hold on the shared artwork. Frame intervals vary with rendering and capture load.

## World in Motion experiment

Run separately from the approved review. The original design at 8aeabf9 and its review follow-up 58b0e88 remain in history. This branch extends de4a674. The existing review remains at 7ecfbbe. From apps/flagship with dependencies and the three local sites above available, run these commands once. The motion adapter uses public files directly. Avoid the default dist build while other previews are active.

```sh
node node_modules/typescript/bin/tsc --noEmit
node --input-type=module -e "import {build} from 'vite'; await build({build:{outDir:'dist/motion',copyPublicDir:false}})"
node local.mjs --motion
```

Open http://127.0.0.1:5250/ with the demos on ports 5251 through 5253. A prospective owner can try the work, see the scope and cost, then prepare a brief immediately. The preview accepts fictional details locally. It has no verified recipient or configured production queue.

### Decisions and evidence

- The design engineering index, Level-3-Production/flagship/material-scene.js and the Study D scroll implementation informed reversible weights and keeping motion tied to the viewport. The approved opening is already strong at rest. The change is in what happens next. In loom.ts the depth-tested type lifts and a 384 by 32 strip mesh winds toward the two hubs of the actual deck. One viewport of native travel also controls the window, angle, scale and title. This replaces a separate heading stop. A full scene engine and postprocessing would add startup cost. The shader prewarms both passes, caps resolution at 2.3 million pixels and stops continuously drawing offscreen. The static cover and ordinary links remain usable without WebGL.
- The original VELLUM Pigment glass drawing, portrait and Little Rill theme cutouts retain their own colours. A rotating mirror and selectable bottle precede the unfolding illustrated arch. The CSS view timelines enhance complete static layouts. The existing two-document transfer in arrival.mjs remains responsible for every departure and arrival. No continuous cross-origin canvas is implied.
- The archive SLSH expanded service and unfolded footer captures informed showing scope in place and opening the last invitation on scroll. Garcy's mobile overlap evidence informed keeping navigation and artwork separate. No draggable canvas or ornamental repeat was added. The angled Studio proofs open the real studies. The service catalogue supplies scope and USD prices.
- Local evidence under evidence/flagship outside Git includes motion-open1440 and motion-open390 for nine scroll positions, motion-tour390 and motion-tour1440 for settled layouts, wm-journey390 for playback, appointment, school and contextual return, and Ashwove-World-in-Motion.mp4. Checked desktop, 768, 390 and 320 widths including reduced motion, fallback, keyboard, history, interrupted section travel, invalid input and local download. The deck master is a 2700 × 2160 SVG, the large portrait is 1920 × 2400 and the garden is 1536 × 1024.

### Local timing

Chromium requestAnimationFrame intervals in ms at DPR 1 on Intel UHD via ANGLE D3D11. Each cell shows median / p95 / maximum. Emulation uses the same desktop hardware. The figures measure callback cadence, not GPU presentation or real handset speed.

| Phase | 1440 × 900 | 390 × 844 |
| --- | --- | --- |
| Cold start | 6.9 / 13.9 / 277.8 | 7 / 7.3 / 83.4 |
| First winding | 7 / 20.9 / 90.4 | 6.9 / 7.4 / 27.6 |
| Reverse winding | 7 / 14 / 34.9 | 6.9 / 7.3 / 20.5 |
| Sustained scroll | 6.9 / 7.4 / 41.7 | 6.9 / 7.2 / 55.5 |
| Full reverse | 6.9 / 7.5 / 41.6 | 6.9 / 7.3 / 13.9 |
| Rapid section travel | 6.9 / 7.2 / 27.8 | 7 / 7.3 / 20.5 |

Desktop first contentful paint was 496 ms and the canvas was visible by 739 ms. The narrow viewport measured 156 and 220 ms. Five of 246 intervals in the desktop winding pass exceeded 33.4 ms, compared with four of 690 in sustained travel. Initial rendering and the first handoff remain the most sensitive points. The standalone load test forced failed artwork, warm loads and 100 ms latency at 900 KB/s. All three reported fallback on failure and readiness on the other runs.

Separate journeys sampled the incoming animation in each document. Navigation and decode wait are outside these intervals. Each return landed within three pixels of the requested section. The desktop test used the direct control. The phone layout used the expanded menu. A reduced-motion pass also covered all six directions.

| Destination | 1280 × 800 | 390 × 844 |
| --- | --- | --- |
| FREQUENCY | 7 / 7 / 35 | 7 / 21 / 56 |
| Ashwove from FREQUENCY | 6.9 / 7 / 42 | 6.9 / 7 / 28 |
| VELLUM | 7 / 21 / 222 | 7 / 21 / 139 |
| Ashwove from VELLUM | 6.9 / 7 / 14 | 7 / 8 / 14 |
| Little Rill | 7 / 14 / 35 | 7 / 7 / 28 |
| Ashwove from Little Rill | 6.9 / 7 / 14 | 6.9 / 7 / 14 |

VELLUM's standalone photo initially ran a full-size brightness and scale animation alongside the mirror. The adapter briefly promotes the lens and shortens that duplicate effect during arrival. Later shade changes retain the original 550 ms animation. Desktop entry p95 improved from 77 to 21 ms and the narrow viewport from 56 to 21 ms in these samples. Long entry frames still recur on fresh navigation. The optical animation limits the advance of its clock to preserve the sequence during a stall. A visible pause remains possible.
