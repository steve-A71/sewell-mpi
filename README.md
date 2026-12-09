# Sewell Ford Lincoln Video MPI

Static web app for technician multi-point inspections that produces a narrated guest video on the technician's own phone. This repository serves code only. No inspection data, photos, customer information or audio is stored or uploaded anywhere; everything runs and stays on the phone.

Contents: `voice-test/` is the Stage 1 on-device voice audition page. `legacy/` holds the unchanged 1.0 and 2.0 source and the original handoff notes. See `CHANGELOG.md` for the shared ChatGPT/Claude change log.

The voice engine is Kokoro-82M (Apache 2.0) running in the browser through kokoro-js; the model downloads once from Hugging Face and is cached by the browser.
