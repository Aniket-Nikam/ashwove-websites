# Local Contact Us with Gmail

The loopback review host supports explicit Gmail delivery with `node server.mjs --shell-only --gmail`. Set ASHWOVE_MAIL_CONFIG to the absolute private ashwove-mail.json path in the server process first. The existing standalone adapters must already be running for --shell-only. Omit --shell-only when starting all adapters on free ports. Missing or incomplete credentials stop Gmail mode at startup. Default preview mode retains its local SQLite sink.

The browser continues posting to the same origin. The Node adapter bounds the body, derives the client address from the socket, and invokes the production endpoint validation and Gmail deliver handler. No credential reaches the browser or dist. Records live in local-gmail.sqlite beside the private config. Hourly cleanup removes records older than 30 days. Gmail copies require separate retention. Testing authorization remains provisional.

Full Chromium form verified on 17 December 2026 at 390×844. Required-field rejection, Discovery Brand and Systems, Starter, optional Care, editable review and $599/$59 calculations passed. First HTTP 201 was deliberately hidden from the browser after actual delivery. Retry retained identical body and request ID and returned the original receipt a17b9486-a221-4d51-bf91-e88de199dbd0. Actual message opened in ashwovestudio@gmail.com Inbox and content matched. No customer data, payment, paid service or public deployment.

The default local test disclosure remains appropriate. This verification does not establish deployed Cloudflare routing, TLS or production OAuth readiness. Restart without --gmail to return to the SQLite-only sink. Never expose server.mjs publicly.
