# Night Garden on Vercel

Local migration candidate only. The current Netlify site and its records stay in place. No live form, provider account, DNS or billing change is part of this build.

## Reproduce

Use Node 24, npm ci and the original Night Garden release inputs described in edge/package.mjs. The approved static portfolio bundle defaults to candidate/1797610513392 and can be selected with ASHWOVE_PROJECT_BUNDLE. Burger Theory comes from the sibling BurgerTheory/apps/burger-theory checkout at 9ab75bc (or BURGER_DIR) with its own locked dependencies installed. Keep the artwork credits, CC BY-SA adaptations, Three.js and font licences. Sonora remains an unlinked work in progress. A fresh Git clone alone does not include those local assets.

Run npm run package:vercel. Use only the printed candidate/<timestamp>/vercel directory as the Vercel project root. It contains public assets, two bundled Node functions, a runtime manifest and vercel.json. The default origin https://ashwove.example is strictly for local checks. Run node hosting/preview.mjs <bundle> for a loopback preview on port 4391. Delivery returns 503 locally so the form keeps the brief. The school visit uses fake presets. Use fictional details.

Run npm run check, npm test, then node hosting/check.mjs <bundle> for intercepted HTTPS checks or add --local while the preview runs. Set CHROME to a Chromium executable if needed. Screenshots go to review/. Run node hosting/bench.mjs <bundle> for a 390 × 844, DPR 3 Chromium scroll trace.

## Evidence and design decision

The founder's screenshot raised a question about the purpose of the early questionnaire. Can a visitor see how a redesign would help their customers? The hero flower settles over an eight-petal window. Three service buttons change its imagery, the explanation and the destination together. This replaces the earlier stems and hover underline. Site structure lands on the school visit journey. Visual design leads to the salon mirror. Development leads to the working cassette player. The brief retains optional preservation controls. The original Camsunder lower-page comparison (archive 04) separates a generic FAQ and booking panel. The house and tower sequence in the engineering index (Six Films, tower frames 477–492) informed the change of destination before motion finishes. A keyed image pair swaps immediately on selection. No camera simulation is needed. Check the switch and service captures for a stable control position, visible focus, a clear project change and the return to Little Rill.

The engineering index's 14islands study in CREATIVE-ENGINEERING.md recommends a usable DOM baseline. The existing Garden and Viewer supply that baseline and the reversible portfolio handoff. The mobile hero scrolls with the document. CSS adds a short optional drift, avoiding a fixed texture and per-frame inherited style updates across the entire fern. The same fern veins share paths. No new WebGL effect is needed. Two 100-step forward and reverse runs measured 381–391 ms versus 49–74 ms of Chromium style recalculation. The garden fell from 1,234 descendants to 322. These measurements do not predict hardware frame rates.

Review entry, mid, services, project, diner and reverse captures at widths 1440, 900, 390 and 320. The smallest viewport requests reduced motion. Check keyboard activation, the Burger Theory bag and return link, and Escape from the other demos. The initial return control covered the mobile dish rail and was moved above the food. The phone flower edge was unclipped. Physical S25 performance remains unverified.

## Before any authorized cutover

- Confirm the correct commercial team for ashwovestudio@gmail.com and obtain explicit approval for cost and publication. Keep deployment protection on during verification. Rebuild with ASHWOVE_SITE set to the exact trusted HTTPS origin without a trailing slash. Match the function setting to that same origin. Rebuild again if it changes.
- Configure server-only CLIENT_ID, CLIENT_SECRET and REFRESH_TOKEN for the studio Gmail account with gmail.send scope only. Use a dedicated Upstash Redis database with UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN and a random HASH_KEY of at least 32 bytes. Never expose these through VITE variables. Confirm provider terms, retention and privacy disclosures before enabling real submissions.
- The function checks the origin, provider IP header, body size, schema, honeypot and rate limits. Redis holds counters, request IDs, keyed hashes and receipt state for up to 24 hours. Gmail receives the brief. A lost Gmail acknowledgement leaves a pending marker. Check the inbox before retrying after expiry. The Gmail API acceptance response does not establish inbox delivery.
- Verify actual Vercel routing, headers, frame isolation, rate limiting, Gmail delivery and retry with approved test data. Check all project deep links, school simulation and a physical phone. Keep Netlify as rollback and preserve old submissions. A netlify.app hostname cannot be transferred as a custom domain. Plan links or a redirect separately after approval.

### Burger Theory artwork

Following the engineering index's DOM baseline, the studio now reuses the demo header's mark.svg, Shrikhand lettering, blue background and checkerboard trim in an oval sign. The adapted food render and its caption were removed together from the studio. Original credits stay in the demo. The diner captures at 1440, 900, 390 and 320 show the wordmark and mascot together. The browser check decodes the logo, checks the font, opens the menu, adds an item and returns to the studio.
