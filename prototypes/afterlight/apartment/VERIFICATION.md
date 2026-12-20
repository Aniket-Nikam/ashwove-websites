# Browser review • 20 December 2026

The local production build ran in Chrome 159.0.8154.108, Windows, ANGLE Direct3D11 Intel UHD Graphics. Playwright used the existing browser helper with GPU enabled and the blocklist override. No physical mobile measurement or independent QA. Build emitted a chunk advisory for the lazy Three.js bundle (582 kB minified, about 147 kB gzip).

## Timing

Three isolated browser contexts per size. Each first navigation was followed by one repeat in the same context. OS or shader caches may persist. No network or CPU throttling. Times below are milliseconds from navigation to Playwright observing the visible canvas. This includes polling delay. The local preview shows a matching poster during startup.

|Viewport|First visits|Repeat visits|First visit resource transfer|Median of first-visit p95 frame intervals|
|---|---|---|---|---|
|1440 × 900, DPR 1|3911, 986, 1044|1848, 980, 752|2.05 MB|21 ms|
|390 × 844, emulated DPR 2 capped to 1.5|884, 873, 832|835, 965, 798|2.08 MB|14 ms|

Resource Timing transferSize sum excludes the navigation document. The 1.55-second scripted scroll measured requestAnimationFrame cadence. Laptop callbacks are not sustained phone FPS or field INP. First render recorded 82 calls and 209,776 triangles including shadows. Shadow updates are requested when the pendant moves, and the render loop rests at settled positions. Texture and GPU memory use on a low-end device remain unknown.

## What passed

- Checked WebGL scene visibility and option, URL, and downloadable link text across eight direct entries with reduced motion. Toggled light twice to verify reversal. The script checks summary values, not pixel-level colour accuracy.
- Captured 0, 25, 42, 50, 57, 71, 75, 100 percent and return to zero. Checked horizontal overflow at 1440 × 900, 1024 × 768, 844 × 390, 390 × 844, 320 × 844 and 720 × 450. Corrected the landscape heading collision. The 720 test is a smaller viewport, not a full browser zoom audit.
- Switched to Reading, opened the dialog, enabled stills, escaped and decoded the selected image. Aborted floor texture, then separately denied WebGL in a fresh page and switched to a dusk still. Real wheel input also changed the document scroll position on the standalone preview.
- Local evidence/check.json contains the measurements and evidence/view-*.png contains actual production frames. The separate video command records real-time browser interaction with scripted scroll and real clicks. The evidence folder stays out of Git.

## Visual assessment and limits

The cutaway communicates scale, furniture and destinations. The side view at 71% is the closest to the cinematic target. The folded copper-coloured light and blue window set distinct depths. The indoor render is more stylised than the concept. Glass refraction, the light on linen, the skyline and the human traces on the table are the most visible gaps. There is no live actor. The wall streak and highlights under the glasses are illustrative shader effects. The final close-up intentionally crops the edges on portrait. The first desktop startup is a latency outlier. Physical touch performance, screen-reader and full keyboard navigation, 200% browser zoom and exhaustive recovery from hardware resets remain unverified.
