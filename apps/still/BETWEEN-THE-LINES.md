# STILL — Between the Lines

Run `npm ci`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 8147` in apps/still. Use the root route. The separate film study and INTEGRATION.md describe earlier versions.

## Founder feedback log · 14 December 2026

The verdict applies to STILL-Open-Room.mp4 at bfff8746a5c98039e2a09969efd2701ddc15f62d.

> It is generic, bland and fundamentally different from the exceptional Level 3 experience we originally envisioned.
>
> Although the cinematic architectural footage demonstrates convincing spatial progression, the website surrounding it resembles an ordinary video presentation with static typography, a progress timeline, conventional popups and generic controls.

## Exhibition

Visitors can follow the relationship between a drawn edge and a built surface without having to learn playback controls. Scroll to follow the pool into the room. Index gives direct access to six views and the other pages. Select a finish to inspect a detail and return to the full room.

| Hydrogen evidence | Transfer | Browser check |
| --- | --- | --- |
| Halden 05, Sky Tear, and CREATIVE-ENGINEERING | The opening in the composition suggested a cut through the drawing. The moving mask is our interpretation of a static reference. | Roof, pool and seating stay registered through the opening. At the doorway a second section of paper exposes the two leaves. |
| Reva Prasetya hero and interaction study | Large type participates in the reveal. The same cut shapes the index, material enlargements and closing sheet. | Scroll back to recover the title. Inspect leather with the chair and room still visible. |
| [CinemaSeatPreview rig](https://github.com/codrops/CinemaSeatPreview/blob/main/js/rig.js), overview and F10 | Separate travel and gaze allow a diagonal approach. Plan.tsx projects selected edges using the film camera and presented frame. | Reverse through the glass and compare frame 164. The edge marks follow the shot even when decoding lags. |

The paper disc and registration marks are graphic devices. No measured floor plan is implied. The Canopy House project retains its photographic treatment.

## Production

The study reinterprets the Barcelona Pavilion by Ludwig Mies van der Rohe and Lilly Reich in an imagined forest. STILL is fictional. [Hamza Cheggour’s model](https://pbrt.org/scenes-v3) is [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). [Forest Slope by Andreas Mischok](https://polyhaven.com/a/forest_slope) is CC0. See [film notes](film/README.md) for staging, changes and source links.

Use the fresh Blender staging directory from those notes and run film/etch.py in place of render.py to produce the additional studies. It reuses the camera, geometry and materials. The shaded sample doubles the final view resolution. Freestyle draws frames 0, 164 and 383 with glazing omitted for clarity. Encode the line PNGs with Sharp WebP quality 94 and alpha quality 95, and sample.png as grain.webp at quality 91.

The fixed 16-second film contains 384 views at 1344 × 756. The forest has no independent parallax. Slow seeks can hold a completed frame. Reduced motion and unavailable video use six stills. Chromium checks covered 1440 × 900, 1024 × 900, 390 × 844 and 320 × 844, keyboard navigation, history and the enquiry preview. Phone sizes were emulated.
