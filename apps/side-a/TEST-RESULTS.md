# SIDE A test results — 7 December 2026

## Current representative implementation

`REPRESENTATIVE-REVIEW.md` and `../../evidence/representative-pages/2026-12-07/` record the later catalogue/Aria/CMS batch from approved ce0112e. Real CMS editing, real paused-CMS timeout/fallback/retry, search/query/empty states, read-only contracts, three-engine layout checks, final nine playback races and MP3 compatibility playback are verified. Current 1024px repeat layout-shift observations are zero; do not infer all conditions or public readiness. The audit below is historical and retains the original issues for comparison.

## Prior audit baseline

Fresh audit at <http://127.0.0.1:8096/#main>, source `71ce2ce` on `codex/refine-two-homepages`. No application changes in this batch. See AUDIT-FIX-REVIEW.md for preceding fixes; this file separates fresh reruns from historical claims.

| Check | Fresh result |
|---|---|
| Source/build | `node scripts/check.cjs` passed; static source is served directly, no build step. HTTP SHA256 of index, app.js, style.css, ritual.css matches current checkout. |
| Route inventory | `/` and `/index.html` same homepage; `/credits.html` utility. Proposed records/about/visit routes, robots/sitemap and unknown route return 404. No CMS/content endpoint found. |
| Responsive | Chromium 1440×900, 1280×900, 1024×900, 768×1024, 390×844, 320×844: no document horizontal overflow or broken loaded images. Mobile menus open/Escape-close. Full 1440/768/390/320 screenshots; desktop/390 compositions visually inspected. |
| Accessibility | axe 4.10.3 WCAG2 A/AA + 2.1AA at 1440/390/320: zero listed violations. Not full WCAG2.2/manual certification. |
| Actual native audio | Playback time advances; volume, seek, ±10s, repeated stop and immediate off after room sound passed. |
| Actual Spotify | Official iframe ready; preview time advanced to 0:01; confirmed playing UI; rapid selection/immediate stop and playing switch/stop passed. Controls' measured bounds unchanged before/after settled provider playback in this desktop run. Region/account/provider restrictions still apply. |
| Provider fixtures | Existing `tests/playback.browser.cjs`: all nine cases passed, zero page errors. Covers API bootstrap stop, repeated/pre-ready/latest selection, late callbacks, delayed play stop, real rejected fixture calls/retry, hung controller, rejected pause removal and API failure retry. Fixtures are not real-provider outage proof. |
| Form/ticket | First ticket preselects `The whole side`; submission stores local preference and shows truthful no-reservation copy. Observed POST requests: **none**. No business enquiry delivery claimed. |
| Runtime reduced motion | Preference toggled on loaded page: record/wave animation removed and interactive-disc inertia stops. Separate motion captures initially had running animations and zero running animations after preference switch/settle. Not merely CSS inspection. |
| Local performance | One unthrottled loopback desktop FCP/LCP 1.116s. One initial 1024px CLS 0.1725; three independent repeats ~0.000059. Intermittent shift is **not claimed fixed**. No Lighthouse, field or production guarantee. |

Evidence: `../../evidence/commercial-audit/2026-12-07/`. `playback/playback-races.json` is the committed runner's fixture report. `live-player.json` holds actual integration output; `routes-browser.json` crawl/layout/axe/local form result; `side-a-1024-cls.json` repeat shift sources; `motion-checks.json` runtime preference results. Silent motion WebM is a nominal-rate frame sequence, not an audio/benchmark recording.

Audit drivers retained locally at workspace root: `portfolio-route-browser-audit.cjs`, `portfolio-live-player.cjs`, `portfolio-source-check.cjs`, `portfolio-motion-only.cjs`, `portfolio-cls-check.cjs`. Repository test rerun: set `SIDE_A_PLAYWRIGHT_MODULE`, `SIDE_A_CHROMIUM`, `SIDE_A_EVIDENCE_DIR` for installed tools and run `node apps/side-a/tests/playback.browser.cjs` against the local 8096 server.

Not verified: Safari/iOS, Firefox, physical devices, arbitrary Spotify accounts/regions or full-track entitlement, external enquiry/booking, new CMS editing, production HTTPS/release/rollback. Fresh scope acceptance must test every new route and state, including 200% zoom, keyboard, content empty/error/offline and provider fallback.
