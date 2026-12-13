# Little Rill asset provenance

## December 10 dry watering cutout

Built-in `image_gen` edited the existing `garden-play-bank-master.png` to remove baked spray and restore grass/leaf/soil behind it. The original remains unchanged. Derived source: `art-masters/garden-play-bank-dry.png`; runtime: `theme/little-rill/assets/images/garden-play-bank-dry.webp` (transparent WebP, quality 90). The generated source was copied from the tool's `generated_images` output, not left as a runtime dependency outside the repository. Original composition and sprite alignment were visually checked on desktop/mobile; generative texture reconstruction is not claimed pixel-identical.

Final prompt: “Edit target: supplied transparent paper-cut children's garden bank illustration. Preserve canvas dimensions, every child's face/body, block house, woven mat, entire grass island edge, flowers, watering can and seedling planter in precisely the same positions. ONLY remove every pale-blue/white water droplet and spray between the watering can's perforated spout and the seedling planter. Seamlessly restore grass/leaves/soil behind droplets. The watering can must be dry, empty air between spout and plants. Preserve transparent area outside island and children. No new artwork, no repositioning, no crop. Needed as identical aligned runtime sprite for separate animated water.”

Water is now 24 small code-native SVG droplets with continuously changing coordinates, anchored in the dry cutout's viewBox. It is not an animated raster shimmer. Reduced motion hides the stream and leaves the dry scene. Original 20 PNG masters total 53,145,534 bytes (50.68 MiB); the explicit theme packager excludes them while retaining source/provenance in Git. New derived PNG is also outside that package by directory design. No purchased or third-party image was introduced.

The original six main illustrations and three motion layers were created using the built-in image generation tool on 5–6 December 2026 (India time). The later paper-puppet stage is documented below. Existing Little Rill artwork supplied the style references for subsequent generations. The children and learning spaces are fictional illustrations. The images represent the portfolio concept.

| Asset | Original | Delivered export |
|---|---|---|
| Garden landscape | assets/images/garden-master.png, 1536 × 1024 | garden-desktop.webp |
| Refined desktop garden spread | assets/images/garden-spread-master.png, 1536 × 1024 | garden-spread.webp |
| Outdoor discovery close-up | assets/images/outdoor-discovery-master.png, 1536 × 1024 | outdoor-discovery.webp |
| Garden phone composition | assets/images/garden-mobile-master.png, 1024 × 1536 | garden-mobile.webp |
| Making room | assets/images/making-master.png, 1536 × 1024 | making.webp |
| Reading nook | assets/images/stories-master.png, 1536 × 1024 | stories.webp |
| Flying paper bird | assets/images/paper-bird-master.png, 1536 × 1024, transparent | paper-bird.webp, 600px wide |
| Foreground flowering sprig | assets/images/paper-sprig-master.png, 1278 × 1230, transparent | paper-sprig.webp, 600px wide |
| Folded paper sailboat | assets/images/paper-boat-master.png, 1536 × 1024, transparent | paper-boat.webp, 600 × 400 |

All paths above are relative to theme/little-rill. The PNG masters were copied from the built-in tool’s generated_images directory. Sharp from the bundled local runtime converted the unchanged full compositions into WebP at quality 86. The Media Library contains the six main exports and WordPress-generated image sizes. The phone artwork is an independently generated composition selected by a picture source element. The refined desktop spread replaces the original landscape in the opening; the outdoor close-up replaces its repetition in the school-day section. The original landscape remains available.

The transparent bird, sprig and sailboat use WebP quality 90 with the original alpha preserved. They are separate foreground layers in the hero, allowing independent flight, wind and water movement. Their PNG masters remain at full resolution in the theme assets directory. The sailboat export is approximately 39KB and is also used as a static illustration beside the desktop visit planner.

These assets have no borrowed school logo, publisher artwork or identifiable child photograph. They are AI-generated raster masters. The original cut-paper planes are represented inside the image and cannot be edited as separate vector layers. The website can replace each whole image through WordPress. Use of generated output is subject to the applicable OpenAI service terms. No third-party stock license or paid asset was purchased.

## Refinement art directions

### Paper-puppet stage · 6 December revision

Eight built-in imagegen calls produced a clean intermediate garden, the final fixed background and six transparent puppet assets. The existing bird, sprig and paper boat are reused. No external stock or paid asset was purchased. The full prompt set, transparency settings and references are saved in [garden-theatre-prompts.json](theme/little-rill/assets/garden-theatre-prompts.json).

