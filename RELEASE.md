# Ashwove Studio · Night Garden release candidate

Founder-approved design baseline [b3e4eff383e038e361c5ca0c96bc3931661f961b](https://github.com/Aniket-Nikam/ashwove-websites/commit/b3e4eff383e038e361c5ca0c96bc3931661f961b). The release checkpoint is the commit introducing this document. Resolve its exact SHA with `git log -1 --diff-filter=A --format=%H -- RELEASE.md`. Historical studies, identity proofs and previous review instructions remain in source. This document supersedes their preview ports and approval status.

- Directory `C:/Users/Aniket/Documents/ChatGPT/Project/Ashwove-Next`
- [GitHub development branch](https://github.com/Aniket-Nikam/ashwove-websites/tree/codex/ashwove-next) · codex/ashwove-next
- [Local QA build](http://127.0.0.1:4320/) · review/Release.html contains six local films and full-size evidence. Generated media are excluded from Git. No external staging site, production host or deployment authorization.

## Release decisions and evidence

Selection from Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md follows the approved compositions. The goal is to let business owners inspect working examples, compare scope and save a truthful brief.

- SYLVAIN, REFERENCE-STUDIES.md. Optical grouping in flow.css separates Discovery from the catalogue and the first article by an additional 86.4 CSS pixels combined at 1440 and 44 at 390. Compare bridge, frequency and keyboard PNGs across widths. The scrolled header stays opaque behind type, fading below it. Hierarchy, gold icons and hover movement replace persistent lines on actions. No viewport filler.
- Reva, REFERENCE-STUDIES.md. Give the identity a job. Viewer.tsx and finish.css use Kept Light as the registration mark of the return action. A perforated rim, tilted mirror and offset paper edge distinguish the three projects. Compare open, hover and focus PNGs, the pressed states in the projects films and review/returns.png. Phones reserve space below the frame for the control.
- Cinema Seat Preview, CREATIVE-ENGINEERING.md. Use one reversible timeline per project. motion.ts measures live anchors, animates visible neighbours only and hands the travelling artwork to the decoded destination. FREQUENCY closes the sleeve fan beneath the deck. VELLUM counter-rotates the portrait against the 23° mirror and uses the destination's existing anchored-entry behaviour to skip a competing GSAP intro. Little Rill preserves the illustration's proportions as the bird and boat separate. No screenshot expansion. Compare enter, arrival, leave and return stills and both projects films. Stills pause WAAPI in the test harness. Films include real preparation waits.

The shell stays mounted with a modal dialog and a cross-origin iframe. The bridge verifies origin and sender, reports measured bounds and waits for fonts, critical image decoding and school readiness. An 8.5 second timeout exposes retry, cancel and a direct link. The parent restores focus and scroll, settles on resize and cancels obsolete animation owners. A separate direct visit is a normal document load. The direct fallback leaves the shell and cannot provide the shared return animation.

## Verification and limits

Chromium production preview on Windows. Inspected 1440×900, 1024×768, 768×1024, 390×844 and 320×844. Build, TypeScript, six catalogue tests, no unused Night Garden imports, no lint errors. Repository-wide lint still reports 157 warnings and 109 informational findings. npm audit returned zero known vulnerabilities at check time. This is a dependency check, not security certification. Tooling moved to devDependencies without changing locked package versions or integrity. Dist contains 19 files, 1,436,342 bytes including fonts, artwork and notices. Main JS 84.28 kB and CSS 11.54 kB gzipped. Project artwork and separate sites are additional transfers. The review identity page, legacy icons, studies and temporary media are excluded.

Local 1440×900 frame intervals in milliseconds. Scroll went down and up in six seconds. Each handoff was sampled twice. The first VELLUM entry p95 was 83.3 ms with two simultaneous introductions.

| Action | Samples | Median | p95 | Max | Over 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Scroll | 355 | 16.7 | 16.7 | 33.4 | 0 |
| FREQUENCY in | 96 | 16.7 | 33.4 | 50.1 | 1 |
| FREQUENCY out | 99 | 16.7 | 33.4 | 50 | 0 |
| VELLUM in | 118 | 16.7 | 33.4 | 50 | 0 |
| VELLUM out | 121 | 16.7 | 33.4 | 33.4 | 0 |
| Little Rill in | 83 | 33.3 | 50 | 83.4 | 2 |
| Little Rill out | 81 | 33.3 | 50 | 50.1 | 3 |

Little Rill is still closer to 30 fps in this desktop sample and took up to 2.92 seconds to prepare during recording. Do not infer production performance from local timings. Physical phones, other browser engines, screen readers, real CDN latency and a full accessibility audit remain independent QA work.

## Independent Hydrogen QA

Use Node 24 with the lockfile, install build dependencies using npm ci in a fresh checkout, then npm run build. On this machine the original local services supply the demos. A fresh preview needs FREQUENCY_DIR pointing to the server.cjs directory, VELLUM_DIST pointing to its built site, RILL_IMAGES pointing to the theme images, and WordPress plus MariaDB running locally on 8091. Run npm run preview once. If the existing adapters already own 4311–4315, use node server.mjs --shell-only instead. Stop active tests before rebuilding dist. Never expose server.mjs to a public interface. CHROME may select an installed Chromium executable.

Run npm run check, npm run lint, npm test and the following from the source directory with review/ available. Use isolated runs for timings.

```sh
node night-check.mjs
node night-check.mjs --perf
node release-check.mjs
node journeys.mjs
node standalone.mjs
node night-review.mjs site 1440 390 320 768 1024
node night-review.mjs projects 1440 390
node night-review.mjs cases 1440 390
```

Repeat the last three with film-site, film-projects and film-cases at 1440 and 390 for recordings. Encode each WebM to a same-stem H.264 MP4 and run node night-album.mjs. In the evidence viewer choose a still to open full resolution.

- Scroll through all three plates, use both links and return from each case. Test browser history, Escape from inside a frame, rapid clicks, direct hashes, interrupted entry, resize both ways, reduced motion, failure without a bridge and retry. Confirm one frame, no premature controls or leftover layers, exact original scroll at unchanged size and focus on the launch action. Check mobile taps and keyboard rings.
- Exercise playback, swatch selection, appointments and invalid preset-only WordPress visit validation. Local checks observed an advancing clock, selected swatch, appointments page and HTTP 422 without a valid programme. No real booking or enquiry was sent.
- Test discovery notes, required URL, step history, editing, exported TXT and quote exclusions. Revenue-HQ/SERVICE-CATALOG.md supports $299 homepage, $599 up to four pages, $999 up to eight, $1,299 starting price up to twelve and separately quoted improvements. Two consolidated rounds and 14 days of acceptance-defect corrections. Optional Care $59/month for one site up to 30 minutes, no rollover or emergency cover. Research and an authorised event only within applicable redesign scope. The estimate and export share the same exclusions. The studio receives no form data. Drafts are in page memory and users control their saved copies.

## Private staging and rollback

1. Obtain approved private HTTPS origins and access controls. Set VITE_SITE_ORIGIN, VITE_FREQUENCY_ORIGIN, VITE_VELLUM_ORIGIN and VITE_RILL_ORIGIN to distinct HTTPS origins without trailing slashes. These are public build values. Keep credentials out of Vite. Run npm run build -- --mode staging in an isolated checkout. Missing origins must fail. The configuration was compiled with reserved test origins only. Keep noindex in HTML and response headers pending explicit release.
2. Serve dist at the studio root. Map / and exactly /work/frequency, /work/vellum, /work/little-rill to index.html. Return 404.html with status 404 on unknown routes. Use the art allowlist in server.mjs to provision the ten original WebPs under /art/f, /art/v and /art/l without exposing source directories. Verify redistribution rights, content types and notices before external use. Use short revalidation for HTML and stable filenames, immutable caching only on hashed assets. Confirm the SVG favicon, 1200×630 share JPEG, absolute sharing URL and crawler output on the approved host.
3. FREQUENCY needs its original player files, audio byte ranges, correct media types and credits. VELLUM needs its built assets and client route fallback. Little Rill needs a PHP WordPress host, persistent database, uploads, theme, permalinks, nonce handling and an independently verified demo-only visit flow. A static upload of dist alone cannot run the three sites. Confirm backups, restoration, consent, cookie isolation and demo data handling with the host. The preview adapters apply nested Chromium transition compatibility changes. Reproduce and validate that integration before external release.
4. Install arrival.js on each trusted demo origin through its host template with data-studio set to the exact studio origin and data-project set to frequency, vellum or little-rill. Retain the referrer origin. Restrict frame-ancestors on each demo to the studio, allow only those frame origins on the parent and translate the preview headers in server.mjs to HTTPS. Check conflicting frame policies and blocked script or style rules. Validate root and nested routes, audio and form behaviour in the actual hosting configuration. No production infrastructure was changed.
5. **Launch remains blocked.** Confirm the hosting stack, domains, rights, real privacy disclosures, enquiry destination and tested delivery, failure and retention handling. Revenue-HQ/PAYMENT-READINESS.md records collection as unavailable. Obtain commercial sign-off and written payment terms. Complete independent QA, then obtain explicit deployment approval. No payment provider, account, mailbox or enquiry endpoint was activated.
6. Before an authorised switch, archive the prior deployable build, exact config, three demo revisions and any affected CMS database and media. Test restoration privately. Switch an immutable release pointer only after smoke tests. On errors restore the prior pointer, routing, headers and matching adapters, invalidate changed HTML and repeat all critical journeys. Do not overwrite newer CMS submissions. If a source comparison is needed, export the baseline commit to a separate directory with git archive. No production rollback was executed.
