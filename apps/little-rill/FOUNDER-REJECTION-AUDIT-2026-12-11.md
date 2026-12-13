# Little Rill founder rejection: preservation and diagnostic handover

11 December 2026, IST. **Visual implementation paused. Stage 2 is not authorized.** This report supersedes any implication in the earlier Stage 1 review that functional checks established artistic recovery. The founder has rejected the present result. No website source, CMS content or database was changed during this audit.

## 1. Git, implementation and preservation

- Repository: `ashwove-websites`; branch `codex/refine-two-homepages`; HEAD `b3df22897b585b26f4330c3c7e55edf9dce5d639`.
- At audit start: 18 modified tracked files and 10 untracked files. Nothing staged. These are accumulated previous implementation/recovery changes, not changes made by this audit.
- Modified theme files: `functions.php`, `header.php`, `footer.php`, `inc/programmes.php`, `page-about.php`, `page-programmes.php`, `page-learning-spaces.php`, `page-plan-a-visit.php`, `page-privacy.php`; assets `site.css`, `site.js`, `completion.css`, `garden-theatre.css`, `inner-pages.css`, `journey.css`, `journey.js`, `readiness.css`, `taste-refinement.css`.
- Existing untracked work: `AGENTS.md`, `ART-DIRECTION-CONTRACT.md`, `DESIGN.md`, `SECONDARY-PAGES-REVIEW.md`, `STAGE-1-ART-DIRECTION-RECOVERY-REVIEW.md`, two archived directive/audit documents under `docs/`, `assets/chapter-pages.css`, `inc/chapter-pages.php`, `inc/navigation.php` (last three under the theme).
- Six existing routes: `/`, `/about/`, `/programmes/`, `/learning-spaces/`, `/plan-a-visit/`, `/privacy/`, plus custom 404. No route added in this audit.
- Fresh [preservation manifest](../../../evidence/rill-rejection-audit-2026-12-11/snapshot/manifest.json): 183 source/document files, 79,417,379 bytes, individually SHA-256 verified; binary diff, source copies and complete Git history bundle retained alongside it. Bundle verification passed. Before documentation updates, all 183 files still matched the snapshot.
- No reset, revert, deletion, commit, push, deployment, reseed, form submission or service restart. Existing Stage 1 and earlier evidence retained.

Audit-only additions are this report, evidence scripts/JSON/screenshots/recordings outside the repository, and a feedback-log entry. `AGENTS.md` receives a documentation-only pause notice linking this report. No runtime/theme file changed.

## 2. Stage 1: implemented mechanics versus outstanding recovery

The governing scope is the founder's amended directive, not every recommendation in Hydrogen's audit. Other-page compositions were expressly deferred. “Implemented” below is a source/live observation, **not founder visual acceptance**.

