# Measured local browser behaviour

11 December 2026. Raw data: evidence/final/proof.json and cadence.json. Chromium 1255, Windows laptop, CSS viewport emulation at DPR 1. Actual renderer: ANGLE (Intel, Intel(R) UHD Graphics (0x0000468B) Direct3D11 vs_5_0 ps_5_0, D3D11). No physical mobile or cross-browser inference. Local gzip/ETag production server; no public deployment.

## Loading and payload

| Viewport | 3D ready after navigation (ms) | Horizontal overflow (px) | Console/page errors | Render calls |
| --- | ---: | ---: | ---: | ---: |
| 1920×900 | 690.70 | 0 | 0 | 44 |
| 1440×900 | 658.90 | 0 | 0 | 44 |
| 1024×900 | 673.20 | 0 | 0 | 44 |
| 768×1024 | 654.70 | 0 | 0 | 44 |
| 390×844 | 652.50 | 0 | 0 | 44 |
| 320×844 | 649.90 | 0 | 0 | 44 |

These isolated browser contexts use unthrottled localhost and have no recording of a public network. Readiness includes GLB load/decode, shader compile and first render. The 1920 run starts the suite; fresh context does not imply cold OS/server filesystem caches.

Cold-cache mobile, cache disabled with CDP, 150ms latency and 200,000 bytes/sec download (1.6Mbit/s): first contentful paint **740.00ms**, 3D ready **9883.60ms**. The initial/ready screenshots and cold-loading.webm retain visible HTML and the matching mobile poster while 3D is unavailable; no claim of immediate 3D under a slow network.

Observed cold subresource transfer: **1,723,447 bytes**, including resource transfer overhead but excluding the HTML document. Each resource is listed in proof.json. Uncompressed GLB: **2,093,956 bytes**. The served HTML document is approximately 1.5kB gzipped in the build report, additional to that sum. Source .blend files, raw textures, offline renders and reference boards are not initially loaded. Reference/comparison images load only on their review page.

Warm reloads, same browser page/cache, unthrottled localhost:

- 1440px: 354.50ms, 370.80ms; recorded subresource transfers 1800, 1800 bytes.
- 390px: 304.90ms, 334.40ms; recorded subresource transfers 1800, 1800 bytes.

## Frame cadence

Dedicated six-second runs after asset readiness, without screenshots/video recording. Browser rAF advances scroll continuously out and back in the scroll workload. Median/p95 are observed animation-frame intervals, not GPU render times or a guaranteed device FPS. CPU submission is the application's performance.now bracket around renderer.render; it excludes asynchronous GPU completion. Screenshot-driven proof intervals are deliberately not converted to FPS.

| CSS width | Workload | Median rAF (ms) | p95 rAF (ms) | p95 CPU submission (ms) | >50ms long tasks |
| --- | --- | ---: | ---: | ---: | ---: |
| 1440 | idle, 6.03s | 34.70 | 41.60 | 0.90 | 0 |
| 1440 | scroll, 6.02s | 27.70 | 41.70 | 1.20 | 0 |
| 390 | idle, 6.01s | 20.90 | 27.70 | 0.70 | 0 |
| 390 | scroll, 6.01s | 13.80 | 21.00 | 1.10 | 0 |

Renderer reports 44 calls, 860,126 triangles including shadow work, 36 textures. The scene is materially complex despite batching; these laptop observations do not prove mobile GPU performance or eliminate frame spikes.

## Interaction / accessibility / resilience

Six viewport assertions passed: initial readiness, forward and reverse position equality within 3mm, rapid progress jumps, no recorded application/console errors, no horizontal overflow, native keyboard Tab/Enter skip and Home/PageDown behaviour. Actual desktop and mobile recordings include those sequences.

- 390px: 21 projected character-bound checks, progress 0–1 in 0.05 increments. Min left 134.20px; max right 260.75px; min top 383.27px; max bottom 790.44px.
- 320px: 21 projected character-bound checks, progress 0–1 in 0.05 increments. Min left 99.20px; max right 225.75px; min top 383.27px; max bottom 790.44px.

A crop found in the earlier 320px Approach view was corrected by maintaining a wider mobile FOV and aiming nearer Pip, with a continuous Notice→Approach camera. The previous defective crop is retained in evidence/revision-4-mobile-crop.png. Bounds checks supplement, not replace, visual review. They do not prove every pixel avoids occlusion between the sampled points.

Source ankle target max error: 1.8250120749944284e-8m. Sampled browser stance max world-position error: 1.789373782233265e-15m. At progress 0.60, skinned boot sole minima are checked within 25mm of the 62mm reference above world ground (approximately 4mm above path tops). These are numerical constraints, not proof of a natural gait or a full collision solver.

Reduced-motion preference produces a static establishing composition and short document journey. Model request abort and forced WebGL context loss retain a complete poster and useful native HTML. Actual failure screenshots are included. Context restoration requires reload. Automated axe 4.10.3 WCAG 2A/AA and 2.1A/AA on the 390px reduced-motion view returned **0 violations**; this is not a full accessibility certification or manual screen-reader audit.

## Artistic result

Technical checks passed; artistic fidelity remains insufficient. See README.md and comparison.html. No Phase C or public-readiness approval is implied by these results.
