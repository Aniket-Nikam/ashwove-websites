# Little Rill runtime and release status

## Current representative milestone

Same populated 8091 instance and canonical theme mount. New `/programmes/` and `/plan-a-visit/` are native WordPress routes, not another build. `scripts/representative-pages.php` adds only missing owned content; never reseeds Home. Current source revision is recorded in `REPRESENTATIVE-REVIEW.md` / the HQ milestone receipt. Pre-change backup and independent restore evidence are in `evidence/representative-pages/2026-12-07/`; later entries need a fresh current-data release snapshot before further rollout. No public deployment or database replacement. The runtime audit below is retained historically; its 71ce2ce source identifier is not the new implementation head.

## Original runtime audit

7 December 2026: **local only; public deployment not authorized**.

Working preview <http://127.0.0.1:8091/> on the founder's Windows machine. It is loopback, not an internet share link. Another device needs a separately authorized preview/tunnel or local setup; no public URL is evidenced.

The populated original Docker project is `ash-little-rill`: containers `ash-little-rill-wordpress-1` and `ash-little-rill-db-1`. Theme files bind to the canonical checkout `C:/Users/Aniket/Documents/ChatGPT/Project/ashwove-websites/apps/little-rill/theme/little-rill`. The private isolation plugin, secrets and named database/media/receipt volumes remain with `Ashwove-Engineering/01-little-rill-kindergarten`. Start/stop the existing project through its existing compose configuration. Do not substitute the repository's fresh-install seed or `down -v`.

README's 8097 instructions describe a separate first installation; nothing listens there in this audit. Never start/reseed that instance to repair an existing preview. The current theme/source revision is `71ce2ce` on `codex/refine-two-homepages`; subsequent audit documentation commits do not change runtime code or the DB.

Before CMS audit, database and wp-content were archived under the original lab's ignored `backups/commercial-audit-2026-12-07/`. Hashes/size only are in `evidence/commercial-audit/2026-12-07/backup-check.json`. Secrets/configuration are not part of the shared archive/report. Existing separate WordPress-lab restore proof dated 4 December is historical; no fresh restore certification is claimed here.

Release blockers: approved inner pages/content/URL plan; form duplicate/rate handling; scoped SEO; current restore on an independent target; role/content and media-rights review; approved domain/HTTPS/hosting and private-demo indexing safeguards. Test selective theme/content release without overwriting newer records. Retain previous theme revision and rehearse presentation rollback with content IDs/media/new synthetic writes preserved. Actual external mail/calendar delivery requires provider/destination/privacy authorization and receipt evidence. Founder authorizes any future publication explicitly.
