# Sewell Ford Lincoln | Video MPI development handoff
**Prepared December 8, 2026 • Project owner: Steve, Ford Senior Master Technician**

## Purpose
Build a technician-friendly multi-point inspection (MPI) application that captures actual findings and photos and produces a guest-facing narrated MP4. The tool must help close repair orders (ROs) without requiring an AI assistant to render every video. ChatGPT remains the primary development conversation; Claude is a secondary development environment. Preserve the existing work and maintain portable versioned source.

## Current state
- Version 1.0 is the working script generator. It produces a customer-friendly 60–90 second target script for CapCut text-to-speech. Keep it available as a fallback.
- Version 2.0 adds photo capture, photo review, save/open inspection, Conventional and BEV branches, and an estimated in-browser preview. It does not currently export a finished narrated MP4 directly; that step has relied on external/assistant processing.
- Public prototype URL previously used for testing: https://mpi-2-photo-test.arisendrake6.chatgpt.site (historical reference; current availability and deployed source parity not verified). Do not upload actual guest information to a public service without dealership approval.
- First BEV real-world test: service manager's Mach-E. The video was usable; primary feedback was that narration sounds too robotic. Approximate video length 66 seconds. Retain black intro. Improve image timing and transitions.
- Second real-world video: Fusion; a 65.9-second H.264/AAC portrait MP4 was recovered from the project library. Content/approval/RO closure not verified. Actual customer materials are deliberately excluded from this development package.
- Target demonstration: Friday morning, December 11, 2026. Reliable existing workflow takes priority over expanding scope.

## Included source files
| File | Role |
|---|---|
| `source/Sewell-MPI-1.0.html` | Original recovered working script generator; preserve its flow and wording. |
| `source/MPI-2.0-recovered-clean.html` | Most recent recoverable app code, extracted from a saved December 8 inspection HTML by clearing the embedded JSON snapshot (customer fields, findings and photos). Start here. |
| `source/MPI-2.0-earlier-photo-test.html` | Earlier December 7 prototype; reference only, not the active base. |
| `REQUIREMENTS.md` | Decisions, workflow, acceptance criteria and implementation plan. |
| `CLAUDE-PROMPT.txt` | Paste into Claude after uploading the handoff and source files. |
| `CHANGELOG.md` | Shared cross-platform change log. |

All three HTML scripts passed JavaScript syntax checks (Node). No functional browser/mobile or camera test was run during handoff preparation. The recovered app is not verified byte-for-byte against the currently deployed site. No feature changes were made in this package; the latest source was sanitized only. No server, TTS credentials or production deployment is provided.

## Using Claude
Unzip the package locally. Upload START-HERE.md, REQUIREMENTS.md, CHANGELOG.md and the two current source files individually into a Sewell-approved Claude project (include the earlier prototype only if needed). If HTML uploads are unsupported, upload the source as plain text with a .txt extension. Paste CLAUDE-PROMPT.txt. Do not assume Claude can synthesize speech, render video, run FFmpeg, or publish a site: verify available capabilities before depending on them. Keep a local copy of every revision and bring the new code and change log back to ChatGPT.

## Data handling
Use invented vehicles, names and test measurements plus non-identifying photos for development. Do not share customer names, VINs, ROs, license plates, identifying photographs, or audio/video with unapproved services. Confirm dealership rules for AI accounts, storage, retention, APIs, voice services and hosting. No personal homelab or external rendering service should receive real guest data without explicit approval.
