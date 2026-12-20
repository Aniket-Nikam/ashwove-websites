# Afterlight / The model apartment

Private Ashwove prototype, separate from the earlier Study 01 and the studio site. One fold, two placements. Scroll the page or select Reading or Dining. The masthead returns to the model. The light follows scroll unless the visitor overrides it. Specifications opens finish, placement, light, stills, close inspection and a downloadable local brief. No accounts, forms, pricing or analytics.

## Reproduce locally

Use the lockfile one directory up, Node 24 and npm. From prototypes/afterlight run npm ci if modules are missing. Then change into apartment.

```sh
node ../node_modules/vite/bin/vite.js --host 127.0.0.1
node ../node_modules/vite/bin/vite.js build
node ../node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4192 --strictPort
```

Use the development command or the build and preview pair. The [local preview](http://127.0.0.1:4192/) requires the server. [Reading example](http://127.0.0.1:4192/?room=reading&light=dusk&finish=bronze). The local brief stores explicit time, placement and finish. Camera progress stays with the page and is omitted from saved links.

## Source and rebuild

- model.js constructs the editable room in metres, including the shaped metal leaves, rolled edges, collar, curved page block, seat piping, linen, lathed glassware and the two attachment positions. Meshes sharing a material are combined in local coordinates once. Modelling is procedural JavaScript. No external GLB or Blender dependency.
- scene.js owns camera poses, environment, shadow maps, window shader and light. Distinct position, radius, lens and gaze curves keep the lamp separate from the camera as it passes the table. The key moments are 0% model, 21% entry, 42% room, 57–60% task surface, 71% lateral view and 100% seam. Time, location and finish stay independent. The product is suspended in one of two alternative installations.
- main.js uses native scroll and a single demand-driven animation loop. Reduced motion and stills use four direct views. Still frames use the same camera and scene. Eight choices × four angles × two aspect ratios. Three.js loads separately while the poster is available. This is an interactive illustration. The wall streak and glass rings are artistic shader approximations, without photometric significance.
- tools/textures.mjs is the seeded source for wood, parquet, cloth and plaster. Run **node tools/textures.mjs** only when revising them. Run **node tools/plates.mjs** after appearance changes, then rebuild. Chrome must be installed. The capture tools import the existing launch helper from ../tools/browser.mjs. They run private loopback servers themselves.
- After build, **node tools/verify.mjs** checks selection, repeat visits, scroll and failure cases. **node tools/verify.mjs --video** requires Playwright video support and FFmpeg. **node tools/look.mjs 1440-0-42 390-1-71** samples the dev version at width, placement (0 dining, 1 reading) and scroll percentage. The ignored evidence directory holds the local captures.

## Design evidence

Review the local Ashwove-Design-Research/Afterlight-Directions stills 02 and 01 alongside evidence/view-1440-0.png and evidence/view-1440-71.png. At the entrance, the red chair and its book and the plate are spatial destinations. The cutaway retains a shared window and wall return. The interior preserves the contrast between warm light and a blue window. The earlier footer and chapter headline are omitted by request. No generated concept image is used as scene imagery.

| Source from Live-Design-Studies | Principle and implementation | Check |
|---|---|---|
| USM, usm-width to usm-stack | Use the physical geometry to explain a decision. Project placement markers from 3D points on the book and table. | Check leader endpoints after resize, then choose each placement. |
| Bruno Simon, bruno-later to bruno-drive | Maintain recognisable objects through a large scale change. One perspective camera moves inside the same model. | Track the window through entry and reverse the scroll. |
| Bocci, lighting-start and configure-light | Judge the surface receiving light and the metal separately. Use a local spotlight, softer bounce, fixed geometry and a wall projection. | At the task angle check the book or plate, then inspect the shade without resetting finish. |

## Asset register

Original procedural geometry, textures, window shader and all 64 WebP stills created for this study. No downloaded room assets, HDRs or third-party photos. The procedural lighting environment uses [Three.js RoomEnvironment](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/environments/RoomEnvironment.js) via the locked Three.js package under MIT, see public/three-license.txt. [DM Sans](https://github.com/googlefonts/dm-fonts) weights 600 and 900 come from the installed Fontsource package, SIL OFL 1.1 in public/DM.txt. Sharp, Playwright and Vite are existing tooling. Only the apartment subdirectory is in this milestone.