| Asset | Master under theme/little-rill/assets/images | Delivered export |
|---|---|---|
| Fixed garden background | garden-stage-master.png | garden-stage.webp |
| Brown-haired child | puppet-boy-master.png | puppet-boy.webp |
| Pink-dressed child | puppet-pink-master.png | puppet-pink.webp |
| Child with watering can | puppet-yellow-master.png | puppet-yellow.webp |
| Foreground poppies | puppet-poppies-master.png | puppet-poppies.webp |
| Hanging flowering canopy | puppet-canopy-master.png | puppet-canopy.webp |
| Stepping-stone platform | puppet-stones-master.png | puppet-stones.webp |

garden-clean-master.png is the retained intermediate plate. Exporting removed transparent padding and encoded WebP while preserving alpha and the painted subjects. The native WebGL mesh animates weighted head and arm regions of each child; it does not move the entire garden. Original code supplies the animation rig and small water strokes. Background, headline and controls remain fixed. The three children are recomposed separately for phone and desktop.

The refinement generation directions are recorded below; the sailboat prompt is the final built-in prompt used for the founder-primary-reference pass.

### Desktop garden spread · generation direction

Use the existing garden as the style reference. Recompose a full-width, tactile cut-paper garden with the left 45% quiet pale pistachio paper for real HTML heading and actions. Keep the complete children, coral pavilion, layered flowers and stream toward the right and lower foreground. Preserve Little Rill's coordinated palette, fibrous painted paper and warm minimal faces. No text, UI, logos, borders, photography or glossy plastic. Saved as garden-spread-master.png and garden-spread.webp.

### Outdoor discovery · generation direction

Use the existing garden as the style reference. Make a closer activity-specific scene of children measuring and pouring water beside seedlings and noticing a snail on a leaf, with an adult helping hand. Preserve the same Little Rill paper-cut materials and palette, complete faces and hands, and layered garden details. No text, UI, logos or photography. Saved as outdoor-discovery-master.png and outdoor-discovery.webp.

### Separate paper sailboat · final prompt

Use case: illustration-story. Input image is a STYLE REFERENCE for the established Little Rill handmade cut-paper garden. Generate ONE isolated little folded-paper sailboat for use as a separate animated foreground puppet on this kindergarten website. Genuine transparent background. Boat viewed from a slightly elevated three-quarter side angle, bow pointing right, warm coral and butter-yellow folded hull, cream textured triangular sail with a single tiny painted green leaf, slim dark-green mast. Sophisticated physical fibrous painted paper, clear hand-folded creases and subtly layered edges, gentle internal shadows, same tactile children's publishing quality as reference. Whole boat and sail completely inside the canvas, centered with a little transparent padding. Broad landscape silhouette, sail tall enough to read clearly at 100px. No water, ripples, surroundings, people, stand, words, letters, UI, icon border, realistic photograph, glossy plastic or cast shadow outside the boat. Preserve genuine alpha around the boat.

Built-in imagegen, transparent_background=true, with garden-spread-master.png as the reference. Output saved as paper-boat-master.png; unchanged composition encoded to paper-boat.webp, preserving alpha. No CLI/API fallback was used.

## Fonts and code licenses

