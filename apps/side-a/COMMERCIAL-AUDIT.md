# SIDE A commercial capability audit

## Current representative milestone (7 December, after founder approval)

Three designed routes now run: `/`, `/records/`, `/records/aria/`, plus existing `/credits.html` utility. Familiar catalogue entries return to the preserved homepage player with the right record selected; their detail routes await visual approval. The full nine-designed-plus-two-utilities scope is not completed.

| Capability | Current demonstrated state / remaining gate |
|---|---|
| Catalogue / release art direction | Actual object-led catalogue and Aria liner-note/listening page, readable typography, original genre sleeve labels and mobile compositions. 36 shared browser cases passed in Chromium/Firefox/WebKit; founder visual approval pending. |
| Native editorial CMS/API | Isolated WP/PHP/MariaDB on 8106, separate DB/volumes. Four real editable records; native metadata input → Save → reload → actual frontend proof passed and test values restored. Existing local identity restored, no extra user/external account. Read-only schema/proxy/cache/timeout/fallback documented; no administrative credentials in frontend. Homepage metadata and gathering editing are not yet connected. |
| Reliability / discovery | Real genre/search/empty/reset/query reload tests; read-only API rejects POST; anonymous CMS edit context denied. Real CMS pause causes timeout + saved-content notice, then Retry resumes live data. Unit cases cover malformed contract, network failure, empty data and missing release. |
| Media compatibility | Original human CC0 Ogg retained; MP3 compatibility encode of same complete performance added after Windows WebKit decoder failure. Actual Firefox and WebKit MP3 playback advances. Final nine existing controller regression cases pass in Chromium. No generated audio; rights/provenance updated. Spotify public/commercial permission remains a release gate. |
| Layout shift / performance | Preloaded body/UI fonts and optional font swapping remove the observed delayed-font swap in three repeated 1024px runs (all measured shift sums 0). Local Aria mobile Lighthouse 13.7.0: performance 98, accessibility 100, best practices 100, SEO 66; noindex retained and lab limits disclosed. Not a universal stability/field guarantee. |
| Enquiry / booking | Existing plan still saves local preferences only. No server enquiry endpoint, real reservation or inbox claimed; this is the later visit/gatherings batch after visual approval. |
| Remaining scope | Remaining approved routes/content types, full home CMS integration, current backend release/restore rehearsal, supported production host/HTTPS, real delivery/consent and public rights remain unfinished or unapproved. |

See `REPRESENTATIVE-REVIEW.md`, `cms/README.md` and fresh reports `../../evidence/representative-pages/2026-12-07/`. Original audit below is the **historical baseline**, not current feature status.

## Historical baseline audit

Audited 7 December 2026, IST. Owner: Engineering. Decision: **strong interactive listening-room homepage plus credits utility; not yet a complete Advanced website**. Existing playback fixes passed fresh regression; no substantial redesign or new integration was performed.

Audience: curious music listeners. Primary journey: discover a record → listen → choose a fictional gathering. Artistic premise: a tactile cobalt/vinyl listening room, editorial typography, animated sleeves and movie tickets. Retain this identity, readable type, compact grouping, local human piano and truthful provider limitations. No furniture-led replacement, generic SaaS cards or invented AI music.

## Actual routes and runtime

- **1 designed customer-facing route** `/` (alias `/index.html`, not another page), **1 credits utility** `/credits.html`. Five visible main sections. Anchors, four record selections, provider loading states, three tickets and form confirmation are views/components, not distinct pages.
- `/records/`, `/about/`, `/visit/`, `/robots.txt`, `/sitemap.xml` and unknown route return 404. The unknown route response is plain `Not found`, not a designed recovery page.
- Four records live in `public/app.js`: Aria, Basket Case, Wake Me Up, Treasure. Source editing is not staff CMS. There is no catalogue endpoint, structured editorial backend, release route, search or filter.
- Exact local preview <http://127.0.0.1:8096/#main>; Node `server.cjs`, source `apps/side-a/public`, PID 7820 at audit. No generated build to publish: the server reads source files directly and serves `Cache-Control: no-cache`. Served index/app/style/ritual hashes match the canonical checkout. Source revision `codex/refine-two-homepages`, `71ce2ce00a9cd533b0dd382a7fd180e90b1027b4`. No source changes in this audit.

## Advanced promise-to-proof matrix

E = Engineering; F = founder/content/release owner. Hours are preliminary incremental active effort, overlapping rather than additive quotations. Proposed integrated batch: 38–60 active hours including QA/documentation and the bounded CMS option below. This is not approval or a fixed-price promise.

