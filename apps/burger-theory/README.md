# Burger Theory

A fictional NYC burger chain. Open the local Burger-Theory.html build directly in a modern WebGL2 browser or run the source from this directory with Node 22+.

```sh
npm ci --ignore-scripts
npm start
```

The server listens only at http://127.0.0.1:8099. Run `node standalone.mjs` to regenerate the self-contained file. This build includes the Three.js and font licences. The generated HTML, dependencies and local screenshots stay out of version control.

## What to try

- Drag the burger or use the left and right arrows. Enter or Pull apart separates the ingredients. Reverse the motion before it finishes.
- Filter the menu, add the double and fries, and check the $12 subtotal. Change quantities and choose a pickup point. Simulation clears the bag. No orders, payments or personal details leave the page.
- Switch between Flatiron and Greenwich Village. The maps are original schematic illustrations of real intersections, not exact street surveys or actual restaurant addresses. The Maps action searches the selected intersection. The fictional 212-555-0147 number is in NANPA's 555-0100–0199 range.
- Disable WebGL to see the photographic fallback. The menu and bag require JavaScript. Only the external Google Maps links require connectivity.

## Research and art direction

A visitor wants to know what is under the bun before choosing lunch. The premise is a diner window with an oversized product and painted sign. Turn the product into its own ingredients list. The round bun, smile and dot eyes return as the location marker. The large house type gives way to plain readable prices and ingredient lists on the menu.

| Evidence from the Ashwove research archive | Decision | Test |
|---|---|---|
| Original comparisons 03 Camsunder and 07 Folio Room | The car cutout sat beside the offer. The books defined the composition. Here the food intersects the lettering, and inspecting the object directly reveals its contents. | Can visitors read the brand and see a whole sandwich before interacting, including at 320 px? |
| Cinematic fieldbook, garage 9.17–10.67 and the AUDIO-F01 pose evaluator referenced in DESIGN-ENGINEERING-INDEX.md | Generate custom geometry and evaluate assembled and separated positions from one reversible progress value. Project ingredient heights through the camera. Retain the menu and bag independently. | Check before, intermediate and open states, keyboard input, interrupted motion, and reduced motion. A fixed video could not support arbitrary viewing angles. |
| Live studies, Noho detail selection | Keep the current selection while changing supporting views. | Switch categories, reopen bag, select pickup and verify the corresponding map. |

No supplied movie or third-party burger model is bundled. The custom Three.js scene sweeps procedural surfaces for bread, beef, cheese, sauce, pickles and lettuce, with individually placed sesame geometry. The model is stylised and the contact shading approximate. Product images are original AI-generated demonstration artwork, cut to WebP from a double burger and a six-product sheet. The face mark and street diagrams are original SVG. Three.js 0.180.0 uses MIT. Anton, DM Sans and Caveat Brush came from Fontsource under OFL with notices in public/fonts.

## Review

Chrome desktop using software WebGL and emulated viewports at 1440×900, 1024×844, 768×844, 390×844 and 320×844. Inspected initial, interrupted, expanded and narrow views. Checked width, projected label bounds, drag pixel change, keyboard and reduced motion, menu filtering, quantities, location queries, simulated checkout and a forced WebGL failure. Server routes for the home page, renderer, geometry helpers and poster returned 200. Physical touch devices, Safari, external Maps results and sustained GPU frame rates remain untested.
