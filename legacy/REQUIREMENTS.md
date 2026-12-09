# Requirements and technical continuation notes

## Non-negotiable workflow
1. Technician selects Conventional or Battery electric (BEV), enters technician, vehicle, optional customer and mileage, and records only findings actually checked.
2. Capture camera photos or select existing photos; batch upload in correct order; review thumbnails and measurements. Save a local inspection HTML before closing/refreshing.
3. Reopen the saved inspection, verify all data/photos and review generated guest-friendly narration. Blank findings should not be narrated as checked. Never invent a measurement, condition, repair or recommendation. Require details on concern selections as applicable.
4. Generate finished guest-facing MP4 with a black introductory screen, synchronized photo sequence and narration. Review before sending through the dealership's approved workflow. Current workaround: save/upload inspection for external rendering, or use 1.0 script with CapCut. Direct MP4 export is a goal, not an existing feature.

## Conventional inspection (current code order)
- Tires: LF, RF, LR, RR tread depth in 32nds of an inch, wear/condition, appropriate recommendations.
- Brake pads: LF, RF, LR, RR in millimeters; condition/monitoring/recommendation.
- Front suspension; rear suspension; engine compartment (visible leaks); fluid levels; engine air filter; wiper blades.
- Additional findings or recommendations (optional).
- Four tire photo slots, four brake photo slots, one per remaining section: 14 standard slots; support extras.

## BEV inspection (current recovered code order)
- Tires and brake pads (same wheel order and units). Tire recommendation dropdown is disabled/hidden in BEV code; do not change without Steve's review.
- Front suspension, steering linkage, brake lines and hoses.
- Rear suspension, shocks/struts, linkage, brake lines and hoses.
- Fluid leaks; high-voltage battery enclosure (visible dents/damage); EV battery cooling system, hoses and piping.
- Front wipers; rear wiper (supports Not equipped, with photo section hidden).
- Additional findings or recommendations.
- Explicit decision: remove 12V battery checks and rotors/drums from future BEV guest-facing videos. Keep prior completed video unchanged. Do not reintroduce retired sections. This is a guest video selection, not a replacement for required Ford service procedures.
- Ford BEV VCU form originally used to select scope. Historical selected row numbers: 1–3, 5–8, 19, 20, 25–29 before later removals. Do not infer labels or service thresholds from numbers without the original readable form; active code is the current implementation reference.

## Presentation and voice
- Restore Version 1.0 wording/flow as the baseline; don't rewrite unnecessarily. Introduce a natural professional technician-to-guest tone, not a computer reading a checklist.
- Keep the black intro, then display photos for the corresponding narrated section. Preserve chronological wheel positions and actual photo-to-finding mapping. Allow sufficient time to see each photo; avoid flashing last photos or narrating unrelated photos.
- Existing output target 60–90 seconds, not a hard limit if safety/clarity requires longer. V1 estimates at 140 words/minute; recovered V2 estimates at 174. Measure actual speech durations instead of assuming word count timing.
- Pronounce Sewell, Mach-E, F-150, mileage, 32nds of an inch, millimeters and names correctly. Test voices using synthetic inspection scripts first; use human-approved pronunciation, pacing and pauses, not forced robotic speed. Do not imply the voice is Steve's own if synthesized.
- Proposed export: portrait 1080x1920 MP4, H.264 video/AAC audio, matching recovered example. Exact caption style/transitions and encoding parameters require Steve's approval. Preserve photo aspect ratio without hiding critical evidence.
- Use a segment manifest linking section ID, verified text, photos, individual audio duration and timeline. Render after audio duration is known. Support photo-only and text-only sections without mismatches. No fabricated findings; technician approves final narration.

## Current technical implementation (from recovered HTML)
- Self-contained HTML/CSS/vanilla JS; no server required for form and preview. Responsive layout, local file picker/camera, resize using canvas/JPEG; photos held in memory.
- Conventional IDs: t,b,s,r,e,f,a,w. BEV IDs: t,b,front,rear,leaks,pack,cool,fw,rw. Wheel positions: Left front, Right front, Left rear, Right rear.
- `update()` generates narration and `spokenSections`; `setMode()` builds branch; `choose()` asynchronously imports images; `draw()` renders photos; `edit()` replaces, removes, retakes or moves/swaps images.
- Save creates standalone HTML with a `<script id="snapshot" type="application/json">` payload. Snapshot fields: `mode`, `fields`, `state`, `areaIds`, `pictures`. Photo arrays use JPEG data URLs or null. Save disabled during import. `loadInspection()` and `inspectionPhotos()` restore by section ID; compatibility code handles older BEV layouts with retired sections. Preserve legacy import.
- Local preview uses browser `speechSynthesis` and estimated timers. It is not a production audio file generator; it may depend on OS/browser voices. Existing preview selects local US English and uses pronunciation substitutions. Verify changes across actual shop devices.
- Previous right rear tire photo did not persist; subsequent save was usable, but regression testing is required. Saved file may be large with embedded images; never confuse an older downloaded file with the latest one.

## Acceptance checklist (before changing live app)
- [ ] V1 unchanged and still available as fallback.
- [ ] Conventional and BEV modes both render; no retired BEV sections appear.
- [ ] All four wheel photos map to correct slots, especially RR tire; batch import, camera, extras, edit/move/replace/remove work.
- [ ] Save then close/reopen in fresh browser; compare every field, every selected finding and every photo by section/position. Verify old BEV backups import without shifting sections. Test optional rear wiper, absent photos, blank findings, and failed imports.
- [ ] Script matches actual findings, notes and recommendations; contradictory brake selections blocked; no unsupported claims. Review alternate measurements and unequal wheel readings.
- [ ] Mode changes/reset do not silently discard inspection data; review guardrails and retain technician when starting new vehicle.
- [ ] Black intro preserved; audio natural and intelligible; photos align with the corresponding spoken section; no photos skipped or cut prematurely. Steve approves sample.
- [ ] Final MP4 plays on technician and guest devices with audio; inspect duration, orientation, sync and file size; demonstrate approved delivery workflow.
- [ ] Capture/export works without consuming Work credits on every RO; failure recovery and manual fallback documented.
- [ ] Verify with mock data; security, retention, deployment and dealership approval addressed before real guest use.

## Development priorities
P0: Finish current RO/video first if needed; do not spend credits on unrelated redesign. Maintain V1/CapCut fallback. Freeze a working copy for Friday demo.
P1: Preserve current source and improve narration: A/B voice tests, 1.0 script structure, black intro and timing. Make small changes and test one at a time.
P2: Fix persistence regressions and build repeatable export independent of any chat assistant. Consider approved local workstation or dealership-managed backend using a suitable TTS engine and FFmpeg. Compare browser-only video export limitations vs backend MP4 reliability. Do not assume cloud or personal infrastructure is permitted.
P3: Add automatic MP4 export, recoverable jobs, logs without guest PII, explicit retention/deletion controls and a maintainable deployment only after approval. These are proposed design directions, not committed architecture.

## Working agreement between ChatGPT and Claude
One canonical version at a time; never overwrite original files. Work on one change set, provide complete revised HTML (or clearly documented diff), version number, test outcomes and remaining risks. Return artifacts and updated changelog to the other environment. Do not claim testing, deployment, voice generation or rendering succeeded without evidence. Prefer step-by-step collaboration with Steve; avoid unrequested redesign and expensive operations. Ask before changing inspection logic or approved narration. Use a neutral synthetic test record for development.
