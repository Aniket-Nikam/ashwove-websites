# Gmail production authorization

## Founder review checkpoint · 18 December 2026

Draft pages are prepared in gmail-public-info/index.html, privacy.html and terms.html, with a shared minimal stylesheet. They are outside Vite's public directory, marked as founder-review drafts and noindex, and have not been uploaded to any host. The working studio and portfolio deployments were not changed. A possible separate free host would be ashwove-studio-info.ashwovestudio.workers.dev, subject to founder approval and Google's acceptance/ownership checks. Do not claim that this proposed address already exists or is verified.

Founder decisions needed before publication are approval of the three texts, approval of public access to these informational pages only, and approval of the mailbox/backup retention procedure in the privacy draft. This does not authorize public access to the flagship or portfolio. Once those decisions are made, configure only the actual reachable URLs in Google, follow any verification requirements and obtain a fresh production grant before replacing the working testing credential.

At 11:01 IST the existing grant refreshed successfully in a separate process, with HTTP 200, gmail.send only and an access-token lifetime of 3,598 seconds. No token contents or additional mail were exposed. This proves refresh works at that time. It does not prove that the seven-day testing limit is removed or that future delivery is guaranteed.

Founder independently confirmed Inbox receipt of all three genuine enquiry emails. The evidence references are 5f1db61a-8372-4fa7-8844-4e5b01fdabfc (delivery handler), a17b9486-a221-4d51-bf91-e88de199dbd0 (full local form), and 46c30393-1660-47fa-a8ee-1826d8838ff7 (private Cloudflare form). Those receipts were also observed earlier through the Gmail UI. Retries returned existing references without duplicate sends.

Live console checked again on 18 December 2026 in project ashwove-studio, signed in as ashwovestudio@gmail.com. Audience remains External / Testing, with one test user and gmail.send only. Publish app is disabled and directs the owner to complete Branding. Homepage, privacy and terms URLs are blank.

Google's production policy requires a publicly accessible homepage and applicable domain ownership and privacy information. A password challenge does not make staging a public homepage. No public legal pages or domain ownership evidence have been supplied or authorized for publication. Therefore production authorization cannot yet be completed within the current private-only restriction. Do not invent a public URL or claim that send-only eliminates these requirements.

Before any future publication, prepare these specific pages for founder review. They can be separate from the studio launch, but their public access needs explicit authorization.

- An application homepage explaining that Ashwove Studio Enquiries sends website briefs to the studio's own Gmail account. It must identify the operator and provide the support contact ashwovestudio@gmail.com.
- A privacy page describing collected business/contact/website/project preferences, the purpose of assessing and replying to enquiries, Cloudflare processing/storage and Google Mail delivery, the 30-day enquiry database purge, separate mailbox and backup retention, access/deletion contact and applicable rights. Founder must approve mailbox/backup retention and legal operator details before this becomes a final policy.
- The applicable service terms or application terms, with truthful operator information and no unapproved contractual promises. This is separate from the signed customer project agreement.

After the founder authorizes those public pages, verify their real HTTPS URLs without a password, configure Branding and the owned authorized domain where applicable, then recheck the publish/verification flow. Request only gmail.send. Any personal-use or limited-user verification exception must be confirmed in the actual Google flow. It does not establish Google verified status or permit public disclosure of private documents.

When production status is available, obtain a fresh send-only grant through edge/authorize.mjs using a NEW private output filename. Update the private local and Cloudflare secret records without printing their contents. Re-test actual Inbox delivery, lost acknowledgement and replay. Retain the last working credential until replacement is verified. Testing tokens can expire after seven days, so the current staging grant is provisional.

Official sources consulted

- https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance
- https://developers.google.com/identity/protocols/oauth2/policies
- https://developers.google.com/identity/protocols/oauth2/native-app

No public page, additional scope, billing account or paid verification service was activated.
