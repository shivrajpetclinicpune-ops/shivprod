// Run: npm run test:tools   (Node's built-in test runner; synthetic data only)
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../assets/js/pettools/content.js');
const P = require('../../assets/js/pettools/core.js');

const base = { species: 'dog', age: 'adult', concern: ['skin'], duration: 'lt24', energy: 'normal', appetite: 'normal', recent: 'no' };
const level = (a) => P.evaluate(a).level;

/* ---------- Health check rules (TEST 07–10, 40) ---------- */
test('every emergency sign gives the emergency outcome, whatever else is answered', () => {
  C.SPECIES.forEach((sp) => P.emergencySigns(sp.id).forEach((e) => {
    assert.equal(level({ ...base, species: sp.id, emergency: [e.id] }), 4, `${sp.id} ${e.id}`);
  }));
});
test('mild, single, recent sign with normal energy and eating: observe', () => {
  assert.equal(level(base), 1);
});
test('changing an answer recalculates (TEST 08)', () => {
  assert.equal(level(base), 1);
  assert.equal(level({ ...base, energy: 'verylow' }), 3);
  assert.equal(level({ ...base, energy: 'normal' }), 1);
});
test('stale conditional answers are dropped when the concern is removed', () => {
  const withVomit = { ...base, concern: ['vomit'], vomitCount: 'many' };
  assert.equal(level(withVomit), 3);
  assert.equal(level({ ...withVomit, concern: ['skin'] }), 1, 'vomitCount must not count once vomiting is un-ticked');
});
test('unknown answers never give false reassurance (TEST 10)', () => {
  ['energy', 'appetite', 'duration', 'recent'].forEach((k) => assert.ok(level({ ...base, [k]: 'unsure' }) >= 2, k));
  assert.ok(level({}) >= 2, 'empty answers');
  assert.ok(level({ species: 'dog' }) >= 2, 'no concern selected');
});
test('unsupported species gets a safe fallback (TEST 09)', () => {
  assert.ok(level({ ...base, species: 'other' }) >= 2);
  assert.ok(level({ ...base, species: 'dragon' }) >= 2);
});
test('emergency ids from another species are ignored, not trusted', () => {
  assert.equal(level({ ...base, species: 'dog', emergency: ['em-rabbit-gut'] }), 1);
});
test('exotic pets eating less: see a vet today', () => {
  ['rabbit', 'guineapig', 'hamster', 'bird', 'turtle'].forEach((sp) => assert.equal(level({ ...base, species: sp, appetite: 'less' }), 3, sp));
});
test('cat not eating: today', () => { assert.equal(level({ ...base, species: 'cat', concern: ['appetite'], appetite: 'none' }), 3); });
test('young or senior pet vomiting: today', () => { assert.equal(level({ ...base, age: 'young', concern: ['vomit'], vomitCount: 'once' }), 3); });
test('recent surgery or medicine: today', () => { assert.equal(level({ ...base, recent: 'yes' }), 3); });
test('blood seen: today', () => { assert.equal(level({ ...base, concern: ['stool'], blood: 'yes' }), 3); });
test('one to three days or longer: at least book a consultation', () => {
  assert.ok(level({ ...base, duration: 'd1to3' }) >= 2);
  assert.ok(level({ ...base, duration: 'gt3' }) >= 2);
});
test('every rule has a level 1–4 and a reason; the result never claims a pet is healthy', () => {
  C.RULES.forEach((r) => { assert.ok(r.level >= 1 && r.level <= 4); assert.ok(r.reason.length > 10); });
  Object.values(C.LEVELS).forEach((l) => assert.doesNotMatch(`${l.title} ${l.text}`, /\b(healthy|fine|nothing wrong|no need)\b/i));
});
test('summary includes answers and guidance, no rule ids', () => {
  const s = P.healthSummary(P.evaluate({ ...base, concern: ['vomit'], vomitCount: 'few' }), { petName: 'Bruno' });
  assert.match(s, /Bruno \(Dog\)/); assert.match(s, /Vomiting/); assert.match(s, /Tool guidance:/); assert.doesNotMatch(s, /R-/);
});

