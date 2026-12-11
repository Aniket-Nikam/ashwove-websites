# A Day Through Their Eyes — Gate B

Local exterior feasibility candidate, 11 December 2026. **The approved artistic target has not been achieved.** The working three-beat experience and production tools are available for inspection. This is not a claim of visual acceptance or full website completion. Phase C has not begun.

Preview: http://127.0.0.1:8099/ · comparison: http://127.0.0.1:8099/comparison.html · credits: http://127.0.0.1:8099/credits.html

## Inspect the actual result

- `evidence/final/1440-establish.png` and `390-establish.png`: actual browser compositions.
- `evidence/final/desktop-scroll.webm`, `mobile-scroll.webm`: forward, reverse, rapid jumps and keyboard journey.
- `evidence/final/walking-closeup.webm`: the same rig walking, driven by scroll distance.
- `evidence/final/cold-loading.webm`: actual throttled loading, retaining a browser-rendered still.
- `evidence/final/proof.json`: raw browser observations and assertions at all six widths.
- `evidence/final/cadence.json`: separate six-second idle and scrolling cadence samples without screenshot/video overhead, plus warm reloads.
- `MEASUREMENTS.md`: readable measurements, methods and limits.
- `PROVENANCE.md`, `production/provenance.json`: original/third-party asset distinctions and hashes.
- `CHANGED-FILES.txt`, `FILE-MANIFEST.json`, `PRESERVATION.json`: exact delivered inventory, source identity and preservation checks.

The comparison page includes the approved Phase A references alongside unmasked browser captures. Query parameters `?clean=1`, `?view=pip&clean=1` and `?view=side&clean=1` expose the environment, character and alternative angle. `?reduce=1` and `?fallback=1` expose explicit alternatives. Offline Cycles renders are labelled `public/assets/production-*.png`; they are not browser evidence.

## Verified production environment

Blender 5.3.1 is installed at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, absent from the tested shell PATH. Bundled Python is 3.13.13. The pipeline takes an executable parameter and makes no global PATH changes. See `production/environment.json` and `production/probe/`.

Available hardware: i5-12450HX, 12 logical processors, approximately 16GB RAM, NVIDIA RTX 3050 Laptop GPU with 6GB VRAM. CUDA and OptiX were detected. An actual OptiX Cycles render succeeded in 4.732 seconds for the 96×96 smoke test; the two-frame animation and 70,984-byte GLB also succeeded. This tiny test is capability evidence, not an estimate of full-scene rendering speed. Native normal baking succeeded in a separate 128×128 probe (`bake-result.json`); the browser scene uses authored tangent normal maps and dynamic lighting, not a completed lightmap bake.

Chromium's browser test actually reported Intel UHD / ANGLE / D3D11. Do not attribute those browser measurements to the RTX GPU or to a physical mobile device.

## Canonical world and original assets

`production/canonical.json` v2 and `floor-plan.svg` fix one world: 10.8×6.4m school, 3.2m eaves, 4.8m X-axis roof ridge, 1.25×2.2m doorway, layered raised birch entrance, 1m round upper window and fixed gate/path. The raised portal projects in front of the roof edge so the circular window is not bisected by shingles. Phase A's inconsistent generated perspectives are reference artwork, not surveyed geometry. The dashed hall reference establishes future continuity without modelling an interior.

Pip is one original 0.98m character: warm brown clay face, olive cap, ochre coat, oatmeal scarf, terracotta pack and brown boots. `production/exterior-final.blend` contains the editable geometry, materials, armature, idle and planted walk. Earlier `exterior-source.blend`, `prebatch-source.blend` and `exterior-refined.blend` preserve the iterations. No stock character or school mesh is used.

`build.py` constructs the world and character. `refine.py` replaces disconnected joint segments with continuously weighted clothing, solves the two-bone legs, adds surface normals/fibres and batches compatible geometry. `finish.py` corrects the original texture colour encoding, adds textile surfaces/curls/stitches and preserves full-size source textures. `export.py` applies smooth canopy normals and makes a separate 512px WebP/Draco browser export without reducing the saved source textures. The final optimized GLB is 2,093,956 bytes. Runtime assets enter the build through an explicit allowlist; unused authoring PNGs and source renders remain outside the served build.

The character's planted-walk clip is selected explicitly. Arc-length path sampling converts metres travelled to gait phase. A deterministic stance anchor on the curved path maintains each planted foot in world coordinates; changing scroll direction or jumping never depends on the previous frame's state. Source ankle-target errors are recorded in `foot-contact.json`; browser tests also inspect actual skinned boot vertices. These numerical checks do not establish that the walk is artistically natural.

## Reproduce locally

From this directory, with Node/npm, Blender and ffmpeg installed:

```powershell
npm ci
./production/pipeline.ps1 -RebuildAssets -ProbeBake
node production/serve.cjs
```

The rebuild performs original modelling → refinement → surface pass/offline renders → optimized export → Vite build. It is computationally expensive and overwrites this candidate's generated outputs, preserving the staged source iterations. Copy existing review evidence first if it must remain immutable. `pipeline.ps1 -Blender <path>` supports a different installation location. Dependencies are pinned by `package-lock.json`; no global installation is required. External plywood inputs are already cached and their hashes are documented.

With the preview running, a separate shell can refresh matching fallback posters and build them in:

```powershell
node production/posters.cjs
npm run build
node production/proof.cjs
node production/cadence.cjs
node production/report.cjs
```

