# Narration standard (locked)

Decisions approved by Steve during Phase 1. The v3 app's script builder and voice settings follow this file. Change it only with Steve's approval and a CHANGELOG entry.

## Voice

| Setting | Value | Locked |
|---|---|---|
| Voice | Kokoro `am_puck` blended with 10% `am_michael` | 2026-12-10 |
| Pace | 1.1 | 2026-12-10 |
| Engine | Standard (WASM, q8). The graphics-chip engine stalled on iPhone and is not used. | 2026-12-10 |
| Silence | Each sentence trimmed to 0.12 s of silence at each end (about 0.24 s between sentences); 0.45 s between sections | 2026-12-10 |
| Voice display name | Set per dealer in the settings file; never presented as a real technician | Pending name |

## Wording

| Item | Rule | Locked |
|---|---|---|
| Brake term (spoken and written script) | "linings", never "pads" (the voice stretches "pads" to "paads") | 2026-12-10 |
| Brake label on the technician's screen | "Brake pads (linings)" | 2026-12-10 |
| Brake section opening | "Next, we measured your brake linings in millimeters." | 2026-12-10 |
| Brake monitoring line | "We recommend monitoring brake lining wear at your next service." | 2026-12-10 |
| Tire unit line | "We measured the tread depth in thirty-seconds of an inch." stated once before the readings | 2026-12-10 |

## Grouped readings (tires and brake linings)

Readings are grouped by axle; the simplest true sentence is used. Brake linings follow the same rules with "linings" in place of "tires".

| LF / RF / LR / RR | Spoken |
|---|---|
| all four equal (7/7/7/7) | "All four tires are at 7." |
| fronts equal, rears equal (7/7/6/6) | "Both front tires are at 7, and both rear tires are at 6." |
| fronts equal, rears differ (7/7/6/5) | "Both front tires are at 7. The left rear is at 6, and the right rear is at 5." |
| fronts differ, rears equal (7/6/6/6) | "The left front is at 7 and the right front is at 6. Both rear tires are at 6." |
| none equal (7/6/5/4) | "The left front is at 7, the right front is at 6, the left rear is at 5, and the right rear is at 4." |

Approved by ear on Steve's iPhone on 2026-12-10: grouped tire line and "Both front linings are at 8. The left rear is at 6, and the right rear is at 5."

## Pronunciation substitutions (spoken only)

Sewell → "Sool"; Ford "fifty" models, with or without a hyphen and in any letter case: F-150 through F-750 → "F one-fifty" … "F seven-fifty", E-350 and E-450 → "E three-fifty" / "E four-fifty", Transit-150/250/350 → "Transit one-fifty" etc. (F-600 is left alone: "F six hundred" is how it is said); Mach-E → "Mach E"; BEV → "B E V"; MPI → "M P I"; BMW → "B M W"; GMC → "G M C". Kept in the dealer settings file.

## Stores

The technician picks their store once on each phone; the app remembers it. The store name appears in the lower right of the intro and closing card (shrunk to fit), and the closing line says "Thank you for choosing <store> for your vehicle's needs." Stores: Sewell Ford Lincoln (closing says "Sewell Ford"), Sewell BMW of The Permian Basin, Sewell Chrysler Dodge Jeep Ram, Sewell Cadillac of Midland, Sewell Buick GMC of Midland, Sewell Chevrolet GMC. List kept in `engine/dealers.js`.

## Dealer settings (one file per store)

Dealer name and its spoken form, closing line, colors and logo, voice display name, inspection layouts and default points. Changing stores means changing this file only.