/* ---------- Pets, checklist, storage ---------- */
async function freshStore() { const st = P.createStore(P.memoryAdapter()); await st.load(); return st; }

test('three pets, switching keeps records separate (TEST 04, 05)', async () => {
  const st = await freshStore();
  const [a, b, c] = await Promise.all(['rabbit', 'bird', 'guineapig'].map((sp, i) => st.update((s) => P.addPet(s, { name: `Pet ${i}`, species: sp }))));
  await st.update((s) => P.toggleTask(s, a.id, 'rb-hay', '2026-12-26'));
  const s = st.get();
  assert.equal(s.pets.length, 3);
  assert.deepEqual(s.exotic[a.id].days['2026-12-26'].done, ['rb-hay']);
  assert.equal(s.exotic[b.id], undefined);
  assert.equal(P.dayProgress(s, s.pets.find((p) => p.id === c.id), '2026-12-26').done, 0);
});
test('edit and delete a pet removes all its records (TEST 06)', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { name: 'Coco', species: 'bird' }));
  await st.update((s) => P.editPet(s, pet.id, { name: 'Coco 2', weight: '85', unit: 'g' }));
  assert.equal(st.get().pets[0].name, 'Coco 2'); assert.equal(st.get().pets[0].weight, 85);
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'Test drops', times: ['08:00'], start: '2026-12-26' }));
  await st.update((s) => P.recordDose(s, { medId: med.id, day: '2026-12-26', time: '08:00', status: 'given' }));
  await st.update((s) => P.deletePet(s, pet.id));
  const s = st.get();
  assert.equal(s.pets.length + s.meds.length + s.logs.length, 0);
});
test('midnight rollover keeps yesterday’s history (TEST 32)', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'rabbit' }));
  await st.update((s) => P.toggleTask(s, pet.id, 'rb-hay', '2026-12-25'));
  const p = st.get().pets[0];
  assert.equal(P.dayProgress(st.get(), p, '2026-12-26').done, 0);
  const h = P.history(st.get(), p, 2, '2026-12-26');
  assert.equal(h[0].day, '2026-12-25'); assert.equal(h[0].done, 1);
});
test('variant-specific tasks only appear for that variant', () => {
  const aq = P.careTasks({ species: 'turtle', variant: 'aquatic' }).daily.map((t) => t.id);
  const ld = P.careTasks({ species: 'turtle', variant: 'tortoise' }).daily.map((t) => t.id);
  assert.ok(aq.includes('tt-filter') && !ld.includes('tt-filter'));
  assert.ok(ld.includes('tt-dish') && !aq.includes('tt-dish'));
});
test('every care item and warning cites a known source', () => {
  Object.values(C.EXOTIC).forEach((sp) => {
    [...sp.daily, ...sp.weekly, ...sp.foods, ...sp.warning].forEach((t) => {
      assert.ok(t.src && t.src.length, t.id || t.text); t.src.forEach((k) => assert.ok(C.SOURCES[k], k));
    });
  });
  C.EMERGENCY.forEach((e) => e.src.forEach((k) => assert.ok(C.SOURCES[k], k)));
});

