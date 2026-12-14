# The open room

Isolated cinematic proof for STILL. The existing site at f455c358756497bb67beb8523c1eb205774ea4ed stays intact. The founder rejected that site's Level 3 classification on 14 December 2026 because the experience remained “image reframing, scroll-linked zooming, lighting selection, hotspots and changing text”. This decision concerns STILL. It does not evaluate this new proof.

## Preview

Run `npm ci` in apps/still. From that directory run `npx vite film --host 127.0.0.1 --port 8136`. The study is a separate Vite root. Build it with `npx vite build film`. Serve the generated film/dist at the origin root. No publication is required. The parent site's build and routes are unchanged.

One shot, 384 rendered camera views at 24 fps, 1344 × 756. Scroll or drag in either direction. Play follows the same path for 16 seconds. Wheel or touch input interrupts playback. Reduced motion offers five key views.

## Production and rights

- [Barcelona Pavilion](https://github.com/mmp/pbrt-v4-scenes/tree/30cf4a0346ae5a80a2d7a530a3ef7d0fa4f70572/barcelona-pavilion), model by Hamza Cheggour. [PBRT credit](https://pbrt.org/scenes-v3) and [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). This is a study after the exhibition pavilion by Ludwig Mies van der Rohe and Lilly Reich. The setting and furniture positions are imagined. No residential commission is implied.
- [Forest Slope](https://polyhaven.com/a/forest_slope) by Andreas Mischok, [CC0](https://polyhaven.com/license). The forest is an environment map and has no independent parallax. The building, pool, glazing, stone and furniture are mesh geometry.
- Changes include removing scene dressing and landscape instances, bringing the chairs into the room, rebuilding materials and UVs, adding daylight and concealed lighting, and rendering an original camera move. Font licenses in ../public. No generated images or paid assets.
- For an offline rerender, use a fresh directory containing geometry.pbrt, geometry/ and textures/ from the linked PBRT folder, and the 2K HDR environment as forest.hdr. With FFmpeg on PATH, use Blender 5.3 and an OptiX device. From the fresh directory run `blender -b --factory-startup --python-exit-code 1 -P /path/to/render.py`. The script streams frames through current.jpg to public/court.mp4. Put that film in this project's film/public and run `node index.mjs` from film/ to rebuild the index and poster. The web client does not need Blender.

## Research applied

The Hydrogen Level 3 blueprint and DESIGN-ENGINEERING-INDEX point to three specific techniques.

1. [CinemaSeatPreview rig](https://github.com/codrops/CinemaSeatPreview/blob/main/js/rig.js) separates the eye path and gaze. The auditorium overview and F10 captures show the viewpoint change. A cubic B-spline here carries eye height, bearing, pitch and focal length separately. The camera can keep the door aligned while travelling diagonally, then turn toward the chairs. The locator shares the same spline.
2. The audio-f01 pose evaluator and its forward/reverse recording bind content to the current shot. The displayed frame selects the text and position. The doors pass the camera before the reveal of the onyx wall. No wheel capture, interpolation of unrelated pictures or fabricated 3D controls.
3. The OPTIKKA notes and Day Eyes recovery player retain complete frames and bound decoded memory. One indexed H.264 file replaces a directory of stills. An 18-frame WebCodecs window covers the previous, current and next groups. The canvas retains the last complete image during seeks. A native video seek path covers browsers without WebCodecs. Initial full-file download and the fixed camera path are trade-offs.

The old pair of stills lacked occluded surfaces. No verified, reusable continuous stock shot of that house was available. The one alternative pursued was a licensed scene rendered offline. The result tests the threshold and the interior turn, not a finished residential website.
