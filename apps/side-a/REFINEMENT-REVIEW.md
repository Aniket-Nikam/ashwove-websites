# SIDE A listening edition — founder review

Live source: `apps/side-a/public/`, served directly at http://127.0.0.1:8096/. Existing HTML/CSS/JavaScript/Node architecture and sample form behaviour are retained.

| Request | Implemented result |
| --- | --- |
| Music identity, sofa removal | Split hero with close-up vinyl/stylus artwork, cobalt display lettering, explicit record-club offer and record CTA. The room/sofa photograph is absent from the visible page. |
| Misplaced credit caption | Removed below-player caption. Required music/artwork credits live in the footer-linked credits document; performer and CC0 remain next to the performance. |
| Selected cover motion | All four cover artworks have gentle float/rotation; selected artwork has its own animation. Parent selection and inner artwork motion use separate elements. Reduced motion stays static. |
| Human music with usable rights | Founder-approved default: Kimiko Ishizaka's human Aria performance, CC0 recording/public-domain Bach composition. The complete unmodified recording is locally hosted. Exact provenance and checksum are retained. Three familiar tracks remain Spotify-only. |
| NCS | Terms rechecked; standalone player use needs written permission. No NCS audio is used. |
| Spacing and consistency | Compact section/player rhythm, 18px reading text and existing Barlow/Space Grotesk/Manrope roles. Cobalt, paper and ink govern tickets, controls and form. |
| Scroll to player | Selection immediately updates the record and scrolls the player into view; instant under reduced motion. Focus stays on the activating sleeve. |
| Tonearm | Decorative CSS arm remains removed. Actual native media and provider events drive platter/UI state. No stylus timing claim. |
| Ticket reference | Three staggered horizontal tickets on desktop, with scalloped/perforated edges, tear-off day/action stubs and directional form CTAs. Mobile becomes full-width vertical tickets with header stubs. Entrance, hover/focus and arrow transitions are included. |
| Form | Cobalt paper-ticket styling and live preview animation; inline validation, localStorage-only sample preferences and in-place confirmation retained. |

## Verification

`evidence/listening-edition/checks.json` records 320/390/650/768/1024/1440/1920px layout checks, no page overflow, 18px description text, four-track selection, native Aria playback/fade-in/pause/resume/ended events, ticket masks, form preselection and completion, no JavaScript errors, and zero violations in the sampled desktop axe WCAG A/AA scan. Desktop and phone full-page screenshots and hero views are beside that report. Evidence is ignored by Git.

The native recording's real ended event was exercised by seeking near its end. Full continuous five-minute listening, physical-device/screen-reader and Safari/Firefox testing remain. Spotify's natural preview-end event remains provider-dependent and is not claimed verified. Audio fades apply to native playback; the Spotify iframe API has no volume control. The CSS turntable and silent browser recordings do not claim frame-perfect audiovisual synchronization.

Human music source/licence details: `docs/MUSIC-RIGHTS.md` and `docs/aria-provenance.json`. No new generated images, paid assets, public deployment or customer contact.
# Tactile listening refinement — 6 December 2026

