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
| Giraffe | Functional vertical desktop scrollbar: head is the draggable/keyboard-operated thumb, spotted neck is the track and body stays at the bottom. Native document scrolling is the source of truth. Drag, Home/End and progress tested; body ResizeObserver tracks content changes. Native scrollbar remains on narrow/coarse-pointer screens. Reduced motion retains direct input without animation. |

Browser evidence is intentionally ignored by Git in the local repository's `evidence/`: `rill-1440-full.png`, `rill-390-full.png`, `rill-mobile-menu.png`, `rill-mobile-garden.png`, `garden-three-cycles.webm`, `refinement-checks.json`, `detail-checks.json` and `final-extra-checks.json`. The video is silent with approximate constant-frame-rate timing.

Verification: 320/390/650/768/1024/1440px with no page overflow; single hero CTA, mobile menu and visit action, form validation/completion, reduced-motion renders, giraffe progress, garden loop sampling and PHP syntax. Sampled desktop axe WCAG A/AA scan: zero violations. Automated checks are not physical-device or screen-reader certification. Safari/Firefox, prolonged GPU/device testing and exhaustive image/background contrast review remain. Founder visual approval remains the gate before any additional pages.

No new external assets or licences. Existing artwork/font provenance remains in ASSETS.md and assets licence files.

## Garden depth and scrollbar correction

The boat was crossing foliage painted into the base plate. An aligned, clipped repaint of the existing river-bank pixels now occludes the boat, while children stay in front of the bank and loose foreground flowers stay above both. Cover geometry is recomputed on stage resize, including the mobile crop. The boat was also repositioned into open stream water. No raster was edited or generated.

Water now uses the watering-can source's actual 726×936 coordinate space, with four paths beginning at individual spout holes. The SVG shares the can actor's rigid rotation and scale. The earlier approximate percentage origins were removed.

The old decorative progress indicator and its yellow native scrollbar styling were removed. `giraffe-scrollbar.js` and `.css` now provide an actual accessible scrollbar. Drag capture, track clicking, Arrow keys, Page Up/Down and Home/End operate native scrolling. The native scrollbar is hidden only after this control initializes, on wide fine-pointer screens. The control reserves its own gutter. Normal wheel, keyboard and touch scrolling are retained. Mobile and no-JavaScript pages retain their native scrollbar.

Updated local evidence: `evidence/garden-scroll/` contains six-width checks, draggable-head middle-position screenshots, hero views and a silent garden recording.

## Collaborative story refinement

- New original transparent pair: both children place blocks on the same construction. Boat moved into the left portion of the stream, with separate mobile coordinates. Watering child raised away from the mushroom bank. The boat, foreground foliage and shared building remain independent layers.
- Both flying bird sprites now use wing-weighted mesh deformation with periodic flaps on the existing scene clock. Body direction remains tied to each bird's travel. The paired builders move as a single gentle paper group, preserving hand-to-building contact.
- Spout water has stronger aqua strokes and short continuous jets. It remains visible when motion is stopped or reduced, while flowing dashes animate during active scene playback.
- Repeated reading image replaced by a distinct nature discovery still life, imported into the Media Library. Learning image/text now form one compact split layout, with no absolute-positioned empty stage. Editorial scene images and the discovery image have visible-area-aware slow movement and entry reveals; reduced motion stays still.
- Programme cards now have leaf/sky paper surfaces and folded corners. The visit section uses a heading followed by a compact two-column form/preview rather than a tall form beside empty copy. Mobile stacks the same fields in reading order. Demo-only form logic and parent information remain.
- Giraffe head remains the actual scrollbar thumb; the neck's top and length now follow the head so it shrinks toward the body on downward scroll and grows upward. Body has a fuller shape, four legs, spots and tail. Native scroll, drag, keyboard controls and responsive fallback remain.

New local evidence is in `evidence/garden-story/`: desktop/mobile hero/full-page captures, discovery/form views, motion recording and responsive/wing/neck/form checks. Artwork prompts and source/export paths are retained in `assets/story-artwork-prompts.json`. The no-JavaScript hero fallback retains the original static garden illustration; the new puppet choreography uses JavaScript/WebGL, with static bird images if WebGL is unavailable.

Verification passed at 320/390/650/768/1024/1440/1920px with no horizontal overflow or browser errors. Both wing meshes update; all three selected editorial images change transform while visible. Actual head dragging reached 52% document progress; Home/End/Home neck heights returned from 896px to 8px to 896px. Reduced motion keeps images static and water visible. Invalid/complete demo form states and the sampled desktop WCAG A/AA axe scan passed (zero violations). JavaScript/source checks, PHP syntax and diff whitespace checks passed. These checks do not replace physical-device or screen-reader testing.

## Final founder composition corrections

The hero scene is now 25% taller than its previous responsive size. One coherent foreground bank joins the garden shore: builders kneel on a woven coir mat and their friend waters a seedling planter. The earlier isolated stone slab and separate watering child are removed. The shared bank stays still while weighted head movement gives the children life without floating the ground or breaking hand contact. Water paths align with the new can and planter. Desktop/mobile boat positions stay in the left stream, behind the river-bank layer.

