# ASHWOVE STUDIO — LITTLE RILL ART DIRECTION RECOVERY: STAGE 1

## 1. Strategic authority and context

The founder has rejected the visual direction of the recently implemented Little Rill subpages.

Hydrogen has completed an independent forensic audit titled:

ASHWOVE STUDIO — LITTLE RILL VISUAL REGRESSION & ART DIRECTION RECOVERY AUDIT

Dated December 11, 2026.

Read the complete report supplied with this directive before making changes.

Hydrogen confirmed substantial visual regressions caused by generic components, inconsistent navigation, conflicting CSS overrides, inappropriate hyperlinks, poor footer composition and overlapping page transitions.

The website's functionality has improved, but its artistic identity has deteriorated.

Our objective is to recover Little Rill's original handcrafted picture-book identity while preserving all valuable functional improvements.

This directive supersedes conflicting earlier implementation instructions.

## 2. Strict implementation boundary

Only Stage 1 is authorised.

Stage 1 consists of:

- Shared navigation.
- Mobile navigation.
- Shared hyperlink and button system.
- Shared footer.
- Shared cross-page transition system.
- Necessary typography and CSS consistency corrections.
- One representative webpage: `/programmes/`.

Do not redesign the individual compositions of About, Learning Spaces, Plan a Visit or Privacy during this stage.

Shared component improvements may affect those routes, but their page-specific redesigns must remain deferred.

Do not automatically continue to Stage 2.

## 3. Repository and preservation preflight

Repository: Aniket-Nikam/ashwove-websites

Branch previously inspected: codex/refine-two-homepages

Original visual comparison baseline:

dee36fca41e4471052ad1e1d92e8290cf5b77be3

Latest audited committed HEAD:

b3df228

Intermediate commits:

- 29b223c
- 9718fb5

Hydrogen also identified six modified tracked files and four untracked files mounted into the live runtime.

Before implementation:

1. Verify the actual branch, HEAD, working tree and mounted runtime.
2. Inspect all committed and uncommitted changes since dee36fc.
3. Preserve a recoverable snapshot of the current tracked and untracked project work.
4. Do not overwrite, discard or silently revert uncommitted founder work.
5. Capture the current rendered baseline.
6. Verify all six existing routes and the custom 404.
7. Identify which recent changes introduced each audited regression.

Do not use destructive Git resets, blanket checkout operations or broad reversions.

Perform selective corrections that retain useful functionality.

If unexpected concurrent modifications exist, preserve them and report any genuine implementation conflict.

## 4. Mandatory design authority

Read the following resources in full where applicable:

- ASHWOVE-PERMANENT-DESIGN-DIRECTIVE.md
- KINDERGARTEN-HOMEPAGE-BRIEF.md
- CODEX-TASTE-HANDOFF.md
- ACCEPTED-VS-REJECTED.md
- DESIGN-CRITIQUE.md
- CREATIVE-ENGINEERING.md
- ART-DIRECTION-AND-ASSETS.md
- COMPOSITION-AND-COMPONENTS.md
- TYPOGRAPHY-AND-RHYTHM.md
- COMPONENT-ANATOMY.md
- DESIGN.md
- SECONDARY-PAGES-REVIEW.md
- REFINEMENT-REVIEW.md
- Hydrogen's December 11 recovery audit.

Inspect the actual visual reference assets, not merely the surrounding Markdown files.

The order of authority is:

1. Current explicit founder feedback and this directive.
2. Previously accepted Little Rill visual implementations.
3. Hydrogen's recovery contract, with the amendments in this directive.
4. Original Little Rill design research and accepted references.
5. Other complementary external references.

External design inspiration must never override the founder-approved artistic direction.

Create a permanent `ART-DIRECTION-CONTRACT.md` within the Little Rill project using Hydrogen's Section 13 contract, incorporating the explicit decisions in this directive.

Ensure the applicable project-level AGENTS.md references this contract.

Preserve existing AGENTS.md instructions and make only necessary additions.

Record the precise references used for implementation.

## 5. Protected artistic and functional elements

Preserve:

- Original homepage garden theatre.
- Existing paper-cut artwork.
- Non-reversing right-facing bird flight.
- Dry bank artwork and genuinely moving watering-can droplets.
- Existing School Day interactive tabs.
- Torn-paper annotations.
- Pastel FAQ designs.
- Floating island navbar identity.
- Desktop/tablet giraffe scrollbar behaviour.
- Original Fraunces and Atkinson typography.
- Existing colour palette.
- Existing programme CMS records.
- All six functional routes.
- Existing form validation and synthetic receipt isolation.
- Existing custom 404 implementation.
- Existing release packaging and artwork-master exclusion.