| Applicable promise | Status / classification | Proof / remaining gap | Priority; minimal next step; owner / estimate |
|---|---|---|---|
| Original identity | verified locally; visual acceptance pending | `public/index.html`, `style.css`, `ritual.css`, assets; fresh desktop/mobile full-page screenshots inspected. Turntable hero, sleeves, record metadata/player and three tickets share musical identity. | Preserve composition/tokens while extending it into catalogue/detail pages. E/F, included in route work. |
| Named pages / responsive navigation | partial; local functional | One homepage + credits. Six widths without horizontal overflow; mobile menus open/Escape-close; no broken loaded images. Most navigation is anchors. | Acceptance blocker: named catalogue/detail/about/visit routes, coherent direct loads and recovery. E/F, 14–22h. |
| Playback / custom interaction | verified within bounded live and fixture checks | Real local CC0 audio advances; volume, seek, ±10s and repeated stop work. Actual official Spotify iframe became ready and preview advanced; stop/switch behaved. Nine deterministic race/failure cases passed. Runtime reduced motion stops inertia/wave; user starts sound. | Preserve. Repeat regression on inner-route integration; provider/account/region restrictions remain. E, 3–5h shared QA. |
| Enquiry/contact | missing for business delivery; current form is **simulation/local preference persistence** | Ticket preselects gathering. Submit stores `side-a-plan` in localStorage; zero POST requests and explicit no-seat-reserved message. No server receipt/inbox exists. | Do not call this booking. Propose separate server-validated **synthetic** enquiry/receipt flow only if approved; rate/idempotency/retry required. E/F, 4–6h. |
| Standard booking | N/A for current fictional events; real integration requires authorization | Three sample gatherings have no live dates, inventory or calendar. | Keep samples truthful. No new booking engine/account. Provider link/embed only after separately approved real use case; F. |
| Editable CMS | missing; source representation | Record array and ticket copy require code changes. No authorized editorial CMS/API exists. | Acceptance blocker if demonstrating applicable Advanced CMS: propose isolated local native WordPress content backend and documented read-only API while preserving Node frontend; founder approval required first. E/F, 7–11h. |
| Scoped API / dynamic content | partial: real external provider; no first-party content API | Spotify SDK actually verified. Existing Node only serves static files and audio byte ranges. | Bounded CMS content contract/caching/fallback + synthetic validation endpoint proposed; no accounts, auth rewrite, ecommerce or custom database platform. E, included above. |
| SEO / research / URL preservation | partial; static local metadata | One H1 and description. No canonical/noindex meta on homepage, robots/sitemap absent, index alias duplicate, missing route recovery. No finished keyword/content map. Loopback is not a public indexed site. | Add route metadata/canonicals, deliberate fictional noindex, sitemap policy/404, preserve credits and old anchors; bounded listening-room intent review. E/F, 3–5h. |
| Analytics/conversions | N/A for private fictional demo | No authorized account, consent or event-receipt destination. | Do not add trackers for a checklist. Optional future authorization; F. |
| Performance / assets | partial; measured local lab | Desktop observed FCP/LCP 1.116s, early encoded resources ~0.69MB. One 1024px run CLS 0.1725; three repeat runs ~0.000059, so intermittent shift retained as unresolved observation. No Lighthouse/field result. `docs/MUSIC-RIGHTS.md`/provenance exist. | Repeated cold/network-throttled loads and layout-shift attribution in completion QA; review art/provider rights before any public release. E/F, 2–4h shared QA. |
| Accessible controls | verified within bounded Chromium checks | axe at 1440/390/320 zero listed WCAG2 A/AA / 2.1AA violations. Runtime motion preference switch verified; existing keyboard focus and enlarged controls preserved. | New template keyboard/zoom/assistive technology and supported browser QA, not certification. E, shared QA. |
| Secure release / rollback | partial; local only | Loopback server, no-cache/nosniff, source hash match. Private repo has no Pages, active hooks or deployments at audit. No public HTTPS/host, current independent restore/release rehearsal or CMS backup exists. | After scope/build: target-specific deploy/recovery proof, preserve any newer content, founder publishes only by explicit authorization. E/F, 3–5h. |
| Handover / care | partial; local docs | README, rights/provenance, AUDIT-FIX-REVIEW and test suite retained; new audit/test/deployment/handover records added. No care contract/monitoring claimed. | Final edit/API/failure/recovery walkthrough and founder acceptance. E/F, 1–2h. |

## Music and evidence boundaries

Aria is the existing human Kimiko Ishizaka performance with recorded CC0 provenance. Form-disc randomness selects seven passages from that **one** recording, not seven tracks. Familiar recordings stay provider-hosted; neither they nor their artwork are claimed copyright-free. Existing rights review records a **public/commercial embedding permission gate**. Do not treat a successful embed as legal clearance. For a ₹0 public showcase, propose keeping the CC0 player and familiar-track ordinary outbound links until permission is established; founder decides before publication. No change to the existing local integration in this audit.

Fresh evidence: `../../evidence/commercial-audit/2026-12-07/`: `routes-browser.json`, `preview-source.json`, `live-player.json`, `playback/playback-races.json`, `motion-checks.json`, `side-a-1024-cls.json`, full-resolution desktop/tablet/mobile screenshots and silent motion capture. Evidence is intentionally Git-ignored. The fixture regression distinguishes controlled provider failures from the separately verified live provider. Live provider availability/full-track playback is not guaranteed.

Completion routes, CMS alternative, acceptance tests and approval gates: parent workspace `Revenue-HQ/handoffs/01-PORTFOLIO-AUDIT-RESULTS.md`. New expenditure ₹0; no substantial implementation yet.
