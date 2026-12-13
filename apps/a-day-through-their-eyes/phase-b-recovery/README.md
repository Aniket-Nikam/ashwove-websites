# Phase B art-production recovery

**NO-GO for Phase C.** The bounded tests did not demonstrate the complete approved artistic standard. This is a local evidence package and a working motion-delivery experiment, not an accepted replacement website.

- Comparisons: http://127.0.0.1:8100/
- Actual scroll experiment: http://127.0.0.1:8100/journey.html
- Preserved original candidate: http://127.0.0.1:8099/ (start its existing server if required).
- Visual evidence: `public/experiments/`, `evidence/final/`, `evidence/native-desktop.mp4`, `evidence/native-mobile.mp4`.
- Exact gap diagnosis: `production/art-diagnosis.md`. The founder's exact rejection and scope are preserved in `RECOVERY-DIRECTIVE.md`.
- Measurements and test methods: `MEASUREMENTS.md`. Provenance and actual tool availability: `PROVENANCE.md`.
- Recovery inventory and Git state: `CHANGED-FILES.txt`, `FILE-MANIFEST.json`, `PRESERVATION.json`.

## Recoverable checkpoint

Commit `bb4318f0ba461fac401add6f919bf23152e59026` checkpoints 87 intended source/runtime files on `codex/day-eyes-phase-a`. The recovery continues on `codex/day-eyes-art-pivot`.

The separate `Project/evidence/day-eyes-recovery/checkpoint-before-pivot/phase-a-and-b.zip` preserves **322 files / 327,032,673 uncompressed bytes**, including Blender source, textures and ignored browser evidence. Its SHA256 is `fc2219e4976af752c8adb437ebe8ab7d36dd1cdb0ded4a4e78593c96efd5ddf4`. Every archived file was opened and SHA256-verified against its source. The adjacent manifest inventories tracked/untracked/ignored paths. Dependencies, build caches and automatic `.blend1` backups were excluded; existing originals and backups were not removed. Git alone does not contain all large source/evidence assets. Restore the ZIP into a separate directory to inspect the exact pre-pivot state; do not extract over ongoing work.

## What was actually tested

| Method | Practical output | Finding |
| --- | --- | --- |
| A: refined native Blender | Two bounded passes, two subject renders, editable 76MB scene | Better constructed details and physical lighting, but still overly geometric character/vegetation and synthetic material patterns. Does not reach the approved reference. |
| B: AI assistance | Two reference-driven stills; account and local/free model availability checks | Stronger wool, wood and atmosphere in the stills. No mesh/rig/consistent motion was supplied or demonstrated. |
| C: pre-rendered native sequence | 48 consecutive frames per layout, one rig/scene, 0.86m walk and a continuous camera | Selected for the bounded motion test because continuity and random frame access can actually be demonstrated. The underlying art gap remains; offline rendering alone does not fix it. |
| D: hybrid registration | Working generated backdrop plus live checkpoint character, screenshot and recording | Scale, contact, light, perspective and occlusion fail to match. An attractive backdrop does not supply a coherent moving world. |

The native motion has **two seconds at 24 source frames/second** per layout; scroll controls its index and direction. It is not an autoplay clip or a zoom applied to an AI image. PNG masters and camera/character bounds are retained in `production/frames-source/` and `motion-render.json`. No depth-of-field mask conceals defects. No hall, classroom or other Phase C environment was built.

## Player and reproduction

Run `npm ci`, then `npm start` from this directory. The server binds only to `127.0.0.1:8100`. Three.js is pinned solely for the independent diagnostic page; `journey.html` uses plain HTML/CSS/JS and Canvas2D.

The player retains the last complete view while a requested frame downloads and decodes. It never clears the visible canvas for an unready replacement. Requests are prioritized around the latest scroll index, obsolete distant fetches are cancelled, and epoch checks reject results from a previous layout. Decoded ImageBitmaps have a five-frame mobile / six-frame desktop LRU cap. A failed request retains the previous view and exposes a native retry control. Reduced motion, renderer failure and JavaScript-disabled HTML retain the initial still and useful school content. Images are contained in the display area, preserving the whole source composition.

Asset commands, with the verified Blender executable and ffmpeg available:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python production/native-study.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --python production/render-motion.py
node production/pack.cjs
```

The modelling script reads the preserved Phase B source. In a different checkout, adjust its `SOURCE` path to that checkpoint. It overwrites only this recovery's generated outputs; copy existing review evidence first if it must remain immutable. Motion rendering reuses complete PNGs after an interruption; remove no evidence to force a rebuild. Use a new output directory for a new artistic revision, so complete frames from an older model cannot be mistaken for the revision. `prepare.cjs` makes a separate diagnostic copy of the checkpoint and expects the original staging layout; it is not a required runtime step when using the delivered assets.

With the server running, `node production/verify.cjs` records the browser tests. `node production/ablation.cjs` measures the old scene in an independent diagnostic copy. Browser scripts reference the verified local Playwright/Chromium and axe paths; adjust those paths on another machine. The native render was interrupted, then resumed from complete PNG masters. The original log, resume log and reconstruction records distinguish reused render durations from new timings.

## Why this is a NO-GO

The generated stills recover the desired appearance, but turning them into unrelated motion frames would lose identity and physical continuity. The native model moves consistently but still has simplified facial/garment forms, mechanical curls, open repetitive knit loops, angular planting, clean architectural surfaces and an insufficiently nuanced morning atmosphere. The live diagnostic hybrid exposes rather than resolves those differences.

The missing capability is an accomplished sculpt/tailoring/fibre/vegetation art pass, or a verified licensed reconstruction/video route that preserves these qualities through movement. This is not proof that Blender or every zero-cost approach is incapable of the target. No demonstrated method here satisfies the combined art-and-motion requirement, so further narrative production is not justified.

Remaining technical limits: source frames are 768×480 desktop and 432×720 mobile and soften at larger display sizes; source timing is 24fps; uncached seeks may visibly hold the previous view; the short path is not a full garden-to-door journey; ImageBitmap accounting excludes native image/browser/GPU buffers; tests use desktop Chromium and CSS mobile emulation, not physical mobile/Safari/manual assistive technology. No 60fps guarantee, public readiness or artistic acceptance is claimed.

No push, public deployment, paid resource or unrelated project modification. Stop here pending the founder's decision; Phase C remains blocked.
