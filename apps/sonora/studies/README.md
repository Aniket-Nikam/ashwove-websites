# Sonora · Three directions for review

These independent local pages each take one first lesson through to a simulated enquiry. The existing school, four instruments, composer and loop recorder remain in the parent app. No direction has been selected. Keep this review separate until the founder chooses one.

**Recovery.** The local annotated tag `sonora-instruments-bda3861` points to [the original implementation](https://github.com/Aniket-Nikam/ashwove-websites/commit/bda38612b2fb521e948b232537786387c077d2ba). To inspect a clean copy independently, run `git worktree add --detach ../sonora-baseline bda38612b2fb521e948b232537786387c077d2ba` from the repository root using an unused destination.

## The first minute

Can I play something I recognise before I decide whether I belong here? Give a prospective student one small success to bring to a teacher. A returning player can go straight to programmes and preview a trial enquiry. The lesson details are illustrative. Use fictional adult information and an example.com address. No booking, transmission or storage occurs.

| Direction and primary source | Decision and moment to inspect | Critical assessment |
| --- | --- | --- |
| [A · Contemporary Musical Institution](http://127.0.0.1:5198/a/) · [Pentagram, The New School](https://www.pentagram.com/work/the-new-school) | Use type as the school's architecture. A performer breaks through the masthead, an orange cable loops under the riff prompt, and the guitar straightens as the visitor takes over. Listen and play **A D G D** at a slower pace. | The clearest route from school identity to the programme list. The portrait carries considerable weight. On phones the lesson moves in to the pickups so six strings stay easy to touch. |
| [B · Musical Surrealism](http://127.0.0.1:5198/b/) · [Mori Art Museum, Chiharu Shiota, In Silence](https://www.mori.art.museum/en/exhibitions/shiotachiharu/) | An instrument can organise the space around it. The floating grand draws a score across the horizon. As the camera comes down, the keys of that same grand become playable. Follow the star through **A A G G H H G**, then **F F D D S S A**. | Strongest sense of moving into an instrument. The camera settles over two octaves on desktop. The chapter index adds a step on desktop. Phones show one octave through the next C. |
| [C · Visual Rhythm](http://127.0.0.1:5198/c/) · [Universal Everything, Primordial](https://www.universaleverything.com/art/primordial) | A beat gives an illustrated character its movement. Strike either musician, follow the letters, then echo **A D S D** on the kit. The practice text repeats with one change, like the lesson. | Most immediate invitation to play. The character style may suggest a younger audience even though the programmes include adults. |

### Ashwove evidence and changes after rendering

- The design engineering index's house frames 230–245 and tower frames 477–492 informed the change in scale in B. The camera, moon, piano and score move in relation to scroll progress in `b/scene.ts`. Reversing the scroll restores the opening view. The grand uses geometry, with a separate illustrated sky. Drawing on input and during a note keeps the idle scene still.
- The Level 3 material and spatial type studies shaped A's layered masthead and C's independently moving lines. Reva's interaction study informed the entry, intermediate, settled and return captures. We used browser transforms and native scrolling in place of prerecorded camera sequences so touch, reverse and reduced motion have predictable behaviour.
- The Record Shelf and Halcyon comparison raised the question of whether an object belongs to the page. In A the same riff crosses the poster and the playable guitar. In B the score carries the opening phrase. In C the illustrated pair play sounds from the student's kit. A shared controller connects the original models and audio to different lesson layouts. The rejected room and the previous site's visual structure are absent.
- After browser review we narrowed A's header at 320 px and tightened its tablet poster, reframed B's camera for phones, increased C's text contrast and moved the percussionists outwards during scroll to clear the words. The captures show positions. Motion and timing require the running pages.

## Second review

The founder liked the three identities and called out repetitive sizing, blank space, underlines and arrows. One question guided the revision. Can the thing that inspires a first lesson also teach it?

- The Ashwove index's editorial density and type role entries, including SYLVAIN and Obys, informed a new hierarchy. In A, the masthead stays large, the lesson title becomes a handwritten instruction, and a six-string pickup drawing ties the programme list to the riff. In C, a small handwritten beat interrupts two heavier lines. Three illustrated instruments introduce the lessons, with room for only the selected description. Check the open, story and learn captures at 320, 390, 820 and 1440 px. No navigational arrows or default link underlines remain in these studies.
- The Record Shelf comparison and the reversible timeline entry informed B. A single perspective camera follows the grand from the sky to middle C. Its 52 white and 36 black keys use two instanced meshes. Each key rotates from its own hinge. The coordinate projection in `b/scene.ts` places the accessible buttons over the actual key tops. They trigger the existing audio engine and key movement. No second keyboard renderer loads. Reduced motion switches directly to the close view.
- The bottom score teaches the first two phrases of the traditional melody *Twinkle, Twinkle, Little Star*. A gold star marks the next key. The upper label in the score is the note, the lower one the computer shortcut. The demonstration runs at 100 beats per minute with two beats on the final note of each phrase. Practice waits for the correct pitch and leaves timing to the learner. The score can be hidden for playing from memory. The double C leads directly into the teacher's question about how two identical notes can feel different.
- The first zoom captures revealed a band of missing geometry under opaque fixed chrome. Slightly translucent chrome corrected the clipping. Camera margins were adjusted for the black keys at the edge. The comparison captures and the held-key frame show the settled view and key depression.
- The original review loaded about 610 kB of shared minified JavaScript. The current A and C defer the model module until the instrument approaches the viewport. B caps pixel density, batches static materials and only updates active key instances. `performance.mjs` counts decoded JavaScript bytes via Resource Timing and instruments WebGL calls in a 1440×900 headless Chromium run. It checks canvas identity, both key batches, no draws during a one-second pause after settling, pitch correction, both phrases, playback, free play, reverse scroll and a narrow viewport. These are local measurements. They do not predict frame rates on student devices.

## Local review

From `apps/sonora` on a clean checkout, install the parent dependencies first.

```sh
npm ci
cd studies
npm ci
npm run build
npm run preview
```

Use the links above. The preview binds to loopback on port 5198. Development uses `npm run dev` on 5197. All assets are local. The Three.js chunk still triggers Vite’s size advisory at 591 kB minified, 148 kB compressed. Only B needs this chunk for the opening.

With the preview running and Playwright browsers available, run these commands in a second terminal in `studies`.

```sh
npm test
npm run screens
node audio-probe.mjs
node performance.mjs
```

- The review run covered Chromium, Firefox and Windows WebKit. See `evidence/check-{engine}.json` for each route, mute, programme choice, form validation, simulated submission and a 320 px mobile tap with reduced motion. Chromium also exercised all 38 desktop note buttons across the three pages, drive, sustain, the rhythm answer and automated axe checks. These checks are limited to the tested states. The original app's separate QA suite covered its 44 controls and loop recorder.
- The screenshot script produces full viewport PNGs and small inspection copies under ignored `evidence/`. For each letter and width, inspect `open`, `mid`, `play`, `story`, `learn`, `end` and `back`. Desktop and tablet are 1440×900 and 820×900. Phone views are 390×844 and 320×844. The functional test also captures each trial form.
- The standalone audio probe serves a blank page, a button and an MP3. It checks API presence before and after a click and measures an oscillator where available. A second Windows WebKit build runs when present at `evidence/browser/webkit-2413/Playwright.exe`. See `evidence/probe.json`.
- Windows Playwright WebKit builds 2336 and 2413 both lacked AudioContext, webkitAudioContext and OfflineAudioContext even after activation. MP3 playback advanced about 0.4 s in both. Chromium produced a 0.03 peak on the control oscillator. These results isolate the missing API from the application. [Playwright's browser documentation](https://playwright.dev/docs/browsers) explains the relationship to Safari. Apple hardware and physical audio output were not tested.
- The prototypes retain the parent Web Audio engine on supported browsers. Without Web Audio, `media.ts` uses HTML audio playback with pitch adjustment and locally rendered drums. WebKit rejected the in-memory WAV, so the kit uses MP3. Overdrive is hidden in this mode. Media time and playback errors were checked in WebKit, signal levels in Firefox and Chromium. The original application remains unchanged.

## Asset provenance

A uses a generated monochrome performer cutout and an original vector cable. B uses a generated painted sky behind the original Three.js sculpture and score. C uses original SVG characters. All lettering, page composition and interaction are browser code. No reference artwork is bundled.

Fontsource supplies Anton, Archivo, Caveat, Cormorant Garamond, Bowlby One SC and Space Grotesk. The SIL Open Font License notices ship with the build. The parent public directory includes Three.js and FluidR3_GM notices. The notes are Frank Wen's FluidR3_GM samples rendered by the MIDI.js Soundfonts project under CC BY 3.0. The seven drum files use the existing synthesis equations and can be regenerated locally with `node kit.mjs` and FFmpeg on PATH.
