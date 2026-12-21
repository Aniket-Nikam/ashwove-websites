# Sonora • verification record

21 December 2026. Local production build served over loopback on Windows. This is lab evidence for this machine. It does not establish field performance, WCAG certification, professional audio monitoring or founder approval.

## Production run

| Check | Observation |
| --- | --- |
| TypeScript and Vite | Passed. Shared Three.js chunk 582.87 kB uncompressed, 145.43 kB gzip. Vite size advisory remains. |
| Biome | Zero errors. 25 warnings including CSS selector ordering and non-null assertions, four informational findings. |
| npm audit | Zero reported vulnerabilities on this lockfile at the time of testing. |
| Headless Chromium with software WebGL allowed | No uncaught page errors in the functional run. Local LCP 240 ms, CLS 0.01674. Largest sampled Event Timing duration 160 ms. These are individual observations, not an INP percentile. |
| Slow connection | Cache disabled, 100 ms latency and 190,000 bytes/s downstream. LCP 396 ms, CLS 0.01069. Canvas present by 3,990 ms including a deliberate 700 ms observation wait. Text paint precedes interactive geometry. |
| Heap | 14 MiB JS heap before exercise and 9 MiB after sixteen additional instrument switches and explicit garbage collection. These samples do not measure GPU memory or establish leak freedom. |
| Audio | Tested the final Web Audio bus through a parallel analyser and MediaRecorder. The 20.27 s capture reached −4.2 dBFS peak and −22.0 dBFS mean. A cold context in an earlier run had a zero clock for roughly 300 ms. First interaction can be delayed. No measured device output latency. |
| Accessibility | axe-core WCAG A/AA tag checks returned no violations on entry, layered score, trial and 320 px states. Manual keyboard and contrast checks are partial. |
| Firefox | Piano readout and trial dialog passed with Web Audio exposed. No independent audio capture on this engine. |
| Windows WebKit | Piano visual readout and trial dialog passed. This installed runtime exposes no AudioContext. Visual-only notice and recording disabled. No Safari or iOS claim. |

## Test boundaries

- Chromium pressed each of 25 piano, 6 acoustic, 6 electric and 7 drum controls, asserted their labels against the displayed note, and observed output peaks. This includes overlapping voices. It is not isolated spectral tuning verification of each note. Played all four guides, key combinations, octave shift, pedal, strumming in both view sizes, Em plus capo, electric controls and four-layer playback with mute and clear. The walkthrough additionally uses C. Other voicings were reviewed in code. Network failures were forced for MP3s alongside unavailable WebGL and the alternate keyboard remained operable.
- Emulated two simultaneous touches with the Chromium protocol and tested phone menu, tap, keyboard activation, mute and unmute, layer selection, navigation, trial preselection, invalid submission and example.com confirmation. Tested reduced motion during the automated suite. Inspected normal motion in the MP4 and the entry, transition, reverse and settled frames. Source implements blur, page-hide and tab visibility cleanup. No physical phone, hardware speaker, screen reader, sustained frame rate, thermal, long-session, or live GPU context restoration certification.
- Layout checks at widths 1440, 1024, 820, 768, 390 and 320. Visual captures at 1440×900, 820×900, 390×844, 320×844 and a 1280×800 recording. The side views are oblique inspection poses. Touch targets are approximate at an angle. The opening is an invented sculptural instrument. The programme models are procedural studies, not photoreal instrument scans.
- The score is ephemeral, onset-quantised and fixed tempo. Individual takes add to one track per instrument. Mute affects future scheduled notes and may leave short tails. No MIDI, export, teacher accounts or backend. Trial data stays in the form until reset.
- After the first cross-browser run the Firefox driver was matched to its engine. The Playwright installer automatically pruned three older cached tools. Restored firefox-1538, webkit-2336 and ffmpeg-1011 with automatic cleanup disabled. Verified all three installation markers. No public deployment or added expenditure.

## Local evidence

See evidence/index.html, checks.json, Sonora.mp4 and notes.webm. The video combines a Playwright screen recording and a Web Audio recording using the first gesture's approximate offset. Recording overhead and device startup may affect alignment. The source and test scripts are versioned. Local captures and reproducible build output stay out of Git.
