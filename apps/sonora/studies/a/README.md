# Sonora A · The last note can wait

[Open the local poster](http://127.0.0.1:5198/a/) with the preview running from the [studies directory](../README.md). This pass covers A only. The school and its trial form are fictional. Nothing is booked, collected or published.

**Can I sound like myself if I know only four notes?** A student's first interpretive decision can be as small as delaying the last note. The hero plays E2, D3, B3 and D3. Compare *Evenly* and *With a pause* on the record. Watch how the last mark moves. The same phrase comes back under the guitar. Play A, D, G and D on the computer keyboard, or touch the strings. The spacing changes to reflect the player's timing. *Hear your take* plays their most recent four notes through the selected tone.

Only string indices and strike times are held in tab memory. There is no microphone or uploaded audio. A gap above six seconds starts a new phrase on the next strike. The sketch uses a minimum distance between marks for legibility. Browser scheduling and sample start latency can affect playback, especially on the HTML audio fallback. The sketch is for listening by ear, with no timing grades.

## How to review

With the studies preview on port 5198 run the following from `apps/sonora/studies`.

```sh
node compare.mjs a 1440,820,390,320
node a/review.mjs
```

The second script measures the gaps between rendered note changes, compares both takes, tests replay, checks the rotating label's centre, and exercises reduced motion, phone taps, the programme prints and the trial form. Its timing observations refer to UI events. The browser's audio output can have different latency. Local captures and reports stay under ignored `evidence/`.

| Evidence used | Implementation and target | Local proof |
| --- | --- | --- |
| Ashwove design engineering index, staged ink reveal and the fieldbook SVG study | The masthead prints onto the poster while an orange cable draws around the performer. Its six letters respond to the six guitar strings. Native SVG and CSS keep the type and links available. | `a1440-open.png`, `a-attack.png`, `a390-open.png` |
| Record Shelf original comparison, object as an interface | An illustrated record is itself a button. Its arm moves to a different groove for each take. Note spacing, playback and the student's marks express the same choice. | `a1440-story.png`, `a-pause.png`, `a-signature.png`, `a-review.json` |
| Reversible timeline study and component research on preserving selections | Scroll progress comes from the stationary parent rectangles. The instrument settles before playing, and the programme drawing follows the selected lesson into the enquiry. Native scrolling and focus remain available throughout. | `a1440-mid.png`, `a1440-play.png`, `a1440-back.png`, `a-keys.png`, `a-snare.png`, `a-trial.png` |

The first review showed a clipped disc, a label rotating off its spindle and text too close to the record at tablet width. The final layout gives the whole disc space and places the pivot at the label's own centre. Reduced motion keeps the note highlights and static illustrations. The record uses SVG and short playback animations to keep Three.js deferred until the playable guitar enters range. No new photography, video backgrounds, fonts or third-party motion libraries were added.
