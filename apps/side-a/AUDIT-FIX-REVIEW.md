# SIDE A audit fixes — completed 7 December 2026

Scope: the existing SIDE A homepage only. Reference: `Ashwove-Design-Research/2026-12-06-side-a-audit/CODEX-FIX-BRIEF.md` and its indexed evidence. No purchases, public deployment or Little Rill changes.

## Findings verified against this checkout

| Finding | Reproduction and correction |
| --- | --- |
| Playback race | Reproduced the previous commit's uncaught “no list was loaded” error using a delayed provider fixture. Track changes called `loadEntity` before readiness. Each selected Spotify entity now has an independently cancellable controller/session and its own ready event and command queue. Old callbacks, rejected promises and pending play operations cannot mutate a newer request. Actual current failures show an inline retry; superseded requests are cancellations. Play indicators use native/player events, not optimistic play commands. |
| Stop toggles playback | The immediate native sequence passed one baseline run, so that exact intermittent report was not claimed reproduced. The source did bind Stop to a toggle. Stop now always pauses both sound sources, invalidates pending work, and remains available during loading. Controlled late-playing events after Stop cannot reactivate the UI. Intentional focus into the official iframe permits its own controls to resume. |
| Narrow overflow | Reproduced at 320px with the real 15px scrollbar gutter: client width 305px, scroll width 315px with the rotor at 45°. Clipped the rotating artwork inside its circular button, not the page. New controls also exposed a separate minimum-content-width overflow; constrained their local grid and recomposed ±10s buttons at narrow widths. |
| Player destination | Previous scrolling targeted the tall entire deck. It now prioritises the transport/actions below the sticky header. Spotify shell height is reserved at 152px and the load/reload action retains its space. Mobile stacked panels use their own content heights instead of forcing a large empty turntable. Side-by-side desktop panels retain equal geometry. |
| Incorrect label art | Verified Basket Case reused Aria's artwork mapping. Replaced the platter artwork for all selections with one original CSS record-label design and accurate title, artist and edition metadata. Sleeve artwork remains unchanged, with its existing source/rights records. |
| Gathering select | This Chromium run reproduced the missing arrow, but measured 54px rather than the audit's 78px/wrapped caret. Replaced the conflicting shorthand with an explicit background colour/image, one arrow, fixed 54px height, native select semantics, adequate right padding and visible focus. Keyboard selection retains the complete option value, also shown in the ticket. |
| Tickets | Reproduced the excessive projected bounds of rotated tickets. Kept rotations at −1°, +0.8°, −0.5° and increased the inter-ticket gap. Tested transformed bounding boxes, including hover, rather than unrotated CSS heights. The cream ticket now has a more distinct paper tone. |
| Touch and visual consistency | Set menu, ranges and text actions to comfortable 44px hit areas. Party options stack evenly below 520px. Aligned the hero headline axis, shortened entrance motion with a higher starting opacity, muted/rested the decorative liner bars while paused, and moved the shared cobalt definition to the base stylesheet with aliases elsewhere. Deliberate darker ink/shadow shades remain. |

## Verification

- Native-scrollbar Chromium at 1920, 1440, 1024, 901, 900, 769, 768, 761, 760, 521, 520, 390 and 320px, plus 844×390 landscape. Page scroll width fits client width, including six rotor angles. No page-wide overflow mask was added.
- Four record choices keep the transport visible below sticky navigation, including short landscape. The real embed's settled control coordinates were unchanged before/after readiness/playback in the desktop check. The official Spotify player reached ready and a real preview advanced to 0:02 with confirmed playing events.
- Real CC0 audio: position progression, volume, ±10s, seeking, immediate/repeated Stop. Actual provider: rapid initialization selection/Stop and switching during playback. No uncaught page errors in the final live run.
- Delayed/failing provider fixture: before-ready switching, repeated selection, stale events, delayed play after Stop, rejection/retry, hung old operation, rejected pause and API network failure recovery. A rejected pause removes the iframe to ensure silence. Reusable test: `npm run test:browser`; see `tests/README.md` for its development-tool requirements.
- Select End/Enter operation, long option value, balanced radio choices; ticket-to-form selection, local confirmation and reset. Automated WCAG A/AA scans found zero violations at desktop, 390px and 320px.
- Reduced motion was tested **at runtime**, not inferred from CSS: changing the preference removed the main disc/wave animations and stopped the interactive disc's inertia. Its existing human CC0 audio and local-demo safeguards remain.

Local screenshots, JSON results and silent motion evidence are intentionally excluded from Git and saved under `evidence/audit-fixes/`. Review the new rendered outputs; the audit archive's 1024×640 captures are historical supporting evidence.

## Remaining limits

Spotify preview length, access and availability remain provider/account/region dependent. External volume/seek restrictions and commercial-use caveats in `docs/MUSIC-RIGHTS.md` remain in force. The controlled provider test proves race handling, not Spotify service availability. Motion videos are silent; audio lifecycle and progression were checked programmatically. Physical iOS/Android, Safari/Firefox, screen-reader announcements and uninterrupted full-track listening were not verified. Founder visual approval is pending.
