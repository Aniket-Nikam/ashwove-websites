# Little Rill readiness corrections — 7 December 2026

Targeted follow-up to Hydrogen's `2026-12-07-little-rill-readiness-audit`, from clean baseline `090ff282c9313dd04ecd59777969f7435cd95220` on `codex/refine-two-homepages`. Founder visual approval remains pending. This is not full Advanced-package acceptance. SIDE A is unchanged.

## Running preview

- Home: <http://127.0.0.1:8091/#main>
- Programmes: <http://127.0.0.1:8091/programmes/>
- Plan a Visit: <http://127.0.0.1:8091/plan-a-visit/>
- Intentional missing route: <http://127.0.0.1:8091/missing-readiness/>

Docker `ash-little-rill-wordpress-1` serves the active `little-rill` theme directly from this checkout's `apps/little-rill/theme/little-rill`, bind-mounted at `/var/www/html/wp-content/themes/little-rill`. PHP/static theme source is served directly; there is no separate compiled frontend bundle. Styles/scripts retain filemtime cache versions. The URLs are loopback on this Windows machine, not published sites; another device needs an explicitly configured private connection rather than its own 127.0.0.1 address.

## Requirement checklist

| Requirement | Status and evidence |
| --- | --- |
| School-day tabs | Complete in tested Chromium. Synchronous foreground/background state changes remove the white-on-white interval. Peach hover uses dark ink; captions stay present while the new illustration settles over 240ms. Mouse, selected hover, keyboard arrows and mobile taps passed. |
| Hero / island header | Complete in tested widths. Birds follow short reversible paths on the artwork side and face their travel direction. Protected copy at intermediate desktop widths; stacked text/art below 850px. Header is opaque across all three routes, retaining its island shape and 120px anchor allowance. |
| Form feedback / paper detail | Complete in tested states. Removed floating white notch circles. Selection and invalid submission no longer celebrate. Both forms completed real synthetic local requests; submitting and browser-injected 503 states were also checked, retaining choices and producing no celebration. No remote delivery was tested or enabled. |
| Boat / garden loops | Boat complete in tested scenes: moved into the left water channel, retained the existing foreground occlusion mask and gentle bob. Three complete eight-second scene loops recorded with all three WebGL rigs active; runtime reduced-motion change stops the theatre. Position paths close continuously; children remain grounded. |
| Watering stream | **Partial.** A traveling light/alpha wave follows the existing blue painted droplets in the same artwork mesh as the fixed can/spout, without adding a duplicate water overlay. This keeps alignment through resizing. It remains a shimmer on baked droplet silhouettes, not a fully independent falling stream. A convincing replacement needs isolated water-free can/plant artwork or a carefully repaired cutout. Original masters were preserved. |
| Mobile menu | Complete in Chromium emulation. Root scroll lock, overscroll containment, outside wheel/touch prevention and focus handling. Three repeated open/Escape cycles preserve position/focus. Browser-generated touch scroll gesture, keyboard, link close and desktop resize passed. Wordmark has a minimum 44px target. |
| CMS / templates | Complete for scoped requirements. Homepage cards and Programmes query the same published `lr_programme` records (48/49); homepage introduction/detail are editable metadata. Actual native editor save/reload/frontend change passed and original value was restored. Home's stored block content and existing content hashes remain intact. Footer top links stay on the current route. Designed 404 returns HTTP 404. Original vector site icon added. |
| Stock content / safeguards | Confirmed stock IDs 1/2 matched their original content hashes and stock phrases before reversible trash. `/hello-world/` and `/sample-page/` now return the designed 404. No genuine content, receipts, media or original art masters deleted. `blog_public=0`, fictional disclosures and private local delivery remain. |

## Verification and review evidence

Local evidence is intentionally ignored by Git: `../../evidence/readiness-corrections/2026-12-07/`.

- `layouts.json`: all three live pages at 1440×900, 1024×900, 768×1024, 390×844 and 320×844; HTTP 200, single H1, no document overflow or uncaught page errors. Matching full-resolution `{home,programmes,plan-a-visit}-{width}.png` screenshots.
- `tab-states.json`, `tabs-focus.png`: rendered default, selected, hover, pressed and keyboard-focus states; measured text contrast ranges from 6.32:1 to 11.65:1, with a 3px focus outline.
- `interactions.json`, `garden-tabs.webm`, `garden-loop-{0,1,2,3}.png`, `tabs-hover.png`: garden loops, three active rigs, live reduced-motion switch, readable sampled tab transitions and keyboard selection. The recording is functional evidence, not a frame-rate benchmark.
- `extra-checks.json`, `tabs-touch.png`, `menu-touch-locked.png`, `menu-closed-restored.png`: browser touch gesture, menu position/focus behaviour, common programme source IDs/titles, unchanged existing content hashes and injected form-failure checks. `menu-open.png` supplies the opened state.
- `cms-home-card.json`, `rill-home-programme-editor-save.png`, `rill-home-programme-edited-frontend.png`: temporary synthetic native WordPress edit proof, then restoration. These editor captures contain verification text, not final production copy.
- `{home,visit}-submitting.png` and `-failure.png`: disabled pending action and honest recoverable failure. Failure is browser-injected, not a claimed actual mail-sink outage.
- All Little Rill JavaScript syntax and PHP syntax checked; Git whitespace/diff checks reviewed. Current-pass physical devices, assistive-technology review, cross-engine acceptance, full performance audit and current-data restore rehearsal are **unverified**, not inferred from earlier milestone reports.

Private pre-change SQL backup: `Ashwove-Engineering/01-little-rill-kindergarten/backups/readiness-1796653211821/database.sql.gz` outside this repository. No restore/import performed in this batch. Synthetic successful form tests add local receipts; existing receipts were not removed. Code-managed template copy/art layers remain code-managed; this does not claim complete CMS editing of every layer.

## Setup / next gate

`scripts/readiness-content.php` is a one-time, private-demo-only selective migration, already applied locally. It requires a verified inventory at `/tmp/lr-default-baseline.json`; it initializes only missing homepage metadata and trashes only hash-verified stock defaults. Do not reseed Home or import an old database to apply this source change. Existing programme edits are preserved.

The five deferred pages remain deferred. Future production gates include approved genuine school content/contact destination, real mail/spam policy, privacy/legal content, HTTPS and release/restore rehearsal, then approved indexing/deployment. Unused source masters can be excluded from an eventual deployment package after references are checked; they are not deleted here. The audit's proposed pause control was not added because the founder previously requested its removal; reduced-motion fallback remains. ₹0 expenditure, no new account, public deployment or real enquiry.

Next decision: founder review of the three representative pages and the explicitly partial water treatment before further page development.
