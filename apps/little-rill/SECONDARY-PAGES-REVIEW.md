# Secondary pages review

> Historical implementation record, not artistic acceptance. The founder subsequently rejected this direction. Passing automated checks below did not establish visual quality. See [ART-DIRECTION-CONTRACT.md](ART-DIRECTION-CONTRACT.md) for current authority; further individual-page recovery is gated.

11 December 2026. Local implementation at http://127.0.0.1:8091/. Founder visual review pending. About, Programmes, Learning Spaces, Plan a Visit and Privacy refined within the existing garden picture-book direction. No public deployment or new expenditure. Source: `theme/little-rill`; design specification: [DESIGN.md](DESIGN.md).

## What changed

About gains a botanical opening companion, more deliberate illustrated crops and a quiet reading interlude. Learning Spaces gains a three-choice chapter index and a distinct yellow closing invitation. Programmes gains age/name navigation, shorter desktop opening composition and open reading chapters with coloured margin rules. Visit guidance becomes an optional native admissions disclosure; the planner uses a clearer paper surface and grouped summary. Privacy gains a desktop side index and narrower reading column. Narrow and tablet layouts adapt independently, including a tablet story stack and a separate row for closing navigation.

Content remains in native WordPress blocks and existing programme records. Indexes derive from rendered headings, retain authored anchor IDs and fall back to the edited heading text when no short label matches. Learning Spaces excludes the final closing heading from its space index. No reseed or stored page-content migration was performed. The existing homepage, garden motion, island navigation, rounded colourful buttons, desktop giraffe, form handler and unrelated applications were preserved.

## Evidence and checks

Local evidence directory: [screenshots and reports](../../../evidence/rill-inner-refresh/).

- [verification.json](../../../evidence/rill-inner-refresh/verification.json): 40 successful page/width checks across 320, 375, 390, 768, 1024, 1280, 1440 and 1920px. Each checked HTTP 200, one H1, no horizontal overflow, loaded-image integrity and zero running main-content animations under reduced motion. Fifteen axe WCAG2/2.1 A/AA scans reported no violations. No uncaught page errors.
- [extra-checks.json](../../../evidence/rill-inner-refresh/extra-checks.json): 20 additional exact viewport checks at 320×568, 1024×768, 1280×800 and 1920×1080. Keyboard Enter/Space opens/closes admissions at 1440 and 390; visible select focus; homepage does not load the chapter stylesheet and retains its paper theatre.
- [verification-final.json](../../../evidence/rill-inner-refresh/verification-final.json): nine focused cases and nine axe scans passed after the final heading-index and phone-navigation changes. Final five tablet routes were recaptured after correcting cramped story columns and closing controls, all without overflow.
- Native space anchors changed both hash and keyboard focus. The 320px menu opened and Escape closed it. Programme links prefilled the correct visit choice. Visit validation, live preset summary, simulated network failure, retry and actual synthetic success passed. One private synthetic receipt was created; no personal information or real email.
- All seven affected PHP files passed lint, with the final helper lint repeated after revision. Git whitespace checks and verification-script syntax passed.

Inspected real screenshots include all five desktop pages, About at 320, Programmes at 390, Learning Spaces at 390/768, Visit at 320 and Privacy at 390; admissions open, keyboard focus, menu, anchor settled and network failure states were also inspected. Files use `{route}-{width}.png`; additional states have descriptive filenames. Capture scripts retain a failed initial run's lesson: intentionally hidden phone artwork must be skipped when scrolling images into view. Passing reruns supersede that harness timeout.

## Quality and limits

| Area | Observation |
| --- | --- |
| Art direction / originality | Existing original paper-cut world extended; no new template, imagery purchase or brand replacement. |
| Composition / typography | Open programme copy, chapter indexes, varied closures and readable tablet stacks. Fraunces/Atkinson retained; no canvas headings. |
| Colour / artwork | Existing palette and local WebPs; rust chapter labels and sage margin rules. Asset provenance remains in ASSETS.md. |
| Motion | No new animation system. Reading illustrations are static; existing page transitions retained; reduced motion verified. |
| Usability / function | Direct programme/space navigation, keyboard disclosure and working synthetic request cycle. |
| Responsive behaviour | Required phone/desktop sizes plus intermediate widths checked. No observed horizontal overflow. |
| Accessibility | 24 axe samples across the main and focused runs found zero violations; bounded keyboard/focus checks passed. No full screen-reader or WCAG certification. |
| Performance | Ten fresh-context local Chromium observations: LCP 548–708ms, maximum observed CLS 0.0567. Warm loopback server, no CPU/network throttling; these are not Lighthouse or field results. |
| Security | No new dependencies, services, user data fields or backend permissions. Output URLs/labels are escaped; existing WordPress content rendering and preset-only safeguards retained. Not a new security audit. |

Current-run verification is Chromium on Windows. Firefox, WebKit, physical phones and production performance were not retested. Existing public-release/privacy/retention/hosting gates remain outside this local refinement. Visual acceptance belongs to the founder.

## Recovery and effort

No database migration or infrastructure change. To roll back this pass, revert only the listed theme/template changes, remove the `inc/chapter-pages.php` include, its helper and `assets/chapter-pages.css`; keep earlier work and database content. The pre-change tracked source remains in Git. Changes are uncommitted on the existing `codex/refine-two-homepages` branch; nothing was pushed or published. Local evidence is outside the repository. Approximately 20 minutes of active work including guidance, inspection, implementation and verification; ₹0 new expenditure.
