// Inspection layouts and the guest script, following NARRATION-STANDARD.md.

// [id, name as spoken in a list, plural]
const FRONT = { id: 'front', label: 'Front suspension', items: [['susp', 'front suspension', false], ['lines', 'brake lines and hoses', true], ['steer', 'steering components', true]], good: 'Your front suspension, brake lines and hoses, and steering components are in good condition.' };
const REAR = { id: 'rear', label: 'Rear suspension', items: [['susp', 'rear suspension', false], ['shocks', 'shocks or struts', true], ['lines', 'brake lines and hoses', true]], good: 'Your rear suspension, shocks or struts, and brake lines and hoses are in good condition.' };

export const LAYOUTS = {
 conv: [
  FRONT, REAR,
  { id: 'leaks', label: 'Leaks under the hood', items: [['leaks', 'leaks under the hood', true]], good: 'We found no fluid leaks under the hood.' },
  { id: 'fluids', label: 'Fluid levels', items: [['levels', 'fluid levels', true]], good: 'We topped off any fluids that needed it, and all levels are now within range.' },
  { id: 'air', label: 'Engine air filter', items: [['filter', 'engine air filter', false]], good: 'Your engine air filter is in good condition and can stay in service.', replace: 'You can see the dirt in the pleats of your engine air filter. We recommend replacing it to help keep dust out of the engine.' },
  { id: 'wipers', label: 'Wiper blades', items: [['blades', 'wiper blades', true]], good: 'Your wiper blades are in good condition.' }
 ],
 bev: [
  FRONT, REAR,
  { id: 'leaks', label: 'Fluid leaks', items: [['leaks', 'fluid leaks', true]], good: 'We found no visible fluid leaks.' },
  { id: 'hv', label: 'High-voltage battery enclosure', items: [['case', 'high-voltage battery enclosure', false]], good: 'The high-voltage battery enclosure has no visible dents or damage.' },
  { id: 'cool', label: 'Battery cooling system', items: [['cool', 'battery cooling system, hoses and piping', true]], good: 'The battery cooling system, hoses and piping are in good condition.' },
  { id: 'wipers', label: 'Front wipers', items: [['blades', 'front wipers', true]], good: 'Your front wipers are in good condition.' },
  { id: 'rwiper', label: 'Rear wiper', items: [['blade', 'rear wiper', false]], good: 'Your rear wiper is in good condition.', optional: true }
 ]
};

export const TIRE_RECS = [
 ['', 'No recommendation'],
 ['rotate-next', 'Rotate at next service', 'We recommend rotating your tires at your next service.'],
 ['rotate', 'Rotate tires', 'Our recommendation is to rotate your tires.'],
 ['align', 'Check alignment', 'Our recommendation is to check the alignment.'],
 ['rotate-align', 'Rotate and check alignment', 'Our recommendation is to rotate your tires and check the alignment.'],
 ['replace-front', 'Replace front tires', 'Our recommendation is to replace the front tires.'],
 ['replace-rear', 'Replace rear tires', 'Our recommendation is to replace the rear tires.'],
 ['replace-all', 'Replace all four tires', 'Our recommendation is to replace all four tires.']
];
export const BRAKE_STATUS = [
 ['ok', 'Can stay in service', 'Your brake linings can stay in service.'],
 ['monitor', 'Monitor', 'We recommend monitoring brake lining wear at your next service.'],
 ['replace-front', 'Replace front', 'Our recommendation is to replace the front brake linings.'],
 ['replace-rear', 'Replace rear', 'Our recommendation is to replace the rear brake linings.'],
 ['replace-all', 'Replace front and rear', 'Our recommendation is to replace the front and rear brake linings.']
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
const clean = v => String(v ?? '').trim();
const num = v => { const s = clean(v); return /^\d+(\.\d+)?$/.test(s) ? String(Number(s)) : null; };

// ---------- Script ----------
// Returns { sections: [{ id, label, card, photos, sentences: [{ text, photos?, group? }] }], issues: [text] }
// Photos are left as the app's own photo objects; the renderer turns them into pictures.
export function buildScript(insp, dealer, closingLine) {
 const issues = [], out = [];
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

 // Tires
 const t = insp.tires || {};
 if (t.include !== false) {
  const vals = (t.vals || []).map(num);
  if (vals.some(v => v === null)) issues.push('Tires: enter all four tread depths.');
  else {
   const s = ['Let’s start with your tires.', 'We measured the tread depth in thirty-seconds of an inch.', ...sentencesOf(grouped(vals, 'tires'))];
   if (t.wear === 'even') s.push('The tread is wearing evenly.');
   if (!t.wear) issues.push('Tires: choose even or uneven wear.');
   if (t.wear === 'uneven' && !(t.concerns || []).length) issues.push('Tires: uneven wear needs a concern with your wording and a photo.');
   const rec = insp.mode === 'bev' ? null : TIRE_RECS.find(r => r[0] === t.rec);
   const sent = s.map(text => ({ text }));
   sent.push(...concernSentences(t.concerns, 'Tires'));
   if (rec && rec[2]) sent.push({ text: rec[2] });
   out.push({ id: 'tires', label: 'Tires', photos: (t.photos || []).filter(Boolean), sentences: sent });
   if ((t.photos || []).filter(Boolean).length < 4) issues.push('Tires: add all four tire photos.');
  }
 }
 // Brakes
 const b = insp.brakes || {};
 if (b.include !== false) {
  const vals = (b.vals || []).map(num);
  if (vals.some(v => v === null)) issues.push('Brakes: enter all four lining measurements.');
  else {
   const sent = ['Next, we measured your brake linings in millimeters.', ...sentencesOf(grouped(vals, 'linings'))].map(text => ({ text }));
   sent.push(...concernSentences(b.concerns, 'Brakes'));
   const st = BRAKE_STATUS.find(r => r[0] === b.status);
   if (st) sent.push({ text: st[2] }); else issues.push('Brakes: choose a brake status.');
   out.push({ id: 'brakes', label: 'Brakes', photos: (b.photos || []).filter(Boolean), sentences: sent });
   if ((b.photos || []).filter(Boolean).length < 4) issues.push('Brakes: add all four brake photos.');
  }
 }
 // Checked sections
 for (const def of LAYOUTS[insp.mode] || []) {
  const st = (insp.sections || {})[def.id] || {};
  if (st.include === false || st.notEquipped) continue;
  const where = def.label;
  const sent = [];
  if (def.replace && st.choice === 'replace') sentencesOf(def.replace).forEach(text => sent.push({ text }));
  else {
   const marks = def.items.map(([id]) => (st.items || {})[id]);
   if (marks.some(m => !m)) { issues.push(where + ': mark every item good or concern.'); continue; }
   const goods = def.items.filter(([id]) => st.items[id] === 'good');
   if (goods.length === def.items.length) sent.push({ text: def.good });
   else if (goods.length) {
    const plural = goods.length > 1 || goods[0][2];
    sent.push({ text: 'Your ' + list(goods.map(g => g[1])) + (plural ? ' are' : ' is') + ' in good condition.' });
   }
   const hasConcern = marks.includes('concern');
   if (hasConcern && !(st.concerns || []).length) issues.push(where + ': add the concern with your wording and a photo.');
  }
  sent.push(...concernSentences(st.concerns, where));
  if (!sent.length) continue;
  const photos = (st.photos || []).filter(Boolean);
  // A section photo is needed only when something is said without its own concern photo.
  if (!photos.length && sent.some(x => !x.photos)) issues.push(where + ': add a photo.');
  out.push({ id: def.id, label: where, photos, sentences: sent });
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
