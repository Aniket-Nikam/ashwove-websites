# SIDE A representative pages: visual approval milestone

7 December 2026. Approved in principle from ce0112e; stop before replicating across remaining routes. ₹0, local only, no new external account or publication.

- <http://127.0.0.1:8096/records/>: searchable four-record catalogue, genre filters, query-state deep links, empty/reset state, original record-sleeve treatments and a route to listening.
- <http://127.0.0.1:8096/records/aria/>: substantial release/performer context, original sleeve, liner notes, real user-controlled human performance and CC0 provenance.

The catalogue uses a physical sleeve-and-vinyl metaphor, then a clear record shelf. Aria opens as a sleeve/liner spread and closes with a dedicated listening deck. Typography, cobalt, grooves, controls and neutral grounds continue the approved homepage; this is not a new visual system or furniture-room scene. Familiar titles remain available via the existing homepage Spotify player, preselected through `?record=1/2/3#rotation`; no autoplay. Their unapproved detail routes have not been built ahead of the gate.

## Engineering delivered

`cms/` supplies isolated native WordPress editorial storage on port 8106, separate volumes/database, and a read-only records feed. Existing operator identity restored from private backup, one user retained; no new user/external account. The same temporary target first verified an independent pre-change Little Rill restore; original live volumes untouched. Default backend frontend redirects to administration. The approved Node frontend remains, with no new framework or middleware service. `cms/README.md` documents existing startup, guarded empty-target provisioning, editing, contract, deployment and recovery boundaries.

Native editor metadata input → Save → reload → Node frontend proof passed. Four records are CMS entries, not four extra page designs. Source snapshot is an explicitly labelled fallback, not CMS proof. Node validates payload, caches for ten seconds, times out at 1800ms, reuses one in-flight fetch and shows saved data during failure. Real paused-CMS timeout/Retry and deterministic malformed/empty/missing-release tests passed. No admin credentials shipped to browser or Node.

Homepage layout/audio logic stays intact except justified font-loading correction, catalogue navigation and explicit preselection. Body/UI fonts preload, with optional swapping to prevent a late layout jump. Three repeated 1024px observations reported zero layout-shift sum; retain uncertainty about other conditions, not a blanket fixed-for-all-browsers claim.

Windows WebKit could not decode the existing Ogg. The complete human recording now has an MP3 compatibility encode; original Ogg is retained, both hashes/provenance documented. Actual MP3 playback advances in Firefox and WebKit. This is format conversion, not synthesized/AI music. Final nine existing Chromium playback race cases passed. Aria detail uses native audio transport plus confirmed play/pause feedback, with reduced-motion disc behaviour. No artificial musical sound generator was added.

## Evidence / remaining gates

Local evidence `../../evidence/representative-pages/2026-12-07/`: `side-catalogue-{1440,768,390,320}.png`, `side-aria-{1440,768,390,320}.png`, `browser-qa.json`, `browser-audio.json`, `cms-ui-checks.json`, `functional-checks.json`, `api-recovery.json`, `side-a-1024-cls-after.json`, `playback-final/playback-races.json`, editor/frontend/empty/real-outage captures.

One Lighthouse 13.7.0 mobile Aria run: performance 98, accessibility 100, best practices 100, SEO 66; intentional noindex retained. Single local lab result, not field data or complete accessibility acceptance. Actual WebKit test is not Safari/iOS. New catalogue/detail sources and current-data backup/restore need final release acceptance; staging success does not prove public hosting or business delivery.

Homepage metadata array and gathering editing remain for the later approved batch. Form still stores local plan preferences, not enquiries/reservations. Remaining routes, current CMS recovery rehearsal, constrained editor role, production host/HTTPS/canonical configuration, consent/inbox and provider/art rights remain unfinished or authorization-dependent. Spotify public/commercial embed permission is not established; keep familiar tracks local-review only until rights direction approved. New catalogue labels are original CSS treatments, not copied release art. Stop here for founder visual review.
