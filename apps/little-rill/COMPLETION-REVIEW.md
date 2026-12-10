# Little Rill — six-route Level 2 completion review

10 December 2026. Execution Directive 01; founder visual approval gate. ₹0 new expenditure. No public deployment, SMTP, real enrolment, payments, prospect contact, SIDE A work or Level 3 implementation.

## Baseline and source

Clean `codex/refine-two-homepages` at `dee36fca41e4471052ad1e1d92e8290cf5b77be3`. Docker Desktop initially offline, named pipe absent. Started the existing engine and **only** `ash-little-rill-db-1` and `ash-little-rill-wordpress-1`; original volumes retained. Confirmed active `little-rill` theme, `blog_public=0`, existing Home 8, Programmes 44, Visit 45 and programme records 48/49. Theme is the direct bind mount of this checkout's `apps/little-rill/theme/little-rill`, not a separate compiled bundle. Pre-change database, wp-content and receipt archives saved privately under the existing lab's ignored `backups/completion-20261210-1796915646049/`. No restore/import or volume reset.

Read the supplied `2026-12-10-hydrogen-reports/01-FINAL-PORTFOLIO-AND-LAUNCH-READINESS-REVIEW.md` Little Rill findings, backlog and scoring; consulted the Level 3 blueprint's baseline/scope/resilience recommendations. Researcher's Little Rill baseline was source/Dec 7 captures with Docker offline, not fresh Dec 10 runtime. The current directive's six routes govern, rather than every older deferred route. Level 3 implementation/pricing suggestions were not adopted. Existing paper garden, Fraunces/Atkinson, island navigation, programme records, giraffe, form safeguards and 404 retained.

## LR-01–LR-06

| ID | Result | Evidence / limitation |
| --- | --- | --- |
| LR-01 | Implemented | Added About 53, Learning Spaces 54 and Privacy/Demo 55 as native core-block pages; preserved draft privacy-policy 3. Added fictional admissions guidance once to Visit 45 using a native More separator and a distinct chapter. Home and programme bodies not reseeded. Menu/footer reach real destinations; `/admissions/` deliberately redirects 301. No fabricated team, accreditation, results, fees or availability. |
| LR-02 | Implemented; visual approval pending | Separate dry runtime WebP removes baked spray; original masters untouched. Twenty-four SVG droplets change x/y downward from the fixed spout into seedlings, in the cutout's shared viewBox. No shimmer shader/duplicate spray. Three full eight-second loops recorded, desktop/mobile alignment inspected, three rigs active. Reduced motion freezes the garden and hides pouring. Physical-device/GPU frame-rate regression testing is not claimed. |
| LR-03 | Implemented | 340ms perspective/edge spread reveal with instant readable labels/captions; no cloned content. Images decoded eagerly. Largest panel reserves stable layout; inactive panels are invisible, inert and aria-hidden. Desktop spread height stayed 537.09px through sampled states; mobile 627px across all three choices. Reduced-motion switches instantly, zero running animations in sampled runtime. |
| LR-04 | Implemented by explicit packaging exclusion | Packager checks PHP/JS/CSS references and omits all 20 original `*-master.png` files, preserving 53,145,534 bytes (50.68 MiB) in source. Dry derived PNG lives outside theme in `art-masters/`. Final runtime theme: 7,565,967 bytes; artifact: 7,417,396 bytes. Baseline tracked theme at dee36fc was 60,254,386 bytes (Git object sizes); current unfiltered theme is 60,711,501 bytes and packaged runtime files total 7,565,967 bytes (filesystem sizes). No source master deleted. |
| LR-05 | Local demonstration verified; release configuration prepared | Temporary native Editor saved/reloaded About title and programme homepage text; corresponding frontend updates captured, originals restored, fixture user removed. Role lacked manage_options/install_plugins. Theme/art controls intentionally stay admin-managed. Direct private receipt adapter uses only allowlisted presets and no SMTP, retaining nonce/rate/idempotency guards. Public users REST list returns 403 while authenticated editing remains available. Public host configuration is not activated or certified. |
| LR-06 | Implemented in tested output | Added tablet header spacing and compact footer routes. Back-to-beginning override removes old 12ch cap rather than hiding overflow; mobile words remain one line. Giraffe remains desktop/tablet, hidden on narrow screens. All six widths and three engines checked. Windows WebKit's Fraunces rendering remains visibly heavier than Chromium; approved font retained, rather than replaced to hide an engine-specific difference. |

