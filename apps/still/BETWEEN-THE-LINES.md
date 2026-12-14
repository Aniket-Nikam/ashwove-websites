# STILL — Between the Lines

Run `npm ci`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 8147` in apps/still. Use the root route. The separate film study and INTEGRATION.md describe earlier versions.

## Founder feedback log · 14 December 2026

The verdict applies to STILL-Open-Room.mp4 at bfff8746a5c98039e2a09969efd2701ddc15f62d.

> It is generic, bland and fundamentally different from the exceptional Level 3 experience we originally envisioned.
>
> Although the cinematic architectural footage demonstrates convincing spatial progression, the website surrounding it resembles an ordinary video presentation with static typography, a progress timeline, conventional popups and generic controls.

## Founder feedback · STILL-Between-the-Lines.mp4

This feedback applies to a52f96f7de3e44075e9bf16b5d0a45ef96e2730f.

> The website is acceptable as an experiment but remains significantly below the intended creative standard.
>
> - The overall atmosphere feels dull and depressing.
> - The backgrounds lack richness and personality.
> - The level of detail is insufficient.
> - The architectural environment feels lifeless.
> - The interface still appears unfinished.
> - The creative experience is nowhere near the original Level 3 vision.

## A study in light

The exhibition follows a visitor from the pool to the space beneath a chair. Visitors can follow the camera by scrolling, take a shortcut from Index, or study a surface from the final view. Scope is the exhibition, its directory and its closing sheet.

| Hydrogen evidence | Principle and transfer | Browser comparison |
| --- | --- | --- |
| Halden 05, Sky Tear and the SVG mask study | A cut changes the perceived material of the scene. The film and copper print share the same lens. The moving mask is our interpretation of the accepted static reference. | During the reveal the roof, chair and terrace stay registered. The same ink appears on glass at frame 164. |
| Reva Prasetya desktop hero and interaction capture | A large title sets the composition. Here a tight sans and italic serif share the waterline. | The title holds together on a wide screen and wraps over the reflection on phones. |
| Audio F01 forward/reverse recording and app/main.js pose and draw | Eye, target and field of view can move independently. This engineering example was a partial benchmark. | The camera dips over the pool, turns past the edge of the stone and departs from the same room pose along three shorter routes. Changing samples reverses the first route. |

The [original scene and rights](film/README.md) still apply. The pavilion by Ludwig Mies van der Rohe and Lilly Reich is an exhibition study in an imagined setting. The practice is fictional. Model by Hamza Cheggour, CC BY 2.0. Forest Slope by Andreas Mischok, CC0.

## Rendering

Use the fresh staging directory and Blender command in the film notes. Run render.py and details.py separately from that directory. Copy court.mp4 and details.mp4 into film/public, then run `node index.mjs` and `node index.mjs details` from film. Both encodes use closed six-frame groups at 24 fps. The site reads ranges of 24 samples. Native video seeks are the secondary path.

The original Freestyle sheets from etch.py at 0, 164 and 383 still match. The camera changes vanish at those poses. The intermediate camera projection in Plan.tsx includes the new pitch, height, bearing and lens adjustments. Graphic strokes are interpretive.

The sun, bounce lights, tile relief, rippled surface normals and chestnut upholstery are rendered in Cycles. The 384-view main film and three 48-view detail paths are fixed at 1344 × 756. Water changes with film time. The HDR forest has no wind or independent parallax. Close views expose the finite resolution of the model's stone texture. The leather shader emphasizes grain at close range. Reduced motion and unavailable video use rendered stills.

## Final production gate · 14 December 2026

**NO-GO for commercial launch.** The existing exhibition and its production files remain at 0d84a409bb3d6a1b53a961577f03e5060a6ffe23. The local tag is `still-study-in-light-checkpoint`.

Founder feedback on STILL-A-Study-in-Light.mp4, limited to this implementation

> - Laggy and inefficient experience.
> - Blurry forest environment.
> - Incomplete architectural subject.
> - Insufficient environmental detail.
> - No complete architectural tour.
> - Unfinished webpage compositions.
> - Lack of premium visual craftsmanship.
> - Missing recognizable design language.
> - Generic typography and interface components.
> - Insufficient creative advancement over our Level 2 websites.

### Asset decision

Ten Sketchfab listings carried CC BY 4.0 in the public API. The leading candidate was [Bali Villa – Roman Villa Influence by MarMel-Bali](https://sketchfab.com/3d-models/bali-villa-roman-villa-influence-b3583f43555c49ae9f46489332dd77bb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We checked its public viewer at 1440 × 900 using the eight provided viewpoints and a closer camera on the timber table. It connects reception, living space, stairs, bedroom, balcony and pool. Planting repeats at the entry, views past the site end in a flat sky colour, and the timber grain loses definition at detail scale. These observations concern the viewer rendition. The official download required authentication, so original texture resolution and offline render quality remain unverified. The hillside alternative also showed an undeveloped site edge. No third-party villa files or viewer captures are included in this repository.

No reviewed zero-cost package demonstrated a complete residence with a finished landscape beyond the windows and materials that held up at close range. The gate requires an accessible, commercially licensed source scene or matching production shots covering those views. No redesign was started.

### Existing player baseline

Chromium 159.0.8154.6 headless, Windows, i5-12450HX, RTX 3050 Laptop 6 GB via ANGLE D3D11. Production preview on loopback, fresh browser contexts, no throttling. One scripted 8-second scroll from 0 to 95% and back over another 8 seconds per viewport. Measurements used rAF timestamps, React commit hooks, canvas draw and decoder call counts, PerformanceObserver and CDP performance counters.

| CSS viewport | LCP | CLS after return | Mean rAF callbacks/s forward and back | Worst callback gap forward and back |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 956 ms | 0.00094 | 104.6 / 107.0 | 165 / 30 ms |
| 390 × 844 on desktop | 472 ms | 0.00182 | 107.9 / 104.8 | 55 / 42 ms |

The 24 fps source uses a six-frame GOP. Desktop forward travel produced 834 React commits for 373 canvas draws, 372 decoder submissions and zero native video seeks. Main-thread tasks used 1.68 s including 40 ms layout. The initial range used 1.22 MB and the full main pass requested 16.67 MB. Reverse travel reused those ranges. Desktop JS heap snapshots measured 4.35 MB forward and 4.53 MB on return and exclude decoder and GPU allocations. The player requests software decoding and updates React state from scroll and presentation separately. A future prototype should compare one presentation scheduler with chapter-only React updates and benchmark decoder choice before reuse. No single cause was isolated. Callback cadence does not measure displayed frames. INP, physical phone performance, sustained memory and GPU load remain unverified.
