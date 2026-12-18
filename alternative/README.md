# Netlify candidate

Run from the repository root with the studio's approved assets available. Install with `npm ci` and `npm ci --prefix alternative`. Run `npm test` and `npm run check`.

* `node alternative/build.mjs --probe` packages inert content with the complete access guard and functions.
* `node alternative/build.mjs` packages Night Garden with mandatory reviewer authentication.
* `node alternative/build.mjs --release` prepares an unrestricted build **offline only**. Never deploy it before final release approval.
* `node alternative/portfolios.mjs candidate/<timestamp>` copies the reviewed Pages production bundles and changes the parent origin. Worker endpoints remain disabled in generated configurations. Keep these bundles separate from the comparison Workers.

Use the printed output directory with the full netlify.toml and CLI build. Never upload just the public directory. Inspect both generated mode modules before deployment. Keep nonproduction deploys restricted. Configure ASHWOVE_SITE to the exact HTTPS origin without a trailing slash. Supply FORM_DELIVERY_KEY as a long random server secret. For review, REVIEW_HASH is the SHA-256 hex digest of the complete reviewer Authorization header. FRAME_KEY uses the matching comparison entry derivation in edge/preview-session.mjs. Never place these values in Vite variables, source or logs.

Enable form detection and one native email notification for ashwove-enquiry. The submission-created function must receive Netlify's verified event. An HTTP response from the native intake alone cannot confirm storage. If an acknowledgement is missing, compare the reference in Forms, spam, function events and the inbox before considering a new submission. Keep receipt records across deploys. Clean up old enquiry records, mail and related metadata according to the approved retention schedule.

Check anonymous denial on the homepage, assets, case studies, preview tickets and API before sharing a review link. Check that direct native form POSTs fail. Exercise all three frame entries and returns, then reconcile a synthetic enquiry, retry and notification. On a regression restore the last known guarded deploy and recheck access. If access control is uncertain, restrict the entire project first.
