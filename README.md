# Ashwove websites

Two original website concepts with separate application folders and no shared runtime dependencies.

| App | Stack | Local URL |
| --- | --- | --- |
| [Little Rill](apps/little-rill/) | Native WordPress theme, PHP, MariaDB, Docker Compose | http://127.0.0.1:8097/ |
| [SIDE A](apps/side-a/) | HTML, CSS, JavaScript, Node.js, native CC0 audio and Spotify embeds | http://127.0.0.1:8096/ |

## Folder structure

```text
apps/
  little-rill/
    theme/little-rill/    # Native theme, block pattern, illustration and fonts
    mu-plugins/           # Private demo safeguards
    scripts/seed.php      # Fresh-install content and artwork import
    compose.yaml          # Isolated WordPress and MariaDB services
    prepare.ps1           # Generates local secrets (never committed)
  side-a/
    public/               # Editable website source and optimized assets
    docs/                 # Music metadata and original art prompts
    server.cjs            # Loopback-only static server
scripts/check.cjs         # Source and asset checks used by CI
.github/workflows/        # Automated checks
```

## Run SIDE A

Install Node.js 20 or later, then run `npm run start:side-a` from this folder. No install/build step is required. Spotify supplies the three famous tracks; account, region and preview restrictions apply. The embed API does not support audio fades. No commercial audio is hosted here. Artist rights remain with their owners.

## Run Little Rill

See [the app instructions](apps/little-rill/README.md). Docker Desktop's Linux engine is required. This checkout uses a separate Compose project and port **8097** to preserve the original WordPress lab running on 8091. Databases, imported media, receipts and credentials are created locally rather than committed.

## Verify

Run `npm run check`. GitHub Actions runs these same source/asset checks and PHP syntax validation. These are not browser or accessibility audits. The working originals were checked in Chromium at desktop/mobile sizes; physical-device, Safari, Firefox and screen-reader verification remain.

Both projects are fictional concepts. No real reservation, enrolment, email delivery or payment occurs. Original design artwork and self-hosted font licence notices are included. No artist endorsement is implied. No third-party music rights are granted by this repository.
