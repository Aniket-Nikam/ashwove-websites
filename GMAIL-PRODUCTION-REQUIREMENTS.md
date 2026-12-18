# Gmail production authorization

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
