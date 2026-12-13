# SIDE A editorial CMS

Local representative milestone, 7 December 2026. Node remains the frontend on **8096**. The isolated WordPress editor/API uses **8106**, MariaDB `side_a` and separate `ash-side-a-cms_*` volumes. 8098 belongs to another existing service and was left untouched. No paid service or new external account.

## Current operator and startup

The local operator identity was restored from the existing private WordPress snapshot; **one existing user, no new user/account created**. Read its existing password privately from the original lab; never copy it into frontend code, reports or Git. This demo reuses the identity locally, not a recommended production credential-sharing policy. A new production owner/account needs explicit authorization.

For this already populated instance:

```powershell
docker compose up -d --wait
```

Run in this `cms` directory. Stop with `docker compose stop`; never use `down -v`, reset or import over its existing records. Do not install/reseed to repair a working preview. Private `secrets/` and `backups/` are Git-ignored.

First initialization is explicit and requires the owner's authorized, private database/files snapshot and existing database secret files. `provision.cjs` only imports into a verified empty `side_a` schema. It restores the operator rather than creating an account. This is a bounded local bootstrap/recovery path, not a universal customer migration script:

```powershell
node provision.cjs --database=C:/private/database.sql.gz --content=C:/private/wp-content.tar.gz --db-password-file=C:/private/db_password.txt --db-root-password-file=C:/private/db_root_password.txt
```

Do not commit snapshots, secrets or uploads. Current initialized instance already contains the four seed records. `seed.php` is additive by slug; never reruns an overwrite of edited records. The restored baseline's older WordPress entries remain isolated for preservation/recovery evidence and are **not** SIDE A catalogue pages. The frontend/API only publishes `sa_record` entries. CMS frontend requests redirect to its editorial dashboard; no second customer website is implied.

## Editing and API contract

Open <http://127.0.0.1:8106/wp-admin/> → SIDE A records. Edit title and description in the native editor. Open the bottom **Meta Boxes** drawer for Liner notes (keyboard: focus Meta Boxes, Enter). Artist, release, genre, year, source, rights and listening suggestion feed the catalogue API. Save, reload and check the frontend; the frontend cache lasts at most ten seconds, or refresh `http://127.0.0.1:8096/api/records?refresh=1` during local review. Native input/Save/reload/frontend tests passed; original fixture edits were restored. Restricted editor-role operation is not certified; no extra user was created under the current restriction.

`GET /wp-json/ashwove/v1/records` returns schemaVersion 1 and up to 40 published records: slug, title, description (plain text), artist, album, genre, year, source, rights, listening, modified. Anonymous edit context is denied. Writes use native authenticated WordPress administration, not the public feed. No administrative credentials or tokens reach Node/browser bundles. New records outside the four initial selections open their approved HTTPS source; they do not silently gain new player integration. Sleeve treatments remain intentional frontend art direction, not a misleading unused image-control field.

Node's `GET /api/records` is a read-only same-origin proxy. It validates the content contract, uses a ten-second in-memory cache, an 1800ms timeout and one in-flight refresh. Last good data (initially the four-record source snapshot) is returned with `state: fallback` when CMS content fails; the page says it is showing a saved selection and offers Retry. An empty **valid** collection is distinct from provider failure. POST is 405. Error, malformed contract, empty and missing-release cases have tests; a real paused-CMS timeout/recovery was also verified.

The existing homepage's audio controller/metadata array remains intact for compatibility; this milestone connects **catalogue/detail** content to CMS. Full shared-home metadata integration and gathering editing follow representative visual approval. Do not claim these unfinished fields are CMS-managed.

## Deployment and recovery boundary

`SIDE_A_CMS_ORIGIN` configures Node's content origin (default loopback 8106); it needs read-only network access, no admin token. Keep DB unpublished and WP admin private/HTTPS on an approved deployment. Node can run as one persistent process behind an existing HTTPS reverse proxy; serve its static assets and dynamic `/records/`, `/records/aria/`, `/api/records` routes from the same origin. There is no build step or extra middleware service.

Local compose explicitly disables real mail, external WordPress HTTP and cron, marks pages noindex, and binds web only to loopback. Do not remove safeguards for a score or silently copy local credentials/HTTP/canonical origin to production. Public host/domain/HTTPS, production secrets/ownership, CMS retention/backup schedule, public canonical origin, supported-environment media checks, rights approval and founder publication approval remain separate release gates. No public deployment is authorized.

Back up both database and WordPress content volume, plus the deployed code/asset revision and private configuration separately. Restore on independent volumes; verify record metadata/editor, media hashes, API, frontend and newer-write preservation before release. Current milestone's pre-change Little Rill snapshot was restored independently with five original entries, 35 upload files and 56 receipt files matching hashes. That is bounded recovery evidence, not a fresh production restore of all later SIDE A entries. Keep a new post-milestone snapshot before the next implementation batch; never replace newer live content with stale staging.
