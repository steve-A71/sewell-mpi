// Inspection layout and the guest script, following NARRATION-STANDARD.md.
// Sections follow the Tekion MPI order, but the app is a short visual for the guest, not a copy of Tekion.
// Tire and brake readings start as good (the measurement shows they were checked); everything else starts
// unchecked (gray) until the technician taps the group's All good or rates each item.

// Item: [id, name on the tech's screen, options]
//  opt: 'dual' shows only with dual rear wheels; true = optional item (starts N/A)
//  noBev: not shown on battery electric vehicles; bevOnly: battery electric vehicles only
//  passFail: Good or Now only (no Soon)
export const SECTIONS = [
 { id: 'tires', label: 'Tires', groups: [
  { id: 'tread', label: 'Tread Depth', kind: 'tread', items: [['tread_lf', 'Left Front'], ['tread_rf', 'Right Front'], ['tread_lr', 'Left Rear'], ['tread_rr', 'Right Rear'], ['tread_dr', 'Dual Wheel (Right Side)', { opt: 'dual' }], ['tread_dl', 'Dual Wheel (Left Side)', { opt: 'dual' }]] },
  { id: 'tirecare', label: 'Tire Pressure, Condition & Age', kind: 'service', items: [['align', 'Alignment needed'], ['balance', 'Balance needed'], ['rotate', 'Rotation needed']] }
 ] },
 { id: 'brakes', label: 'Brakes', groups: [
  { id: 'pads', label: 'Brake Pads', kind: 'pad', items: [['pad_lf', 'Left front'], ['pad_rf', 'Right front'], ['pad_lr', 'Left rear'], ['pad_rr', 'Right rear']] }
 ] },
 { id: 'ie', label: 'Interior & Exterior', lead: '', groups: [
  { id: 'lights', label: 'Lights', good: ['lights', true], items: [['lt_front', 'Headlights/Turn Signals/High Beams/Fog Lights', { passFail: true }], ['lt_rear', 'Tail Lights/Turn Signals/Brake Lights/Reverse Lights', { passFail: true }], ['lt_lamps', 'Exterior Lamps/Hazard Lights', { passFail: true }]] },
  { id: 'wipers', label: 'Wipers', good: ['wipers', true], items: [['wipers_f', 'Front Wipers'], ['wipers_r', 'Rear Wipers', { opt: true }]] }
 ] },
 { id: 'hood', label: 'Under Hood', lead: 'Under the hood, ', photos: 4, photoHint: 'General photos, up to 4 (optional)', groups: [
  { id: 'fluids', label: 'Fluid Levels', goodSentence: 'We topped off any fluids that needed it, and all levels are now within range.', items: [['oil', 'Engine Oil Level', { noBev: true }], ['coolant', 'Coolant Level'], ['brakefluid', 'Brake Reservoir Fluid'], ['washer', 'Windshield Washer Fluid'], ['def', 'Diesel Exhaust Fluid (DEF)', { opt: true, noBev: true }]] },
  { id: 'filters', label: 'Filters & Cooling Systems', good: ['air filters', true], items: [['cabin', 'Cabin Air Filter', {}], ['airfilter', 'Engine Air Filter', { noBev: true }]] },
  { id: 'belts', label: 'Belts and Hoses', good: ['belts and hoses', true], items: [['belts', 'Belts: Engine, Accessory, Serpentine and/or V-drive', { noBev: true }], ['hoses', 'Cooling System Hoses', { noBev: true }]] },
  { id: 'battery', label: 'Battery', good: ['battery', false], items: [['battery', 'Battery Condition', { passFail: true, noBev: true }]] }
 ] },
 { id: 'under', label: 'Under Vehicle', lead: 'Underneath, ', photos: 4, photoHint: 'General photos, up to 4 (front and rear suspension, lines and hoses)', groups: [
  { id: 'steer', label: 'Steering/Suspension', good: ['steering, suspension, and brake lines and hoses', true], items: [['steering', 'Steering Components'], ['fsusp', 'Front Suspension Components'], ['rsusp', 'Rear Suspension Components'], ['lines', 'Brake Lines and Hoses']] },
  { id: 'hv', label: 'High-Voltage Battery', kind: 'enclosure', items: [['enclosure', 'Battery Enclosure', { bevOnly: true }]] },
  { id: 'leaks', label: 'Check For Fluid Leaks', kind: 'leaks', items: [['leak_oil', 'Engine Oil Leaks', { noBev: true }], ['leak_cool', 'Cooling System Leaks'], ['leak_trans', 'Transmission System Leaks', { noBev: true }], ['leak_diff', 'Differential', { opt: true }]] }
 ] }
];

