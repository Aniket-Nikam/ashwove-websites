# Local portfolio browser checks

Requires an existing Playwright installation and its browsers; no dependencies were purchased or newly installed for this batch. Set `PLAYWRIGHT_MODULE_PATH` to that installed module if it is not locally resolvable, and optionally `BROWSER_EXECUTABLE` for an existing compatible browser. Set `LITTLE_RILL_AXE_PATH` to an existing axe-core browser script to include the accessibility samples; an omitted path means axe is **not run**, not a pass.

From an environment with the existing 8091 preview running:

```powershell
node apps/little-rill/tests/portfolio.browser.cjs chromium 390
node apps/little-rill/tests/portfolio.browser.cjs firefox 1440
node apps/little-rill/tests/portfolio.browser.cjs webkit 320 plan-a-visit
node apps/little-rill/tests/motion.browser.cjs
```

The motion check uses Chromium with cache disabled in its own session. It samples Home readiness from all five secondary routes and verifies that both decoded panels remain mounted through forward, reverse and rapid turns at desktop and phone sizes. Inspect actual rendered frames separately for paint defects and visual timing.

Widths used: 320, 390, 768, 1024, 1440, 1920. Default routes are the six approved public pages; the optional fourth argument selects one affected route. The driver captures to ignored repository evidence, checks status/H1/overflow/images/page errors/reduced motion, and exercises mobile menu opening/Escape. Failures set a nonzero exit code. It does not submit forms, change CMS content, activate external services or deploy. Actual synthetic form, restricted Editor, motion and performance evidence is separately documented in COMPLETION-REVIEW.md; those checks are not implied by running this layout driver alone.