- Fraunces by the Fraunces Project Authors, under SIL Open Font License 1.1. A self-hosted Latin WOFF2 subset supplies display text, with optical-size and weight variation and the selected softness/irregularity. Its license is retained in assets/fonts/Fraunces-OFL.txt. [Foundry project](https://github.com/undercasetype/Fraunces) · [OFL](https://github.com/undercasetype/Fraunces/blob/master/OFL.txt)
- Atkinson Hyperlegible Next by its project authors, under SIL Open Font License 1.1. The self-hosted Latin variable WOFF2 supplies navigation, body and controls. Its license is retained in assets/fonts/Atkinson-OFL.txt. The exact source URLs and subset ranges are recorded in assets/fonts/source.css. [Project](https://github.com/googlefonts/atkinson-hyperlegible-next) · [OFL](https://github.com/googlefonts/atkinson-hyperlegible-next/blob/main/OFL.txt)
- The custom theme’s original PHP, CSS and JavaScript use GPLv2 or later. The theme uses native WordPress blocks and browser APIs. There is no added frontend component or animation package.
- The river wash and ripple are original code-drawn SVG paths under the theme's GPLv2-or-later terms. Their reveal follows the visitor-controlled boat. No new raster image was generated for the direct-control revision.
- The four 40px animal cursor SVGs are original code-drawn UI graphics under the theme’s GPLv2-or-later terms. cursor-cat.svg is the resting cursor, cursor-dog.svg marks controls, cursor-dog-party.svg responds to a press, and cursor-cat-happy.svg responds to a selection or successful sample request. The cursor contains only the animal, with the click hotspot centred on its face at 23,24. Sparkles are original CSS shapes animated by the browser.
- Playwright and Sharp are used from the installed Codex dependency bundle for testing and image encoding. They are development tools. The browser check uses the locally installed Chromium executable.
- axe-core 4.10.3 is a pinned development-only accessibility library, MPL 2.0. Its manifest and license were inspected. Its test bundle and license are in scripts. SHA-256 of axe-4.10.3.min.js is 880970c081707360e64f34cea25ff91892f5bc95675b0776925b9709dd8a68bb. [Tagged source](https://github.com/dequelabs/axe-core/tree/v4.10.3) · [Exact distributed test file](https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.3/axe.min.js)

## Generation prompts

Built-in tool mode was used for all nine assets. Existing Little Rill artwork was supplied as the style reference for subsequent calls. Original prompts and the later generation directions are recorded below.

### Garden landscape

Use case: illustration-story. Create an exceptionally crafted original children's picture-book papercut illustration for Little Rill, a fictional kindergarten, as a very wide landscape artwork approximately 3:2 ratio. Art only, absolutely no text, letters, logos, UI or labels. Scene: a joyful imagined school garden with a winding pale sky-blue stream flowing from the back left through the center to the foreground. A small warm coral-red wooden learning pavilion with yellow windows sits in the right middle distance, surrounded by lush layered plants. Three small diverse illustrated children ages 3–5 appear as cut-paper storybook figures, one kneeling with a watering can at the right, two making a little sailboat at the stream near the center. Their facial features are minimal and charming. Build an immersive physical miniature world with hand-cut textured paper, visible fibrous colored stock, sophisticated overlapping silhouettes, gentle directional shadows, painted stippling and handmade imperfections. Large deep pine and emerald cut-paper leaves frame the far left and lower corners, coral poppies and butter-yellow blossoms at different scales, little stepping stones, small patterned mushrooms, and tiny paper birds. Sky is a quiet very pale pistachio green. The composition has a strong flowing diagonal, no central symmetry, generous quiet upper left area and fuller planting at bottom. Mature art direction, exceptional editorial illustration and real tactile craft, not geometric clip art or generic vector trees. Palette coordinated pine green, fresh leaf green, pink-coral, butter yellow and pale turquoise water. Bright morning, warm and reassuring. No rainbow, no gradients, no photo-real people, no 3D plastic or glossy shapes. Fill edge to edge with this illustrated world.

### Garden phone composition

Use the image as reference for medium, palette and the same Little Rill paper-cut storybook world. Create a NEW tall portrait composition for a kindergarten website on a phone, approx 2:3 portrait. No text, labels, watermark or UI. Recompose the scene deliberately for a narrow portrait, with the coral learning pavilion at upper right, lush paper blossom branches at top, a turquoise stream winding down center, two little cut-paper children building a small paper sailboat in the middle, another watering plants lower right. Paper-cut layered plants and giant coral and yellow flowers occupy the lower corners, hand-torn paper edges, subtle shadows and sophisticated tactile children's publishing quality matching reference. Keep complete faces, sailboat and pavilion inside the central 80%. More quiet pale pistachio sky in the upper fifth. It must feel like a distinct portrait book illustration, with close foreground, richly crafted fibrous stock, hand painted cut-paper detail. Do not merely crop the landscape, no photography or plastic cartoon style.

### Making room

Use case illustration-story. NEW artwork in the same original Little Rill kindergarten paper-cut picture-book world as reference, matching tactile paper, subtle shadows and pine-green, coral, butter-yellow palette. Create a landscape 3:2 scene of a little art-and-making studio OPEN to the garden: a large wooden craft table at children's height, three diverse small cut-paper children ages3–5 seated together making imaginative structures using painted cardboard, paper and wooden blocks. Tall windows reveal leafy garden outside, coral wooden trim, yellow shelf and a few craft supplies. Composition close and editorial, focus on curious small hands and the different materials, one tall cardboard construction rising diagonally, folded paper birds hanging above. Warm reassuring light. Refined cut paper, visible handmade fibrous textures, understated minimal storybook faces. No text, labels, writing, logos, UI, collage panels, watermark, photography or glossy plastic.

### Reading nook

Use case illustration-story. NEW original Little Rill kindergarten paper-cut book illustration, same crafted texture and coordinated pine-green, coral, fresh leaf green, butter-yellow and turquoise as reference. Landscape 3:2 composition. A cosy reading nook under a large leafy tree with a coral fabric canopy. A kind adult and three diverse small cut-paper children ages3–5 gather around one open picture book on a yellow woven mat. A low book shelf holds colorful books without text. A soft patch of pale blue sky, quiet garden foliage and flowers frame the group. Children's faces minimal, warm and expressive. Sophisticated children's publishing quality, layered physically cut paper with fibrous painted stock, subtle real shadows and overlapping plant silhouettes, gentle diagonal balanced composition, close view with faces and book central. No writing, lettering, UI, logos, watermarks, gradients, glossy plastic or photography.

### Flying paper bird

Create ONE isolated small flying songbird cut-paper puppet on a genuinely transparent background, matching the exact handmade paper material and coordinated palette of the supplied Little Rill garden reference. The reference is only for style. The bird faces right, wings lifted in a graceful flight pose, pale butter-yellow body, warm coral wing and tail, tiny dark eye and beak. Beautiful fibrous painted paper, layered hand-cut edges with subtle depth and internal paper shadows, sophisticated contemporary children's book craft. Full bird including wings and tail completely inside the canvas, centered, leave a little transparent padding. No background, leaves, scene, text, labels, ground, cast shadow outside the bird or other objects. This will be a separate animated foreground layer in the website.

### Foreground flowering sprig

Create ONE isolated foreground garden sprig cut from textured paper on a genuinely transparent background, matching the handmade material and palette of the Little Rill garden reference. The reference is for style. An elegant curved green stem growing from lower center with rich pine-green and fresh leaf-green tapered leaves and two small butter-yellow paper blossoms. Organic asymmetrical branching, full leaves and flowers comfortably inside the canvas. Layered painted fibrous stock with cut edges, subtle overlapping paper shadows, refined children's editorial craft. No pot, ground, landscape, sky, border, text, labels or other objects. Preserve a truly transparent background. This separate cut-paper puppet will sway gently from the base of its stem.
# Garden depth and scroll control refinement

The foreground river-bank overlay reuses `garden-stage.webp` through a CSS clipping mask and matching responsive cover geometry. No new raster asset or third-party material was added. The giraffe scrollbar is original HTML/CSS artwork with native-scroll interaction code. Water emitters use the existing `puppet-yellow.webp` image's 726×936 pixel coordinate system.

## Collaborative garden and discovery corner

The later founder refinement adds two original built-in image_gen assets: `theme/little-rill/assets/images/builders-master.png` / `builders.webp` and `discovery-corner-master.png` / `discovery-corner.webp`. The first uses the existing fictional children as character/material references and shows both building one block structure. The second is a different nature-learning still life. Exact prompts, references, paths and export settings are in `theme/little-rill/assets/story-artwork-prompts.json`. The PNG masters are retained; WebP exports preserve transparency where present. No paid asset or API was used.

The new discovery corner was also imported into the local WordPress Media Library and only its native homepage image block changed. The garden pair replaces the previous two separate floating-hand puppets. Existing paper bird artwork is animated with a wing-weighted WebGL mesh; no third-party bird asset was added.

## Final grounded garden composition

The revised hero uses `theme/little-rill/assets/images/garden-play-bank-master.png` and its transparent `garden-play-bank.webp` export. Built-in image_gen created the coherent bank, woven mat, three fictional children and seedling planter using the earlier artwork as references. It replaces the isolated stones and separate child sprites in the live hero. Exact prompt, reference paths and export settings are in `theme/little-rill/assets/garden-final-prompts.json`. No asset purchases or CLI/API fallback were used. Earlier masters remain preserved.

`giraffe-head.svg` and `giraffe-body.svg` are original editable vector artwork for the existing scrollbar. The parent's inline moon/star decoration was subsequently removed following founder review. No external illustration library or font was added.

The live scrollbar now uses a continuous inline neck-and-torso SVG outline in `assets/giraffe-scrollbar.js`, derived from the original body artwork. `giraffe-body.svg` remains preserved as source history; `giraffe-head.svg` remains the live head asset.
