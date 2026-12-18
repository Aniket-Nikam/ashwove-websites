# Ashwove lean launch candidate · 18 December 2026

**Decision — hold public release.** Keep Night Garden and the four password-protected sites recoverable. Only the existing approved Google information pages are public. No paid plan, new tunnel, DNS change, WordPress conversion or demo deployment. Reassess a domain and paid infrastructure after about five or six paying customers.

## Recommended route

The proposed flagship is **https://ashwove-studio.ashwovestudio.workers.dev/**. The Cloudflare account returned 10007 for that name, meaning no such Worker currently exists. This is an intended address, neither reserved nor live. The corresponding project names are ashwove-frequency, ashwove-vellum and ashwove-rill under the same account suffix. The school address is an unresolved dependency.

Use the existing Cloudflare account for low-volume demand validation. Its [self-serve terms](https://www.cloudflare.com/terms/) contain no general commercial-use prohibition identified for this enquiry site. Never collect card information on the free site. [Cloudflare cautions](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) that workers.dev is intended for personal or hobby projects and recommends a dedicated route for production. Treat this as a low-volume pilot with no availability commitment. Keep the studio email available as a fallback. [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) includes 100,000 Worker requests per day across the account. [Direct static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) avoid that quota when they bypass script execution. Private gates run on every request. Keep paid upgrades disabled. [Netlify Free](https://www.netlify.com/platform/) explicitly permits commercial use within its credit limit. Moving there would add a second deployment and require new verification of the enquiry service and storage. No material simplification was established.

Run **node edge/package-launch.mjs** from Ashwove-Next for an offline release build. It explicitly disables private viewer routing, configures the four proposed origins, checks public canonicals, social images, the four-page sitemap, private strings and Inbox routing, and leaves workers_dev and preview_urls false. Local candidate **candidate/1797579345872** passed three Wrangler dry runs. The generated WordPress arrival plugin is an integration artifact only. It has not been installed. No cloud school site is in this package. Do not publish the studio with an unresolved destination.

## Hosted measurements

Chromium, normal motion, studio-only credentials, one fresh browser context per site and width, then two immediate repeats. Times below are milliseconds from the actual action click. Ready is the authenticated frame's ash-ready message after critical decoding. Open is the viewer's live interactive state after the handoff. Warm numbers are the mean of two visits. Content, browser cache, authentication challenges and the local connection all influence timing. These are observations on one machine, not visitor performance guarantees.

| Project and width | Cold ready before → after | Cold open before → after | Warm ready before → after | Warm open before → after | Warm resource KiB before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Little Rill 1440 | 2594 → 2414 | 4154 → 3956 | 1896 → 995 | 3430 → 2489 | 4574 → 561 |
| Little Rill 390 | 2604 → 2600 | 4051 → 4034 | 1800 → 1136 | 3244 → 2567 | 4573 → 1737 |
| FREQUENCY 1440 | 2958 → 2689 | 4167 → 3902 | 3092 → 560 | 4303 → 1755 | 3252 → 39 |
| FREQUENCY 390 | 2121 → 2215 | 3332 → 3412 | 1212 → 501 | 2407 → 1683 | 3252 → 54 |
| VELLUM 1440 | 3100 → 2799 | 4395 → 4096 | 1186 → 574 | 2480 → 1857 | 1820 → 147 |
| VELLUM 390 | 2384 → 1999 | 3680 → 3281 | 2130 → 516 | 3423 → 1781 | 1820 → 147 |

Desktop Little Rill gardenready moved from 2106 to 1978 cold and 1505 to 764 warm. Mobile moved from 2101 to 2087 cold and 1496 to 963 warm. The cold school transfer fell from 4535 to 3567 KiB on desktop. One mobile repeat downloaded 3414 KiB after a 59 KiB repeat. Do not assume a cache hit. Cold mobile FREQUENCY was 80 ms slower. The main benefit is repeat entry.

Six paired HTTP probes included connection setup on the first pass. Warm medians for the next five were 79 ms native WordPress, 81 ms protected local adapter, 86 ms hosted static and 287 ms hosted HTML. The roughly 201 ms difference includes WordPress, relay and network variation. It does not isolate pure socket latency. In the browser, school HTML arrived 1241 ms desktop and 1390 ms mobile after the first click, including the private session handshake. Removing the relay alone cannot eliminate the full wait.

Animation frame intervals are measured requestAnimationFrame samples, not GPU traces. Little Rill entry desktop median/p95 changed from 30/45 to 17/26 ms cold and 29/44 to 18/24 warm. Mobile was 17/18 ms both ways. The desktop maximum still reached 122 ms on cold entry. Warm exit p95 was 21 ms desktop and 19 ms mobile. Warm return averaged 1570 and 1442 ms. FREQUENCY and VELLUM desktop warm entry p95 were 20 and 18 ms. The approved movement durations, 8.5-second readiness limit and failure controls were unchanged. The interaction studies' ordered-state approach informed timing only. No animation was added to hide waiting.

HTTPS evidence in ignored review/ includes perf-before.json, perf-after.json, relay-timings.json, schoolperf.json and retry-proof.json. Repeat with node edge/measure-private-previews.mjs using the private staging secrets path. Frame tuples list sample count, p50, p95, maximum and intervals over 50 ms. All 18 normal optimized round trips in the comparison returned successfully. All six school routes passed on both viewports, including artwork decoding, synthetic form completion and tabs. The first deliberately interrupted session timed out on Retry. Three instrumented reruns then passed, including 41 byte matches each. The initial exception remains unexplained. No direct access fallback was counted as success. No independent or physical-device QA is implied.

A second optimized pass in review/portfolio-timing-1797579424949.json completed another 18 round trips. Little Rill cold desktop/mobile measured 4004/3783 ms and repeated visits averaged 2524/2627 ms. Second repeats on mobile Little Rill and both FREQUENCY widths transferred most of the original media again. Browser reuse varies. The private session cache is limited to WebP and WOFF files for 120 seconds, varies by cookie and authorization, and excludes standalone Basic-auth requests, documents, scripts and forms. Both reruns retained the same visual choreography.

## Separate Little Rill demo decision

**Feasible, conditional on approval.** The school package already carries roughly 8.0 MiB of protected assets. Native files show that the garden, school-day tabs, mobile menu, navigation effects and form UI run in the browser. The six visitor pages are server-rendered. A separate demo could capture only their approved public-facing output, normalize internal URLs, retain the existing artwork, CSS, fonts, canvas and WebGL code and implement the same trusted arrival bridge. Keep all routes and reduced-motion behavior. Test a separate protected preview with the founder's computer offline before selecting it.

A static demonstration would not run PHP, MariaDB, WordPress admin, live editing, plugins, dynamic nonces, server request guards or local private receipt writes. Content changes would require a rebuild. Native Plan a Visit currently validates presets and saves a synthetic receipt outside the web root. It never books or sends mail. A client simulation could preserve selections, errors, reset and a clearly labelled simulated outcome, but would have no durable receipt or server validation. If exact receipt behavior is required, retain native hosting as a blocker. Never snapshot tokens, active request IDs, private HTML, logs or account data. Update disclosures and case-study wording before release if the demo is adopted. The original source, database and relay stay separate and unchanged.

## Launch gates and recovery

1. Obtain a decision on the separate demonstration. Require six routes, all six portfolio directions, repeated navigation, asset and motion fidelity, sample form transparency, keyboard and device review on the actual proposed infrastructure.
2. Google ownership was verified. Recheck branding no earlier than 19 December 2026 at 12:34 IST. Complete the required scope review and obtain a fresh send-only grant. Verify refresh, hosted receipt, lost-acknowledgement replay and continued delivery beyond the original Testing window. Earlier hosted reference d3a82b42-acf4-46bb-9253-daedc097091e reached the studio inbox once. No fresh production grant or public email path has been verified.
3. Retain the commercial and privacy gates in the acceptance report. Confirm operator, rights, contracts, payment and invoice readiness, retention and deletion, restore capability and independent QA. Keep Contact Us same-origin with its separate production Inbox and secret bindings. Review the approved privacy information at the form before release.
4. After final release authorization only, select the production account explicitly, configure isolated secrets and expose only the intended production names. Deploy verified project destinations first and studio last. Confirm HTTPS, headers, robots, direct links, transitions, real inbox receipt and rollback. If a first release fails, withdraw the new production routes. Never expose or repurpose staging to compensate.

Private Worker versions below supersede prior records. For rollback, use the studio profile and wrangler rollback VERSION --config candidate/1797579068349/NAME-private.jsonc with the **previous** column, starting with studio. Preserve secrets, the Inbox and SchoolBridge. Confirm anonymous 401s and all three cold opens afterward.

| Name | Current | Previous |
| --- | --- | --- |
| studio | 01fd26b2-7c3f-4790-b1ce-43f12329f9e6 | ebf5ea62-4ac6-4dc9-b4cb-b1d8e5dfd6ad |
| frequency | c6512da3-d83c-4234-b691-1db8f9c347fb | 1ef7335d-e526-477c-bd67-aff4a444dfde |
| vellum | 1c399047-e07e-46a2-9bf0-975695bf7681 | 6f3097e1-a8e2-4ed0-b5be-526a06d6443d |
| rill | 6c03642b-b41e-4204-b840-79503adcdd3d | 73e13d22-0b35-4585-838a-bdac1e788d4b |
