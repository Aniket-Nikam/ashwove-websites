# Vellum

A fictional nail and beauty atelier by Ashwove Studio. The appointment form is a browser-only demonstration. Use fictional details. No booking provider, analytics, external assets or contact endpoint is configured.

## Local development

From this directory with Node 24, run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 5190`. The app runs at http://127.0.0.1:5190/. Run `npm run build` for strict TypeScript checks and a production bundle, then `npm run preview` to serve that bundle locally. The five browser routes use a history fallback to index.html. The project has its own lockfile.

## Interaction

- The mirror, bottle and sample strip introduce three looks. The bottle shelf opens individual shades.
- The Colour Atelier fan accepts clicks, touch, sliding across the tips, Tab, Enter, Space and left/right arrows. The selected name remains in a live region. CSS and GSAP respect reduced motion. Navigation uses ordinary links with optional native view transitions.
- Only numeric shade, finish, shape and service indexes travel in links. The consultation draft stays in React memory across internal navigation. Start over or reload to clear the demo contact fields. The preview makes no reservation. Gel removal adds 20 minutes and $15 to eligible nail treatments. Brow services exclude nail preferences and removal. Bare manicures omit lacquer. Pedicures omit shape.
- The fictional seven-day schedule and time windows are defined in src/hours.ts. They describe preferences only. Prices and durations are examples. Colours on screen are approximate.

## Assets

Manrope is self-hosted via Fontsource. Its OFL notice is in public/Manrope-LICENSE.txt. The bottle, chrome effects, mark and fan are original SVG and CSS artwork. The photographs are illustrative stock, with no implied endorsement or claim that the depicted people or premises are Vellum clients or staff.

[Pexels licence](https://www.pexels.com/license/) and source photos by ID

- [13020889](https://www.pexels.com/photo/13020889/)
- [13068360](https://www.pexels.com/photo/13068360/)
- [15491629](https://www.pexels.com/photo/15491629/)
- [17056221 · Pedicure](https://www.pexels.com/photo/close-up-of-a-person-getting-pedicure-done-17056221/)
- [35013068](https://www.pexels.com/photo/35013068/)
- [6135696](https://www.pexels.com/photo/6135696/)
- [6663446](https://www.pexels.com/photo/6663446/)
- [6663462](https://www.pexels.com/photo/6663462/)
