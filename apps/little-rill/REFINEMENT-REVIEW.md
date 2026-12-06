# Little Rill founder review — 6 December 2026

Live lab: http://127.0.0.1:8091/. The repository's isolated fresh install remains on 8097. The existing database was retained; only targeted native homepage text/button replacements were applied. No seed/reset was used on the live lab.

| Requirement | Status and evidence |
| --- | --- |
| Garden loop | Implemented; single animation-frame clock, 8-second periodic poses, three loop boundaries sampled in Chromium. Both birds traverse in their facing direction and reset beyond the stage bounds. |
| Water origin | Implemented; water paths begin at the rose holes in the source image's normalized coordinate system. The yellow actor is a rigid group, so the can and emitters share its rotation and responsive scale. It is excluded from the deforming WebGL rig. Desktop frame and mobile screenshot inspected; no claim of physical water simulation. |
| Shorter landing copy | Implemented; shortened philosophy, parent and visit copy, removed duplicate hero link and redundant visible visit steps. Programme ages, parent answers and fictional/demo disclosure retained. |
| Hero action | Verified one rounded “Step into our day” button linking to the school-day section. Visit actions remain elsewhere. |
| Buttons | Implemented rounded primary controls, secondary tabs and circular disclosure indicators, visible focus, hover and pressed states. Long labels retain readable sizing. |
| Sticky island/menu | Implemented sticky island, mobile full-height menu below it, internal visit CTA, focus containment, Escape/focus restoration, background inertness and scroll lock. Menu navigation and resize unlock checked. |
| Editorial images | Existing coherent art retained; arch scene frames and circular reading vignette introduce different scales/crops. Scene and reading images reveal on entry; reduced-motion fallback stays still. No new artwork was generated. |
| Learning details | Decorative alphabet lettering is explicitly aria-hidden. |
| FAQ | Coordinated leaf, coral, sky and yellow surfaces; expansion indicators and existing opening/closing transitions retained. |
| Visit form | Rounded paper form, grouped radio controls, visible labels and validation. Actual synthetic submission passed with zero scroll delta; no real child information or email collected. |
| Giraffe | Decorative CSS character beside native scrolling; body anchored at bottom, neck follows normalized page progress. Top/mid/bottom checked. ResizeObserver tracks height changes. Hidden on narrow screens; static with reduced motion. It is not a draggable scrollbar and never captures input. |

Browser evidence is intentionally ignored by Git in the local repository's `evidence/`: `rill-1440-full.png`, `rill-390-full.png`, `rill-mobile-menu.png`, `rill-mobile-garden.png`, `garden-three-cycles.webm`, `refinement-checks.json`, `detail-checks.json` and `final-extra-checks.json`. The video is silent with approximate constant-frame-rate timing.

Verification: 320/390/650/768/1024/1440px with no page overflow; single hero CTA, mobile menu and visit action, form validation/completion, reduced-motion renders, giraffe progress, garden loop sampling and PHP syntax. Sampled desktop axe WCAG A/AA scan: zero violations. Automated checks are not physical-device or screen-reader certification. Safari/Firefox, prolonged GPU/device testing and exhaustive image/background contrast review remain. Founder visual approval remains the gate before any additional pages.

No new external assets or licences. Existing artwork/font provenance remains in ASSETS.md and assets licence files.
