// Inspection layout and the guest script, following NARRATION-STANDARD.md.
// The layout follows the Tekion MPI sheet: same sections, groups, item names and order,
// rated the same way (Good = green, Soon = yellow, Now = red, N/A).

// Item: [id, Tekion name, options]
//  opt: 'dual' shows only with dual rear wheels; true = optional item (starts N/A, like Tekion's O items)
//  noBev: not shown on battery electric vehicles
//  redGreen: Good or Now only (Tekion battery)
//  history: can be recommended from service history without a photo (filters)
//  extra: kept in the app but not on the Tekion sheet; bevOnly: battery electric vehicles only
export const SECTIONS = [
 { id: 'tires', label: 'Tires', groups: [
  { id: 'tread', label: 'Tread Depth', kind: 'tread', items: [['tread_lf', 'Left Front'], ['tread_rf', 'Right Front'], ['tread_lr', 'Left Rear'], ['tread_rr', 'Right Rear'], ['tread_dr', 'Dual Wheel (Right Side)', { opt: 'dual' }], ['tread_dl', 'Dual Wheel (Left Side)', { opt: 'dual' }]] },
  { id: 'tirecare', label: 'Tire Pressure, Condition & Age', kind: 'service', items: [['align', 'Alignment needed'], ['balance', 'Balance needed'], ['rotate', 'Rotation needed']] }
 ] },
 { id: 'brakes', label: 'Brakes', groups: [
  { id: 'pads', label: 'Brake Pads', kind: 'pad', items: [['pad_lf', 'Left front'], ['pad_rf', 'Right front'], ['pad_lr', 'Left rear'], ['pad_rr', 'Right rear']] }
 ] },
 { id: 'ie', label: 'Interior & Exterior', lead: '', groups: [
  { id: 'lights', label: 'Lights', good: ['lights', true], items: [['lt_front', 'Headlights/Turn Signals/High Beams/Fog Lights'], ['lt_rear', 'Tail Lights/Turn Signals/Brake Lights/Reverse Lights'], ['lt_lamps', 'Exterior Lamps/Hazard Lights']] },
  { id: 'wipers', label: 'Wipers', good: ['wipers', true], items: [['wipers_f', 'Front Wipers'], ['wipers_r', 'Rear Wipers', { opt: true }]] }
 ] },
 { id: 'hood', label: 'Under Hood', lead: 'Under the hood, ', groups: [
  { id: 'fluids', label: 'Fluid Levels', goodSentence: 'We topped off any fluids that needed it, and all levels are now within range.', items: [['oil', 'Engine Oil Level', { noBev: true }], ['coolant', 'Coolant Level'], ['brakefluid', 'Brake Reservoir Fluid'], ['washer', 'Windshield Washer Fluid'], ['def', 'Diesel Exhaust Fluid (DEF)', { opt: true, noBev: true }]] },
  { id: 'filters', label: 'Filters & Cooling Systems', good: ['air filters', true], items: [['cabin', 'Cabin Air Filter', { history: true }], ['airfilter', 'Engine Air Filter', { history: true, noBev: true }]] },
  { id: 'belts', label: 'Belts/Hoses/Spark Plugs', good: ['belts and hoses', true], items: [['belts', 'Belts: Engine, Accessory, Serpentine and/or V-drive', { noBev: true }], ['hoses', 'Cooling System Hoses', { noBev: true }]] },
  { id: 'battery', label: 'Battery', good: ['battery', false], items: [['battery', 'Battery Condition', { redGreen: true, noBev: true }]] }
 ] },
 { id: 'under', label: 'Under Vehicle', lead: 'Underneath, ', photos: 4, groups: [
  { id: 'steer', label: 'Steering/Suspension', good: ['steering, suspension, and brake lines and hoses', true], items: [['steering', 'Steering Components'], ['fsusp', 'Front Suspension Components'], ['rsusp', 'Rear Suspension Components'], ['lines', 'Brake Lines and Hoses', { extra: true }]] },
  { id: 'hv', label: 'High-Voltage Battery', kind: 'enclosure', items: [['enclosure', 'Battery Enclosure', { extra: true, bevOnly: true }]] },
  { id: 'leaks', label: 'Check For Fluid Leaks', kind: 'leaks', items: [['leak_oil', 'Engine Oil Leaks', { noBev: true }], ['leak_cool', 'Cooling System Leaks'], ['leak_trans', 'Transmission System Leaks', { noBev: true }], ['leak_diff', 'Differential', { opt: true }]] }
 ] }
];

