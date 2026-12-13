# SIDE A listening room

Run `node server.cjs` here, or `npm run start:side-a` from the repository root. Open http://127.0.0.1:8096/. Stop another server first if that port is occupied.

The opening composition uses a close-up vinyl record and cobalt typography. Source is editable HTML/CSS/JavaScript in `public/`; `listening-edition.css` owns the current hero, four-sleeve shelf, ticket gathering layout and motion. No bundler or database is required.

## Music

The default selection is **Aria** from Bach's Goldberg Variations, performed by **Kimiko Ishizaka**, recorded in 2012. This human performance is CC0, with a public-domain composition. Its unmodified Ogg recording is hosted locally; the source URL, licence, SHA-256 and performer evidence are in `docs/aria-provenance.json`. No AI-generated audio is used.

Green Day — Basket Case, Avicii — Wake Me Up, and Bruno Mars — Treasure remain available through official Spotify embeds. Their recordings are not copied or hosted. Spotify controls preview length, prompts, regional/account restrictions and volume; those tracks cannot receive custom volume fades through the iframe API.

Native Aria playback has a fade-in and fades out before changing to a provider track. Pause cancels a pending change. Actual media/Spotify events govern the turntable rotation and play state. The decorative interactive tonearm remains removed. The photographed stylus in the hero is part of the artwork, not a synchronized playback control.

## Interaction

All four sleeves, including the selected one, have gentle movement. Selection updates the record immediately and scrolls to the player. Arrow keys, Home and End work on the shelf. Reduced motion leaves artwork still and scrolls instantly.

Three staggered, perforated ticket cards respond to entrance, hover and keyboard focus. Their arrows prefill and reveal the existing sample form. The form's ticket preview animates on changes and its confirmation stays in place. Only the two sample preferences are stored in localStorage; no message, personal information, booking or payment is transmitted.

Music and artwork credits are accessible from the footer, instead of a loose caption below the player. Original artwork prompts, verified commercial-release metadata, performer credit and licence records are in `docs/`. Font licences are beside the fonts. Aria's cobalt sleeve is SIDE A artwork, not the performer's original release cover.

See `REFINEMENT-REVIEW.md` for checks, evidence and remaining limitations. No public deployment is configured or authorized.

Playback and responsive audit fixes, verified cases and limitations: `AUDIT-FIX-REVIEW.md`. The optional browser race regression test runs with `npm run test:browser`; see `tests/README.md` for development-tool setup.