/* ---------- Medicines (TEST 11–15, 38) ---------- */
test('duplicate dose records are impossible, even from parallel clicks (TEST 12, 38)', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'dog' }));
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'Test tablet', dose: 'As prescribed', times: ['20:00', '08:00'], start: '2026-12-26', end: '2026-12-30' }));
  assert.deepEqual(med.times, ['08:00', '20:00']);
  const results = await Promise.all([1, 2, 3].map(() => st.update((s) => P.recordDose(s, { medId: med.id, day: '2026-12-26', time: '08:00', status: 'given' }))));
  assert.equal(results.filter((r) => !r.duplicate).length, 1);
  assert.equal(st.get().logs.length, 1);
});
test('dose status: upcoming, due, unconfirmed; never auto-marked given (TEST 13)', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'cat' }));
  await st.update((s) => P.addMed(s, { petId: pet.id, name: 'Test syrup', times: ['08:00'], start: '2026-12-26' }));
  const at = (h, m = 0) => new Date(2026, 11, 26, h, m);
  const st1 = (now) => P.dosesFor(st.get(), pet.id, '2026-12-26', now)[0].status;
  assert.equal(st1(at(7)), 'upcoming');
  assert.equal(st1(at(8, 30)), 'due');
  assert.equal(st1(at(12)), 'unconfirmed');
  assert.equal(st.get().logs.length, 0);
});
test('course dates and stop are respected', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'dog' }));
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'Course', times: ['09:00'], start: '2026-12-26', end: '2026-12-28' }));
  assert.equal(P.dosesFor(st.get(), pet.id, '2026-12-25').length, 0);
  assert.equal(P.dosesFor(st.get(), pet.id, '2026-12-29').length, 0);
  await st.update((s) => P.stopMed(s, med.id, '2026-12-27'));
  assert.equal(P.dosesFor(st.get(), pet.id, '2026-12-27').length, 0);
  assert.throws(() => P.addMed(st.get(), { petId: pet.id, name: 'x', times: ['09:00'], start: '2026-12-26', end: '2026-12-20' }));
  assert.throws(() => P.addMed(st.get(), { petId: pet.id, name: '', times: ['09:00'], start: '2026-12-26' }));
  assert.throws(() => P.addMed(st.get(), { petId: pet.id, name: 'x', times: ['25:00'], start: '2026-12-26' }));
});
test('next dose lookup for reminders skips recorded doses', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'dog' }));
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'A', times: ['08:00', '20:00'], start: '2026-12-26' }));
  const now = new Date(2026, 11, 26, 7, 0);
  assert.equal(P.nextDose(st.get(), now).time, '08:00');
  await st.update((s) => P.recordDose(s, { medId: med.id, day: '2026-12-26', time: '08:00', status: 'given' }));
  assert.equal(P.nextDose(st.get(), now).time, '20:00');
});
test('undo removes only the chosen record', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'dog' }));
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'A', times: ['08:00', '20:00'], start: '2026-12-26' }));
  await st.update((s) => { P.recordDose(s, { medId: med.id, day: '2026-12-26', time: '08:00', status: 'given' }); P.recordDose(s, { medId: med.id, day: '2026-12-26', time: '20:00', status: 'skipped' }); });
  await st.update((s) => P.undoDose(s, { medId: med.id, day: '2026-12-26', time: '08:00' }));
  assert.deepEqual(st.get().logs.map((l) => l.time), ['20:00']);
});
test('calendar export is valid iCalendar text', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'dog', name: 'Bruno' }));
  const med = await st.update((s) => P.addMed(s, { petId: pet.id, name: 'Drops; 2, test', times: ['08:00'], start: '2026-12-26', end: '2026-12-30' }));
  const ics = P.icsFor(med, 'Bruno');
  assert.match(ics, /^BEGIN:VCALENDAR/); assert.match(ics, /RRULE:FREQ=DAILY;UNTIL=20261230/); assert.match(ics, /Drops\\; 2\\, test/);
});

