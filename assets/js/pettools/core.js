/* Shivraj Pet Clinic & Lab: Free Pet Tools, shared logic (no UI, no network).
   Used by the website (localStorage), the Chrome extensions (chrome.storage.local) and Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./content.js'));
  else root.PT_CORE = factory(root.PT_CONTENT);
}(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  const APP = 'shivraj-pet-tools';
  const SCHEMA = 1;
  const KEY = 'spt:v1';
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const LIMITS = { name: 60, text: 200, note: 1000, pets: 30, meds: 60, logs: 20000, journal: 5000, custom: 30 };

  /* ---------- dates (always the device's local time) ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const atTime = (k, hhmm) => { const d = parseDay(k); const [h, m] = hhmm.split(':').map(Number); d.setHours(h, m, 0, 0); return d; };
  const weekStart = (k) => { const d = parseDay(k); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dayKey(d); };
  const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseDay(s).getTime()) && dayKey(parseDay(s)) === s;
  const isTime = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const fmtDay = (k) => parseDay(k).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const fmtTime = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`; };
  const fmtStamp = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  /* ---------- clinic open now? (Asia/Kolkata) ---------- */
  function clinicOpen(now = new Date()) {
    const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
    if (ist.getDay() === C.CLINIC.closedDay) return false;
    const mins = ist.getHours() * 60 + ist.getMinutes();
    return C.CLINIC.sessions.some(([o, c]) => { const [oh, om] = o.split(':').map(Number); const [ch, cm] = c.split(':').map(Number); return mins >= oh * 60 + om && mins < ch * 60 + cm; });
  }

  /* ---------- ids, text ---------- */
  const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
  const clean = (s, max = LIMITS.text) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ---------- state ---------- */
  function emptyState() {
    return { app: APP, schema: SCHEMA, rev: 0, activePet: null, pets: [], exotic: {}, meds: [], logs: [], journal: [], prefs: {} };
  }

  /* ---------- storage adapters ---------- */
  function memoryAdapter() {
    let raw = null;
    return { kind: 'memory', async read() { return raw ? JSON.parse(raw) : null; }, async write(s) { raw = JSON.stringify(s); }, async clear() { raw = null; }, onChange() {} };
  }
  function localAdapter(ls = (typeof localStorage !== 'undefined' ? localStorage : null)) {
    if (!ls) throw new Error('storage-unavailable');
    const test = '__spt_test';
    try { ls.setItem(test, '1'); ls.removeItem(test); } catch (e) { throw new Error('storage-unavailable'); }
    return {
      kind: 'local',
      async read() { const r = ls.getItem(KEY); return r ? JSON.parse(r) : null; },
      async write(s) {
        try { ls.setItem(KEY, JSON.stringify(s)); } catch (e) { throw new Error(e && /quota/i.test(e.name + e.message) ? 'storage-full' : 'storage-write-failed'); }
      },
      async clear() { ls.removeItem(KEY); },
      onChange(fn) { if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) fn(); }); },
    };
  }
  function chromeAdapter(area) {
    return {
      kind: 'chrome',
      read: () => new Promise((res, rej) => area.get(KEY, (o) => (chrome.runtime.lastError ? rej(new Error('storage-unavailable')) : res(o[KEY] || null)))),
      write: (s) => new Promise((res, rej) => area.set({ [KEY]: s }, () => (chrome.runtime.lastError ? rej(new Error(/QUOTA/i.test(chrome.runtime.lastError.message) ? 'storage-full' : 'storage-write-failed')) : res()))),
      clear: () => new Promise((res) => area.remove(KEY, res)),
      onChange(fn) { chrome.storage.onChanged.addListener((ch, name) => { if (ch[KEY]) fn(); }); },
    };
  }

  /* A Store serialises every change (no lost updates from double clicks) and always applies a change to the
     freshest copy, so two open tabs never silently overwrite each other's records. */
  function createStore(adapter) {
    let state = emptyState();
    let queue = Promise.resolve();
    const subs = new Set();
    const emit = () => subs.forEach((f) => { try { f(state); } catch (e) { /* subscriber errors never break saving */ } });
    async function load() {
      const raw = await adapter.read().catch(() => null);
      const v = raw ? validateState(raw) : { ok: true, state: emptyState() };
      state = v.ok ? v.state : emptyState();
      return state;
    }
    function update(fn) {
      const run = queue.then(async () => {
        const fresh = await adapter.read().catch(() => null);
        if (fresh) { const v = validateState(fresh); if (v.ok) state = v.state; }
        const next = JSON.parse(JSON.stringify(state));
        const result = fn(next);
        next.rev = (state.rev || 0) + 1;
        await adapter.write(next);
        state = next;
        emit();
        return result;
      });
      queue = run.catch(() => {});
      return run;
    }
    adapter.onChange(async () => { await load(); emit(); });
    return {
      adapter, load, update,
      get: () => state,
      subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
      async clearAll() { await adapter.clear(); state = emptyState(); emit(); },
    };
  }

  /* ---------- validation (also used for imports) ---------- */
  const SPECIES_IDS = C.SPECIES.map((s) => s.id);
  function validPet(p) {
    return p && typeof p.id === 'string' && p.id.length <= 64 && typeof p.name === 'string' && SPECIES_IDS.includes(p.species);
  }
  function validateState(s) {
    const errors = [];
    if (!s || typeof s !== 'object') return { ok: false, errors: ['Not a Shivraj Pet Tools file.'] };
    if (s.app !== APP) errors.push('This file was not made by Shivraj Pet Tools.');
    if (typeof s.schema !== 'number' || s.schema > SCHEMA) errors.push('This file comes from a newer version. Please update the tool first.');
    const arr = (k, max) => { if (!Array.isArray(s[k])) errors.push(`Missing ${k}.`); else if (s[k].length > max) errors.push(`Too many ${k}.`); };
    arr('pets', LIMITS.pets); arr('meds', LIMITS.meds); arr('logs', LIMITS.logs); arr('journal', LIMITS.journal);
    if (errors.length) return { ok: false, errors };
    if (!s.pets.every(validPet)) errors.push('A pet profile is damaged.');
    const petIds = new Set(s.pets.map((p) => p.id));
    if (!s.meds.every((m) => m && typeof m.id === 'string' && petIds.has(m.petId) && typeof m.name === 'string' && Array.isArray(m.times) && m.times.every(isTime) && isDay(m.start) && (!m.end || isDay(m.end)))) errors.push('A medicine entry is damaged.');
    if (!s.logs.every((l) => l && typeof l.medId === 'string' && isDay(l.day) && isTime(l.time) && ['given', 'skipped', 'missed'].includes(l.status))) errors.push('A medicine record is damaged.');
    if (!s.journal.every((j) => j && typeof j.id === 'string' && petIds.has(j.petId) && isDay(j.day))) errors.push('A recovery note is damaged.');
    if (s.exotic && typeof s.exotic !== 'object') errors.push('Care checklist data is damaged.');
    if (errors.length) return { ok: false, errors };
    const out = emptyState();
    out.rev = Number(s.rev) || 0;
    out.pets = s.pets.map((p) => ({
      id: p.id, name: clean(p.name, LIMITS.name) || 'My pet', species: p.species, variant: clean(p.variant, 30) || null,
      breed: clean(p.breed, LIMITS.name), age: clean(p.age, 30), sex: ['male', 'female', 'unknown'].includes(p.sex) ? p.sex : '',
      weight: Number.isFinite(Number(p.weight)) && Number(p.weight) > 0 ? Number(p.weight) : null, unit: ['kg', 'g'].includes(p.unit) ? p.unit : 'kg',
      vetNotes: clean(p.vetNotes, LIMITS.note), notes: clean(p.notes, LIMITS.note), created: clean(p.created, 40),
    }));
    out.activePet = petIds.has(s.activePet) ? s.activePet : (out.pets[0] ? out.pets[0].id : null);
    out.exotic = {};
    Object.entries(s.exotic || {}).forEach(([pid, e]) => {
      if (!petIds.has(pid) || !e || typeof e !== 'object') return;
      const days = {};
      Object.entries(e.days || {}).forEach(([k, v]) => { if (isDay(k) && v && typeof v === 'object') days[k] = { done: Array.isArray(v.done) ? v.done.filter((x) => typeof x === 'string').slice(0, 80) : [], note: clean(v.note, LIMITS.note) }; });
      const weeks = {};
      Object.entries(e.weeks || {}).forEach(([k, v]) => { if (isDay(k) && Array.isArray(v)) weeks[k] = v.filter((x) => typeof x === 'string').slice(0, 40); });
      out.exotic[pid] = { days, weeks, custom: (Array.isArray(e.custom) ? e.custom : []).slice(0, LIMITS.custom).filter((c) => c && typeof c.id === 'string').map((c) => ({ id: c.id, text: clean(c.text, LIMITS.text) })), questions: clean(e.questions, LIMITS.note) };
    });
    out.meds = s.meds.map((m) => ({ id: m.id, petId: m.petId, name: clean(m.name, LIMITS.name), dose: clean(m.dose, LIMITS.text), instructions: clean(m.instructions, LIMITS.note), times: [...new Set(m.times)].sort(), start: m.start, end: m.end || null, prescriber: clean(m.prescriber, LIMITS.name), created: clean(m.created, 40), stopped: isDay(m.stopped) ? m.stopped : null }));
    const medIds = new Set(out.meds.map((m) => m.id));
    const seen = new Set();
    out.logs = s.logs.filter((l) => medIds.has(l.medId)).filter((l) => { const k = `${l.medId}|${l.day}|${l.time}`; if (seen.has(k)) return false; seen.add(k); return true; })
      .map((l) => ({ medId: l.medId, day: l.day, time: l.time, status: l.status, at: clean(l.at, 40), note: clean(l.note, LIMITS.note) }));
    out.journal = s.journal.map((j) => ({ id: j.id, petId: j.petId, day: j.day, appetite: clean(j.appetite, 20), water: clean(j.water, 20), energy: clean(j.energy, 20), mobility: clean(j.mobility, 20), note: clean(j.note, LIMITS.note), followUp: isDay(j.followUp) ? j.followUp : null, at: clean(j.at, 40) }));
    out.prefs = { privateNotifications: s.prefs?.privateNotifications !== false, remindersOn: !!s.prefs?.remindersOn };
    return { ok: true, state: out };
  }

  /* ---------- pets ---------- */
  function addPet(s, input) {
    if (s.pets.length >= LIMITS.pets) throw new Error('Too many pets saved.');
    if (!SPECIES_IDS.includes(input.species)) throw new Error('Choose a species.');
    const pet = { id: uid(), name: clean(input.name, LIMITS.name) || C.SPECIES.find((x) => x.id === input.species).name, species: input.species, variant: clean(input.variant, 30) || null, breed: clean(input.breed, LIMITS.name), age: clean(input.age, 30), sex: input.sex || '', weight: Number(input.weight) > 0 ? Number(input.weight) : null, unit: input.unit === 'g' ? 'g' : 'kg', vetNotes: clean(input.vetNotes, LIMITS.note), notes: clean(input.notes, LIMITS.note), created: new Date().toISOString() };
    s.pets.push(pet);
    s.activePet = pet.id;
    return pet;
  }
  function editPet(s, id, patch) {
    const p = s.pets.find((x) => x.id === id);
    if (!p) throw new Error('Pet not found.');
    ['name', 'breed', 'age', 'vetNotes', 'notes', 'variant'].forEach((k) => { if (k in patch) p[k] = clean(patch[k], k.endsWith('otes') ? LIMITS.note : LIMITS.name); });
    if ('sex' in patch) p.sex = ['male', 'female', 'unknown'].includes(patch.sex) ? patch.sex : '';
    if ('weight' in patch) p.weight = Number(patch.weight) > 0 ? Number(patch.weight) : null;
    if ('unit' in patch) p.unit = patch.unit === 'g' ? 'g' : 'kg';
    if (!p.name) p.name = 'My pet';
    return p;
  }
  function deletePet(s, id) {
    const medIds = new Set(s.meds.filter((m) => m.petId === id).map((m) => m.id));
    s.pets = s.pets.filter((p) => p.id !== id);
    s.meds = s.meds.filter((m) => m.petId !== id);
    s.logs = s.logs.filter((l) => !medIds.has(l.medId));
    s.journal = s.journal.filter((j) => j.petId !== id);
    delete s.exotic[id];
    if (s.activePet === id) s.activePet = s.pets[0] ? s.pets[0].id : null;
  }

  /* ---------- exotic care ---------- */
  function careTasks(pet) {
    const sp = C.EXOTIC[pet && pet.species];
    if (!sp) return { daily: [], weekly: [] };
    const fits = (t) => !t.only || (pet.variant && t.only.includes(pet.variant));
    return { daily: sp.daily.filter(fits), weekly: sp.weekly.filter(fits) };
  }
  function careEntry(s, petId) {
    if (!s.exotic[petId]) s.exotic[petId] = { days: {}, weeks: {}, custom: [], questions: '' };
    return s.exotic[petId];
  }
  function toggleTask(s, petId, taskId, day = dayKey(), done) {
    const e = careEntry(s, petId);
    const d = e.days[day] || (e.days[day] = { done: [], note: '' });
    const has = d.done.includes(taskId);
    const want = done === undefined ? !has : !!done;
    if (want && !has) d.done.push(taskId);
    if (!want && has) d.done = d.done.filter((x) => x !== taskId);
    return want;
  }
  function toggleWeekly(s, petId, taskId, day = dayKey(), done) {
    const e = careEntry(s, petId);
    const wk = weekStart(day);
    const list = e.weeks[wk] || (e.weeks[wk] = []);
    const has = list.includes(taskId);
    const want = done === undefined ? !has : !!done;
    if (want && !has) list.push(taskId);
    if (!want && has) e.weeks[wk] = list.filter((x) => x !== taskId);
    return want;
  }
  function dayProgress(s, pet, day = dayKey()) {
    const tasks = careTasks(pet).daily;
    const e = s.exotic[pet.id];
    const custom = e ? e.custom : [];
    const ids = [...tasks.map((t) => t.id), ...custom.map((c) => c.id)];
    const done = e && e.days[day] ? e.days[day].done.filter((x) => ids.includes(x)) : [];
    return { done: done.length, total: ids.length, ids, doneIds: done };
  }
  function history(s, pet, days = 7, today = dayKey()) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) { const k = addDays(today, -i); const p = dayProgress(s, pet, k); out.push({ day: k, done: p.done, total: p.total }); }
    return out;
  }

  /* ---------- health check ---------- */
  function activeQuestions(answers) {
    const concern = answers.concern || [];
    return C.QUESTIONS.filter((q) => {
      if (!q.when) return true;
      if (q.when.concern) return concern.includes(q.when.concern);
      if (q.when.concernAny) return q.when.concernAny.some((c) => concern.includes(c));
      return true;
    });
  }
  function emergencySigns(species) {
    return C.EMERGENCY.filter((e) => e.species === 'all' || e.species.includes(species || 'other'));
  }
  // Drop answers to questions that no longer apply (e.g. vomiting un-ticked) so stale answers never count.
  function normalise(answers) {
    const a = { ...answers };
    const ids = new Set(activeQuestions(a).map((q) => q.id));
    C.QUESTIONS.forEach((q) => { if (!ids.has(q.id)) delete a[q.id]; });
    if (!C.SPECIES.some((x) => x.id === a.species)) a.species = 'other';
    a.emergency = (a.emergency || []).filter((id) => emergencySigns(a.species).some((e) => e.id === id));
    return a;
  }
  function evaluate(answers) {
    const a = normalise(answers);
    const hits = C.RULES.filter((r) => { try { return r.test(a); } catch (e) { return false; } });
    // A rule that throws is ignored, but an empty answer set can never reach "observe": R-NO-CONCERN fires first.
    const level = hits.length ? Math.max(...hits.map((r) => r.level)) : 2;
    const reasons = hits.filter((r) => r.level === level && r.id !== 'R-OBSERVE').map((r) => r.reason);
    if (level === 1) reasons.push(C.RULES.find((r) => r.id === 'R-OBSERVE').reason);
    return { level, outcome: C.LEVELS[level], rules: hits.filter((r) => r.level === level).map((r) => r.id), reasons, answers: a };
  }
  function healthSummary(result, { petName = '', includeNotes = '' } = {}) {
    const a = result.answers;
    const sp = (C.SPECIES.find((x) => x.id === a.species) || {}).name || 'Pet';
    const label = (qid, val) => { const q = C.QUESTIONS.find((x) => x.id === qid); const o = q && q.options.find(([v]) => v === val); return o ? o[1] : val; };
    const lines = [`Pet: ${petName ? `${petName} (${sp})` : sp}`];
    if (a.emergency.length) lines.push(`Emergency signs: ${a.emergency.map((id) => C.EMERGENCY.find((e) => e.id === id).text).join('; ')}`);
    if (a.age) lines.push(`Age: ${label('age', a.age)}`);
    if ((a.concern || []).length) lines.push(`Noticed: ${a.concern.map((c) => label('concern', c)).join('; ')}`);
    ['duration', 'energy', 'appetite', 'vomitCount', 'blood', 'recent'].forEach((k) => { if (a[k]) lines.push(`${C.QUESTIONS.find((q) => q.id === k).title} ${label(k, a[k])}`); });
    if (includeNotes) lines.push(`Notes: ${clean(includeNotes, LIMITS.note)}`);
    lines.push(`Tool guidance: ${result.outcome.title}`);
    return lines.join('\n');
  }

  /* ---------- medicines ---------- */
  function addMed(s, input) {
    if (s.meds.length >= LIMITS.meds) throw new Error('Too many medicines saved.');
    if (!s.pets.some((p) => p.id === input.petId)) throw new Error('Choose a pet.');
    const name = clean(input.name, LIMITS.name);
    if (!name) throw new Error('Enter the medicine name from the prescription.');
    const times = [...new Set((input.times || []).filter(isTime))].sort();
    if (!times.length) throw new Error('Add at least one time.');
    if (!isDay(input.start)) throw new Error('Enter a valid start date.');
    if (input.end && (!isDay(input.end) || input.end < input.start)) throw new Error('The end date must be on or after the start date.');
    const med = { id: uid(), petId: input.petId, name, dose: clean(input.dose), instructions: clean(input.instructions, LIMITS.note), times, start: input.start, end: input.end || null, prescriber: clean(input.prescriber, LIMITS.name), created: new Date().toISOString(), stopped: null };
    s.meds.push(med);
    return med;
  }
  function editMed(s, id, patch) {
    const m = s.meds.find((x) => x.id === id);
    if (!m) throw new Error('Medicine not found.');
    if ('name' in patch) { const n = clean(patch.name, LIMITS.name); if (!n) throw new Error('Enter the medicine name.'); m.name = n; }
    if ('dose' in patch) m.dose = clean(patch.dose);
    if ('instructions' in patch) m.instructions = clean(patch.instructions, LIMITS.note);
    if ('prescriber' in patch) m.prescriber = clean(patch.prescriber, LIMITS.name);
    if ('times' in patch) { const t = [...new Set(patch.times.filter(isTime))].sort(); if (!t.length) throw new Error('Add at least one time.'); m.times = t; }
    if ('end' in patch) { if (patch.end && (!isDay(patch.end) || patch.end < m.start)) throw new Error('The end date must be on or after the start date.'); m.end = patch.end || null; }
    return m;
  }
  function stopMed(s, id, day = dayKey()) { const m = s.meds.find((x) => x.id === id); if (m) m.stopped = day; }
  function deleteMed(s, id) { s.meds = s.meds.filter((m) => m.id !== id); s.logs = s.logs.filter((l) => l.medId !== id); }
  const medActiveOn = (m, day) => day >= m.start && (!m.end || day <= m.end) && (!m.stopped || day < m.stopped);

  const DUE_WINDOW_MIN = 60; // a dose is "due" for an hour after its time, then "not recorded" until the owner records it
  function doseStatus(log, when, now) {
    if (log) return log.status;
    const diff = (now - when) / 60000;
    if (diff < -15) return 'upcoming';
    if (diff <= DUE_WINDOW_MIN) return 'due';
    return 'unconfirmed';
  }
  function dosesFor(s, petId, day = dayKey(), now = new Date()) {
    const out = [];
    s.meds.filter((m) => (!petId || m.petId === petId) && medActiveOn(m, day)).forEach((m) => {
      m.times.forEach((t) => {
        const log = s.logs.find((l) => l.medId === m.id && l.day === day && l.time === t);
        const when = atTime(day, t);
        out.push({ med: m, day, time: t, when, log: log || null, status: doseStatus(log, when, now) });
      });
    });
    return out.sort((a, b) => a.when - b.when || a.med.name.localeCompare(b.med.name));
  }
  // Recording is idempotent per (medicine, day, time): a second tap or a second tab can never create a duplicate.
  function recordDose(s, { medId, day, time, status, note = '', at }) {
    const m = s.meds.find((x) => x.id === medId);
    if (!m) throw new Error('Medicine not found.');
    if (!m.times.includes(time) || !isDay(day)) throw new Error('That dose is not on the schedule.');
    if (!['given', 'skipped', 'missed'].includes(status)) throw new Error('Unknown status.');
    const existing = s.logs.find((l) => l.medId === medId && l.day === day && l.time === time);
    if (existing) return { duplicate: true, log: existing };
    if (s.logs.length >= LIMITS.logs) throw new Error('Too many records saved. Export and clear old records.');
    const log = { medId, day, time, status, at: at || new Date().toISOString(), note: clean(note, LIMITS.note) };
    s.logs.push(log);
    return { duplicate: false, log };
  }
  function undoDose(s, { medId, day, time }) {
    const before = s.logs.length;
    s.logs = s.logs.filter((l) => !(l.medId === medId && l.day === day && l.time === time));
    return before !== s.logs.length;
  }
  function courseProgress(s, med, today = dayKey()) {
    if (!med.end) return null;
    let total = 0; let recorded = 0;
    for (let k = med.start; k <= med.end; k = addDays(k, 1)) {
      if (med.stopped && k >= med.stopped) break;
      total += med.times.length;
      recorded += s.logs.filter((l) => l.medId === med.id && l.day === k && l.status === 'given').length;
    }
    return { total, given: recorded, finished: today > med.end };
  }
  // Next scheduled dose in the future (for extension alarms). Looks ahead up to 2 days.
  function nextDose(s, now = new Date()) {
    let best = null;
    for (let i = 0; i <= 2; i++) {
      const day = addDays(dayKey(now), i);
      dosesFor(s, null, day, now).forEach((d) => { if (!d.log && d.when > now && (!best || d.when < best.when)) best = d; });
    }
    return best;
  }

  /* ---------- recovery journal ---------- */
  const SCALE = ['normal', 'less', 'muchLess', 'none'];
  function addJournal(s, input) {
    if (!s.pets.some((p) => p.id === input.petId)) throw new Error('Choose a pet.');
    if (s.journal.length >= LIMITS.journal) throw new Error('Too many notes saved.');
    const day = isDay(input.day) ? input.day : dayKey();
    const pick = (v, list) => (list.includes(v) ? v : '');
    const j = { id: uid(), petId: input.petId, day, appetite: pick(input.appetite, SCALE), water: pick(input.water, ['normal', 'more', 'less', 'none']), energy: pick(input.energy, SCALE), mobility: pick(input.mobility, ['normal', 'stiff', 'limping', 'notMoving']), note: clean(input.note, LIMITS.note), followUp: isDay(input.followUp) ? input.followUp : null, at: new Date().toISOString() };
    s.journal.push(j);
    return j;
  }
  function deleteJournal(s, id) { s.journal = s.journal.filter((j) => j.id !== id); }

  /* ---------- export / import ---------- */
  function exportData(s, { petIds } = {}) {
    const keep = petIds ? new Set(petIds) : null;
    const out = JSON.parse(JSON.stringify(s));
    if (keep) {
      out.pets = out.pets.filter((p) => keep.has(p.id));
      const medIds = new Set(out.meds.filter((m) => keep.has(m.petId)).map((m) => m.id));
      out.meds = out.meds.filter((m) => medIds.has(m.id));
      out.logs = out.logs.filter((l) => medIds.has(l.medId));
      out.journal = out.journal.filter((j) => keep.has(j.petId));
      Object.keys(out.exotic).forEach((k) => { if (!keep.has(k)) delete out.exotic[k]; });
      out.activePet = out.pets[0] ? out.pets[0].id : null;
    }
    out.exportedAt = new Date().toISOString();
    return JSON.stringify(out, null, 1);
  }
  function parseImport(text, byteLength = text.length) {
    if (byteLength > MAX_IMPORT_BYTES) return { ok: false, errors: ['This file is too large (over 2 MB).'] };
    let raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, errors: ['This is not a valid backup file.'] }; }
    return validateState(raw);
  }
  // Merge an import into the current data: imported pets are added; a pet with the same id is replaced.
  function mergeImport(s, incoming) {
    const ids = new Set(incoming.pets.map((p) => p.id));
    s.pets = [...s.pets.filter((p) => !ids.has(p.id)), ...incoming.pets].slice(0, LIMITS.pets);
    const keepPets = new Set(s.pets.map((p) => p.id));
    const inMed = new Set(incoming.meds.map((m) => m.id));
    s.meds = [...s.meds.filter((m) => !ids.has(m.petId) && !inMed.has(m.id)), ...incoming.meds].filter((m) => keepPets.has(m.petId));
    const medIds = new Set(s.meds.map((m) => m.id));
    const seen = new Set();
    s.logs = [...incoming.logs, ...s.logs].filter((l) => medIds.has(l.medId)).filter((l) => { const k = `${l.medId}|${l.day}|${l.time}`; if (seen.has(k)) return false; seen.add(k); return true; });
    const inJ = new Set(incoming.journal.map((j) => j.id));
    s.journal = [...s.journal.filter((j) => !inJ.has(j.id) && !ids.has(j.petId)), ...incoming.journal].filter((j) => keepPets.has(j.petId));
    Object.entries(incoming.exotic).forEach(([k, v]) => { if (keepPets.has(k)) s.exotic[k] = v; });
    if (!s.activePet && s.pets[0]) s.activePet = s.pets[0].id;
    return { pets: incoming.pets.length };
  }

  /* ---------- calendar (.ics) ---------- */
  function icsFor(med, petName) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const until = med.end ? `;UNTIL=${med.end.replace(/-/g, '')}T235959` : ';COUNT=60';
    const ev = med.times.map((t, i) => [
      'BEGIN:VEVENT', `UID:${med.id}-${i}@shivrajpetclinicpune.com`, `DTSTAMP:${stamp}`,
      `DTSTART:${med.start.replace(/-/g, '')}T${t.replace(':', '')}00`, 'DURATION:PT10M', `RRULE:FREQ=DAILY${until}`,
      `SUMMARY:${icsText(`Medicine for ${petName}: ${med.name}`)}`, `DESCRIPTION:${icsText(`${med.dose ? `${med.dose}. ` : ''}${med.instructions || ''} Follow your vet's prescription.`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Pet medicine reminder', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT',
    ].join('\r\n'));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shivraj Pet Clinic & Lab//Pet Tools//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
  }
  const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n').slice(0, 900);

  /* ---------- WhatsApp (never sent automatically: the UI shows an editable preview first) ---------- */
  const waUrl = (text) => `https://wa.me/${C.CLINIC.whatsapp}?text=${encodeURIComponent(String(text).slice(0, 1500))}`;

  return {
    APP, SCHEMA, KEY, LIMITS, MAX_IMPORT_BYTES, DUE_WINDOW_MIN,
    dayKey, parseDay, addDays, atTime, weekStart, isDay, isTime, fmtDay, fmtTime, fmtStamp, clinicOpen,
    uid, clean, esc, emptyState, memoryAdapter, localAdapter, chromeAdapter, createStore, validateState,
    addPet, editPet, deletePet,
    careTasks, careEntry, toggleTask, toggleWeekly, dayProgress, history,
    activeQuestions, emergencySigns, normalise, evaluate, healthSummary,
    addMed, editMed, stopMed, deleteMed, medActiveOn, dosesFor, recordDose, undoDose, courseProgress, nextDose,
    addJournal, deleteJournal, exportData, parseImport, mergeImport, icsFor, waUrl,
  };
}));
