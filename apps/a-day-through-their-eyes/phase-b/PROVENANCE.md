# Asset and dependency provenance

No expenditure, purchase, paid generation or public publication was made.

| Asset | Source / authorship | Terms / evidence |
| --- | --- | --- |
| Pip model, rig, walk/idle, school and garden geometry | Original Blender Python work in this project | Editable `.blend` files and construction scripts retained. No downloaded mesh. Not declared CC0. |
| Cloth, clay, ground, foliage and normal textures | Original seeded NumPy/Python routines | Full-size source PNGs in `production/surfaces`; earlier authoring textures retained in `public/assets` but excluded from web build. |
| Plywood diffuse and OpenGL normal maps | [Poly Haven Plywood](https://polyhaven.com/a/plywood) | [Poly Haven licensing](https://polyhaven.com/license) identifies assets as CC0. Source API metadata retained in `production/polyhaven-plywood.json`. Original 1k JPGs match the metadata's MD5 hashes. Modified/resized copies are embedded in the GLB. Powered by Poly Haven. |
| Three.js 0.187.0 | npm dependency | MIT notice copied verbatim into `production/THREE-LICENSE.txt` and decoder directory. Version pinned by lockfile. |
| Vite 8.4.2 / bundled dependencies | npm build tooling | Package's full license/third-party notices retained in `production/VITE-LICENSE.md`; exact tree in lockfile. |
| Draco decoder distributed with Three.js | Local Three.js examples library | Apache-2.0 notice in `public/draco/DRACO-LICENSE.txt`, [upstream license](https://github.com/google/draco/blob/main/LICENSE). No runtime CDN requests. |
| Blender 5.3.1 | Existing founder-installed local executable | Production tool, not bundled with the website. [Blender license](https://www.blender.org/about/license/) distinguishes application licensing from created artwork. |
| Georgia / Arial | Device font stack | No font binaries redistributed. Actual font availability can differ by device. |
| Phase A reference boards | Previously generated with built-in image_gen, approved as artistic targets | Unchanged original references and `../MANIFEST.json` retain original tool paths/hashes. They are explicitly labelled concept artwork, not working 3D output. No reference-board image is used as the live cinematic environment. |
| Browser screenshots, static posters and motion recordings | Captured from this local Three.js implementation | `evidence/final` and matching runtime posters. Offline Cycles renders are labelled separately. |

`production/provenance.json` records original input URLs, expected/observed MD5, SHA256 and file sizes. `FILE-MANIFEST.json` inventories all delivered source and evidence with SHA256. Three/Vite package licenses were read locally; Poly Haven licensing and API metadata were checked before incorporating the two maps. No assumption that an arbitrary free search result is commercially usable was made.

A read-only Runway account/capability check was made as an alternative asset-production investigation. Mesh models were unavailable in the connected account. No generation was submitted and no paid plan was activated. General craft/integration references were FolioRoom and the previously researched Codrops cinematic work; no third-party page assets, source code or branded characters were copied.