| Requirement | Actual current result | Status / boundary |
|---|---|---|
| Shared IA and navigation | Canonical routes, three desktop text links plus Visit CTA; Home wordmark. Four mobile tiles plus Visit; active route identified. At 320px labels wrap without overflow. | Mechanics implemented; artistic acceptance absent. Retain the island and rounded colourful controls. |
| Four link/button roles | Shared primary/secondary styling and quiet navigation exist; prose links have explicit underlines. Footer is 16px; inactive footer links are not underlined at rest. | Partial artistic recovery. Underlined homepage visit links remain visually detached; literal arrows remain in Visit template actions and deferred chapter indexes. The content-only arrow filter does not cover these render paths. |
| Footer progress banner | `.chapter-trail` and `.footer-paths` absent from all six live routes at all five sampled widths. | Removal completed. PDF page 2 documents an earlier state; do not report its strip as still present. |
| Footer composition | Wordmark, centred tagline, return link, one horizontal navigation row and attribution divider; mobile becomes two columns. | Current footer remains conventional and detached. Removing the strip did not establish picture-book closure. Stage 1 artistic requirement outstanding. |
| Representative Programmes | Green/blue asymmetric paper sheets, marigold ages, framed illustrations and yellow boat closing restored; finder/index, breadcrumb and stripes removed on this route. CMS and selection URLs retained. | Structural restoration implemented; artistic quality unaccepted. Dense mobile sheets and a narrow three-line opening headline still need founder review. |
| Homepage programme cards | Two near-identical text-only pastel rectangles, each about 610 × 340px at 1440px. | Current founder rejection confirmed. Their composition was protected from reinvention in the earlier Stage 1 scope; distinct from the `/programmes/` recovery. Require a separately approved composition. |
| Breadcrumbs/indexes/stripes | Programmes clean. About, Spaces, Visit and Privacy retain breadcrumbs. Spaces/Privacy retain numbered diagonal-arrow indexes. About has an 8px yellow left stripe; Visit has three 3px stripes on phones. | Outstanding, but page-specific work deferred under the Stage 1 directive. Do not silently expand into these pages now. |
| About composition/crops | Isolated sprig, large empty opening span, plain interlude and abrupt bands remain. Builders illustration uses a narrower cover crop which cuts the right-hand child. | Confirmed deferred page-specific defects. No fix applied. |
| Typography | At 1440px: homepage H1 63.36px; principal inner H1 60.48px; Privacy 56px. At 390px: Home 39.78px, inner 36px. No document overflow in 35 fresh captures. | Numerical hierarchy implemented; not proof of composition. Programme title occupies three lines; repeated large About headings and image balance remain unresolved. |
| Cross-page transitions | Transparent X-slide removed. Native opaque paper cover/reveal exists; no router/history interception. | Partial: current footage exposes an almost empty paper screen. Nominal CSS 260ms; recorded ready-to-finished range 271–484ms. No alpha collision is insufficient for artistic success. |
| School Day | Immediate selection, eager image/decode requests, keyboard semantics and a 340ms 8° figure turn. Original departing book leaf absent. | Historical artistic regression remains; cold readiness defect reproduced. Stage 1 protected the then-current interaction rather than recovering its earlier artistic effect. New directive authorizes investigation/strategy, not implementation in this audit. |
| Static illustration loading/motion | First inner story image prioritized; below-fold lazy loading retained rather than globally eager-loading everything. Programmes static artwork does not breathe. | Intended loading policy implemented, but School Day readiness is a separate unresolved race. Other-page illustration cleanup is deferred. |

Earlier Stage 1 functional/cross-engine results remain historical test evidence. They do not override this rejection. Fresh audit captures cover 1440×900, 1024×768, 768×1024, 390×844 and 320×844: six routes plus 404, 35 cases, zero document overflow or uncaught errors. This pass's timing recordings use Chromium on Windows with emulated viewports, not physical phones or Safari.

## 3. School Day delay: measured cause and limits

Current `site.js` requests `image.loading='eager'` and calls `decode().catch(...)` for all three scenes during setup. It discards the readiness promises. `activate()` immediately hides the previous scene and exposes the selected scene, regardless of whether its image has loaded/decoded. There is no outgoing page layer retaining the already-visible picture. Preloading is therefore attempted, but readiness is not coordinated with scene replacement.

| Controlled condition | Actual observation |
|---|---|
| Settled desktop, cache disabled, localhost | All three decoded 1.12–1.18s before first click. Selected image present in first sampled rAF, 4.1ms after the post-handler document listener. 340ms turn settles around 341ms. |
| Settled 390px, cache disabled | All decoded about 0.99–1.07s before first click. First sampled selected image present after 1.9ms. |
| Reduced motion, settled 390px | First sample after 0.8ms; no School Day WAAPI animations; selected picture present. |
| Early 390px interaction, cache disabled, 150ms latency, 200,000 bytes/s download | All images incomplete at interaction start. First Making click at 6.725s after navigation; Making decode completes at 17.891s: **11.166s after selection**. Story decode completes at 19.022s. Actual recording shows a blank coloured image frame while the caption and selected tab are already visible. |

The throttled interval is a deliberately controlled connection test, not a measurement of the founder's exact machine/network at the time of the complaint. It establishes the readiness race and a reproducible user-visible failure. Settled-page tests did **not** reproduce an unexplained multi-second fetch delay on every switch. No new image request starts with those tab switches.

Two additional current motion conflicts are verified:

1. The intended JS `clipPath` reveal computes to `none`, because `garden-theatre.css` declares `.day-scene figure{clip-path:none!important}`. The only effective switch motion is a slight 3D transform.
2. A separate IntersectionObserver starts a 650ms opacity/translate entrance for each figure, and another starts a 750ms entrance on `.day-experience`. Hidden scenes retain grid geometry through `completion.css`, so their figures also trigger this observer. In the early-click recording these entrances overlap the 340ms switch. In settled tests they have already finished; they are not evidence of a recurring 650ms wait on every click.

The 1.55MB of three full-size scene WebPs competes with initial garden assets under throttling. Promise coordination and preserving the current picture are required even if smaller responsive assets are later approved. A `naturalWidth` header alone is not decode readiness: the cold trace includes nonzero dimensions while `complete` is still false.