Visit whitespace follow-up: founder rejected the attempted wide form beneath the invitation (“No I didn't like this”; further reason not supplied). That uncommitted arrangement was reverted. Preserved the original side-by-side form and invitation, tightened the form spacing, stacked the heading over the disc, and placed the disc instructions alongside the disc. This balances the two columns without the previous empty lower-left area. Mobile remains unchanged. Six-width layout checks, local human audio, form submit/reset and axe scans passed. Updated section captures are in ignored `evidence/compact-listening/reflow-{form,confirmation}-*.png`. Founder visual review pending.

Latest compact-listening correction: founder rejected excessive visit/confirmation whitespace, the disc's synthesized sound and sound-choice menu, and the mobile horizontal cover rail. Confirmation now shrinks to its content instead of keeping the original form height. Wide desktop places the disc beside the introduction; mobile uses vertically stacked record rows with 110–148px covers and readable captions. The disc has no sound menu or synthesized audio: each new gesture randomly selects a different passage from the existing human CC0 Aria performance. It does not select among multiple songs. Tests cover six widths, form submit/reset, three nonrepeating playback starts, inertia/Stop, reduced motion and desktop/mobile axe scans. Captures/results: ignored `evidence/compact-listening/`. Earlier electro/menu descriptions below are superseded by this change.

Hero follow-up: founder asked to improve the landing introduction. Retained the turntable artwork and main record-discovery action. Added a centre-label identity mark, cobalt/ink headline hierarchy, shorter social listening copy, a vinyl button detail and small groove imprint. The two-column desktop composition becomes a compact stacked mobile composition. Title entrance and vinyl hover respect reduced motion. Captures: ignored `evidence/ritual-refinement/hero-new-{1440,1024,768,390,320}.png`. Five-width overflow/CTA checks and the existing player/form/accessibility suite passed. This is a proposed visual refinement; founder approval is pending.

Follow-up founder feedback: the selected-record card's underlines and divider treatment did not feel appropriate to music. Replaced that treatment with sleeve-back liner notes: a concentric vinyl emblem, playback-linked decorative level bars, a numbered label, a compact source button and a CC0 edition stamp. Preserved real text, attribution, readable sizes and equal card/player geometry. Fresh card captures: ignored `evidence/ritual-refinement/liner-{1440,390,320}.png`. Responsive, playback, form and accessibility checks passed again, including animation start/pause and no text underlining on the source control. Spotify's commercial-use restriction was separately reviewed and recorded in `docs/MUSIC-RIGHTS.md`; no provider or track removal was authorized by the legal question alone.

Founder requested more consistent readable type, tighter spacing, matched selected-record/player cards, full local playback controls, smoother music-related ticket motion, a themed form and a draggable record with inertia and sound.

- Kept the existing cobalt record-club identity, four real releases and official Spotify integration. Shared type roles use 18px reading text, 16px controls and 14px supporting text. Section spacing is reduced. Equal grid sizing matches both equipment panels on desktop and mobile.
- The local CC0 performance supports play/pause, ±10 seconds, a seek timeline, actual elapsed/total time and adjustable volume. The chosen volume survives playback restarts and fade-ins. Spotify timestamps come from its playback events; external seeking and volume are disabled with an explanation. Spotify's documented embed API has no volume method and documents `seek` for episodes, so the official music-player controls remain the authority.
- Tickets ease from their resting angle on hover/focus, with a moving equalizer motif and directional arrow. A conflicting generic reveal transform was removed from their cascade. The form has a cobalt admission masthead, matching controls and a perforated sample ticket; its old internal rotation was removed.
- The form-side disc supports pointer capture, circular dragging, inertial deceleration, keyboard flicks/arrows, Escape/Stop, and piano/electro/silent choices. Main playback and the interactive disc silence one another. Reduced-motion mode disables inertia and sound. Backgrounding the page stops both.
- Local preview: http://127.0.0.1:8096/ from `apps/side-a/server.cjs`, serving this checkout's `public/` directly, without a build step. No public deployment.

Validation: source check and syntax checks; real Chromium at 1440×900, 1024, 768, 390×844 and 320×844; equal panel geometry, no horizontal overflow, local audio controls, provider selection, form confirmation/reset, pointer/keyboard inertia and reduced-motion fallback. Axe WCAG A/AA checks found zero violations on desktop and mobile. Local review captures and detailed results are in ignored `evidence/ritual-refinement/`.

Limits: familiar-track playback is still subject to Spotify's region/account/preview rules. Sound lifecycles are verified programmatically; the motion review video is silent. Touch layout is tested in Chromium emulation, not on physical iOS/Android hardware. Founder visual approval remains pending.