## Routes and actual behaviour

| Route | Content / action |
| --- | --- |
| <http://127.0.0.1:8091/> | Existing garden introduction, School Day spreads, programmes, FAQ and synthetic planner |
| <http://127.0.0.1:8091/about/> | Illustrated ethos/story, belonging and shared making; native page blocks |
| <http://127.0.0.1:8091/programmes/> | Existing native programme chapters and prefilled visit links |
| <http://127.0.0.1:8091/learning-spaces/> | Garden, making studio and quiet discovery corner; native page blocks |
| <http://127.0.0.1:8091/plan-a-visit/> | Visit expectations, fictional admissions sequence and safe preset planner |
| <http://127.0.0.1:8091/privacy/> | Fictional identity, storage/cookies and explicit release/privacy limits |
| `/admissions/` | 301 to Plan a Visit |
| Unknown route | Existing branded HTTP 404 and recovery navigation |

These are localhost URLs on this Windows machine, not published URLs. Activities/blog, parent intranet, student systems, actual enrolment/booking, chatbot and SEO campaigns remain deferred. The stored native content is not replaced by hardcoded page-body HTML at request time. Templates retain small shell labels and art/layout choices in code. Title/meta editing proof does not certify every editor workflow or design setting.

## Verification

Local captures/reports: `../../evidence/completion-2026-12-10/` (ignored by Git). Baseline existing three-route desktop/mobile captures are in `baseline/`; redundant first-render captures were removed after review during disk recovery, while baseline/final evidence and backups were preserved.

- `final/summary.json` and `qa-{engine}-{width}.json`: **108 route/width/engine cases**, six routes × 320/390/768/1024/1440/1920 × Chromium/Firefox/WebKit. Final cases: HTTP 200, one H1, zero horizontal overflow, broken loaded images or uncaught JS errors; reduced-motion running-animation count zero. WebKit is Windows automation, not actual Safari/iOS hardware.
- `final/{route}-{engine}-{320,390,1440}.png`: full-resolution completed-page screenshots. Fresh captures replaced affected Visit/footer states after actual visual corrections.
- **18 axe samples** (six routes at Chromium 320/390/1440) have zero listed WCAG2 A/AA + 2.1 AA violations. Manual keyboard arrows, Escape, focus restoration, menu lock, visible focus and reading order were checked in bounded paths. No screen-reader audit or full WCAG certification claimed.
- `functional.json`: 19 distinct internal route/hash/query destinations checked, all valid; actual anchors exist. History/refresh, branded 404, admissions redirect, anonymous users restriction and menu wheel/keyboard locking passed. Both forms: inline errors, actual synthetic success, duplicate replay 200, bad nonce 403, bad choice 422, refresh does not repeat submission. No name/email/child-data input exists. Synthetic successes add private test receipts; historical receipts retained.
- `editor-proof.json`, `editor-{title,meta}-{saved,frontend}.png`: actual native Editor Save/reload/frontend proof. A Docker process-spawn failure interrupted initial restoration; separate explicit recovery restored the original title/meta and confirmed zero fixture accounts. Do not treat synthetic verification copy in editor captures as final content.
- `water-and-spreads.webm`, `water-{0,1,2,3}.png`, `water-mobile.png`, `motion-proof.json`: moving-water/scene transition evidence; three complete garden loops, correct facing/closed paths, three active rigs, no disappearing caption/duplicate visible panel, runtime reduced-motion switch. Recording/screenshot sampling overhead is not an FPS benchmark.
- `performance.json`: **12 measured cold browser-context runs**, one per route at desktop/mobile; unthrottled loopback on a warm local server, reduced motion. LCP **200–404ms**, maximum observed CLS **0.0265**. Home transferred ~3.54MB desktop/~3.68MB mobile; other route transfers ~0.20–1.84MB. These are bounded local observations, not Lighthouse, slow-network, active-animation, field or production results.
- JavaScript syntax and Git diff/whitespace checks passed. New content migration PHP lint passed before application; all current PHP templates/functions executed successfully in live route/form tests. A final standalone `php -l` sweep could not finish after Docker's API became unresponsive; that is not reported as passed.

