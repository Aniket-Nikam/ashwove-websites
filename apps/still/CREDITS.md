# STILL

A fictional Ashwove Studio portfolio concept for someone considering a residential architect. Canopy House is an editorial study of how one terrace works at different hours. Visitors can go directly to the services or try an enquiry without completing the tour. The practice, project name and interpretation are fictional. The photographed architecture is not a commission by STILL.

Run `npm ci` and `npm run dev` from apps/still. Use `npm run build` followed by `npm run preview` for a local production check. Static hosting would need SPA fallback to index.html for /residence, /studio and /enquiry. The form only previews a brief in memory.

## Sources and rights

- [Dusk](https://images.unsplash.com/photo-1600585154340-be6161a56a0c) and [daylight](https://images.unsplash.com/photo-1600607688969-a5bfcd646154) from Unsplash, under the [Unsplash License](https://unsplash.com/license). Locally resized, desaturated and encoded as WebP. No endorsement implied.
- Fontsource Manrope and Instrument Serif, SIL Open Font License. License files ship in public.
- GSAP under its [standard license](https://gsap.com/standard-license/). React and Vite under MIT. Versions pinned in package-lock.json.

## Design transfer and verification

Selected through Ashwove-Design-Research/DESIGN-ENGINEERING-INDEX.md. All drawings, layout and motion code are original.

- Halden, original comparison 05 and the Hydrogen mask study in CREATIVE-ENGINEERING. A continuous image surface spans different states. A CSS polygon follows the angle of the tree between two slightly different camera positions. The day image is registered by a small translation and horizontal correction. The edge stays visible so different terrace posts never dissolve through one another. Checked at arrival, partial exposure and full daylight in Chromium. A torn edge would conflict with the building.
- Reva, studio-judgment/reva-desktop-hero.png and TYPOGRAPHY-AND-RHYTHM. Compact controls frame a large, live typographic lockup. Image and type are cued on one opening timeline. The view and display lines change scale independently on phones. Checked at 1440, 1024, 900, 390 and 320 pixels wide. No preloader or warped gallery.
- [CinemaSeatPreview rig](https://github.com/codrops/CinemaSeatPreview/blob/main/js/rig.js) and the GSAP timeline reference in AGENT-SKILLS. Separate the resting framing and the target of attention. Encode those targets as photo-relative points, ease the approach, then centre each material from its coordinates. SVG paths mark the corresponding part of the photograph. Checked timber, glass and steel and reversed the camera. Little Rill's decoded-image gate informed the optional daylight control. No rig code or reference art was copied.

The outdoor room is shown from the garden. Cropping cannot reveal a hidden interior or provide true parallax. A larger sequence, unrelated interior stock, procedural geometry and WebGL would not solve that missing viewpoint. Project descriptions are design interpretations, not specifications for the photographed structure.

## Local test notes

Strict TypeScript and Vite production build. Chromium desktop and emulated viewport checks included 1440×900, 1024×768, 900×900, 844×390, 390×844 and 320×844. Verified native scroll, reverse wheel, reduced motion, keyboard entry, deep links, rapid navigation, history restoration, failed images, form validation and editing a preview. One 1440×900 localhost sample transferred about 2.41 MB of resources with first contentful paint at 384 ms. This is a local measurement. Physical phones, network throttling and cross-browser timing remain unverified.
