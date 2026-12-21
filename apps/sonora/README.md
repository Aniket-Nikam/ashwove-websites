# Sonora School of Music

Fictional, local exhibition and music school. No backend, telemetry, external fonts or real enquiries. All assets needed for playback are in this folder.

## Start

Use Node 24 and npm from this directory.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5187/ . If dependencies are present, only the second command is necessary. Port 5187 is loopback only. Use npm run build for type checking and static output in dist. The project assumes a root URL.

## Play

Click a key on the folded piano. The red plus repeats your last selection. Open Music room for the full controls. Sound starts on a deliberate gesture. The sound menu stores only volume and mute in local storage.

| Instrument | Controls | Listen for |
|---|---|---|
| Piano | Press the displayed letters, click or use several fingers. A S D F G H J K span C through C. Sharps use intervening letters. Shift register with the octave buttons. Sustain holds the recorded tails after release. | Try A, D and G together, then lift one finger at a time. |
| Acoustic guitar | A S D F G H run from low E to high E. Choose Open, Em, G, C, Am or D. A capo raises each sounding note by 0–5 semitones. × marks a muted string. Pluck or sweep across the strings. | Hear the bass change between C and G. Use Close-up for wider spacing. |
| Electric guitar | Same tuning and chord shapes. Toggle Overdrive and adjust Tone and Volume before the next attack. | Compare a clean note with the harmonics from the driven signal. |
| Drums | A kick, S snare, D hi-hat, F high tom, G floor tom, H crash, J ride. | Play A D S D twice, keeping D even. |

Guide me advances only when you hit the next highlighted part. Tab moves between controls, Enter or Space activates a focused button, and Escape stops sound. Letter shortcuts are scoped to the visible instrument and excluded from fields and the trial dialog. Reduced motion keeps note colour and labels.

Record starts eight beats at 120 bpm with a hat pulse. A take lasts four seconds. Use Finish for a shorter take within the same loop. Onsets snap to eighth notes. Add another instrument with Record, then Play loop. Mute or clear a row individually. Each mark encodes time horizontally and pitch or drum index vertically. Playback retains pitches and the drive switch, uses the current electric tone and gain and standardises piano length. A refresh clears all layers. No microphone or file upload.

Try the octave experiment, open any programme, then select Trial lesson. The selected instrument remains editable. Use e.g. Alex Example and alex@example.com. The browser checks required fields and the reserved demonstration domain. Submission resets the form and shows a simulated confirmation in place.

## Verification

Use npm run lint, npm test, npm run visual and npm run film in that order. The last three use a temporary production preview on 127.0.0.1 port 5190. They need Playwright browsers, with FFmpeg on PATH for MP4. To keep new browser binaries separate from existing installations, set PLAYWRIGHT_BROWSERS_PATH to a fresh directory and PLAYWRIGHT_SKIP_BROWSER_GC to 1 before installing Playwright engines. The browser helper also recognises the Windows test builds used here.

See [studio journal](JOURNAL.md), [design, engineering and reuse notes](CRAFT.md), [checks and limitations](QA.md) and [sample notices](public/Samples.txt). Local evidence stays outside Git. Open evidence/index.html for the comparison, final screens and recording. The exploration source and study.mjs are recoverable at 60838c8, before integration.