Do not introduce visual changes to the homepage's approved artistic composition beyond the authorised shared-component corrections.

Do not redesign the homepage.

## 6. Approved information architecture

Use the following canonical order:

Home → Our School → Programmes → Learning Spaces → Plan a Visit.

Route mapping:

- Home: `/`
- Our School: `/about/`
- Programmes: `/programmes/`
- Learning Spaces: `/learning-spaces/`
- Plan a Visit: `/plan-a-visit/`
- Privacy and Demo Disclosure: `/privacy/`

Desktop navigation:

- Little Rill wordmark as Home.
- Our School.
- Programmes.
- Learning Spaces.
- Plan a Visit as the primary marigold CTA.

Do not add a redundant desktop Home link merely to satisfy a numerical link-count requirement.

Mobile navigation:

Use four balanced pastel navigation tiles in this order:

Home | Our School

Programmes | Learning Spaces

Follow them with the full-width Plan a Visit button.

At narrow viewport widths, permit appropriate wrapping or an orderly alternative layout rather than allowing text overflow.

Do not retain `/#school-day` or `/#for-parents` as global navigation destinations.

Keep those anchors as contextual links within the homepage where useful.

Privacy and Demo Disclosure belongs in the footer.

Use one canonical route-order definition where practical so the navbar, footer and contextual navigation cannot drift into conflicting sequences.

## 7. Shared navbar recovery

Implement Hydrogen LR-01.

Preserve the floating island identity.

Requirements:

- Consistent navbar structure across all routes.
- Correct active-page indication.
- Correct aria-current usage.
- No unnecessary arrows or indicators.
- No clipped navigation text.
- No desktop header collision with page content.
- Appropriate mobile menu animation.
- Functional background scroll locking.
- Keyboard-accessible navigation.
- Functional Escape dismissal.
- Appropriate focus restoration.
- No orphan mobile navigation tile.
- No overflow at 320px.

Do not replace the floating island with a generic navbar or dashboard-style header.

Use the December 7 accepted navigation captures as the visual reference.

## 8. Shared page-transition recovery

Implement Hydrogen LR-02.

Remove the current overlapping transparent X-slide and rotation mechanism.

The replacement should express the tactile character of a paper sheet settling into place.

Requirements:

- Opaque warm-paper backing.
- Coordinated cover/reveal or equivalent opaque choreography.
- No simultaneous visible overlapping headings.
- No text-on-text ghosting.
- No horizontal tilt or arbitrary direction reversal.
- Consistent behaviour across all routes.
- Correct handling of Privacy and 404.
- No unnecessary preloader.
- No forced navigation delay.
- Preserve normal links and browser history.
- Preserve explicit anchor navigation.
- Preserve appropriate back/forward scroll restoration.
- New ordinary route visits start at the intended top position.
- Reduced-motion preference produces an immediate transition.

Target duration: approximately 240–280ms.

The exact implementation may use browser-native cross-document View Transitions where supported.

Do not rely on setting an opaque background behind a partially transparent snapshot if the snapshot itself still exposes outgoing text.

Verify actual compositing through captured frames.

The transition must be visually opaque wherever old and new content overlap.

Unsupported browsers must retain fully functional ordinary navigation. A subtle non-blocking entrance animation is acceptable only if reliable. Otherwise, use an instant transition.

Handle rapid repeated navigation, browser history, new-tab actions and modifier-key clicks without breaking native behaviour.

Do not convert the WordPress site into a custom SPA merely to implement transitions.

## 9. Unified hyperlink and button system

Implement Hydrogen LR-07.

Consolidate controls into four visual roles.

### Role A — Primary action

- Existing marigold paper-cut button.
- Atkinson typography.
- Approximately 18px text.
- Deep forest-green outline.
- Tactile offset shadow.
- Consistent press interaction.
- Approximately 52px minimum height where appropriate.

### Role B — Secondary action

- Warm paper or appropriate pastel surface.
- Forest-green outline.
- Restrained tactile shadow.
- Clearly subordinate to the primary action.

### Role C — Navigation and footer link

- Quiet forest-green typography.
- No raw default browser underlining at rest where navigation context makes links identifiable.
- Coordinated terracotta or forest-green hover and active treatment.
- Clear keyboard focus indicators.
- Comfortable standalone touch areas.

### Role D — Editorial prose hyperlink

- Visibly recognisable link treatment at rest.
- Intentional underline colour, weight and spacing.
- Consistent hover behaviour.
- Readable typography.
- Not dependent on colour alone for identification.

