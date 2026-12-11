# Actual measured behaviour

11 December 2026, IST. Source data: evidence/final/verification.json, evidence/ablation.json, evidence/ablation-during-render.json and production/motion-render.json. Chromium 1255 on the available Windows laptop. Mobile means CSS viewport emulation at DPR 1, not a physical phone. The browser suite ran after Blender and encoding completed.

## Progressive loading

| Viewport | First decoded sequence view (ms from navigation) | Horizontal overflow (px) | Page errors |
| --- | ---: | ---: | ---: |
| 1920×900 | 479.30 | 0 | 0 |
| 1440×900 | 107.30 | 0 | 0 |
| 1024×900 | 101.40 | 0 | 0 |
| 768×1024 | 92.40 | 0 | 0 |
| 390×844 | 88.80 | 0 | 0 |
| 320×844 | 94.80 | 0 | 0 |

Cold/cache-disabled mobile, CDP latency 150ms and throughput 200,000 bytes/sec: first contentful paint **428.00ms**; first decoded view **609.30ms**; uncached far seek **327ms**. Snapshot subresource transfer before the far seek: **38,119 bytes**, excluding the HTML document. This is progressive first-view readiness, not the whole clip downloaded. The initial poster is reused for the first bitmap; media is decoded before revealing it. Warm desktop reload readiness: 39.30ms, 37.90ms.

Complete encoded frame sets: desktop **2,341,644 bytes**, mobile **1,357,912 bytes**, each 48 frames / 2 seconds at 24 source fps. Raw PNGs, Blender source and AI/comparison imagery do not load on the journey. The existing Phase B's 9.88-second measurement loaded a complete compressed GLB and shader pipeline under the same nominal link throttle. Its roughly 1.72MB initial transfer alone needs about 8.6 seconds at 200,000B/s. The readiness definitions and selected GPU differ; these are not an equal-content loading benchmark.

## Continuity, readiness and failures

Six widths passed forward/reverse random access, rapid latest-selection wins, native Tab/Enter skip and Home/PageDown behaviour, no horizontal overflow and no recorded page errors. Held frames remain complete until replacement decoding finishes. All displayed-frame log entries matched the latest requested index at presentation.

The forced **11,170ms** frame request delay produced an observed seek of **11346ms**. 42 pending-state pixel samples retained the original complete view, with unchanged sample pixels and no blank canvas; the requested frame appeared after decoding. See readiness-gap.webm and readiness-gap-held.png.

A simulated frame HTTP 503 retained the previous canvas; the native retry control recovered. Reduced-motion, graphics-unavailable and JavaScript-disabled cases retained a complete still and useful school content. A desktop→mobile layout change rejected obsolete layout results. Automated axe WCAG 2A/AA and 2.1A/AA on the reduced-motion 390px view returned **0 violations**. No manual screen-reader/cross-browser certification is implied.

## Presentation cadence and memory

Six-second forward-and-back scroll workloads, with no video recording. rAF is page callback cadence, not the source animation frame rate or GPU completion.

| CSS width | Median rAF (ms) | p95 rAF (ms) | Presented views in workload | p95 Canvas submission (ms) |
| --- | ---: | ---: | ---: | ---: |
| 1440 | 8.10 | 16.30 | 95 | 0.20 |
| 390 | 8.00 | 16.30 | 96 | 0.20 |

Source timing remains **24fps**, and visitors choose effective playback pace by scrolling. Canvas submission timing brackets CPU calls; it excludes asynchronous GPU work. The available post-interruption browser selected NVIDIA in the separate WebGL diagnostic, while the original measurement used Intel. No direct renderer-speedup or 60fps guarantee is claimed.

Mobile retained decoded bitmap budget observed: **6,220,800 bytes**; observed incoming-plus-cache accounting peak **7,464,960 bytes**. Desktop retained budget **8,847,360 bytes**. This is width×height×4 accounting of owned ImageBitmaps, not total process memory; native poster buffers, canvas backing store, GPU copies, compressed cache and browser overhead are additional. The cache closes evicted bitmaps and aborts obsolete distant requests. Physical mobile RAM behaviour remains unverified.

## Why the old frame intervals were high

Initial copied-scene ablations ran during native rendering on **ANGLE (Intel, Intel(R) UHD Graphics (0x0000468B) Direct3D11 vs_5_0 ps_5_0, D3D11)**: baseline 34.70ms median; shadows disabled 20.80ms; 75% resolution 27.80ms. Shadow work halved calls/triangles, supporting a substantial cost on that Intel workload. Concurrency prevents treating those timings as a fully isolated GPU-causality proof.

After the interruption, the isolated diagnostic selected **ANGLE (NVIDIA, NVIDIA GeForce RTX 3050 6GB Laptop GPU (0x000025EC) Direct3D11 vs_5_0 ps_5_0, D3D11)**:

| Copied old-scene condition | Median interval (ms) | p95 interval (ms) | Render calls | Drawing buffer |
| --- | ---: | ---: | ---: | --- |
| baseline | 8.10 | 16.40 | 44 | 1440×900 |
| no-shadows | 8.10 | 16.30 | 22 | 1440×900 |
| 75-percent-resolution | 8.20 | 16.40 | 44 | 1080×675 |

The unchanged scene can already reach a much shorter interval on the NVIDIA renderer. Thus GPU selection and workload conditions materially affect the original 27.7ms result; the exact share of each cause cannot be isolated from the historical run. No operating-system graphics settings were changed by this task.

## Production cost and artistic limit

96 consecutive native PNGs, 48 per layout; complete masters from before the interruption were reused and checked for a complete PNG terminator. Recorded per-frame render durations: median **8.09s**, p95 **14.06s** across the two sessions. Editable scene: 76,492,009 bytes. No frame used an AI still or image-to-image substitution.

The 768×480 desktop / 432×720 mobile source visibly softens when enlarged. Native garment, fibre, planting and architectural craft remain below the approved reference. Better loading and correct seeking do not constitute artistic acceptance. Phase C remains NO-GO.
