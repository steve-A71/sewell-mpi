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
| Tire unit line | "We measured the tread depth in thirty-seconds of an inch." stated once before the readings | 2026-12-10 |

## Layout matches the Tekion MPI (2026-12-11)

Per Steve: the app follows the Tekion MPI sheet the technician submits, with the same sections, groups, item names and order, so the video and the sheet show the same findings (the closing tells the guest they match). Target video length: 1 to 1.5 minutes. This replaces the 2026-12-10 section list (front and rear suspension sections, brake lines and hoses, shocks or struts, the single leak and fluid checks, the BEV high-voltage enclosure and battery cooling items), which are not on the Tekion sheet.

Sections and groups: Tires (Tread Depth LF, RF, LR, RR, optional dual wheels; Tire Pressure, Condition & Age: alignment, balance, rotation needed), Brakes (Brake Pads LF, RF, LR, RR), Interior & Exterior (Lights: three Tekion light items; Wipers), Under Hood (Fluid Levels: oil, cooling system, brake fluid, washer fluid, DEF optional; Filters: cabin and engine air; Belts and cooling system hoses; Battery condition, Good or Now only), Under Vehicle (Steering components, front and rear suspension; Fluid leaks: engine oil, cooling, transmission, differential optional). Battery electric vehicles hide engine-only items (oil level, DEF, engine air filter, belts, engine oil and transmission leaks).

Ratings match Tekion: Good (green), Soon (yellow), Now (red), N/A. Optional items start as N/A. "All good" buttons set every unrated item in a group or section to Good.

| Result | Spoken |
|---|---|
| All tires good | "All four tires are in good condition." (with dual wheels: "All of your tires") |
| Tires or linings Soon / Now | Grouped by axle: "Both front tires will need to be replaced soon." / "The left rear brake lining needs to be replaced now." then "Both rear tires are in good condition." or "The other tires are in good condition." |
| All linings good | "Your brake linings are in good condition." |
| Alignment, balance, rotation | Good items are not spoken. "We recommend a tire rotation at this visit." (Now), "… soon." (Soon), combined in one sentence when both |
| Interior & Exterior good | "Your lights and wiper blades are in good condition." |
| Under Hood good | "Under the hood, your fluid levels, air filters, belts and hoses, and battery are in good condition." |
| Under Vehicle good | "Underneath, your steering and suspension are in good condition, and we found no fluid leaks." |
| Partly good | Whole groups that are good are named by group; otherwise the good items are named one by one; N/A items are not spoken. |

Soon or Now on any other item: the technician may write their own wording; if left blank, the standard wording is used, for example "Your rear lights need attention now.", "We found a differential fluid leak that will need attention soon.", "Your wiper blades are worn, and we recommend replacing them." Each Soon or Now item needs a photo, except alignment, balance and rotation, and filters marked "Recommended from service history (filter not taken out)", which are spoken as "Based on your vehicle's service history, your cabin air filter is due for replacement." (Soon: "will be due for replacement soon"). Sections with nothing but good results do not need a photo; the video shows the Sewell card with the words. An optional section photo can be added.

## Guest details (permanent rule, 2026-12-10)

No VIN or customer-identifiable information is used. The only guest detail allowed is an optional courtesy title and last name for the greeting ("Hello Mr. Smith."). No first name, RO number, plate or other details. Version 2 files that held a customer name are imported without it.

## Intro and closing card (locked 2026-12-10)

Black background only. Approved by management 2026-12-11 with the voice and the disclaimer. Disclaimer shown on the intro and closing card: "Narration is computer-generated from your technician's inspection." Sewell Family of Companies logo (white) top center; the store name with the Sewell tree to its right in the bottom-right corner; the greeting and closing words centered.

## Ready-made inspection points

| Point | Spoken | Locked |
|---|---|---|
| Wash required before repair (Sewell Fleet Management vehicles only) | "Before we can complete the diagnosis and repair, the vehicle will need to be washed to remove the mud and debris from the area. This allows our technicians to diagnose correctly and avoid repeat diagnoses. Thank you for your understanding." | 2026-12-10 (approved by Steve; pending his listen) |

Only Sewell Fleet Management vehicles (Sewell Family of Companies subsidiary) get the wash point and its photo in the video. For all other guests the wash is a line item on the RO and is not mentioned in the video. The button appears only when the vehicle is marked "Sewell Fleet Management vehicle"; the video is blocked if a wash point is left on a vehicle that is not marked.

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

Sewell → "Sool"; Ford "fifty" models, with or without a hyphen and in any letter case: F-150 through F-750 → "F one-fifty" … "F seven-fifty", E-350 and E-450 → "E three-fifty" / "E four-fifty", Transit-150/250/350 → "Transit one-fifty" etc. (F-600 is left alone: "F six hundred" is how it is said); Mach-E → "Mach E"; BEV → "B E V"; MPI → "M P I"; BMW → "B M W"; GMC → "G M C"; Mr. → "Mister", Mrs. → "Missus", Ms. → "Mizz" (the period after a title is never treated as the end of a sentence). Kept in the dealer settings file.

## Stores

The technician picks their store once on each phone; the app remembers it. The store name appears in the lower right of the intro and closing card (shrunk to fit), and the closing line says "Thank you for choosing <store> for your vehicle's needs. These findings match your multi-point inspection sheet, and your service advisor can review them with you and answer any questions." The inspection-sheet sentence was added 2026-12-11 at Steve's request: the guest also receives the Tekion MPI sheet, so the video and the sheet must show the same findings. Stores: Sewell Ford Lincoln (closing says "Sewell Ford"), Sewell BMW of The Permian Basin, Sewell Chrysler Dodge Jeep Ram, Sewell Cadillac of Midland, Sewell Buick GMC of Midland, Sewell Chevrolet GMC. List kept in `engine/dealers.js`.

## Dealer settings (one file per store)

Dealer name and its spoken form, closing line, colors and logo, voice display name, inspection layouts and default points. Changing stores means changing this file only.
