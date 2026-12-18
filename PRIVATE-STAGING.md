# Private staging preparation

## Hosted portfolio repair · 18 December 2026

This section supersedes the historical versions and browser results below. Keep every project private. Use the original reviewer credentials only at the studio for integrated tests. A standalone URL still requires its own browser login.

| Private Worker | Current version |
| --- | --- |
| [Ashwove](https://ashwove-contact-staging.ashwovestudio.workers.dev/) | ebf5ea62-4ac6-4dc9-b4cb-b1d8e5dfd6ad |
| [FREQUENCY](https://ashwove-frequency-staging.ashwovestudio.workers.dev/) | 1ef7335d-e526-477c-bd67-aff4a444dfde |
| [VELLUM](https://ashwove-vellum-staging.ashwovestudio.workers.dev/) | 6f3097e1-a8e2-4ed0-b5be-526a06d6443d |
| [Little Rill](https://ashwove-rill-staging.ashwovestudio.workers.dev/) | 73e13d22-0b35-4585-838a-bdac1e788d4b |

**Failure and correction.** Studio-only Basic authentication left all three cross-origin frames at HTTP 401. The project scripts never ran, so the viewer had no trusted ash-ready message. A browser configured to answer every origin's challenge masked the defect. Private builds now start each frame on a Basic-protected same-origin document. It POSTs a project-bound HMAC proof valid for 30 seconds to that project's Worker. The Worker verifies the studio origin and proof, sets a secure HttpOnly partitioned 30-minute host cookie, and redirects to the original project. Reopen the preview to renew. No password or proof goes in a URL. Keep the existing viewer origin and window checks, 8.5-second timer, Retry and direct link. The studio and connector never accept project sessions.

Little Rill's adapter allowlists omitted active theme scripts, styles and uploaded artwork. The baseline reproduced missing files and browser MIME refusals, though the garden animation could still signal ready. That signal alone does not prove full rendering. The private package now obtains a fixed set of public-facing assets directly from native WordPress on loopback 8091 and serves them through the authenticated school Worker. Rebuild after theme or media changes. PHP documents and sample requests still require the existing relay. Use it for supervised QA only while Docker, both adapters and the connector are running. No production uptime guarantee.

**Hydrogen check.** Set ASHWOVE_STAGING_SECRETS to the existing private JSON path, then run node edge/check-private-previews.mjs. Set CHROME to the Chromium executable if the local browser path differs. Each project starts in a fresh context. The script checks anonymous denial, live art, two entries and two returns at desktop and mobile sizes. Also check a real device with normal cookie protections. A direct link never counts as an embedded success.

The interaction studies referenced by DESIGN-ENGINEERING-INDEX.md informed only the sequence of captures. Preserve the original project artwork and choreography. Local evidence under ignored review/ includes cold.json (three original 401s), baseline.json (native and hosted files), transitions1.json (1440 and 390 twice), widths.json (768 and 320 once, including loading and leaving), school1.json (six routes, tabs and sample form), and retry-proof.json (anonymous denials, reduced-motion retry and 41 SHA-256 matches). Chromium observed all 18 round trips with ash-ready, live open state and return to the selected hash. No normal fallback, HTTP error or uncaught JS error in these runs. Two background loads were canceled during navigation, one emoji script and one discovery image. Both passed the standalone checks. No physical-device or Safari/Firefox verification.

For rollback use the studio's separate Wrangler profile and the matching private config with wrangler rollback VERSION --config CONFIG. Restore studio first, then the three project versions listed immediately below under the earlier checkpoint. Check anonymous denial again. Rollback restores the known preview defects. Do not change DNS, secrets or Durable Object data.


## Earlier three-site staging checkpoint

The protected studio now points to ashwove-frequency-staging, ashwove-vellum-staging and ashwove-rill-staging on ashwovestudio.workers.dev. All use the same private reviewer login. FREQUENCY and VELLUM are static Workers. The current school preview preserves native WordPress through a temporary outbound WebSocket relay, not a static export. It depends on the founder's computer, Docker and the connector remaining online.

Two free trycloudflare tunnel addresses failed public DNS resolution. Those tunnel processes were stopped. The replacement relay uses a separate SQLite-backed SchoolBridge Durable Object and an origin secret in addition to reviewer authentication. Only the connector may attach its WebSocket. The local protected proxy allows the six demo routes and required assets plus the preset-only /sample-visit endpoint. It never forwards WordPress admin/login, cookies or credentials. A disconnected origin returns an error, never a synthetic success.

Start the existing populated ash-little-rill-db-1 and ash-little-rill-wordpress-1 containers with Docker Desktop running. Start the local demo adapters with node server.mjs --adapters-only if those ports are free. Set ASHWOVE_STAGING_SECRETS to the private staging-secrets.json path, then run node staging-rill-origin.mjs and node staging-rill-connector.mjs as separate local processes. Both bind/connect only the specified preview services. Stop the connector to suspend school staging while retaining password protection. These are temporary QA processes with no automatic startup guarantee.

For a reproducible private build set the same private environment variable and run node edge/package-private.mjs. It writes four configs in a new ignored candidate directory without deploying. The school config needs SCHOOL / SchoolBridge and migration school-v1. Keep studio Inbox data and its migration separate. Supply only STAGING_AUTH to static demos and STAGING_AUTH plus RILL_ORIGIN_KEY to the school. Gmail secrets belong only to the studio Worker.

Deployment versions observed

- FREQUENCY 55d27539-f4e5-462b-8a1f-0f441e4509a1.
- VELLUM 6d62303e-949d-4854-b656-6219709385d3.
- School relay 93eb1ce7-7f8b-41e7-b445-69c63a57c852.
- Studio with three origins 1eb87459-2011-4599-886e-869d9188bd8e.

Authenticated smoke checks reached all three homepages, anonymous requests were denied, FREQUENCY returned a precise 206 range, and school admin/login returned 404. Chromium checked all fourteen direct demo paths and desktop entry/return for each project, actual playback, swatches and school synthetic replay. Desktop stills are in ignored review/portfolio. Mobile FREQUENCY passed once, but a hidden VELLUM navigation link caused a test timeout and a subsequent mobile entry timed out. Complete mobile verification remains outstanding. No full cross-browser or production readiness claim.

Sixteen unit tests passed, TypeScript passed and npm audit returned zero known advisories after adding the connector's ws dependency. InfinityFree is now being evaluated as the possible native WordPress host. See INFINITYFREE-TEST.md for its independent pending status. No migration is selected until that host passes live privacy and portfolio checks. See GMAIL-PRODUCTION-REQUIREMENTS.md for the unresolved production consent dependency.

## Deployed verification · 18 December 2026

This update supersedes the preparation status below. Founder approved limited CLI access and password-protected deployment. Separate CLI session verified as ashwovestudio@gmail.com, using account:read, user:read, workers:write, workers_scripts:write and standard offline refresh access. No DNS, route, zone or billing scope was granted.

Private Contact Us staging is https://ashwove-contact-staging.ashwovestudio.workers.dev. The password and username are in the user-restricted staging-access.txt alongside the private Gmail config. Never copy credentials into source, URLs or chat. The only deployed application is this studio form test. Portfolio destinations are unconfigured example.invalid URLs. It is not a complete portfolio deployment.

Verified anonymous root, image, JavaScript and POST /api/enquiry return 401 without site content. Authenticated root returned 200 and noindex. HTTPS validated through normal clients. Observability disabled, preview_urls false, no DNS changes, no paid plan activated. Secrets uploaded with the first protected Worker version. Private SQLite Durable Object enabled within Free.

Hosted Chromium form at 390×844 verified required validation, Discovery Brand and Systems, Starter $599, optional Care $59/month, review and retry after a deliberately dropped acknowledgement. Actual business Inbox message matched reference 46c30393-1660-47fa-a8ee-1826d8838ff7. Storage inspection showed one sent enquiry and Gmail send status 200. Initial 503 exposed the missing fetch_redirect_error compatibility flag for redirect:error. Added that flag to all generated configs and retested successfully. Temporary authenticated diagnostics were removed after confirmation. Fourteen tests passed.

The Google app remains in Testing. Production publishing and all earlier commercial, WordPress hosting and final public-release gates remain outstanding. ₹0 expenditure. Password authentication is enforced before the entire asset set. Anyone given the password can access staging, so share it only with approved reviewers.

To suspend staging without touching DNS, use the separate Ashwove CLI session and deploy this same config with workers_dev false, or disable its workers.dev route in the dashboard. Preserve the existing Inbox binding and migrations. The earlier Worker revision before diagnostics removal is not the preferred rollback target. Retain the final version as the known protected checkpoint.

Not deployed. The dedicated Cloudflare account observed in the dashboard belongs to ashwovestudio@gmail.com, account d8e084140c077e5bbca7f795254f9d7f, workers subdomain ashwovestudio.workers.dev. Existing Wrangler credentials belong to another account and must remain intact.

Use a separate XDG_CONFIG_HOME under the private Ashwove directory. Obtain only account:read, user:read, workers:write, workers_scripts:write and offline_access for this dedicated session. No route, zone, DNS or billing scope is needed for the workers.dev staging URL. Check available scope names before requesting consent and verify the account after login. Approval for this exact Cloudflare session is pending following automatic approval review rejection of the earlier broader scope request.

Build with the four explicit HTTPS origins as described in LOCAL-GMAIL.md and the launch report. For the studio staging config use a separate name ashwove-contact-staging and set account_id to the verified account above. Change main to edge/private-staging.mjs using the correct relative path from the generated config. Set assets.run_worker_first to true for every request, retain assets.binding ASSETS, keep the SQLite Inbox binding and migration, and set preview_urls false. Initially retain workers_dev false and no routes. Disable observability request logging for this test. Never enable a separate static assets URL or publish the same assets as another unprotected Worker.

Generate a random password of at least 32 bytes in the private directory. Set STAGING_AUTH as the secret literal Basic followed by a space and base64 of founder:password. Combine it with the existing private Gmail credentials in a NEW staging secrets file, never in source or VITE variables. Upload the Worker and secrets together before attaching the staging workers.dev URL. The wrapper denies every path before assets or Contact Us when credentials are absent, incomplete or wrong. It sets no-store and noindex for protected responses. Browser Basic authorization accompanies same-origin form requests.

Before using any real data, verify anonymous root, assets and POST /api/enquiry return 401 with no site content. Then authenticate, submit only a fictional brief, inspect actual Gmail Inbox receipt, simulate a dropped acknowledgement, and confirm one stored record. Check HTTPS, 404 and method behavior as deployed. This prepared gate passed local tests covering pages, assets, API and missing secrets. Deployed behavior has not been verified.

Cloudflare Zero Trust Free onboarding currently requires payment details. No card, free-plan activation or overage permission was supplied. Application password protection avoids this dependency while retaining the ₹0 limit.

Google currently disables Publish app and links to incomplete Branding. No public home, privacy or terms URLs have been supplied, and the founder prohibits public release. Production authorization remains unresolved. Do not invent URLs, publish private documents or broaden gmail.send. Existing authorized testing credentials may be used for the restricted staging test, with their testing lifetime disclosed. Resolve production requirements and any applicable personal-use exception through the official Google console before claiming sustained readiness.

Rollback by detaching staging workers.dev and retaining the previous Worker version and private record. Never purge the Inbox or revoke the existing working local credentials as part of presentation rollback.

Final protected Cloudflare version: 766e93db-98e9-4e2f-b4b5-916f7263d9f7. Generated deployment config remains locally in candidate/1797532809384/staging.jsonc. Final verification confirmed removed diagnostics 404, unknown path 404, API GET 405, wrong origin 403 and malformed brief 422. Repeating the full browser test on this final version returned the same receipt.