Evidence: [verified timing JSON](../../../evidence/rill-rejection-audit-2026-12-11/verified/desktop.json), [mobile](../../../evidence/rill-rejection-audit-2026-12-11/verified/mobile.json), [cold trace](../../../evidence/rill-rejection-audit-2026-12-11/verified/cold-early-complete.json), [reduced motion](../../../evidence/rill-rejection-audit-2026-12-11/verified/reduced.json). Root-level first-run measurement JSON is exploratory: its capture-phase microtask ran before the tab handler and cannot establish synchronous selection. Use `verified/` results, whose listener runs after the target handler and uses `performance.now()` for frame offsets. These rAF samples describe DOM/computed state, not physical display latency; recordings supply visual evidence.

## 4. Historical book transition and reason for removal

The original effect exists in Git at `2a57ad2` (7 Dec, 01:54 IST), immediately preceding `dee36fc`, and earlier history. It clones the departing scene into an inert, aria-hidden `.scene-ghost`, pivots it around the left edge from 0° through −38° to −82° over 860ms, and reveals the incoming illustration with a 1000ms arrival after 120ms. Caption arrival has a 280ms delay; torn notes arrive later. This is a literal turning spread, not a generic scene fade.

`dee36fc` (7 Dec, 20:09 IST) deletes that clone/turn and delayed caption/note choreography, adds eager decode calls and replaces it with a 240ms 5px vertical settle. The accompanying `READINESS-CORRECTIONS.md` states the goal: eliminate the white-on-white tab interval and keep captions present. Hydrogen's December 6/7 evidence records poor hover contrast, delayed/blank pictures, rapid-switch label failures and perspective overflow. Those defects warranted correction; removing the book mechanism was an implementation choice, not a documented founder request to abandon it. Earlier researcher advice recommended shortening/clipping it, not deleting the artistic premise.

`29b223c` (10 Dec, 21:25 IST) substitutes the current 340ms 8° arrival turn. It does not restore a departing leaf. Stage 1 left this School Day activation code intact.

Preserved [pre-removal source](../../../evidence/rill-rejection-audit-2026-12-11/historical-2a57ad2-site.js) and [removal diff](../../../evidence/rill-rejection-audit-2026-12-11/removal-dee36fc.diff). Contemporary references: [December 6 visual review](../../../Ashwove-Design-Research/2026-12-06-little-rill-visual-direction/LITTLE-RILL-VISUAL-REVIEW.md), [interaction sequence](../../../Ashwove-Design-Research/2026-12-06-little-rill-visual-direction/INTERACTION-SEQUENCES.md), and [December 7 fix brief](../../../Ashwove-Design-Research/2026-12-07-little-rill-readiness-audit/CODEX-FIX-BRIEF.md).

Historical recordings checked include `ashwove-websites/evidence/garden-story/garden-motion.webm` and `commercial-audit/2026-12-07/little-rill-motion.webm` (hero footage), and `readiness-corrections/2026-12-07/garden-tabs.webm` (post-simplification functional evidence). The shared `audit-fixes/interactions.webm` is SIDE A footage, not Little Rill. No unambiguous surviving recording of the original accepted book turn was identified. Git and contemporary written motion observations establish its mechanism; a still screenshot cannot verify it. The founder's stated preference establishes the recovery target, without inventing historical video proof.

## 5. Bounded restoration proposal — not implemented

1. Keep the current scene visibly mounted until the requested scene's actual image decode succeeds. Track one readiness promise per current image/source, including rejection and retry. Begin adjacent-scene fetching early, before interaction, and measure network priority against the hero rather than eager-loading the whole site.
2. Give immediate tab press/focus/request feedback. If an asset remains pending, retain the complete current spread and its caption, identify the requested scene as loading accessibly, and commit selected tab/tabpanel together when ready. A failed asset leaves the last good spread intact with a small retry message. Never advertise a displayed panel that is actually blank.
3. Recover the departing paper leaf over the already-decoded incoming picture. Pivot an opaque picture/paper layer around a defined spine, with restrained edge/shadow and a short settle; keep readable caption and torn notes. Prototype a bounded 350–450ms turn for founder review, not the old delayed 1.12s arrival or another generic fade. This is a proposal, not an approved duration/composition.
4. Clip perspective overflow inside the interaction, preserve stable spread height, keep outgoing layers inert/aria-hidden with IDs removed, and scope a single owner for switch animation. Prevent the 650/750ms scroll entrances from re-running over scene switches. Resolve the `clip-path: none!important` conflict locally.
5. Use a latest-request token and a single outgoing layer. Cancel obsolete animation/decode completion work; rapid A→B→C must settle on C without stale captions, extra clones or delayed commits. Same-tab presses should not replay a loading sequence.
6. Reduced motion commits the decoded spread instantly with the same focus, content and failure handling, without page rotation or hidden-caption delays.
7. Acceptance evidence: cold/settled cache tests; slow and failed images; repeated touch/mouse/keyboard switches; 60ms rapid sequences; no blank frame, no overflow, no stale scene, no caption hiding, no focus jump. Capture actual frame timestamps at all required widths and verify supported browsers. Founder reviews motion before any broader redesign.

