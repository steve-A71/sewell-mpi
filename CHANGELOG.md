# MPI shared change log

| Date | Version / checkpoint | Change / status | Verification |
|---|---|---|---|
| 2026-12-07 | 1.0 | Standalone Conventional script generator, CapCut copy workflow. | Recovered original HTML; syntax check on Dec 8. |
| 2026-12-07 | 2.0 early photo test | Added standard and extra photo slots, image capture/import, review and saved inspection. | Recovered earlier HTML and verified identical to archived deployment index; syntax check. |
| 2026-12-08 | 2.0 BEV branch | Separate Conventional/BEV modes; prior real vehicle test; exclude 12V battery and rotor/drum checks moving forward. Local preview and compatible save/open. | Latest recoverable saved inspection source includes branch/exclusions; live site parity not verified. |
| 2026-12-08 | Handoff checkpoint | Removed embedded inspection JSON from newer source. No changes to app logic. Packaged clean app plus requirements and prompt. | Syntax checks passed; no functional retest. |
| 2026-12-09 | 3.0 Stage 1 voice test | New repo layout for GitHub Pages (code only). Added `voice-test/`: on-device Kokoro voices (6 male), pace and engine options, synthetic inspection read section by section, per-phone timing and copyable results. 1.0 and 2.0 copied unchanged to `legacy/`. | Headless Chrome at phone size: page renders, 6 voices, 9 sections, pronunciation rules (Sewell, F-150, Mach-E) checked, download-failure path shows message. Actual voice generation NOT tested (model host unreachable from Claude's workspace); needs iPhone and Samsung test. |
| 2026-12-09 | 3.0 Stage 1 voice test, fix 1 | Fixed hang on the last sentence of each section (kokoro-js 1.2.1 stream bug; closed splitter now used). Moved voice engine into a background worker so the page stays responsive; added elapsed-time display. | On Steve's PC in the built-in browser (pane hidden): full 9-section sample, Michael at pace 1.0, completed: 84.3 s narration generated in 177.9 s (0.47x real time, before the worker change). Worker version syntax-checked; live retest below. |
| 2026-12-10 | 3.0 Stage 1 voice test, fix 2 | Trimmed silence around each sentence (engine returned about 0.4 s before and 0.5 s after every sentence, about 0.9 s of dead air between sentences; now about 0.24 s). Added pace options 1.05 (new default) and 1.1. | Measured on Steve's PC: brake section, Michael at 1.0, lead/tail silence 390-430 ms / 510-800 ms per sentence before the change; no pause found between "brake" and "pads" inside any sentence. iPhone results so far: Michael 84.3 s in 170.2 s, Fenrir 73.9 s in 146.8 s, Puck (0.9) 78.3 s in 152.5 s, all Standard engine; Graphics chip engine stalled on section 1 after 260 s. |
| 2026-12-10 | 3.0 Stage 1 voice test, blend | Added voice blend: base voice plus a second voice at 0 to 50 percent (default Puck + 20% Michael); added pace 1.15; Puck is the default voice; sample brake wording changed to "Next, we measured your brake pads in millimeters." to avoid the drawn-out "pads" at the end of a short sentence. | Steve's iPhone at pace 1.05 (silence trimmed): Puck 59.5 s audio in 141.0 s, Fenrir 62.0 s in 140.9 s, Michael 67.9 s in 162.2 s. Blend verified on Steve's PC; see chat. |
| 2026-12-10 | 3.0 Stage 1 voice chosen | Narration voice set: Puck with 10 percent Michael blend, pace 1.1. Voice test now opens on these settings. | Steve's iPhone: Puck + 10% Michael at 1.1 made 58.2 s of narration in 140.7 s; at 1.05, 59.8 s in 149.6 s. Samsung run still needed to close Phase 1. |
| 2026-12-10 | 3.0 Stage 1 brake wording | Sample narration says "brake linings" instead of "brake pads" (Steve heard "paads" even mid-sentence). | Awaiting Steve's listen on iPhone. |
| 2026-12-10 | 3.0 Stage 1 grouped readings | Sample narration groups matching readings by axle: "Both front tires are at 7, and both rear tires are at 6"; brakes "Both front linings are at 8. The left rear is at 6, and the right rear is at 5." Grouping rules to be built into the v3 script builder. | Awaiting Steve's listen on iPhone. |
| 2026-12-10 | Narration standard locked | Added NARRATION-STANDARD.md: voice (Puck + 10% Michael, pace 1.1), "linings" wording and "Brake pads (linings)" screen label, axle-grouped readings, pronunciations, per-dealer settings. | Steve approved "linings" and grouped readings by ear on iPhone: 55.2 s narration made in 137.0 s. |
| 2026-12-10 | Pronunciation: Ford model numbers | Broadened the "fifty" rule to F-150 through F-750, E-350/E-450 and Transit-150/250/350, with or without hyphen, any case. | Node test: F150, f-150, F 250, E-350, Transit-250 now spoken as "one-fifty" style; F-600 unchanged. |
| 2026-12-10 | Phase 1 closed | Voice selection gate met. POAM doc updated: Phase 1 marked Done, current status updated. | iPhone timing recorded (55.2 s narration in 137.0 s). Technician's Samsung ran the test successfully (reported by Steve); its timing was not captured because the results could not be sent back. Capture Android timing in Phase 2 or Phase 4. |
| 2026-12-11 | Phase 2 video test (prototype) | Added `video-test/`: invented F-150 inspection with editable tire and lining readings (axle grouping), 13 photo slots (sample or own test photos), locked voice, black greeting and closing, photos timed to each section's measured audio, optional 0.3 s fade, 1080 x 1920 MP4 by WebCodecs (H.264 + AAC) with MediaRecorder real-time fallback, save via share sheet or download, clear from app, timing results. Shared voice worker in `engine/`; MP4 muxer 5.2.2 (MIT) vendored in `lib/`. | Syntax checked. Headless Linux Chrome has no H.264 encoder, so encoding is tested on Steve's PC and phones next. |

## Future entries (copy per revision)
- Date / version:
- Base version / filename:
- Environment (ChatGPT or Claude):
- User-approved change:
- Files changed:
- Tests actually run / results:
- Known issues:
- Next action:
- Steve approval / live deployment status:
