# Little Rill Kindergarten

Native WordPress with editable core blocks, a custom PHP theme, self-hosted fonts and paper-cut garden illustrations. No page builder or React frontend is required.

## First installation

Open PowerShell in this folder with Docker Desktop's Linux engine running:

```powershell
.\prepare.ps1
docker compose up -d --wait
docker compose cp scripts/seed.php wordpress:/tmp/little-rill-seed.php
docker compose exec -T wordpress chown www-data:www-data /var/lib/little-rill-receipts
docker compose exec -T wordpress php /tmp/little-rill-seed.php install
```

Open http://127.0.0.1:8097/ and /wp-admin/. Username: little_rill_admin. Read the generated password locally from secrets/admin_password.txt; never commit or share that file. First-install seeding imports the source pattern and artwork. Do not rerun it against editor changes.

For subsequent starts use `docker compose up -d --wait`; stop with `docker compose stop`. Persistent named volumes retain content. Avoid `down -v` unless you intend to erase this checkout's database and media.

Edit Pages → Home for native content blocks, Appearance → Menus for navigation, and Customize → Little Rill artwork for the mobile illustration. Theme source lives in theme/little-rill; homepage content starts in patterns/home.php. The demo form uses server validation and a nonce, collects only programme/time presets and writes synthetic local receipts. External WordPress HTTP and real mail are blocked by the isolation plugin. Reduced-motion fallback and keyboard navigation are included. Representative Programmes and Plan a Visit routes now exist in the populated 8091 lab; see REPRESENTATIVE-REVIEW.md. Further approved routes wait for representative visual approval. Do not confuse the separate first-install 8097 instructions with that live lab.

This repository starts from source; the original database, uploads, backups and private receipts are intentionally excluded. Artwork provenance and licences: [ASSETS.md](ASSETS.md).

## December 10 completion

The populated **8091** lab now has Home, About, Programmes, Learning Spaces, Plan a Visit with admissions guidance, Privacy/Demo and the branded 404. `/admissions/` redirects to `/plan-a-visit/`. See [COMPLETION-REVIEW.md](COMPLETION-REVIEW.md) for current evidence and limitations; older representative/deferred descriptions above are historical.

Back up the actual target before applying `scripts/complete-pages.php` explicitly in the existing private lab. It adds missing pages without reseeding Home/programmes, appends admissions once, and preserves menu IDs. The new content is native core blocks. Editors can edit page title/body and programme metadata; design/theme settings intentionally remain administrator-managed.

The demo handler writes only allowlisted preset choices directly to a private receipt directory; it does not call SMTP. Existing local isolation remains in place. For another approved environment consult `release/demo-config.php.example`; do not deploy the lab's global HTTP/mail blocks indiscriminately. Missing/unwritable private storage fails honestly. Public host, privacy/retention, recovery and release authorization remain separate gates.

Create a new local artifact with `node scripts/package-theme.cjs /absolute/new/little-rill.tar.gz`. The script checks runtime code references and excludes `*-master.png` without deleting originals. The theme archive is not a database migration or deployment. The new dry cutout source is in `art-masters/`, outside the theme. Source PNGs are intentionally preserved; deploy only the verified package after approval.