## 6. Remaining visual regressions

Confirmed current defects include corporate footer rhythm, detached homepage visit links, repeated large programme rectangles, About's disconnected opening artwork/whitespace, cropped builders, stripe callout and abrupt section bands, template arrows, breadcrumbs and numerical chapter indexes. Mobile Programmes remains long/dense. The shared transition can feel like a blank intermission despite preventing text overlap; measured browser completion also exceeds the nominal duration. Font/color/radius compliance does not resolve these compositional failures.

The PDF's six examples are illustrative, not an exhaustive audit. All six pages were rendered and visually inspected. Its broad instruction to inspect does not independently authorize redesign; the user's explicit freeze and Stage 2 boundary govern execution. PDF page 2 is historical relative to current footer removal; other examples still match the current live defects.

## 7. Current screenshots and motion

Fresh [capture set](../../../evidence/rill-rejection-audit-2026-12-11/current/) includes initial and full-page captures for all seven route states at five widths; actual-scrolled image readiness; desktop/mobile menus and footers. [Baseline JSON](../../../evidence/rill-rejection-audit-2026-12-11/current/baseline.json) and [component measurements](../../../evidence/rill-rejection-audit-2026-12-11/components.json) retain counts, geometry and computed styles.

- [Current footer](../../../evidence/rill-rejection-audit-2026-12-11/current/home-1440-footer.png), [homepage programme cards](../../../evidence/rill-rejection-audit-2026-12-11/current/home-programmes-1440.png), [About opening](../../../evidence/rill-rejection-audit-2026-12-11/current/about-1440-top.png), [About stripe](../../../evidence/rill-rejection-audit-2026-12-11/current/about-note-1440.png), [320px menu](../../../evidence/rill-rejection-audit-2026-12-11/current/menu-320.png), [Privacy index](../../../evidence/rill-rejection-audit-2026-12-11/current/privacy-320-top.png).
- School Day: [desktop recording](../../../evidence/rill-rejection-audit-2026-12-11/verified/desktop.webm), [390px recording](../../../evidence/rill-rejection-audit-2026-12-11/verified/mobile.webm), [cold-load blank then recovery](../../../evidence/rill-rejection-audit-2026-12-11/verified/cold-early-complete.webm), [reduced motion](../../../evidence/rill-rejection-audit-2026-12-11/verified/reduced.webm), [blank-frame screenshot](../../../evidence/rill-rejection-audit-2026-12-11/verified/cold-early-complete-switch-initial.png).
- Cross-page: [desktop recording](../../../evidence/rill-rejection-audit-2026-12-11/motion-focused/desktop-navigation.webm), [mobile recording](../../../evidence/rill-rejection-audit-2026-12-11/motion-focused/mobile-navigation.webm), [timestamped compositor frames](../../../evidence/rill-rejection-audit-2026-12-11/motion-focused/motion.json), [nearly empty paper frame](../../../evidence/rill-rejection-audit-2026-12-11/motion-focused/desktop-home-programmes-180ms.jpg). Twelve actual trips include 404 and native history. Frame filenames are approximate target times; JSON records actual offsets, including gaps. The paper cover is styled, but visibly empty; it must not be described as successful merely because it is opaque.

## 8. Recommended next decision

Approve a bounded interaction restoration specification first: School Day readiness/state handling plus the original book-leaf mechanism, with a small motion prototype for review. Separately establish founder-approved visual compositions for footer/link integration and the Programmes representative page before correcting those in-scope artistic failures. Review the paper-cover transition against an explicitly chosen motion storyboard and actual browser timings.

Keep homepage programme composition, About/Spaces/Visit/Privacy compositions and crops, and their page-specific breadcrumbs/indexes/stripes in the deferred list until the founder explicitly expands that scope. These are documented defects, not accepted design. Do not infer approval from this audit, previous tests, or matching tokens. No Stage 2 or unrestricted implementation has begun.
