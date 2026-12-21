# Burger Theory

A fictional NYC burger chain with a reversible ten-scene WebGL tour. Open the local Burger-Theory.html build directly in a modern WebGL2 browser or run the source from this directory with Node 22+.

```sh
npm ci --ignore-scripts
npm start
```

The server listens only at http://127.0.0.1:8099. Run `node standalone.mjs` to regenerate the self-contained file. This build includes the Three.js and font licences. The generated HTML, dependencies and local screenshots stay out of version control.

## What to try

- Spin Sea Fries, Golden Bird and House Board and scroll slowly between them. The existing food scans now sit in custom turned ceramic dishes or on a beveled maple base. The dishes and corrected scan edges are built in burger.js. The three corresponding menu images are renders of those adaptations. Source credits remain in the artwork section.
- Only the footer Back to top link raises the checker curtain. Watch the mascot enter from the viewport edge, jump onto the burger and spring into the header mark as Double Theory appears. The page moves directly to the opening under full cover. Wheel, touch, pointer or keyboard input dismisses the effect. Reduced motion skips it. Manual scrolling and brand links never trigger it.

- Scroll to orbit the burger and separate its ingredients. Scrolling back reassembles it. Continue past the chicken and bacon burgers to the fries, combo board, shake, cola, strawberry chocolate cake and miniature diner. Each product can be spun independently by dragging or using the arrow keys. Full menu bypasses the tour. Reduced motion jumps between poses.
- Filter the menu, add the double and fries, and check the $12 subtotal. Change quantities and choose a pickup point. Simulation clears the bag. No orders, payments or personal details leave the page.
- Switch between Flatiron and Greenwich Village. The maps are original schematic illustrations of real intersections, not exact street surveys or actual restaurant addresses. The Maps action searches the selected intersection. The fictional 212-555-0147 number is in NANPA's 555-0100–0199 range.
- Disable WebGL to see the pre-rendered fallback. The menu and bag require JavaScript. In the portable build only the external map and attribution links require connectivity.

## Research and art direction

A visitor wants to know what is under the bun before choosing lunch. The premise is a diner window with an oversized product and painted sign. Turn the product into its own ingredients list. A running burger in a paper hat carries the brand through the header, bag confirmation, guest check and location marker. The large house type gives way to plain readable prices and ingredient lists on the menu.

| Evidence from the Ashwove research archive | Decision | Test |
|---|---|---|
| Original comparisons 03 Camsunder and 07 Folio Room | The car cutout sat beside the offer. The books defined the composition. Here the rotating object shares the frame with an illustrated menu board. Opening it reveals its contents. | Can visitors read the brand and see a whole sandwich before interacting, including at 320 px? |
| Cinematic fieldbook, garage 9.17–10.67 and the AUDIO-F01 pose evaluator referenced in DESIGN-ENGINEERING-INDEX.md | Rig existing textured meshes and evaluate assembled and separated positions from one reversible progress value. Project ingredient heights through the camera. Retain the menu and bag independently. | Check before, intermediate and open states, keyboard input, interrupted motion, and reduced motion. A fixed video could not support arbitrary viewing angles. |
| Live studies, Noho detail selection | Keep the current selection while changing supporting views. | Switch categories, reopen bag, select pickup and verify the corresponding map. |

## Models and rights