The left-moving bird's WebGL canvas now mirrors with its fallback image, fixing backward flight. Click sparkles render at z-index 120 above the sticky navigation (100). The giraffe uses new expressive head/body vectors, maintaining actual head dragging, keyboard operation and variable neck length. Smiling moon/star artwork accompanies the parent-heading text, with reduced-motion support. The no-JavaScript view now shows the same corrected static garden, replacing the earlier fallback limitation. Other native WordPress content, database records and SIDE A remain unchanged.

Final local evidence: `evidence/garden-final/` includes full desktop/mobile views, scene/parent/detail captures, navigation sparks, a silent motion recording and `checks.json`. Verification covers 320/390/650/768/901/1024/1440/1920px, full foreground visibility, exact 25% scene-height increase, bird direction/flaps, spark stacking, all editorial tabs, actual giraffe dragging, keyboard neck resizing, reduced motion, static fallback, form errors/completion, browser errors and sampled axe WCAG A/AA. Mobile retains native touch scrolling. No public deployment or additional pages are included; physical-device, Safari/Firefox and screen-reader testing remain outside the automated Chromium checks.

## Alignment and edge follow-up

Programme cards reset inherited WordPress flow margins and share equal grid rows, preserving their content and paper colours. The parent's supporting sentence now sits below its heading; the moon/star rendering hook and styles are removed. The garden bank extends to the scene's right boundary on desktop, tablet and mobile, eliminating the exposed vertical cut inside the illustration.

The giraffe neck matches the body's vector attachment width and horizontal position. Its lower endpoint and head travel derive from the actual body's offset rather than a separate viewport constant. The vector's straight upper neck has an open attachment edge to avoid a seam across the join. Local evidence in `evidence/alignment/` records seven-width equal-card, parent-heading and bank-edge checks, full/short neck attachments and a zero-violation sampled axe WCAG A/AA scan. No database or SIDE A changes.

## Continuous giraffe silhouette

The separate CSS neck and body image still left a visible join despite matching their measured bounds. The live scrollbar now draws the stretching neck, shoulders and torso with one continuous SVG path. Moving the head changes only the top of this outline; the curved shoulders, body and feet remain anchored. Existing head artwork and keyboard/drag/native scrolling behaviour remain. The earlier body SVG is retained as source artwork but is no longer composited into the live control.

Local close-ups and checks are in `evidence/giraffe-continuous/`: full/short neck views, a filled continuous shoulder join, Home/End/Home restoration, fixed body position and actual dragging at 1440×1000, 1024×720 and 901×600. Mobile keeps native scrolling. Source checks and browser-error checks passed.

## Full-width artwork and one water treatment

The can's droplets are already painted into `garden-play-bank.webp`. The duplicate SVG water overlay, its animation updates and unused water styles are removed. Other garden motion remains.

The giraffe no longer reserves a 52px page gutter or paints a cream rail. Page surfaces extend to the viewport edge beneath the transparent control. Its head and painted neck retain pointer interaction; unpainted rail space passes clicks through to the page. Keyboard operation and mobile native scrolling remain. Local evidence in `evidence/fullwidth-water/` includes desktop/mobile full-page views, a water detail and eight-width checks for full-width imagery, absent water SVG, rail click-through, neck clicking, head dragging, existing motion and reduced-motion behaviour. The existing WordPress containers were restarted after Docker was found stopped; their theme mount and saved database were preserved.

## Persistent giraffe and restored cream rail

Following founder review, the 52px reserved gutter and cream rail are restored for the giraffe only. The duplicate water overlay remains removed. The previous 901px/fine-pointer enable condition is removed: the giraffe now stays active at all viewport widths and on touch devices whenever the page can scroll. Resize cancels an active drag and recalculates the continuous shape from native document progress. Without JavaScript the native scrollbar remains available.

`evidence/giraffe-resize/` records continuous resizing across 901/900/899px and down to 320px, then back to 1440px, without a native-scrollbar fallback or horizontal overflow. Cream rail/gutter, keyboard Home/End at shorter window heights, mobile menu access, real touch-head dragging and native page swiping passed. No database, artwork or SIDE A changes.

## Phone-width refinement

The founder subsequently requested reclaiming space on small phone screens. At 650px and below, the giraffe and its 52px gutter are disabled together, restoring normal mobile scrolling and full content width. From 651px upward, the cream giraffe rail remains active, including narrower desktop/tablet windows around the former 900px cutoff. Local `evidence/giraffe-phone/` covers repeated resizing across both boundaries, a 390px screenshot, menu access, wider-screen Home/End operation and a real mobile touch swipe. The water-overlay removal remains intact.
# Mobile navigation refinement — 6 December 2026

Founder rejected the sparse full-height mobile menu as poorly organised and visually unappealing. Replaced the centred vertical link stack with a content-sized garden panel: four pastel navigation cards in a two-column grid, a small introduction and a full-width visit CTA. The toggle says Close while open. Retained the island header, WordPress-managed menu links, existing focus loop, Escape close, link close, background inertness and reduced-motion behaviour. Short landscape screens scroll inside the panel; desktop navigation is unchanged. Verified 320×844, 390×844, 760×900, 900×900 and 844×390 plus switching back to desktop. No horizontal overflow, zero page errors and zero axe WCAG A/AA violations. PHP header syntax and source checks passed. Local captures/results: ignored `evidence/mobile-menu/`. Founder visual approval pending.
