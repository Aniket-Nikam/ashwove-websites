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