## Disk/runtime incident and limits

C: filled during browser QA (`ENOSPC`). Removed only this run's redundant first-render captures initially. Founder then explicitly authorized irrelevant-file cleanup excluding Downloads; removed ~4.18 GiB of pip download/build cache, leaving installed packages, projects, models, backups, artwork, databases and Downloads untouched. Browser temporary storage also released after tests exited; free space recovered to ~7.8 GiB at that check. Failed/partial browser outputs were replaced by passing bounded batches.

Docker's engine API/CLI later stalled (`/_ping` through the local named pipe timed out after 5s; PHP lint clients hung). Stopped only owned stalled CLI clients; no volume reset or forced backend termination. An attempted CLI restart did not complete and was cancelled. Browser HTTP routes and synthetic form requests remained available and were rechecked. A clean daemon-level restart and fresh post-completion backup/restore rehearsal are **not verified**. Original pre-change backups remain intact. This operational issue must not be hidden behind the passing browser matrix.

## Release and editing

`scripts/complete-pages.php` is selective/idempotent and private-lab guarded. Existing slugs are preserved, admissions appends only once, original menu IDs remain; never import a stale staging DB over newer records. About/Learning Spaces/Privacy live in Pages; programme fields live in Programmes → Meta Boxes. Editor can change public content; theme settings remain protected.

`scripts/package-theme.cjs` produces a local archive only. It verifies archive listing excludes masters and includes the dry runtime asset. It does not publish, move a DB, configure DNS or activate mail. `release/demo-config.php.example` names an approved private receipt path outside webroot; missing/unsafe/unwritable storage fails honestly. Retain noindex, review host logs/retention/deletion/recovery/HTTPS and rate behaviour before any release. Do not globally disable WordPress HTTP/mail in a public host just because the isolated lab did so. XML-RPC/host headers and any required core/plugin dependencies need explicit host-specific review. Actual school operations would require a separate project, real authorized content, privacy/security/data policies and real enquiry/booking acceptance.

## Readiness and effort

**Local Level 2 demonstration:** six-route implementation and bounded browser checks complete; ready for founder visual review with the explicit font/runtime limits above. **Public portfolio:** prepared artifact, not approved or certified for release; hosting/privacy/retention/recovery/daemon gates remain. **Actual client school production:** not ready or represented as implemented; no real school, enrolment, child records, availability, SMTP or bookings.

Quality assessment: materially improves the reported 72/100 baseline by closing missing routes, replacing static water, restoring tactile/stable spreads, verifying Editor access and excluding masters. No independently validated 90/100 claim: engine-specific typography, physical-device/assistive-technology testing and operational recovery remain open. A subjective score must not override those facts.

Measured elapsed checkpoint: ~38 minutes from the first private backup to the final packaging checkpoint, including tools/tests/waits/disk recovery; additional documentation/final verification follows. This is not measured active engineering labor or founder time. No billable effort or delivery-capacity inference.

All source changes are confined to Little Rill. SIDE A source diff is empty; its containers were not started for this task. No Level 3/flagship work. Stop at founder visual approval; no automatic next project.
