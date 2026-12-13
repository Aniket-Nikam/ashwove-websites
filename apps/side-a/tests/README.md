# SIDE A playback regression checks

Run the local server (`npm start` from `apps/side-a`) at `http://127.0.0.1:8096/`, then run `npm run test:browser` in that directory.

The browser test needs Playwright and Chromium as development tools. It does not add a runtime dependency to the website. Use an existing installation by setting `SIDE_A_PLAYWRIGHT_MODULE` to its absolute module directory and `SIDE_A_CHROMIUM` to the browser executable. Alternatively, install development tools locally with `npm install --no-save playwright@1.62.1` and `npx playwright install chromium` before running the test.

The test intercepts only Spotify's iframe API script with controlled delayed/failing responses. It covers immediate/repeated Stop, API bootstrap cancellation, rapid and repeated selection, stale events, failed play/retry, a hung old controller, rejected pause with forced iframe removal, and network failure recovery. It does not assert that Spotify is available or that any real Spotify track played. Real-provider playback and layout checks are reported separately in `AUDIT-FIX-REVIEW.md`.

JSON results go to the operating system's temporary directory (`side-a-playback-checks`) or `SIDE_A_EVIDENCE_DIR` if supplied. No credentials are needed.
