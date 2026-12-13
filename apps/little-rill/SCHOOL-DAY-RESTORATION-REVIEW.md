# School Day bounded restoration: founder review

11 December 2026, IST. Local preview: [School Day](http://127.0.0.1:8091/#school-day).

**Implemented only the authorized School Day restoration. Stop here for founder visual approval. Stage 1 remains visually unapproved; the whole website is not complete.** No push, deployment, dependency installation, CMS edit, form submission, database import or service restart.

## Recovery and preservation

Compared the original `2a57ad2` implementation with its removal in `dee36fc`. The original cloned the departing spread and turned it around the left edge, but used an 860ms turn plus delayed/faint incoming artwork, captions and notes. `dee36fc` removed the departing leaf while correcting tab contrast and blank/delayed content; `29b223c` later supplied a small 340ms arrival rotation.

Recovered the departing **opaque illustrated paper spread**, including its picture, caption and torn notes. It now turns 0° → −42° → −96° about a left spine over a nominal 420ms. A restrained edge/shadow supplies depth. The entire movement is clipped to the spread, including vertical perspective expansion; it cannot sweep over the heading or navbar. Existing image shapes are preserved in the cloned leaf. There is no delayed text fade, generic slide, particle effect or wholesale historical-file restoration.

Only the School Day scroll-entry fades and continuous illustration breathing were disabled, preventing a second animation from competing with the turn. Garden environmental motion and all unrelated components retain their existing source.

A fresh [snapshot](../../../evidence/rill-school-day-restoration-2026-12-11/snapshot/manifest.json) preserves 184 starting files, 79,437,569 bytes, with verified SHA-256 copies, binary patch and Git history bundle. Previous evidence and uncommitted implementation are retained.

## Readiness, selection and failure mechanism

- One content-derived opening-picture preload is emitted in the homepage head. The other two actual responsive image elements are warmed eagerly and decoded during interaction setup. Background pictures start at low priority; an explicit requested picture is promoted to high priority. An initial experiment preloading all three in the head competed with the deferred script under throttling, so that approach was narrowed.
- Readiness belongs to each actual image element and its `decode()` promise, not just its dimensions or a detached cache image. Load/decode errors become retryable failed states.
- Requested and displayed scenes are separate. A pending tab receives immediate visual feedback and a polite loading message. Its requested state never falsely claims to be the displayed panel. The current picture, caption, notes and selected tab remain together until readiness succeeds.
- A monotonic request version prevents older completions from committing. Each new selection cancels the prior leaf; there is at most one departing layer. Selecting the current spread also cancels a pending request. Late assets cannot resurrect superseded content.
- Once ready, image, caption, selected tab and paper layer commit synchronously. The outgoing leaf is inert, aria-hidden, stripped of duplicate IDs and removed when finished or cancelled. Caption content has no opacity-zero delay.
- Before any picture is ready, server-rendered opening text replaces the illustration area. It does not show an empty image-shaped placeholder. If another scene was requested very early, the opening picture is shown as soon as it is decoded while the requested scene remains visibly pending.
- Failure retains the last good spread and offers retry through the requested tab. If the opening image fails, a decoded alternative can supply the first spread. If all fail, readable feedback/tabs remain with no empty illustration frame. Retry was tested successfully.
- Arrow keys, Home/End, roving focus, tab/tabpanel associations and immediate readable contrast are retained. Reduced motion has no book rotation or tab transitions; a ready selection commits immediately. A runtime preference change cancels an in-flight leaf. Without JavaScript, all three native content spreads remain readable in sequence.

## Actual measurements and mandatory tests

Final [suite log](../../../evidence/rill-school-day-restoration-2026-12-11/final-run.json), [normal interaction checks](../../../evidence/rill-school-day-restoration-2026-12-11/results-normal.json), [edge cases](../../../evidence/rill-school-day-restoration-2026-12-11/results-edge.json), [throttled checks](../../../evidence/rill-school-day-restoration-2026-12-11/results-cold-final.json), [cross-browser/layout checks](../../../evidence/rill-school-day-restoration-2026-12-11/layouts.json), and [message bounds/contrast/no-JS checks](../../../evidence/rill-school-day-restoration-2026-12-11/extras.json).

| Condition | Observed final result |
|---|---|
| Settled desktop, three ordinary selections | Selected panel committed by first sampled DOM frame after 1.3–1.7ms; leaf removed after 422.1–424.7ms. The outgoing paper initially covers the new panel. |
| Settled 390px mobile | Selected panel committed by first sampled DOM frame after 1.2–2.9ms; leaf removed after 421.9–426.2ms. |
| Reduced motion, 390px | First sampled selected spread after 0.6–2.1ms; no School Day WAAPI turn. |
| Warm cache | Same-context reload, selection, keyboard and runtime reduced motion passed at all 15 browser/width combinations. |
| Cold cache, 150ms latency, 200,000 bytes/s download | Early Making→Story time selections remain pending. Outdoors becomes visible at 14.128s after navigation; Story time decodes at 21.446s and commits about 13.516s after its request, followed by its paper turn. Outdoors remains displayed during the wait. Zero blank illustration frames in 2,085 final rAF samples. |
| Preserved-before version, same cold profile | Making decoding completed about 11.492s after its click, reproducing the previously measured ~11.17s readiness-gap class. 1,789 sampled frames exposed an incomplete illustration. Timing varies between runs; this is not an exact fixed 11.17s network delay. |
| Controlled 11,170ms decode gate | Actual measured pending interval 11,251.8ms including screenshot/harness overhead. Outdoors retained throughout, then Making turns in. Zero blank illustration frames in 1,714 samples. |
| Rapid switching and out-of-order decode | 60ms selection sequences settle on the latest choice; a late Making decode does not replace an already-selected Story time. No residual leaf or duplicate active panel. |
| Simulated failed requests | Later image failure, opening image failure and all-three failure passed; existing decoded art or readable opening/error feedback retained. Each retry succeeded. |
| Keyboard, taps and responsive geometry | Chromium, Firefox and Windows WebKit at 1440×900, 1024×900, 768×1024, 390×844 and 320×844: 15 cases passed, no uncaught errors or document overflow. Mobile tap, arrow/Home/End and runtime reduced-motion checks passed. |
| Contrast/focus and narrow feedback | Default/selected/pending text contrast 11.65:1, selected-hover 6.32:1; pending keyboard focus has a visible 3px outline. At 320/390px, the 14px retry message fits on one line, 3px below the tabs without overlap. |

The time ranges above are post-handler browser `performance.now()`/rAF state samples, not physical screen latency or a frame-rate benchmark. Videos supply actual visual output. No blank illustration was observed in the restored recordings or sampled states; this is bounded test evidence, not certification of every device/network.

**Remaining technical limitation:** the original three full-size WebPs total about 1.55MB. Severe throttling still entails substantial transfer/decode waits, and the final selected asset in the cold trace takes longer to finish than in the baseline run. This restoration corrects what stays visible and which request wins; it does not claim all loading delays are eliminated. Before the first usable picture arrives, visitors see opening text. No new image derivatives or artwork replacements were introduced.

Physical iOS/Android, Safari on Apple hardware and assistive-technology sessions were not tested. Windows WebKit emulation is not physical Safari. Artistic acceptance of the turn, pace and paper treatment remains the founder's decision. All broader visual regressions remain pending approved compositions.

## Motion and screenshot evidence

“Before” recordings replay the preserved rejected implementation through browser-only interception of its `site.js`/`completion.css`, removing the newly added preload/opening markup. The actual checkout and database were never rolled back. These are not presented as surviving recordings of the original accepted `2a57ad2` effect.

| Evidence | Link |
|---|---|
| Before desktop switching | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/before-desktop.webm) |
| After desktop, including rapid/keyboard switches | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/after-desktop.webm) |
| After mobile | [390px recording](../../../evidence/rill-school-day-restoration-2026-12-11/after-mobile.webm) |
| Before cold network blank | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/before-cold-throttled.webm) |
| After cold network, opening feedback and retained spread | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/after-cold-throttled.webm) |
| 11.17s decode hold | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/decode-gap-11170.webm) |
| Failure and retry | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/failure-retry.webm) |
| Reduced motion | [Recording](../../../evidence/rill-school-day-restoration-2026-12-11/after-reduced.webm) |
| Turning spread and pending state | [Desktop](../../../evidence/rill-school-day-restoration-2026-12-11/after-desktop-turn-1.png), [mobile](../../../evidence/rill-school-day-restoration-2026-12-11/after-mobile-turn-1.png), [retained picture](../../../evidence/rill-school-day-restoration-2026-12-11/decode-gap-pending.png), [320px failure feedback](../../../evidence/rill-school-day-restoration-2026-12-11/failure-status-320.png) |