Browser scripts currently reference the verified local Playwright/Chromium installation and existing axe bundle by absolute path. Adjust those three paths on another machine; Playwright is not a hidden runtime dependency or an npm application dependency. `posters.cjs` also requires ffmpeg. The older `*-fix.cjs`, `prepare.cjs` and `update-browser.cjs` files record one-time construction steps; **do not rerun them as pipeline stages**. The current `main.js`, HTML and CSS are the authoritative standalone browser source.

## Experience and resilience

Establish occupies progress 0–0.22, Notice 0.22–0.42 and Approach 0.42–1. One continuous 3D world and skinned character remain present. The native document scroll drives both camera and distance-based animation. There is no intercepted wheel handler, autoplay video, generated image swap or scroll trap. Reverse progress reconstructs the same position and stance.

Semantic HTML gives direct access to fictional school, learning and visit information. Native anchors, a visible keyboard skip target, focus outlines and a motion control remain usable. Reduced motion presents the static establishing view and removes the long cinematic scroll span. The poster stays visible until model decoding, shader compilation and first rendering finish. Model-load failure and graphics-context loss restore the still and leave school information accessible. Context restoration currently requires a reload; it is not silently claimed as implemented. A browser without WebGL2 receives the static alternative.

Rendering is event-driven while walking, continuous only for the initial idle when visible, and static for reduced motion. DPR is capped at 1.5. Assets use local Draco decoding, embedded WebP textures and shared materials. The local production server serves gzip and ETags; it binds only to 127.0.0.1. The useful poster and HTML precede 3D readiness.

## Approach comparison and artistic decision

| Approach | What was established | Tradeoff / decision |
| --- | --- | --- |
| Real-time 3D | Actual Blender source, one rig, GLB, reversible camera and walk, responsive browser integration | Selected for the candidate because it proves continuity and arbitrary progress; currently does not reproduce the approved sculpt/material craft. |
| Pre-rendered | Actual multi-angle Cycles stills, GPU pipeline and a small animation smoke test | Better light integration is possible, but the same model fidelity problem remains. A full sequence/seek pipeline was not built; bandwidth and mobile seeking are unverified. |
| Layered 2.5D | Considered against the six-beat camera path | Approved stills do not provide hidden geometry or a consistent walking character; would restrict viewpoint and risk becoming an image slideshow. Not implemented. |
| Hybrid | Considered using a rendered environment with the live rig | Could reduce background rendering cost, but demands matched lighting/occlusion and camera projections. Not verified or substituted without disclosure. |

Production iterations addressed roof/window intersection, skinning gaps, a twisted knee solve, wrong clip selection, incorrect root rotation, foot drift, mobile framing, over-dark texture encoding and browser lighting. The revision directories retain previous visual evidence. Poly Haven supplied correctly licensed scanned plywood, and original texture/geometry work improved the remaining surfaces. A read-only Runway capability check reported no enabled mesh generation models; no generation request, paid credit or purchase was made.

**Recommendation: PIVOT the art-production method; NO-GO for Phase C now.** Preserve this technical continuity and loading foundation. First bring one character close-up and the exterior establishing shot to the approved material/sculpt standard, with a specialist-authored sculpt/garment/foliage pass or a convincingly demonstrated alternate production method. A pre-rendered sequence alone cannot repair weak underlying art. The current procedural assets are not evidence that the production target is impossible in Blender; they demonstrate that this implementation has not reached it.

Visible remaining gaps: rounded canopy masses and sparse repetitive planting; overly regular path and clean architecture; simplified face, mitt-like hands, cap, scarf, garment folds and boots; weak fibre silhouettes at browser scale; less nuanced morning light and atmosphere; some oversized garment deformation during the stylized gait. The school remains smaller against the surrounding plinth than the rich concept framing. Device Georgia/Arial and a basic two-line wordmark provide readable content but do not prove the intended premium typographic identity. No claim of artistic acceptance is made for navigation or lower information sections.

Technical limits: one available Chromium build and laptop; CSS mobile viewports at DPR 1, not physical phones; no cross-browser/assistive-technology manual audit; only sampled stance/contact checks, not an exhaustive collision solver; dynamic shadows rather than baked scene lighting; significant browser triangle count despite 44 render calls; no public-network/device-farm metrics; no automatic WebGL context restoration. Vite reports a >500kB uncompressed application chunk and bundles decoder variants which are not all requested. Initial transferred resources are measured separately from build-folder size. No 60fps guarantee is made.

## Preserved scope / approval gate

Worktree: `C:\Users\Aniket\.codex\worktrees\day-eyes\ashwove-websites`. Branch: `codex/day-eyes-phase-a`. Base commit: `b3df22897b585b26f4330c3c7e55edf9dce5d639`. Phase A and Phase B source are new/untracked. Browser evidence is ignored by the root's existing `**/evidence/` rule but is preserved locally, mirrored and hashed in the inventory; no ignore override was introduced. No commit, stage, push or deployment was performed. See `PRESERVATION.json` for the observed status and exact source comparisons, and `CHANGED-FILES.txt` for each file's untracked/ignored distinction.

The delivery is mirrored from the writable staging directory `Project/evidence/day-eyes-phase-b/app`, which serves the preview. Excluding dependencies/build caches/backups, the mirrored bytes are verified against the worktree. The original repository's pre-existing Little Rill changes and every Phase A review file were preserved. No Little Rill, SIDE A, Revenue-HQ or research source was edited.

Stop at Gate B. Entrance hall, classrooms, other school environments, Levels 4/5 and public deployment remain outside this implementation. Founder inspection of this actual candidate must precede any Phase C work.