// Spoken names: [name, plural]
const SPOKEN = {
 lt_front: ['front lights', true], lt_rear: ['rear lights', true], lt_lamps: ['exterior and hazard lamps', true], wipers_f: ['front wipers', true], wipers_r: ['rear wiper', false], lines: ['brake lines and hoses', true], enclosure: ['high-voltage battery enclosure', false],
 oil: ['engine oil level', false], coolant: ['coolant level', false], brakefluid: ['brake fluid', false], washer: ['washer fluid', false], def: ['diesel exhaust fluid', false],
 cabin: ['cabin air filter', false], airfilter: ['engine air filter', false], belts: ['belts', true], hoses: ['cooling system hoses', true], battery: ['battery', false],
 steering: ['steering components', true], fsusp: ['front suspension', false], rsusp: ['rear suspension', false],
 leak_oil: ['engine oil leak'], leak_cool: ['coolant leak'], leak_trans: ['transmission fluid leak'], leak_diff: ['differential fluid leak']
};
const SERVICE = { align: 'an alignment', balance: 'a wheel balance', rotate: 'a tire rotation' };

// Which items are on this vehicle
export function visible(insp, it) {
 const o = it[2] || {};
 if (o.opt === 'dual' && !insp.dual) return false;
 if (o.noBev && insp.mode === 'bev') return false;
 if (o.bevOnly && insp.mode !== 'bev') return false;
 return true;
}
export const isOptional = it => (it[2] || {}).opt === true;
// Soon or Now on these needs a photo of what was found (tires and brakes already have theirs).
export function needsPhoto(group, it) {
 return !(group.kind === 'tread' || group.kind === 'pad' || group.kind === 'service');
}
// The rating, where nothing tapped means good.
// Items that count as good without a tap: tire and brake readings, and alignment, balance and rotation.
export const DEFAULT_GOOD = new Set(SECTIONS.flatMap(s => s.groups).filter(g => g.kind === 'tread' || g.kind === 'pad' || g.kind === 'service').flatMap(g => g.items.map(it => it[0])));
// The rating: 'good', 'soon', 'now', 'na', or undefined when not checked yet.
export const ratingOf = (insp, id) => (insp.r || {})[id] || (DEFAULT_GOOD.has(id) ? 'good' : undefined);

// What the guest hears for a Soon or Now item, unless the technician wrote their own.
// Soon = next service interval.
const NEXT = 'at your next service interval';
const article = n => /^[aeiou]/i.test(n) ? 'an' : 'a';
export function defaultText(id, r) {
 const now = r === 'now';
 const [n, pl] = SPOKEN[id] || [id, false];
 const it = pl ? 'them' : 'it', are = pl ? 'are' : 'is';
 if (id === 'airfilter') return now ? 'You can see the dirt in the pleats of your engine air filter. We recommend replacing it to help keep dust out of the engine.' : `Your engine air filter is getting dirty. We recommend replacing it ${NEXT}.`;
 if (id === 'cabin') return now ? 'You can see the dirt in the pleats of your cabin air filter. We recommend replacing it to help keep the air inside your vehicle clean.' : `Your cabin air filter is getting dirty. We recommend replacing it ${NEXT}.`;
 if (id === 'wipers_f') return now ? 'Your front wiper blades are worn, and we recommend replacing them.' : `Your front wiper blades are starting to wear. We recommend replacing them ${NEXT}.`;
 if (id === 'wipers_r') return now ? 'Your rear wiper blade is worn, and we recommend replacing it.' : `Your rear wiper blade is starting to wear. We recommend replacing it ${NEXT}.`;
 if (id === 'belts' || id === 'hoses') return now ? `Your ${n} ${are} worn, and we recommend replacing ${it}.` : `Your ${n} ${are} starting to show wear. We recommend replacing ${it} ${NEXT}.`;
 if (id === 'battery') return 'Your battery did not pass its test, and we recommend replacing it.';
 if (id === 'lt_front') return 'One of your front lights is out and needs to be replaced.';
 if (id === 'lt_rear') return 'One of your rear lights is out and needs to be replaced.';
 if (id === 'lt_lamps') return 'One of your exterior lamps is out and needs to be replaced.';
 if (id.startsWith('leak_')) return now ? `We found ${article(n)} ${n}. We recommend having it repaired to avoid additional component damage.` : `We found a minor ${n}. We recommend having it repaired ${NEXT} to avoid additional component damage.`;
 if (id === 'enclosure') return now ? 'We found damage to the high-voltage battery enclosure that needs attention now.' : `We found damage to the high-voltage battery enclosure. We recommend having it checked ${NEXT}.`;
 // fluids, steering, suspension, brake lines
 return now ? `Your ${n} ${pl ? 'need' : 'needs'} attention now.` : `We recommend having your ${n} checked ${NEXT}.`;
}

