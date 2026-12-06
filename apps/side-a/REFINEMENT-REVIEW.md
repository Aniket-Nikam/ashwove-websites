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
