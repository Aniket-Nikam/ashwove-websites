# LITTLE RILL — STAGE 1 ART DIRECTION RECOVERY REVIEW

11 December 2026. **Stage 1 implementation complete for independent review; artistic acceptance is pending. Stage 2 has not begun.** Local preview: [Little Rill](http://127.0.0.1:8091/) · [Programmes](http://127.0.0.1:8091/programmes/).

## 1. Original and current Git state

Repository `Aniket-Nikam/ashwove-websites`, branch `codex/refine-two-homepages`. Start and current committed HEAD: `b3df22897b585b26f4330c3c7e55edf9dce5d639`. Original visual comparison commit: `dee36fca41e4471052ad1e1d92e8290cf5b77be3`. Intervening commits inspected: `29b223c`, `9718fb5`, `b3df228`, plus the mounted uncommitted work.

Stage 1 began with six modified tracked files and four untracked files. No reset, blanket checkout, commit, push or public deployment was performed. Four previously modified page templates still appear in the cumulative Git diff but are byte-identical to the Stage 1 starting snapshot: About, Learning Spaces, Plan a Visit and Privacy.

## 2. Recovery snapshot

Project-local workspace evidence: [snapshot](../../../evidence/rill-stage1-2026-12-11/snapshot/). `manifest.json` records SHA-256 values for **177 tracked/untracked source files, 79,285,124 bytes**; copies were verified against their originals. `history.bundle` contains complete history through HEAD and passed `git bundle verify`. `uncommitted.patch`, `committed-since-baseline.patch` and `history.txt` preserve both change layers. Snapshot excludes ignored secrets, database volumes and unrelated runtime data; those were not reset or imported. Two later synthetic test receipts are expected fixture writes.

Confirmed the existing `ash-little-rill-wordpress-1` container serves loopback 8091 from this checkout's `apps/little-rill/theme/little-rill` bind mount. Existing database, WordPress and receipt volumes were retained. Recovery can use the preserved source copies and history through reviewed selective restoration; no restoration was performed.

## 3. References actually inspected

Primary visual evidence: December 7 `programmes-1440.png`, `programmes-390.png`, `menu-touch-locked.png` and `home-1440.png` under `ashwove-websites/evidence/readiness-corrections/2026-12-07/`. Fresh pre-change live captures are under [before](../../../evidence/rill-stage1-2026-12-11/before/).

Read Hydrogen's full audit and Section 13, the founder's Stage 1 directive, workspace instructions, Builder Quickstart, Start Here, permanent design directive, kindergarten homepage brief, Taste Handoff, accepted/rejected evidence and index, Design Critique, Creative Engineering, Art Direction and Assets, Composition and Components, Typography and Rhythm, Little Rill Component Anatomy, DESIGN.md, SECONDARY-PAGES-REVIEW.md, REFINEMENT-REVIEW.md and FLOW-REVIEW.md. Original Little Rill screenshots drove the implementation; no new external brand/style was substituted. Research mentions of Reva, Jan Decker, Siman Li and AutoHaus were contextual, subordinate references.

## 4. Permanent contract

[ART-DIRECTION-CONTRACT.md](ART-DIRECTION-CONTRACT.md) includes the founder's governing amendments and a **verbatim Section 13 extraction**, clearly separated. The complete [Hydrogen audit](docs/Little-Rill-Visual-Regression-Audit-2026-12-11.md) was preserved byte-for-byte, SHA-256 `EFF42C832F36072B07B065434C842196398B1082B372D427CD3AD48E16FD89F3`. The [execution directive](docs/STAGE-1-FOUNDER-DIRECTIVE-2026-12-11.md) is preserved separately. Instructions in the audit are researcher recommendations incorporated only within the founder's explicit authorization; conflicting route order, redundant desktop links, blanket eager-loading and other-page redesign recommendations do not govern this stage.

## 5. AGENTS.md and feedback records

Added project-level [AGENTS.md](AGENTS.md), inheriting workspace instructions and linking the contract, protected elements and Stage 1 stop. Workspace AGENTS.md was unchanged. Existing DESIGN.md and SECONDARY-PAGES-REVIEW.md were preserved with historical/rejected-status notices. The collection's ACCEPTED-VS-REJECTED.md records the founder's exact stated rejection reason and its Little Rill scope; no acceptance was invented.

## 6. Shared navigation

`inc/navigation.php` owns one route-order definition: Home → Our School → Programmes → Learning Spaces → Plan a Visit → Privacy and Demo Disclosure. Desktop uses the Home wordmark, three route links and the marigold visit CTA. No redundant desktop Home item, global school-day/for-parents hash destinations or rank-based direction guesses. Server-side active states include the visit CTA and Home wordmark. Existing CMS menu records were preserved; shared route labels/order now follow the explicit contract definition in code.

## 7. Mobile navigation

Preserved the floating island and accepted content-sized cream/pastel drawer: Home | Our School, Programmes | Learning Spaces, then full-width Plan a Visit. Labels wrap at 320px; there is no orphan tile or decorative arrow marker. The backdrop sits behind the opaque island. Existing background locking, focus loop, Escape, focus restoration and short-panel scrolling remain. Chromium, Firefox and WebKit checked the 2×2 geometry, individual tile overflow, pointer opening at a scrolled position, locked scrolling and restored focus/position.

## 8. Four control roles

| Role | Implemented and measured |
| --- | --- |
| Primary | Atkinson 600, 18px, 52px minimum, marigold `#f4d476`, forest `#173e32` outline and 4px offset base; consistent hover/press. |
| Secondary | `.button--paper`, Atkinson 600, 17px, 48px minimum, warm paper/pastel, subordinate outline and 3px restrained base. |
| Navigation/footer | Quiet forest type, no underline at rest; intentional hover/current underline; 44px standalone targets and visible focus. |
| Editorial | Recognizable at rest: forest text and terracotta 1.5px underline, 5px offset; standalone links have at least 44px targets. |

Removed decorative arrows from rendered core-content hyperlinks without altering stored blocks; decorative spans in primary buttons are suppressed. Removed the global link/button jiggle/confetti handler; existing synthetic-confirmation feedback remains. Actual normal/focus examples of all four roles at 1440/390/320 are in `checks/role-*.png` and `checks/final-controls.json`. Deferred page-index counters/arrows are not presented as recovered compositions.

## 9. Footer

Removed the `.chapter-trail` renderer and its rules, the menu reorder filter, and the raw `.footer-paths` strip. One warm-paper colophon now holds the existing wordmark/tagline, a quiet return-to-top action, canonical ordered navigation and honest fictional attribution. No replacement progress banner, boxed sitemap or dark footer. The original final page bands lead directly into this footer.

## 10. Page transitions

Removed X translation, tilt, simultaneous transparency, session-storage route ranking and the separate arrival fallback. Native cross-document navigation remains native: no SPA router, click prevention, synthetic loading delay or scroll/history override. The root captures the opaque page surface; the island stays separately visible.

The final choreography has **two non-overlapping 130ms phases, nominally 260ms total**: outgoing content is clipped away onto warm paper, then incoming opaque content is revealed. Both snapshots stay at opacity 1 with normal blending. An earlier direct wipe was rejected during frame review because its edge could split competing headlines; the final cover/reveal separates them temporally. Reduced motion opts out; unsupported/opted-out navigation is instant. This uses browser-native MPA primitives documented in [Chrome's cross-document guide](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document).

The existing first-visit homepage entrance is retained on a fresh entry; internal arrivals skip that separate hero fade so it does not compete with the shared reveal. Environmental garden motion is unchanged. Privacy and actual HTTP 404 navigation were captured, including Back/Forward and recovery. The moment of complete warm-paper coverage is intentional choreography, not an unstyled white/loading screen. Its artistic feel still requires founder approval.

## 11. Programmes recovery

Restored December 7 green `#e0ebc8` / blue `#d4e7e7` asymmetric sheets, original corner geometry, offset depth, marigold ages, paired illustration crops and yellow boat closure. Removed the documentation stripes, muted ages, redundant finder/index table, diagonal-arrow rows, breadcrumb and trailing progress banner. The original beginning action remains as a secondary jump button; programme visit actions remain primary.

CMS records, descriptions, age/focus/moment metadata, programme IDs/slugs and `?programme=` visit selection remain. Static programme artwork no longer breathes/sways indefinitely. The recovery intentionally corrects headline scale and link roles rather than claiming a pixel-identical December 7 recreation.

## 12. Before/after screenshots

Both directories use the same viewport sizes: **1440×900, 1024×768, 768×1024, 390×844 and 320×844**. Top captures use scroll 0; footer captures align to the page end; full captures show corresponding story/card/closing sections despite different page lengths.

| Comparison | Before | After |
| --- | --- | --- |
| Home above fold, desktop | [before](../../../evidence/rill-stage1-2026-12-11/before/home-1440-top.png) | [after](../../../evidence/rill-stage1-2026-12-11/after/home-1440-top.png) |
| Home footer, desktop | [before](../../../evidence/rill-stage1-2026-12-11/before/home-1440-footer.png) | [after](../../../evidence/rill-stage1-2026-12-11/after/home-1440-footer.png) |
| Programmes opening, desktop | [before](../../../evidence/rill-stage1-2026-12-11/before/programmes-1440-top.png) | [after](../../../evidence/rill-stage1-2026-12-11/after/programmes-1440-top.png) |
| Programme cards and closure | [before full](../../../evidence/rill-stage1-2026-12-11/before/programmes-1440-full.png) | [after full](../../../evidence/rill-stage1-2026-12-11/after/programmes-1440-full.png) |
| Programmes phone | [before full](../../../evidence/rill-stage1-2026-12-11/before/programmes-390-full.png) | [after full](../../../evidence/rill-stage1-2026-12-11/after/programmes-390-full.png) |
| Narrow mobile menu | [before](../../../evidence/rill-stage1-2026-12-11/before/menu-320.png) | [after](../../../evidence/rill-stage1-2026-12-11/after/menu-320.png) |

The same filename pattern provides the other requested viewport pairs, active states and closing views. `checks/role-*` provides hyperlinks/buttons/focus. These are local full-resolution PNGs, not the research archive's compressed desktop encodings.

## 13. Motion recordings and frames

Actual recordings: [desktop](../../../evidence/rill-stage1-2026-12-11/motion/desktop-navigation.webm), [mobile](../../../evidence/rill-stage1-2026-12-11/motion/mobile-navigation.webm). Additional coverage: [desktop 404/history](../../../evidence/rill-stage1-2026-12-11/motion-focused/desktop-navigation.webm), [mobile 404/history](../../../evidence/rill-stage1-2026-12-11/motion-focused/mobile-navigation.webm).

The main sequence covers Home↔Programmes, Programmes→Our School, footer→Privacy, contextual planner links, programme prefill, Back/Forward, modifier/new-tab behaviour, repeated navigation, reduced motion and View Transition opt-out. Additional 404 entry used a temporary browser-only synthetic broken-link fixture, not a product link or persisted content change.

`motion/motion.json` and `motion-focused/motion.json` store actual incoming-ready timestamps, computed opacity/blend/clip samples and compositor-frame offsets. Frame files target approximately **0/80/180/300ms**; nearest available frames are explicitly labelled with actual offsets in JSON. Some compositor samples have gaps, so additional captures cover first navigation, midpoint and history. Nominal CSS duration is not a physical-device frame-rate guarantee. Focused runs yielded 264 samples with no simultaneous open old/new clip regions. Real frame inspection found no alpha/text ghosting, horizontal tilt or unstyled white screen; the final paper cover is visible by design. Videos, rather than static screenshots alone, are supplied for the founder's independent motion review.

## 14. Computed styles, overflow and image findings

`checks/qa.json`: primary buttons 18px and at least 52px across tested routes; representative sheets have opaque green/blue backgrounds and zero left borders. At Chromium 1440: Home H1 **63.36px**, inner H1 **60.48px**, Privacy/404 **56px**; inner tracking **−0.025em**. Accepted homepage heading rules were not forced to change. All 105 cases had document scroll width equal to client width.

Initial image telemetry records genuine offscreen lazy assets, including art over 2,000px below the viewport. All visible/reached images loaded with positive natural dimensions in the matrix. This supports a capture-before-intersection explanation for the audit's blank full-page images, rather than proving a persistent broken asset. The first core story illustration now gets eager/high priority; later spreads retain appropriate lazy loading. Attribute processing avoids duplicate loading/dimension injection, preserves dimensions and uses async decoding. Slow-network/physical-device scrolling remains unverified.

## 15. Functional regression results

- **105 passing cases:** 7 routes including custom 404 × 5 viewports × Chromium **159.0.8154.6**, Firefox **153.0**, WebKit **26.5**. Six routes HTTP 200; unknown route HTTP 404. No uncaught page errors, horizontal overflow, broken reached images or running main animations under reduced motion.
- **21 Chromium axe scans:** no reported WCAG2/2.1 A/AA violations. Bounded keyboard/focus checks passed; this is not a full WCAG or screen-reader certification.
- **35 fresh final render cases** at matching checkpoint dimensions: correct HTTP statuses, no page errors.
- `checks/functional.json`: native fragment/focus, top arrival, **700px Back restoration**, Forward prefill, admissions Enter/Space/no-confetti, both forms' validation/summary/network failure/retry and **two actual preset-only synthetic successes**, protected School Day click/arrows, giraffe Home/End, static programme art, custom 404 Home recovery and no-JavaScript phone navigation passed.
- `checks/final-controls.json`: all four rendered roles and visible focus at 1440/390/320; actual rightward bird movement, changing wing pose and moving **24** watering droplets observed.
- Six affected PHP files passed final lint; JavaScript syntax and Git whitespace checks passed. No dependencies were added, so no new dependency audit/install was required.

Harness corrections are retained in evidence: automatic locator scrolling of a sticky button initially caused a false scroll-lock failure; viewport pointer input verified the product behaviour. Firefox can reject `img.decode()` despite a valid completed image; verification now checks completion and positive natural dimensions. Native document swaps required fresh compositor connections and explicit commit waits. These failed attempts are not reported as passed tests.

## 16. CSS ownership and consolidation

No additional runtime override stylesheet. Removed 167 shared/representative selector entries from competing locations, preserving non-target selector bodies when rules were grouped. `site.css` owns the four controls, island/drawer and footer; `inner-pages.css` owns inner typography and restored programme sheets; `journey.css` owns native transition choreography and retained bird positioning. Existing `completion.css`, `garden-theatre.css`, `readiness.css`, `taste-refinement.css` and `chapter-pages.css` no longer redefine the recovered shared components. No new `!important` war. Existing unrelated homepage and deferred-page rules remain; the objective was ownership rather than an arbitrary stylesheet count. See `css-consolidation.json` for the selector inventory.

## 17. Protected work

Unchanged source hashes verify garden-scene.js, giraffe JS/CSS, dry bank artwork and 404.php. Session inventory also confirms packaging/master exclusion, art masters, local fonts and other images were untouched. The CMS registration/records, synthetic handler/isolation, six routes, tabs/torn notes, pastel FAQ surfaces and homepage scene composition remain. Only shared navigation, control/typography/transition corrections affect the homepage; its initial internal-arrival fade was coordinated as described above. No SIDE A files changed.

## 18. Remaining issues and verification limits

Founder/Hydrogen visual and motion acceptance is still required. The intentionally visible warm-paper cover needs that artistic judgement; automated opacity/clip checks do not grant it. Recordings/precise compositing review used Chromium; Firefox/WebKit received live layout/menu/asset/regression checks, not equivalent motion recordings. Windows WebKit is not real-device Safari. No physical touchscreen, screen-reader, production network, Lighthouse or field performance certification is claimed.

Deferred About/Spaces/Visit/Privacy compositions retain their earlier rejected indexes, stripes, breadcrumbs, form/closure and art-placement issues where applicable; these were deliberately not silently redesigned. Their templates and chapter-index helper remain byte-identical to the Stage 1 start. Shared link/typography/chrome corrections do not constitute approval of those pages. Public-release hosting/privacy/retention and operational gates remain unchanged.

## 19. Stage 2 deferred

No individual redesign of About, Learning Spaces, Plan a Visit, Privacy or 404. No propagation of the Programmes composition to other pages. No Level 3 or Ashwove main-site work. **Stop here until the founder explicitly approves the Stage 1 visual checkpoint.**

## 20. Preview

[Home](http://127.0.0.1:8091/) · [Programmes](http://127.0.0.1:8091/programmes/). Loopback preview only; nothing was published. New expenditure: **₹0**.

## 21. Exact Stage 1 changed files

Paths relative to `apps/little-rill/` unless stated otherwise.

**Added:** `AGENTS.md`; `ART-DIRECTION-CONTRACT.md`; this `STAGE-1-ART-DIRECTION-RECOVERY-REVIEW.md`; `docs/Little-Rill-Visual-Regression-Audit-2026-12-11.md`; `docs/STAGE-1-FOUNDER-DIRECTIVE-2026-12-11.md`; `theme/little-rill/inc/navigation.php`.

**Modified:** `DESIGN.md`; `SECONDARY-PAGES-REVIEW.md`; `theme/little-rill/functions.php`; `theme/little-rill/header.php`; `theme/little-rill/footer.php`; `theme/little-rill/inc/programmes.php`; `theme/little-rill/page-programmes.php`; and these files under `theme/little-rill/assets/`: `site.css`, `site.js`, `taste-refinement.css`, `garden-theatre.css`, `readiness.css`, `completion.css`, `inner-pages.css`, `chapter-pages.css`, `journey.css`, `journey.js`.

Outside the repository: collection feedback addition in `Ashwove-Design-Research/ACCEPTED-VS-REJECTED.md`; new preservation/capture/check scripts, snapshot, screenshots, JSON and recordings under `evidence/rill-stage1-2026-12-11/`. `session-changes.json`, `final-working-tree.txt` and the final patch record exact source state. Nothing was deleted.

## 22. Final status and acceptance answers

HEAD remains **b3df22897b585b26f4330c3c7e55edf9dce5d639** on **codex/refine-two-homepages**; implementation is uncommitted and reviewable. Cumulative working tree includes **18 modified tracked files and 10 untracked files** (counting individual files in docs). Four modified tracked page templates are inherited untouched work, not Stage 1 redesigns.

| Required question | Answer |
| --- | --- |
| Does Programmes recover the December 7 identity? | Its green/blue paper materiality, marigold ages, illustration arrangement and boat closure are recovered; founder visual acceptance is pending. Typography and controls follow the amended contract rather than a pixel-identical rollback. |
| Are navbar, hyperlinks and footer consistent? | They now share a canonical route order and measured four-role system. Quiet link and focus examples are provided. Deferred index compositions still need Stage 2. |
| Do actual transitions eliminate overlapping text? | Final choreography separates old/new visibility; inspected frames and sampled clips show no alpha-text ghosting. Actual recordings and timing gaps are disclosed for independent review. |
| Is the homepage composition preserved? | Yes, beyond authorized shared changes; environmental sources/artwork are unchanged and live bird/water/tabs/giraffe checks passed. |
| Which functional improvements remain? | Six routes/custom 404, native editable content and metadata, programme selection/prefill, form validation/summary/isolation, dry-bank moving water, one-way flight, keyboard tabs/giraffe and packaging safeguards. |
| What remains unverified? | Physical devices, real Safari, full assistive-technology audit, production performance/release gates and equivalent Firefox/WebKit transition recordings. |
| What needs founder approval? | Stage 1 art direction, component finish and motion feel. No approval for Stage 2 is inferred. |