Seven dishes use Sketchfab GLBs obtained through [Objaverse](https://huggingface.co/datasets/allenai/objaverse). Each file header and the site credits identify the original author, title, source and license. The adapted meshes and corresponding WebP renders are offered under the same individual licenses. Double Theory uses CC BY-SA 4.0. The six other Sketchfab adaptations use CC BY 4.0. The new cake and the original bread assets are CC0. Preserve the authors, source links, license links and adaptation notices when sharing. No endorsement is implied.

- [Back Yard Burgers - Classic Burger](https://sketchfab.com/3d-models/back-yard-burgers-classic-burger-6e13942ff76d4129b06e097cdd060adb) by Ehsan Abbasi · [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Crispy Chicken Burger](https://sketchfab.com/3d-models/crispy-chicken-burger-37007daa91f34701ac6165c553d59200) by ARtemis 3D · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [Habit Cheeseburger](https://sketchfab.com/3d-models/habit-cheeseburger-08aa1eecd4b94ca795c2124035f693d2) by jtressle · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [OC Chips (Reduced Quality)](https://sketchfab.com/3d-models/oc-chips-reduced-quality-24903f39680a4ed18fff062261ae1a9e) by Jimmy Gunawan · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [Burger](https://sketchfab.com/3d-models/burger-0d339a3a91304192b4fc8d61ebd48bb1) by Keith Ito · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [Milkshake](https://sketchfab.com/3d-models/milkshake-73340281deae42639e4fc463b67842d2) by josephruotolo · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)
- [Pepsi Glass - #3December2020 Day13](https://sketchfab.com/3d-models/pepsi-glass-3december2020-day13-36a874c792ca401e851faab0fe747bfa) by LordDiego · [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)

- [Hamburger Buns](https://polyhaven.com/a/hamburger_buns) by Alexander Shulha · [CC0](https://polyhaven.com/license)
- [Food Cross Section Set 005](https://ambientcg.com/view?id=FoodCrossSectionSet005) by ambientCG · CC0
- [Strawberry Chocolate Cake](https://polyhaven.com/a/strawberry_chocolate_cake) by Kuutti Siitonen · [CC0](https://polyhaven.com/license)

The Double Theory model has independently transformable meshes. We reshaped the cheese, built two separate patties, adjusted the bun and greens, baked edge shading into vertex colors and pivoted each layer around its own center. Single-piece food scans retain their natural surface details but cannot be disassembled. Some undersides have capture artifacts. The earlier milkshake scan had gaps around the rim. A new modeled sundae glass uses a fitted filling, repositioned toppings and view-dependent reflections. The onion ring scans included too much of the table or wrapper for a clean fly-through. Two rotating product arcs now hand off the frame. The board replaces the rings and the bacon burger replaces the bean burger. The miniature diner is intentionally stylized.

Processing comprised flattening the node transforms with glTF Transform, normalizing positions, simplifying geometry with meshoptimizer, quantizing vertex data and converting textures to WebP. The JS files export base64 data. See unpack() in public/burger.js for the little-endian JSON header length, metadata, aligned vertex streams, triangle indices and texture payloads. Each product loads independently on the server. The portable build embeds all eight. The menu and fallback use matching renders.

The face mark and street diagrams are original SVG. Three.js 0.180.0 uses MIT. Anton, DM Sans, Shrikhand and Caveat Brush came from Fontsource under OFL with notices in public/fonts.

## Review

Headless Chrome with SwiftShader enabled and emulated viewports at 1440×900, 1024×768, 768×844, 390×844 and 320×844. Inspected initial, interrupted, expanded and narrow views. Checked width, projected label bounds, drag pixel change, keyboard and reduced motion, menu filtering, quantities, location queries, simulated checkout and a forced WebGL failure. Server routes for the home page, renderer, geometry helpers and poster returned 200. Physical touch devices, Safari, external Maps results and sustained GPU frame rates remain untested.

## Lunch counter revision

The founder described the previous site as too generic. This iteration treats the page as a neighborhood diner window. The compact Shrikhand wordmark and the original red mascot are paired with angled Anton lettering, a price stamp, handwritten captions and paper grain. Each dish has its own ink accents. The checkerboard follows the scroll position and stops for reduced motion.

The Reva study on identity continuity in DESIGN-ENGINEERING-INDEX.md informed the consistent print treatment across the bag, guest check and map. The object-as-navigation example informed the food thumbnails and the illustrated receipt rows. Each row returns to the corresponding camera pose, while its plus button adds directly to the bag. The reversible 3D scene and reduced-motion control are preserved.

For local review see evidence/diner.jpg, diner-half.jpg, diner-open.jpg, ticket.jpg, bag.jpg, locations.jpg and compact390.jpg. Check header fit, accessible dish labels, orientation and pricing across widths. The font license is included with the local font and in the portable build.

## Render verification

The garage close-up and AUDIO-F01 pose evaluator in the design engineering index informed the comparison. Inspect the food at identical camera angles before and after motion. The previous 790 × 626 buffer was smaller than its 878 × 696 CSS display at 1440 × 900. The new renderer uses 1756 × 1392 at rest there, with a 3.2 megapixel cap. Both drag and scroll measured 878 × 696 during motion and returned to 1756 × 1392 after release. The target is a crisp crust and clean silhouette while preserving reversible motion. See the local before0.png and after0.png pair plus hd-desktop.png, hd-transition.png and hd-layers.png in evidence.

The 4K revision uses Poly Haven glTF files with verified 4096 × 4096 source color, OpenGL normal and packed material maps. The catalog describes the assets without confirming their capture method. The ambientCG API identifies the bread cross section as height field photogrammetry. The next revision replaced the filling materials as described below.

We isolated the first of three rolls, clipped its triangles against a horizontal plane, and closed each cut with a triangle fan using the crumb atlas. The material uses a 1232 × 4096 crop for color and normals, preserving the selected roll's source texels. Contact shading diminishes as the filling separates. The cake retains its 4096 × 4096 color texture with a 2048 normal and 1024 packed map. On narrow viewports or devices reporting at most 4 GB, the largest decoded dimension is capped at 2048. The original compressed files still transfer. The portable build is about 26.4 MB.

The camera evaluator from the engineering index drives the new dessert orbit and contact shading. Background uploads are spread across frames and materials are prepared offscreen. Test a forward and reverse path through positions 0 to 9, check the dessert filter and $5.95 item, and confirm the diner leads to both pickup points. Local evidence includes 4k-desktop.png, 4k-transition.png, 4k-layers.png, bakery8.png and f320-8.jpg.

Local review images under evidence include live.jpg, during.jpg, detail.jpg, f390-1.jpg, counter320.jpg and end.jpg. Recheck the double and fries at $12.00, then $20.50 with one more double. Confirm that the quick menu adds a $5.25 shake and that switching counters changes the Maps query.


## Ingredient close-up revision

The founder’s screenshot caught the stack partway through the garage-inspired camera arc. The prior roll looked detailed while the fillings had square silhouettes and gaps. The engineering index's reversible pose evaluator lets us inspect the same intermediate state and its reverse. Local captures include ang0.png, ang0.52.png, ang0.64.png and f390-1.jpg.

The bun uses 135 individual sesame seeds fitted to its triangle normals. The two patties have separate rounded meshes with surface displacement, varied edge profiles and sear highlights. Six overlapping ruffled leaves form the lettuce. Two beveled slices use a skin shader and textured cut faces. Beef, tomato and lettuce use generated image textures with derived normal maps. These are custom 3D adaptations, and their appearance is an approximation of real food. The previous source credits still apply to the adapted burger.

The assembled model increased from 57,485 to 85,596 triangles. Verify both scroll directions, dragging and a pause mid-arc. The local Chrome test at 1440 × 900 used a buffer of 893 × 691 while moving and 1786 × 1382 after settling. Two 289-sample sweeps retained the 3D view throughout. This does not establish performance on physical phones.