Per-run JSON alongside each recording retains events, image decode/resource timings, animation definitions and sampled selected/pending/displayed states.

## Exact changed files and Git

Only these five repository paths changed relative to this bounded pass's starting snapshot:

1. `apps/little-rill/theme/little-rill/assets/site.js`: School Day state/readiness/turn controller; remove its competing observer entries.
2. `apps/little-rill/theme/little-rill/assets/completion.css`: scoped leaf containment, static art, pending/error feedback and reduced motion.
3. `apps/little-rill/theme/little-rill/functions.php`: content-derived opening preload and progressive initial/no-JS School Day markup.
4. `apps/little-rill/AGENTS.md`: record bounded authorization, pending approval and continued freeze elsewhere.
5. `apps/little-rill/SCHOOL-DAY-RESTORATION-REVIEW.md`: this handover.

Evidence scripts, snapshots, screenshots, JSON and recordings are under project-local `evidence/rill-school-day-restoration-2026-12-11/`, outside the website repository. No product dependencies were added. JavaScript syntax, PHP syntax and Git whitespace checks passed.

Branch remains `codex/refine-two-homepages`; HEAD remains `b3df22897b585b26f4330c3c7e55edf9dce5d639`. Working tree remains dirty with the earlier uncommitted work preserved; nothing staged or committed. [Final preservation/change inventory](../../../evidence/rill-school-day-restoration-2026-12-11/final-changes.json) and [complete working-tree status](../../../evidence/rill-school-day-restoration-2026-12-11/final-working-tree.txt) distinguish this pass from that existing work. Footer, programme cards, other pages, shared hyperlinks and cross-document transition sources remain byte-identical to the starting snapshot.

**Stop: founder visual approval of this interaction only. Do not proceed to Stage 2 or broader design work.**
