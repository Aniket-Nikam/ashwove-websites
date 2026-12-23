# Afterlight / The reading copy

An independent local lighting prototype for Ashwove Studio. Use a wheel, touch, Page Down or the Index. At the end select the printed enquiry on the right page. The form produces a private text file. This fictional studio has no pricing, enquiry backend, analytics or external integrations.

## Running the edition

Use Node 24. Install the parent lockfile with npm ci in prototypes/afterlight on a fresh checkout. From this apartment folder run the following.

```powershell
node ../node_modules/vite/bin/vite.js build
node ../node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4197 --strictPort
```

The Vite public directory is edition. The older public folder, model.js, scene.js and earlier test tools belong to the first model study and are excluded from the build. The previous site can be inspected at commit 3e79358. The separate Study 01 site one directory up has a different entry point.

## Art direction and source

What will I actually see when I sit down under this pendant? A diner sees the table first. Someone drawing up a lighting brief needs to know both what the shade contains and what lies underneath it. The idea becomes visible when the camera turns, showing a small pool on the open page and both lamps in the same view. The two surfaces reappear in the book text.

The source evidence is in Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md and Afterlight-Design-Review/REFERENCES.md in the shared workspace. The prior research on Marset Discocó suggested examining the silhouette, illuminated interior and receiving surface separately. Compare frames 96, 201 and 168. The prior Record Shelf comparison called for useful changes of scale. Frames 234, 266, 335 and 360 move from two lights to the actual studio brief. Afterlight-Directions/01-supper.png informed colour and side lighting. The clipping and control clutter of the earlier study informed the uninterrupted route and removal of the lower control strip.

The main room is rendered offline in Blender Cycles. The visitor chooses camera position along the route, without free orbit. Atelier sources generate original geometry and shaders. edition.py adds citrus pulp, leaves, hems and angled reflection lights. The warm wall accent is art directed, without a photometric claim. The book uses real Three.js page meshes. Each source camera exports a projection relative to the book. The browser transforms those same curved leaves, prints the drawing and type at device resolution and calculates the enquiry hit area from the mesh. The page rotates and bends independently on opening and closing. The earlier lamp relocation, finish switch and time slider were omitted to preserve a single continuous installation. Review the comparison shots and limitations in VERIFICATION.md.

## Reproducing the frame packs

Use Blender 5.3 with OptiX and free working space. Blender runs in its own background process. Source frames are generated only if absent. Use an empty frames directory when changing the scene. Do not mix earlier imagery with a different set of matrices.

```powershell
New-Item -ItemType Directory -Force frames
blender -b --factory-startup --python-exit-code 1 -P atelier/atelier.py -- 1440 9 ../frames matrices
foreach ($start in 0,90,180,270,360) {
  $end = [Math]::Min(360,$start+89)
  blender -b --factory-startup --python-exit-code 1 -P atelier/atelier.py -- 1440 9 ../frames $start $end
}
node tools/bind.mjs --force
node ../node_modules/vite/bin/vite.js build
node tools/walk.mjs
```

Each .seq file contains thirteen 32-bit little-endian offsets followed by twelve individual WebP frames. The last offset is file length. The reader loads the current and adjacent group in the scroll direction, retaining a bounded set of decoded images. Still mode uses eleven single-file stops. The book module loads separately. All imagery, programmatic drawing and copy are local. DM Sans and Bodoni Moda are supplied through Fontsource with their OFL notices. Three.js has its MIT notice under edition.

tools/walk.mjs starts a local preview on port 4298 and records real headless Chrome interactions. Use tools/inspect-edition.mjs 1440,900,0,136,266,335,360 for stills. tools/film.mjs uses port 4299 and writes the clean source frames including live print to frames/film for separate encoding. The clean film has no browser controls or simulated application actions.
