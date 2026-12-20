# AFTERLIGHT / Study 01

A fictional lighting catalogue experiment for Ashwove. The decision is whether the same sculptural pendant suits a reading chair or a walnut dining table in changing light. This private prototype has no enquiry service, tracking, price or installation advice.

## Local review

From this directory with Node 24 and npm, use `npm ci` on a fresh checkout. Run `npm run dev` for editing. For the tested production build run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 4191 --strictPort`. Open [the study](http://127.0.0.1:4191/) or [reading at dusk](http://127.0.0.1:4191/?room=reading&finish=bronze&light=dusk). Stop the foreground server with Ctrl+C. The reviewer machine also has a hidden preview started on port 4191.

Switch light mid-transition. Scroll down and back, or use the fixture action to reach either detail. Compare metal from the same angle. Change the setting and open the brief. Its local link retains three choices, independent of scroll. Use still images for fixed views. Escape dismisses dialogs. The lamp has three individually editable leaves. Their articulation is modelled, not a user-adjustable hinge.

## Rebuild the assets

The source of geometry is [study.py](model/study.py), with a saved editable [Blender file](model/Study01.blend). The script resets the Blender scene, so run it in a separate background process from this directory. Intentional edits to the blend should be saved under a new name before regenerating. Blender owns metre-scale geometry, bevels, UVs, pivots and normals. The browser owns the finished materials and lights. Blender's plain viewport materials are placeholders.

```powershell
New-Item -ItemType Directory -Force evidence
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' -b -t 4 --factory-startup --python-exit-code 1 -P model/study.py
npx --no-install gltf-transform dedup model/raw.glb public/study.glb
node tools/maps.mjs
node tools/plates.mjs proof
node tools/plates.mjs
npm run build
```

Run the following serially with installed Chrome. The camera proof uses Vite on 5188. The other checks serve dist themselves. The walkthrough requires Playwright's FFmpeg helper and ffmpeg on PATH. The raw captures and generated evidence stay local.

```powershell
npm test
node tools/look.mjs
node tools/lab.mjs
node tools/interaction.mjs
node tools/walk.mjs
npx --no-install gltf-transform draco public/study.glb evidence/draco.glb
npx --no-install gltf-transform meshopt public/study.glb evidence/mesh.glb
node tools/codecs.mjs
```

## Evidence and assessment

See [verification](VERIFICATION.md) and [engineering notes and asset register](METHOD.md). Locally open [desktop](evidence/desktop.mp4), [portrait](evidence/portrait.mp4), [failed download](evidence/fallback.mp4), and [matched dusk comparison](evidence/comparison.png). The comparison places a clean WebGL camera reference above the composed browser view. It is a same-renderer comparison, not an independent Cycles render. The left wall and linen are lighter by day and darker by night in the website because the DOM adds a readability gradient. Framing, cable, crescent and diffuser coincide at 1440 × 900.

**Creative assessment.** The strongest moment is the fixed-camera transition from diagonal window light to the crescent above the table. The thin doubled edge reads especially well from the three-quarter view. Dining communicates scale better than reading. The reading chair still has a rigid cushion, the linen looks thick, and the uniform wall projection is more graphic than natural. The metal has directional brushed highlights but lacks the full room in reflection. This is a useful design review prototype. A real catalogue would need measured product data, physical finish references and testing on customers' phones before relying on it for selection.
