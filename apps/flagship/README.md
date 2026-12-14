# Ashwove Studio

## Local portfolio

Use Node 24. In this folder run `npm ci`, `npm run build`, `npm test`, then `npm run portfolio`. The loopback adapter serves four separate origins on 127.0.0.1. Use port 5210 for the flagship, 5211 for FREQUENCY, 5212 for VELLUM and 5213 for Little Rill. The isolated Vite preview has no configured live destinations.

- FREQUENCY_DIR points at the complete apps/frequency-audio directory from codex/frequency-audio (8fde639). Defaults to the existing frequency worktree.
- VELLUM_DIST points at the built VELLUM dist directory (codex/vellum b12f9ef). Defaults to the sibling workspace build. Its source uses npm ci and npm run build.
- Little Rill uses the populated 8091 lab with the theme from 48717f0. If stopped, run `docker start ash-little-rill-db-1 ash-little-rill-wordpress-1` after starting Docker Desktop. Do not reseed. The local public proxy keeps original CMS administration on the lab.

## Hosting handoff

Use four dedicated HTTPS origins under the founder’s domain. All projects have root-relative dependencies and two own their root route history. Prefix paths would require app URL, asset and WordPress permalink changes. Assign ASHWOVE_STUDIO, ASHWOVE_FREQUENCY, ASHWOVE_VELLUM and ASHWOVE_LITTLE_RILL as full origins. The local server is exclusively for loopback review.

At the hosting layer, import destinations and decorate from portfolio.mjs. Call `const sites = destinations(process.env)` at startup. Transform each public HTML response once via `decorate(html, id, sites)` before compression and caching. Use the keys studio, frequency, vellum and little-rill. Serve ashwove-nav.js directly from /ashwove-nav.js on the three demos. Keep the same-origin script and its shadow styles compatible with the host’s content policy. Exclude admin pages, AJAX, REST and binary assets from transformation. Never cache personalised or nonce-bearing responses. These are normal cross-origin links. Only the public project slug crosses into a new enquiry.

- Serve flagship dist with HTML fallback for /work/frequency, /work/vellum, /work/little-rill, /enquiry and /privacy. Exclude /api from rewrites.
- Serve FREQUENCY static HTML, scripts, styles and media with byte-range MP3 support. Keep its four music licences, sleeve credits and source links. Preserve player.html and design.html.
- Serve VELLUM dist with history fallback on /colour-atelier, /appointments, /studio and /treatments. Preserve search parameters. Keep its form-action restriction.
- Use a separate WordPress/PHP and database host with migrated approved blocks, theme, menus, uploads, permalink rules, private receipt storage and backups. Configure home/site URLs to the real HTTPS origin. Preserve preset-only visit requests and mail isolation. Keep CMS access private. Recheck admin-ajax, redirects and permissions after migration.
- Before release verify DNS, TLS, caching, licences, browser history, mobile controls and privacy disclosures on the approved origins. No domains, delivery providers or public hosts have been connected.


## Production boundary

The form creates a local text download. No sender or public address is configured. Before release, confirm price wording, business identity, contact, privacy notice and retention with the founder. The unmounted intake.mjs expects an HTTPS origin, a trusted server-derived client key, shared rate limiter and durable queue. Connect these on the server only after approval. Limit request size and time at the edge. Disable body logging. Use fixed recipients and sender, plain text, authenticated queue access, bounded retries and deletion. Test failure, abuse controls, receipt and delivery separately with synthetic data before enabling a POST client. After approval, connect the client adapter in delivery.ts to a separate explicit send action and keep edits and download available on error. A queued response does not establish delivery. Verify the business inbox, provider delivery events and failure handling before changing the local-only copy.

## Source and rights

- Original procedural weave, monogram and lettering composition. Manrope from the research bundle, with the OFL notice in public. Runtime React and React DOM use MIT licences. Keep their bundled notices.
- Little Rill garden from Level-3-Production/flagship/assets/little-rill-hero.webp. Home capture from the repository evidence and school day from the 11 December restoration evidence.
- F–01 deck from codex/frequency-audio at 8fde639, plus final room, playing and keys captures. The original project credits its recordings in MUSIC-LICENSES.md. No recordings are copied into the flagship bundle. The live demo serves the original licensed recordings.
- VELLUM mirror from the research bundle and looks and estimate from the multi-treatment evidence. Illustrative portrait from VELLUM, [Pexels 13020889](https://www.pexels.com/photo/13020889/) under the [Pexels licence](https://www.pexels.com/license/). No endorsement implied. All three projects are self-initiated.

## Design evidence

The research index and Garcy opening informed the single central focal point and motion control. The SLSH expanded work and accordion captures informed the change from full artwork to detailed reading and the expandable service scopes. The accepted Halden comparison informed the repeated material motif through studio and brief. Check the crossing, artwork crops, open scopes and tied thread in desktop and phone renders. These are original motion decisions. No reference-site media ships.

Hydrogen studies B and D and material-scene.js informed depth-tested type, scroll projection, shader warm-up and rendering only in view. One WebGL2 mesh and text plane replace the moving host, transmissive lens and product tablets. The ribbed cloth uses procedural lighting, without a refraction pass. Verify reverse scroll and case return against the same canvas and check the static render with WebGL disabled.
