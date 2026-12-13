# SIDE A runtime and release status

## Current representative milestone

Same Node frontend URL 8096, now also server-renders `/records/` and `/records/aria/` and exposes read-only `/api/records`. No build step. Restart the verified Node service after changing `server.cjs` / `lib/`; public asset files continue to read directly. Current process/revision is in the milestone receipt; historical PID 7820 below has been replaced. Isolated CMS/admin is 8106 (8098 was occupied and left untouched); no admin token in frontend. See `cms/README.md` / `cms/compose.yaml` for contract, guarded bootstrap, separate volumes, configuration and explicit production/recovery gates. Pre-change restore proof is bounded and does not certify a later production deployment. No publication authorized.

## Original runtime audit

7 December 2026: **local only; no public deployment authorized**.

Preview <http://127.0.0.1:8096/#main> is served on the founder's Windows machine by Node PID 7820 at audit, command `node C:/Users/Aniket/Documents/ChatGPT/Project/ashwove-websites/apps/side-a/server.cjs`. Source is `apps/side-a/public`, not the older standalone SIDE A copy. No build directory exists; the running server reads static files directly. HTTP hashes and `Cache-Control: no-cache` were verified. Revision `71ce2ce` is the application baseline; later audit-doc commits do not change its output.

Start from this app with `node server.cjs` after checking 8096 is free; do not spawn a second copy over an occupied port or kill unrelated services. The existing process remains running. Loopback links open only on that machine; no internet preview/share URL is claimed.

Private GitHub repository `Aniket-Nikam/ashwove-websites`; working branch `codex/refine-two-homepages`, default `main`. At audit there were no active hooks, Pages or deployments; workflow `Source checks` validates Node/PHP source only. Pushing review documentation is not publication.

Release gates: founder-approved routes, representative inner pages and CMS/integration scope; truthful fictional forms; provider/artwork rights decision; SEO/noindex/canonical/404 policy; target hosting/domain/HTTPS and explicit founder release authorization. Preserve existing `/credits.html` and anchor journeys. If a new CMS is approved, back up and independently restore its content/media before deployment and selectively release code without reverting newer content. Retain previous source revision and test rollback, including content and playback fallback. Existing browser preferences are local to the browser, not server reservations or backup data.

No real email, booking, analytics or CMS credentials were installed. A public target, external destination and any provider entitlement remain unverified. Do not imply internet service operation from the local preview.