Remove arbitrary combinations of arrows, weights and inconsistent link sizes.

Do not make every hyperlink a pill button.

Do not remove necessary accessibility indicators merely to improve visual cleanliness.

Inspect and verify actual rendered examples of all four roles.

## 10. Footer art-direction recovery

Implement Hydrogen LR-04.

Remove the `.chapter-trail` progress banner completely.

Remove the current raw `.footer-paths` link strip and unnecessary enclosing border rules.

Replace them with a single quiet picture-book colophon.

The footer should include:

- Existing Little Rill wordmark.
- Existing short tagline.
- A thoughtfully composed return-to-top or home action.
- Carefully arranged navigation links.
- Privacy and Demo Disclosure.
- Honest fictional portfolio attribution.

Maintain this exact logical route order:

Home → Our School → Programmes → Learning Spaces → Plan a Visit → Privacy and Demo Disclosure.

Use warm paper `#fffdf6` and the established typography.

Give the closing section and footer sufficient visual breathing room.

The footer must feel like the final page of the same illustrated book.

Do not introduce another large call-to-action banner, corporate multi-column sitemap, unnecessary progress bar or generic dark footer.

## 11. Representative webpage: Programmes

Implement Hydrogen LR-03 and the applicable portion of LR-06.

The December 7 Programmes webpage is the primary recovery reference.

Restore:

- Asymmetrical green and blue folded-paper programme sheets.
- Original materiality and visual depth.
- Warm marigold age indicators.
- Carefully composed programme illustrations.
- Original editorial rhythm.
- Consistent primary and secondary actions.
- Warm yellow paper-boat closing composition.

Preserve:

- WordPress programme CMS data.
- Existing programme metadata.
- Programme selection.
- Prefilled visit links.
- Route functionality.
- Responsive behaviour.
- Existing relevant content.

Remove:

- Transparent documentation-style left-border callouts.
- Redundant numbered programme-finder tables.
- Generic diagonal-arrow index rows.
- Unnecessary breadcrumbs.
- Muted generic age pills.
- Additional closing progress banners.

Do not replace the programme cards with a generic card grid.

Do not unnecessarily reinvent sections that were already visually successful in the December 7 baseline.

The completed representative page must feel intentionally art-directed, not merely like a functional layout using the correct colour palette.

## 12. Typography and stylesheet recovery

Implement Hydrogen LR-08 and the necessary CSS consolidation.

Preserve Fraunces and Atkinson.

Recover the established display hierarchy, reading widths and typography rhythm.

Correct excessive tracking, oversized headings and visibly colliding glyphs.

Treat Hydrogen's numerical typography values as design constraints to verify against actual rendering, not a reason to blindly change the accepted homepage.

Do not add another general override stylesheet to conceal existing conflicts.

Inspect the cascade and consolidate redundant or contradictory declarations into appropriate existing files or scoped component styles.

Avoid:

- Unnecessary !important declarations.
- Duplicated design tokens.
- Multiple incompatible component definitions.
- Broad global selectors that unintentionally change the homepage.
- Large unrelated stylesheet rewrites.

The objective is clear ownership of design rules and predictable computed styles, not merely achieving an arbitrary stylesheet count.

Remove the problematic overrides for the authorised Stage 1 components.

Defer page-specific CSS cleanup unrelated to Stage 1.

## 13. Illustration loading and motion

Investigate Hydrogen LR-05.

Verify whether reported blank images represent actual user-visible loading defects or full-page screenshot behaviour before lazy-loaded assets enter the viewport.

Ensure all important illustrations load reliably and are visually available when users reach them.

Eager-load or prioritise genuinely important above-the-fold artwork.

Use appropriate lazy loading for non-critical below-the-fold artwork where it does not create visible defects.

Do not indiscriminately eager-load every image at the expense of performance.

Preserve explicit image dimensions and aspect ratios.

Remove inappropriate infinite breathing animations from static illustrations within the representative page where identified.

Do not alter protected homepage environmental animations.

## 14. Prohibited design patterns

The following are unacceptable within the authorised recovery scope:

- Generic SaaS documentation-style accent stripes.
- Corporate numbered index tables.
- Redundant breadcrumbs.
- Arbitrary gradients.
- Generic UI components unrelated to Little Rill.
- Raw inconsistent hyperlink styling.
- Unnecessary decorative arrow symbols.
- Repeated page-progress banners.
- Uncoordinated typography.
- Generic boxed footer navigation.
- Transparent overlapping page transitions.
- Unnecessary animation effects.
- Additional components introduced merely to fill empty space.

Use the original visual identity as the source of design decisions.

