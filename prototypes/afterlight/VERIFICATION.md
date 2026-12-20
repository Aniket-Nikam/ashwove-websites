# Verification and limits

20 December 2026 • Windows • headless Google Chrome 159.0.8154.108 • ANGLE Direct3D11 Intel UHD Graphics 0x468B. Chrome used hardware acceleration. Mobile runs emulate touch, device scale and viewport on this same laptop. The local production build was served over loopback with no network or CPU throttle. No field data or physical mobile results.

## Lab runs

Each pair uses a fresh browser context, then a second navigation using the same cache. Shader and OS caches may survive. Ready marks the first submitted scene render after compilation, measured from navigation. LCP and CLS are browser performance entries. Each movement sample drives a native scroll down and back over 2.7 seconds. Times below are milliseconds, rounded. The median animation-frame interval was 6.9 ms in all runs. Animation callbacks ran at 143.6 to 144.0 Hz. These do not guarantee panel presentation or sustained device frame rate. The longest measured motion interval was 14.2 ms. Two initial main-thread long tasks of 82 and 51 ms occurred in the first desktop load, with the static poster available during 3D startup.

|Viewport|Run|LCP|Ready|p95 interval|Maximum|
|---|---|---:|---:|---:|---:|
|1440 × 900|1 cold|196|391|7.1|7.5|
| |1 warm|52|132|7.0|14.2|
| |2 cold|92|214|7.1|7.2|
| |2 warm|44|126|7.0|7.2|
| |3 cold|92|219|7.1|7.1|
| |3 warm|48|146|7.1|7.3|
|390 × 844|1 cold|84|200|7.1|14.1|
| |1 warm|40|119|7.1|7.2|
| |2 cold|88|214|7.0|7.1|
| |2 warm|52|149|7.0|7.7|
| |3 cold|100|237|7.0|7.1|
| |3 warm|56|153|7.0|7.2|

Maximum CLS was 0.00451 or less. Event Timing returned no interaction entries above the lab threshold. A separate click trace measured 9.8 ms to the second animation callback for the light change and 10.7 ms each for opening the brief and copying. The clipboard was stubbed to inspect the exact link without overwriting the system clipboard. These are scheduling observations, not INP. See [raw runs](evidence/lab.json) and [interaction trace](evidence/interaction.json).

## Transfer and graphics cost

* Browser transferSize including estimated headers was 151,080 bytes mobile and 177,842 desktop on first load before 3D. Mobile HTML 1,702, CSS 2,610, initial JS 3,526, fonts 46,284 and poster 96,958 bytes. Desktop poster 123,720. Both fit the 500 KB target.
* Deferred full tier transferred 1,891,947 bytes. Scene JS 155,423, GLB 1,415,796 and three PNG maps 320,728. No decoder. Warm runs reported 2,100 critical and 1,500 additional bytes. Vite flags the deferred 624 KB uncompressed JS chunk. The page waits for the initial load before importing it.
* Full dining opens at 13 calls and 56,116 submitted triangles. Reading at 10 and 52,516. Culling varies with view. Lite retains the same geometry, drops MSAA, uses smaller maps and fixed poses, and initially caps DPR at 1. Full tested at DPR 1 and 1.75. Sustained slow frames reduce resolution, then switch to stepped motion without reloading full maps. Lite maps total 101,844 bytes on disk. Estimated texture residency from RGBA8 with mipmaps is 2.50 MiB full and 0.625 MiB lite, excluding render buffers, geometry, driver allocations and decoded posters. Still mode uses no WebGL draw calls. One decoded desktop poster costs about 4.26 MiB and portrait 2.89 MiB at four bytes per pixel. The 48 individual files total 3,820,344 bytes, selected on demand.
* [Codec comparison](evidence/codecs.json) uses pre-fetched GLB bytes. Three parses per codec in Chrome, including decoder initialization in the first and local decoder loading, excluding preparation of the common loader classes. Uncompressed 1,415,496 bytes took 17/8/6 ms. Meshopt 486,568 plus 29,256 decoder bytes took 34/10/9 ms. Draco 308,956 plus 250,876 wrapper and WASM bytes took 66/15/13 ms. Decoder sizes are uncompressed. The uncompressed model stays within budget and preserves the thin edges without quantization. Revisit Meshopt under slow network conditions.

## Functional checks

[Checks and canvas hashes](evidence/checks.json) cover eight combinations after reload, selected controls, URL, brief, distinct scene pixels, invalid query normalization, history, mid-fade reversal, keyboard Home/End, Escape and focus restoration. Tested delayed, truncated and aborted GLB, disabled WebGL via a null context, graphics loss and recovery, manual still toggle, simulated low core count, reduced motion and a JavaScript-disabled demo. The later recovery test checked zero WebGL errors. Distinct hashes detect identical outputs but do not grade the visual quality.

* Captured 0, 25, 50, 75, 100 percent and return, at 1440 × 900, 1024 × 800, 768 × 1024, 390 × 844, 320 × 844, 844 × 390 and 720 × 450. No horizontal overflow. Files are named by width and step, e.g. [mobile fold](evidence/390-50.png) and [desktop return](evidence/1440-return.png). The 720 × 450 case represents reflow at 200% desktop zoom. Also captured [2× pinch emulation](evidence/pinch.png). Browser toolbar zoom itself remains unverified.
* Walkthroughs are continuous Playwright recordings at 25 fps, transcribed to MP4 without retiming. The portrait walk uses touch taps. The fallback walk aborts the model request. No camera renders were inserted. Viewport corners can crop differently on intermediate aspect ratios because fallback uses two poster compositions.
* Unverified areas include physical touch inertia, mobile thermals, assistive technology with a screen reader, Safari, Firefox, independent Hydrogen QA and founder approval. No production routes, legacy applications or public hosting were used.


The final saved .blend was reopened with Blender 5.3.1. tools/clearance.py evaluated the modified meshes in world space and found zero intersecting polygon pairs across all six leaf-to-leaf and leaf-to-diffuser comparisons. This tests visual geometry only.