// Tire recommendation (spoken). [value, label, sentence, sheet rows it needs as Soon or Now]
export const TIRE_RECS = [
 ['', 'No recommendation', '', []],
 ['rotate-next', 'Rotate at next service', 'We recommend rotating your tires at your next service.', ['rotate']],
 ['rotate', 'Rotate tires', 'Our recommendation is to rotate your tires.', ['rotate']],
 ['align', 'Check alignment', 'Our recommendation is to check the alignment.', ['align']],
 ['rotate-align', 'Rotate and check alignment', 'Our recommendation is to rotate your tires and check the alignment.', ['rotate', 'align']],
 ['replace-front', 'Replace front tires', 'Our recommendation is to replace the front tires.', ['tread_lf', 'tread_rf']],
 ['replace-rear', 'Replace rear tires', 'Our recommendation is to replace the rear tires.', ['tread_lr', 'tread_rr']],
 ['replace-all', 'Replace all four tires', 'Our recommendation is to replace all four tires.', ['tread_lf', 'tread_rf', 'tread_lr', 'tread_rr']]
];

// ---------- Text helpers ----------
// Split into sentences, but not after a courtesy title (Mr. Smith).
export const sentencesOf = t => (t || '').split(/(?<!\b(?:Mr|Mrs|Ms)\.)(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean);
export function sentence(t) {
 t = (t || '').trim().replace(/\s+/g, ' ');
 if (!t) return '';
 t = t[0].toUpperCase() + t.slice(1);
 return /[.!?]$/.test(t) ? t : t + '.';
}
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
function list(names) {
 if (names.length < 2) return names.join('');
 if (names.length === 2) return names.join(' and ');
 return names.slice(0, -1).join(', ') + ', and ' + names.at(-1);
}
export function grouped([lf, rf, lr, rr], noun) {
 if (lf === rf && rf === lr && lr === rr) return `All four ${noun} are at ${lf}.`;
 if (lf !== rf && lr !== rr) return `The left front is at ${lf}, the right front is at ${rf}, the left rear is at ${lr}, and the right rear is at ${rr}.`;
 const front = lf === rf ? `Both front ${noun} are at ${lf}` : `The left front is at ${lf} and the right front is at ${rf}`;
 const rear = lr === rr ? `both rear ${noun} are at ${lr}` : `the left rear is at ${lr}, and the right rear is at ${rr}`;
 if (lf === rf && lr === rr) return `${front}, and ${rear}.`;
 return `${front}. ${rear[0].toUpperCase() + rear.slice(1)}.`;
}
// Brake linings flagged Soon or Now, grouped by axle.
function brakeSentences(pairs) {
 const flagged = pairs.flatMap(p => [p[0], p[1]]).some(([, r]) => r === 'soon' || r === 'now');
 if (!flagged) return ['Your brake linings are in good condition.'];
 const out = [];
 for (const [[lName, l], [rName, r], axle] of pairs) {
  const say = (who, rating, both) => rating === 'now'
   ? `${who} ${both ? 'need' : 'needs'} to be replaced now.`
   : `${who} ${both ? 'are' : 'is'} getting thin. We recommend replacing ${both ? 'them' : 'it'} ${NEXT}.`;
  if (l === r && (l === 'soon' || l === 'now')) out.push(say(`Both ${axle} brake linings`, l, true));
  else {
   if (l === 'soon' || l === 'now') out.push(say(`The ${lName} brake lining`, l, false));
   if (r === 'soon' || r === 'now') out.push(say(`The ${rName} brake lining`, r, false));
  }
 }
 out.push('The other brake linings are in good condition.');
 return out;
}
const clean = v => String(v ?? '').trim();
const num = v => { const s = clean(v); return /^\d+(\.\d+)?$/.test(s) ? String(Number(s)) : null; };

// ---------- Script ----------
// Returns { sections: [{ id, label, card, photos, sentences: [{ text, photos?, group? }] }], issues: [text] }
// Photos are left as the app's own photo objects; the renderer turns them into pictures.
export function buildScript(insp, dealer, closingLine) {
 const issues = [], out = [];
 const R0 = insp.r || {}, N = insp.notes || {};
 const R = new Proxy(R0, { get: (o, k) => o[k] || (DEFAULT_GOOD.has(k) ? 'good' : undefined) });
 const tech = clean(insp.tech), vehicle = clean(insp.vehicle), miles = clean(insp.miles).replace(/[,\s]/g, '');
 if (miles && !/^\d+$/.test(miles)) issues.push('Mileage: use digits only.');
 // Guest: courtesy title and last name only (house rule: no other customer details).
 const last = clean(insp.guestLast).replace(/[^A-Za-z' -]/g, '').trim();
 const guest = last && ['Mr.', 'Mrs.', 'Ms.'].includes(insp.guestTitle) ? ' ' + insp.guestTitle + ' ' + last[0].toUpperCase() + last.slice(1) : '';
 const greet = 'Hello' + guest + '. ' + (tech || 'Our technician') + ' completed the multi-point inspection on your ' + (vehicle || 'vehicle') + (miles ? ' at ' + Number(miles).toLocaleString('en-US') + ' miles' : '') + '. Let’s take a look at the findings.';
 out.push({ id: 'greeting', label: 'Greeting', card: true, photos: [], sentences: sentencesOf(greet).map(text => ({ text })) });

 const concernSentences = (concerns, where) => {
  const s = [];
  (concerns || []).forEach((c, i) => {
   if (!clean(c.text)) { issues.push(where + ': concern ' + (i + 1) + ' needs your wording.'); return; }
   if (!c.photos || !c.photos.length) { issues.push(where + ': concern ' + (i + 1) + ' needs a photo.'); return; }
   sentencesOf(sentence(c.text)).forEach(text => s.push({ text, photos: c.photos, group: where + i }));
  });
  return s;
 };
 const C = insp.concerns || {};

 for (const sec of SECTIONS) {
  const sent = [];
  let photos = [];
  for (const g of sec.groups) {
   const left = g.items.filter(it => visible(insp, it) && !R[it[0]]);
   if (left.length) issues.push(sec.label + ' – ' + g.label + ': not checked. Tap All good, or rate ' + (left.length === 1 ? left[0][1] : 'each item') + '.');
  }
  if (sec.id === 'tires') {
   const t = insp.tires || {};
   const vals = (t.vals || []).map(num), dv = (t.dualVals || []).map(num);
   if (vals.some(v => v === null) || (insp.dual && dv.some(v => v === null))) { issues.push('Tires: enter every tread depth.'); continue; }
   sent.push('Let’s start with your tires.', 'We measured the tread depth in thirty-seconds of an inch.', ...sentencesOf(grouped(vals, 'tires')));
   if (insp.dual) sent.push(dv[0] === dv[1] ? `Both dual rear tires are at ${dv[0]}.` : `The right dual tire is at ${dv[0]}, and the left dual tire is at ${dv[1]}.`);
   const pressure = t.pressure !== false;
   const treads = ['tread_lf', 'tread_rf', 'tread_lr', 'tread_rr'].concat(insp.dual ? ['tread_dr', 'tread_dl'] : []);
   if (treads.every(id => R[id] === 'good')) sent.push(insp.dual ? 'All of your tires are in good condition.' : 'All four tires are in good condition.');
   if (pressure) sent.push('We also set your tire pressures to the manufacturer’s specification.');
   const rec = TIRE_RECS.find(x => x[0] === (t.rec || '')) || TIRE_RECS[0];
   if (rec[2]) sent.push(rec[2]);
   // The spoken recommendation must agree with the Tekion sheet.
   const off = rec[3].filter(id => R[id] !== 'soon' && R[id] !== 'now');
   if (off.length) issues.push('Tires: "' + rec[1] + '" does not match the sheet. Mark ' + off.map(id => SECTIONS[0].groups.flatMap(g => g.items).find(it => it[0] === id)[1]).join(', ') + ' as Soon or Now, or change the recommendation.');
   const flagged = ['align', 'balance', 'rotate', ...treads].filter(id => R[id] === 'soon' || R[id] === 'now');
   if (flagged.length && !rec[0]) issues.push('Tires: something is marked Soon or Now. Choose the recommendation the guest should hear.');
   photos = (t.photos || []).filter(Boolean).concat(insp.dual ? (t.dualPhotos || []).filter(Boolean) : []);
   if ((t.photos || []).filter(Boolean).length < 4) issues.push('Tires: add all four tire photos.');
  } else if (sec.id === 'brakes') {
   const b = insp.brakes || {};
   const vals = (b.vals || []).map(num);
   if (vals.some(v => v === null)) { issues.push('Brakes: enter all four lining measurements.'); continue; }
   sent.push('Next, we measured your brake linings in millimeters.', ...sentencesOf(grouped(vals, 'linings')));
   sent.push(...brakeSentences([[['left front', R.pad_lf], ['right front', R.pad_rf], 'front'], [['left rear', R.pad_lr], ['right rear', R.pad_rr], 'rear']]));
   photos = (b.photos || []).filter(Boolean);
   if (photos.length < 4) issues.push('Brakes: add all four brake photos.');
  } else {
   // Things in good condition, said in one sentence
   const phrases = [];
   let leaksGood = false, encGood = false;
   const after = [];
   for (const g of sec.groups) {
    const items = g.items.filter(it => visible(insp, it) && R[it[0]] && R[it[0]] !== 'na');
    if (!items.length) continue;
    if (g.kind === 'leaks') { leaksGood = items.every(it => R[it[0]] === 'good'); continue; }
    if (g.kind === 'enclosure') { if (R.enclosure === 'good') encGood = true; continue; }
    if (g.goodSentence && items.every(it => R[it[0]] === 'good')) { after.push(g.goodSentence); continue; }
    if (items.every(it => R[it[0]] === 'good')) {
     phrases.push(items.length === 1 && g.items.length > 1 ? SPOKEN[items[0][0]] : g.good);
    } else items.filter(it => R[it[0]] === 'good').forEach(it => phrases.push(SPOKEN[it[0]]));
   }
   if (phrases.length) {
    const plural = phrases.length > 1 || phrases[0][1];
    let s = sec.lead + 'your ' + list(phrases.map(p => p[0])) + (plural ? ' are' : ' is') + ' in good condition';
    s += leaksGood ? ', and we found no fluid leaks.' : '.';
    sent.push(cap(s));
   } else if (leaksGood) sent.push(cap(sec.lead + 'we found no fluid leaks.'));
   sent.push(...after);
   if (encGood) sent.push('The high-voltage battery enclosure has no visible dents or damage.');
  }
  const textSents = sent.map(text => ({ text }));
  // Soon and Now items: the technician's words (or the standard wording) with their photo
  for (const g of sec.groups) {
   if (g.kind === 'tread' || g.kind === 'pad' || g.kind === 'service') continue;
   for (const it of g.items) {
    const r = R[it[0]];
    if (!visible(insp, it) || (r !== 'soon' && r !== 'now')) continue;
    const note = N[it[0]] || {};
    const text = clean(note.text) || defaultText(it[0], r);
    const ph = (note.photos || []).filter(Boolean);
    if (needsPhoto(g, it) && !ph.length) issues.push(sec.label + ': ' + it[1] + ' needs a photo' + (it[0] === 'cabin' || it[0] === 'airfilter' ? ' (no photo: mark it N/A).' : '.'));
    sentencesOf(sentence(text)).forEach(t => textSents.push(ph.length ? { text: t, photos: ph, group: it[0] } : { text: t }));
   }
  }
  textSents.push(...concernSentences(C[sec.id], sec.label));
  if (!textSents.length) continue;
  if (sec.id !== 'tires' && sec.id !== 'brakes') photos = ((insp.secPhotos || {})[sec.id] || []).filter(Boolean);
  // Wiper photos (driver front, passenger front, rear) play with Interior & Exterior; rear only if the vehicle has one.
  if (sec.id === 'ie') {
   const wp = insp.wiperPhotos || [];
   const rearOn = R.wipers_r !== 'na';
   photos = photos.concat([wp[0], wp[1], rearOn ? wp[2] : null].filter(Boolean));
  }
  out.push({ id: sec.id, label: sec.label, photos, sentences: textSents });
 }

 // Inspection points the technician added for this vehicle
 (insp.custom || []).forEach((c, i) => {
  const where = clean(c.title) || 'Added point ' + (i + 1);
  if ((c.preset === 'wash' || c.fleetOnly) && !insp.fleet) { issues.push(where + ': only for Sewell Fleet Management vehicles. Remove it or mark the vehicle as Fleet Management.'); return; }
  if (!clean(c.text)) { issues.push(where + ': add your wording.'); return; }
  if (!(c.photos || []).length) { issues.push(where + ': add a photo.'); return; }
  out.push({ id: 'custom' + i, label: where, photos: c.photos, sentences: sentencesOf(sentence(c.text)).map(text => ({ text })) });
 });
 // Additional findings
 const add = insp.additional || {};
 if (clean(add.text)) {
  const photos = add.photos || [];
  const sent = sentencesOf(sentence(add.text)).map(text => ({ text, photos: photos.length ? photos : null, group: 'additional' }));
  out.push({ id: 'additional', label: 'Additional findings', photos, sentences: sent, card: !photos.length });
 }
 out.push({ id: 'closing', label: 'Closing', card: true, photos: [], sentences: sentencesOf(closingLine(dealer)).map(text => ({ text })) });
 return { sections: out, issues };
}