Do not interpret anti-AI-slop as requiring excessive decoration or rejecting every conventional functional control.

## 15. Mandatory visual checkpoint

After the shared components and Programmes page are corrected, stop implementing new features.

Open the rendered website and inspect it as a designer, not merely as a software engineer.

Capture comparable before-and-after evidence for:

- Homepage above the fold.
- Homepage footer.
- Programmes above the fold.
- Programme paper-cut cards.
- Programmes closing section.
- Desktop navigation.
- Mobile navigation.
- Inline hyperlinks.
- Primary and secondary buttons.
- Active navigation states.
- Footer composition.

Use matching viewports and corresponding scroll positions for meaningful comparison.

Include:

- 1440×900.
- 1024px desktop/tablet.
- 768×1024.
- 390×844.
- 320×844.

Verify that the existing homepage has not suffered new regressions.

## 16. Motion verification

Record actual browser navigation between:

- Home and Programmes.
- Programmes and Home.
- Programmes and Our School.
- Footer and Privacy.
- Mobile navigation and Programmes.
- Contextual hyperlinks.
- Browser Back and Forward.

Capture frames at approximately:

- 0ms.
- 80ms.
- 180ms.
- 300ms.

Use additional captures if needed to inspect the true midpoint of the animation.

Verify:

- Zero text-on-text overlap.
- Zero visible white flashes.
- Correct header persistence.
- No abrupt unwanted scroll changes.
- No stuck transition overlays.
- No broken navigation during rapid clicks.
- Functional reduced-motion mode.
- Functional ordinary navigation without View Transition support.

Capture short desktop and mobile screen recordings.

Screenshots alone are insufficient for approving motion quality.

## 17. Functional regression testing

Verify all existing routes remain available, even though only Programmes receives page-specific redesign in this stage.

Test:

- HTTP responses.
- Navigation links.
- Footer links.
- Mobile menus.
- Programme selection.
- CMS content rendering.
- Keyboard navigation.
- Focus indicators.
- Reduced motion.
- Asset loading.
- Responsive overflow.
- Browser history.
- Form functionality where safely testable using synthetic fixtures.
- Custom 404.
- Browser console errors.

Use Chromium, Firefox and WebKit where actually available.

Clearly disclose unavailable browsers and untested functionality.

Do not claim real-device Safari testing from desktop WebKit emulation.

Do not claim full accessibility compliance solely from automated checks.

## 18. Operational boundaries

- No additional expenditure.
- No public deployment.
- No external customer contact.
- No changes to SIDE A.
- No Level 3 experiential implementation.
- No Ashwove main website implementation.
- No new service offerings.
- No unnecessary dependencies.
- No destructive Git operations.
- No unrelated database changes.
- No invented test results.

Keep changes recoverable and reviewable.

Record the exact Git state and diff.

Do not push or publish without applicable explicit approval.

## 19. Required final handover

Return a report titled:

LITTLE RILL — STAGE 1 ART DIRECTION RECOVERY REVIEW

Include:

1. Original and current Git state.
2. Recovery snapshot details.
3. Design references actually inspected.
4. Permanent art-direction contract path.
5. AGENTS.md reference changes.
6. Shared navigation changes.
7. Mobile navigation changes.
8. Hyperlink and button specifications.
9. Footer implementation.
10. Page-transition implementation.
11. Programmes page recovery.
12. Before-and-after screenshot pairs.
13. Desktop and mobile motion recordings.
14. Computed-style and overflow verification.
15. Functional regression test results.
16. CSS consolidation details.
17. Elements explicitly preserved.
18. Remaining unresolved defects.
19. Stage 2 work still deferred.
20. Local preview URL.
21. Exact changed-file list.
22. Git commit and working-tree status.

Explicitly answer:

- Does Programmes recover the original December 7 visual identity?
- Are the navbar, hyperlinks and footer visually consistent?
- Do actual transitions eliminate the previous overlapping-text defect?
- Has the homepage's original artistic composition been preserved?
- Which recent functional improvements remain intact?
- Which areas remain unverified?
- What requires founder visual approval?

Do not approve your own artistic work on behalf of the founder.

## 20. Mandatory stopping condition

Stop after Stage 1.

Do not begin page-specific redesign of About, Learning Spaces, Plan a Visit, Privacy or 404.

Do not automatically propagate the representative page's composition to every other route.

The founder and Hydrogen will independently inspect the Stage 1 results before further implementation is authorised.

Our standard is not simply functional correctness.

Every component must look as though it belongs to one intentionally designed, handcrafted picture-book website.

Begin with repository preservation, reference inspection and baseline verification.