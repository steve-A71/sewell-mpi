# MPI shared change log

| Date | Version / checkpoint | Change / status | Verification |
|---|---|---|---|
| 2026-12-07 | 1.0 | Standalone Conventional script generator, CapCut copy workflow. | Recovered original HTML; syntax check on Dec 8. |
| 2026-12-07 | 2.0 early photo test | Added standard and extra photo slots, image capture/import, review and saved inspection. | Recovered earlier HTML and verified identical to archived deployment index; syntax check. |
| 2026-12-08 | 2.0 BEV branch | Separate Conventional/BEV modes; prior real vehicle test; exclude 12V battery and rotor/drum checks moving forward. Local preview and compatible save/open. | Latest recoverable saved inspection source includes branch/exclusions; live site parity not verified. |
| 2026-12-08 | Handoff checkpoint | Removed embedded inspection JSON from newer source. No changes to app logic. Packaged clean app plus requirements and prompt. | Syntax checks passed; no functional retest. |
| 2026-12-09 | 3.0 Stage 1 voice test | New repo layout for GitHub Pages (code only). Added `voice-test/`: on-device Kokoro voices (6 male), pace and engine options, synthetic inspection read section by section, per-phone timing and copyable results. 1.0 and 2.0 copied unchanged to `legacy/`. | Headless Chrome at phone size: page renders, 6 voices, 9 sections, pronunciation rules (Sewell, F-150, Mach-E) checked, download-failure path shows message. Actual voice generation NOT tested (model host unreachable from Claude's workspace); needs iPhone and Samsung test. |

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