/* ---------- Export / import (TEST 18, 19, 39) ---------- */
test('export then import round-trips and validates', async () => {
  const st = await freshStore();
  const pet = await st.update((s) => P.addPet(s, { species: 'rabbit', name: 'Snow' }));
  await st.update((s) => P.toggleTask(s, pet.id, 'rb-hay', '2026-12-26'));
  const text = P.exportData(st.get());
  const parsed = P.parseImport(text);
  assert.ok(parsed.ok, parsed.errors && parsed.errors.join());
  const st2 = await freshStore();
  await st2.update((s) => P.mergeImport(s, parsed.state));
  assert.equal(st2.get().pets[0].name, 'Snow');
  assert.deepEqual(st2.get().exotic[pet.id].days['2026-12-26'].done, ['rb-hay']);
  await st2.update((s) => P.mergeImport(s, parsed.state));
  assert.equal(st2.get().pets.length, 1, 'importing twice does not duplicate');
});
test('invalid imports are rejected with a message (TEST 19)', () => {
  ['not json', '{}', JSON.stringify({ app: 'other' }), JSON.stringify({ ...P.emptyState(), schema: 99 }),
    JSON.stringify({ ...P.emptyState(), pets: [{ id: 'x', name: 'a', species: 'unicorn' }] }),
    JSON.stringify({ ...P.emptyState(), pets: [{ id: 'p', name: 'a', species: 'dog' }], meds: [{ id: 'm', petId: 'p', name: 'x', times: ['8am'], start: '2026-12-26' }] }),
  ].forEach((t) => { const r = P.parseImport(t); assert.equal(r.ok, false, t); assert.ok(r.errors.length); });
  assert.equal(P.parseImport('x'.repeat(10), P.MAX_IMPORT_BYTES + 1).ok, false);
});
test('imported text is cleaned (control characters stripped, lengths capped)', () => {
  const evil = { ...P.emptyState(), pets: [{ id: 'p', name: `<img src=x onerror=alert(1)>\u0000${'a'.repeat(500)}`, species: 'dog' }] };
  const r = P.parseImport(JSON.stringify(evil));
  assert.ok(r.ok); assert.ok(r.state.pets[0].name.length <= P.LIMITS.name); assert.doesNotMatch(r.state.pets[0].name, /\u0000/);
  assert.equal(P.esc(r.state.pets[0].name).includes('<'), false, 'UI escaping removes markup');
});
test('storage full and unavailable surface as named errors (TEST 17)', async () => {
  const full = { getItem: () => null, setItem: (k) => { if (k !== '__spt_test') { const e = new Error('quota'); e.name = 'QuotaExceededError'; throw e; } }, removeItem() {} };
  const st = P.createStore(P.localAdapter(full));
  await st.load();
  await assert.rejects(st.update((s) => P.addPet(s, { species: 'dog' })), /storage-full/);
  const broken = { setItem() { throw new Error('denied'); }, getItem() {}, removeItem() {} };
  assert.throws(() => P.localAdapter(broken), /storage-unavailable/);
});
test('a second tab’s change is not overwritten (TEST 37)', async () => {
  let raw = null;
  const shared = { read: async () => (raw ? JSON.parse(raw) : null), write: async (s) => { raw = JSON.stringify(s); }, clear: async () => { raw = null; }, onChange() {} };
  const tabA = P.createStore(shared); const tabB = P.createStore(shared);
  await tabA.load(); await tabB.load();
  await tabA.update((s) => P.addPet(s, { species: 'dog', name: 'From A' }));
  await tabB.update((s) => P.addPet(s, { species: 'cat', name: 'From B' }));
  assert.deepEqual(JSON.parse(raw).pets.map((p) => p.name), ['From A', 'From B']);
});

/* ---------- Clinic hours ---------- */
test('clinic open/closed uses India time and Wednesday closure', () => {
  const ist = (y, mo, d, h, mi) => new Date(Date.UTC(y, mo, d, h, mi) - 330 * 60000);
  assert.equal(P.clinicOpen(ist(2026, 11, 24, 11, 0)), true); // Thu 11:00
  assert.equal(P.clinicOpen(ist(2026, 11, 23, 11, 0)), false); // Wed
  assert.equal(P.clinicOpen(ist(2026, 11, 24, 14, 0)), false); // lunch break
  assert.equal(P.clinicOpen(ist(2026, 11, 24, 21, 0)), false); // night
});