// Spoken names: [name, plural]
const SPOKEN = {
 lt_front: ['front lights', true], lt_rear: ['rear lights', true], lt_lamps: ['exterior and hazard lamps', true], wipers_f: ['front wipers', true], wipers_r: ['rear wiper', false], lines: ['brake lines and hoses', true], enclosure: ['high-voltage battery enclosure', false],
 oil: ['engine oil level', false], coolant: ['coolant level', false], brakefluid: ['brake fluid', false], washer: ['washer fluid', false], def: ['diesel exhaust fluid', false],
 cabin: ['cabin air filter', false], airfilter: ['engine air filter', false], belts: ['belts', true], hoses: ['cooling system hoses', true], battery: ['battery', false],
 steering: ['steering components', true], fsusp: ['front suspension', false], rsusp: ['rear suspension', false],
 leak_oil: ['an engine oil leak'], leak_cool: ['a coolant leak'], leak_trans: ['a transmission fluid leak'], leak_diff: ['a differential fluid leak']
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
export function needsPhoto(group, it, note) {
 if (group.kind === 'tread' || group.kind === 'pad' || group.kind === 'service') return false;
 if ((it[2] || {}).history && note && note.history) return false;
 return true;
}

// What the guest hears for a Soon or Now item, unless the technician wrote their own.
export function defaultText(id, r, history) {
 const now = r === 'now';
 if (id === 'cabin' || id === 'airfilter') {
  const n = SPOKEN[id][0];
  if (history) return now ? `Based on your vehicle’s service history, your ${n} is due for replacement.` : `Based on your vehicle’s service history, your ${n} will be due for replacement soon.`;
  if (id === 'airfilter') return now ? 'You can see the dirt in the pleats of your engine air filter. We recommend replacing it to help keep dust out of the engine.' : 'Your engine air filter is getting dirty and will need to be replaced soon.';
  return now ? 'Your cabin air filter is dirty, and we recommend replacing it.' : 'Your cabin air filter is getting dirty and will need to be replaced soon.';
 }
 if (id === 'wipers_f' || id === 'wipers_r') { const n = id === 'wipers_f' ? 'front wiper blades are' : 'rear wiper blade is'; return now ? `Your ${n} worn, and we recommend replacing ${id === 'wipers_f' ? 'them' : 'it'}.` : `Your ${n} starting to wear and will need to be replaced soon.`; }
 if (id === 'enclosure') return now ? 'We found damage to the high-voltage battery enclosure that needs attention now.' : 'We found damage to the high-voltage battery enclosure that should be looked at soon.';
 if (id === 'battery') return 'Your battery did not pass its test, and we recommend replacing it.';
 if (id.startsWith('leak_')) return now ? `We found ${SPOKEN[id][0]} that needs attention now.` : `We found ${SPOKEN[id][0]} that will need attention soon.`;
 const [n, pl] = SPOKEN[id] || [id, false];
 return now ? `Your ${n} ${pl ? 'need' : 'needs'} attention now.` : `Your ${n} will need attention soon.`;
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
// Condition of each tire or lining, grouped by axle.
// pos: [[label, rating]...] in pairs (front, rear, dual); one: 'tire'; many: 'tires'
function conditionSentences(pairs, one, many, allLabel) {
 const rated = pairs.flatMap(p => [p[0], p[1]]).filter(([, r]) => r && r !== 'na');
 if (rated.length && rated.every(([, r]) => r === 'good')) return [`${allLabel} are in good condition.`];
 const out = [], goodAxles = [], goodSingles = [];
 const verb = (r, plural) => r === 'now' ? (plural ? 'need' : 'needs') + ' to be replaced now' : 'will need to be replaced soon';
 for (const [[lName, l], [rName, r], axle] of pairs.map(p => [p[0], p[1], p[2]])) {
  if (l === r && l !== 'good' && l !== 'na' && l) out.push(`Both ${axle} ${many} ${verb(l, true)}.`);
  else {
   if (l && l !== 'good' && l !== 'na') out.push(`The ${lName} ${one} ${verb(l, false)}.`);
   if (r && r !== 'good' && r !== 'na') out.push(`The ${rName} ${one} ${verb(r, false)}.`);
  }
  if (l === 'good' && r === 'good') goodAxles.push(axle);
  else { if (l === 'good') goodSingles.push(lName); if (r === 'good') goodSingles.push(rName); }
 }
 if (goodAxles.length && !goodSingles.length) out.push(`${goodAxles.length > 1 ? 'The ' + list(goodAxles) : 'Both ' + goodAxles[0]} ${many} are in good condition.`);
 else if (goodAxles.length || goodSingles.length) out.push(`The other ${goodAxles.length * 2 + goodSingles.length > 1 ? many + ' are' : one + ' is'} in good condition.`);
 return out;
}
const clean = v => String(v ?? '').trim();
const num = v => { const s = clean(v); return /^\d+(\.\d+)?$/.test(s) ? String(Number(s)) : null; };

// ---------- Script ----------
// Returns { sections: [{ id, label, card, photos, sentences: [{ text, photos?, group? }] }], issues: [text] }
// Photos are left as the app's own photo objects; the renderer turns them into pictures.
export function buildScript(insp, dealer, closingLine) {
 const issues = [], out = [];
 const R = insp.r || {}, N = insp.notes || {};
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
 const unrated = (sec, g) => g.items.filter(it => visible(insp, it) && !R[it[0]]);
 const C = insp.concerns || {};

 for (const sec of SECTIONS) {
  const sent = [];
  let photos = [];
  const missing = sec.groups.flatMap(g => unrated(sec, g));
  if (missing.length) issues.push(sec.label + ': rate ' + (missing.length === 1 ? missing[0][1] : missing.length + ' items') + ' (Good, Soon, Now or N/A).');

  if (sec.id === 'tires') {
   const t = insp.tires || {};
   const vals = (t.vals || []).map(num), dv = (t.dualVals || []).map(num);
   if (vals.some(v => v === null) || (insp.dual && dv.some(v => v === null))) { issues.push('Tires: enter every tread depth.'); continue; }
   sent.push('Let’s start with your tires.', 'We measured the tread depth in thirty-seconds of an inch.', ...sentencesOf(grouped(vals, 'tires')));
   if (insp.dual) sent.push(dv[0] === dv[1] ? `Both dual rear tires are at ${dv[0]}.` : `The right dual tire is at ${dv[0]}, and the left dual tire is at ${dv[1]}.`);
   const treads = ['tread_lf', 'tread_rf', 'tread_lr', 'tread_rr'].concat(insp.dual ? ['tread_dr', 'tread_dl'] : []);
   if (treads.every(id => R[id] === 'good')) sent.push(insp.dual ? 'All of your tires are in good condition.' : 'All four tires are in good condition.');
   const rec = TIRE_RECS.find(x => x[0] === (t.rec || '')) || TIRE_RECS[0];
   if (rec[2]) sent.push(rec[2]);
   // The spoken recommendation must agree with the Tekion sheet.
   const off = rec[3].filter(id => R[id] && R[id] !== 'soon' && R[id] !== 'now');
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
   if (!missing.length) {
    const pairs = [[['left front', R.pad_lf], ['right front', R.pad_rf], 'front'], [['left rear', R.pad_lr], ['right rear', R.pad_rr], 'rear']];
    sent.push(...conditionSentences(pairs, 'brake lining', 'brake linings', 'Your brake linings'));
   }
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
    const text = clean(note.text) || defaultText(it[0], r, note.history);
    const ph = (note.photos || []).filter(Boolean);
    if (needsPhoto(g, it, note) && !ph.length) issues.push(sec.label + ': ' + it[1] + ' needs a photo' + ((it[2] || {}).history ? ' (or mark it as recommended from service history).' : '.'));
    sentencesOf(sentence(text)).forEach(t => textSents.push(ph.length ? { text: t, photos: ph, group: it[0] } : { text: t }));
   }
  }
  textSents.push(...concernSentences(C[sec.id], sec.label));
  if (!textSents.length) continue;
  if (sec.id !== 'tires' && sec.id !== 'brakes') photos = ((insp.secPhotos || {})[sec.id] || []).filter(Boolean);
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
