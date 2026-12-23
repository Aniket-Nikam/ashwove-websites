# Afterlight / Reading copy verification

Built the local apartment with Vite 8.4.4 and tested the production output in isolated Chrome. The 527.7 kB Three.js and book chunk triggers Vite’s size warning. Its gzip estimate was 131 kB. The 30 WebP packs total 21,246,956 bytes and are requested as the camera travels. The downloadable HTML embeds all assets upfront and is about 30 MB.

## Interaction checks

tools/walk.mjs checked 1440 × 900, 390 × 844, 1024 × 768, 320 × 844 and 1600 × 900. For each size the projected page action was in bounds and opened the brief. The test filled out the form, checked the downloaded text for the supplied surface, closed and reversed, switched to still mode, and checked Home and End. Separate tests emulated reduced motion, blocked the frame packs and disabled WebGL. The enquiry remained available in each case. Software WebGL is enabled for reproducibility. The no-WebGL case offers an HTML enquiry instead of the turning mesh.

The recorded 16.5 second scroll plus settling at 1440 and emulated 390 delivered all 360 changes from frame zero with a maximum step of one. The 95th percentile interval between changes in the displayed frame number was 62.7 ms desktop and 62.6 ms phone. The test scroll has deliberately varying speed. This measures DOM updates, not physical screen presentations or a guaranteed frame rate. Chrome reported 21,615,087 transferred resource bytes for each full local run. No page exceptions were reported. Real devices, Safari and remote network delivery remain untested.

The first pass revealed a dark margin at the dining pose, a clipped diagram on the reverse leaf and an unreliable End shortcut on emulated mobile. Reframing the photography, moving the section drawing into view and explicit keyboard navigation corrected those cases. The portrait camera uses a moving crop and fades into dark margins so the plate, pendant and page survive the narrow width. It is less immersive than a bespoke tall render. The exterior and table props still show computer-generated surfaces. Studio copy is illustrative. No external form submission or public deployment.

## Local evidence

Under evidence/edition the two browser walkthroughs are Afterlight-1440.mp4 and Afterlight-390.mp4. Afterlight-Film.mp4 is a separate 20 fps clean camera edit of the source sequence, with the same printed book and no browser chrome. The HTML export was opened offline with the browser network disabled and tested at frames 0, 136, 266 and 360 including the enquiry target. Recreate it with node tools/offline.mjs after building and check it with node tools/check-offline.mjs. The generated exports and screenshots are deliberately excluded from Git.
