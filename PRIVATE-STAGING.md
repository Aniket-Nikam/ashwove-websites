# Private staging preparation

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
