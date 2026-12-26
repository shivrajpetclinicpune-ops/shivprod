/* Medication & Recovery Companion: records the vet's prescription, never calculates or suggests doses. */
(function (g) {
  'use strict';
  const C = g.PT_CONTENT; const P = g.PT_CORE; const U = g.PT_UI; const { h, icon } = U;

  const STATUS = {
    upcoming: ['Upcoming', 'is-upcoming'], due: ['Due now', 'is-due'], unconfirmed: ['Not recorded yet', 'is-late'],
    given: ['Given', 'is-given'], skipped: ['Skipped', 'is-skipped'], missed: ['Missed', 'is-missed'],
  };
  const SCALES = {
    appetite: [['normal', 'Normal'], ['less', 'Less'], ['muchLess', 'Much less'], ['none', 'Not eating']],
    water: [['normal', 'Normal'], ['more', 'More'], ['less', 'Less'], ['none', 'Not drinking']],
    energy: [['normal', 'Normal'], ['less', 'Quieter'], ['muchLess', 'Very quiet'], ['none', 'Will not get up']],
    mobility: [['normal', 'Normal'], ['stiff', 'Stiff'], ['limping', 'Limping'], ['notMoving', 'Not moving']],
  };
  const SCALE_LABEL = { appetite: 'Eating', water: 'Drinking', energy: 'Energy', mobility: 'Moving' };
  const WORRY = (j) => j.appetite === 'none' || j.water === 'none' || j.energy === 'none' || j.mobility === 'notMoving';

  function mount(root, { store, compact = false, siteBase = '', onRemindersChange }) {
    const link = (path) => (siteBase ? siteBase + path : path);
    let tab = 'today'; let form = null; // form: null | {mode:'pet'} | {mode:'med', med?}
    store.subscribe(() => render());
    render();

    function pet() { const s = store.get(); return s.pets.find((x) => x.id === s.activePet) || s.pets[0]; }
    function render() { U.rerender(root, draw); }
    function draw() {
      U.clear(root).classList.add('pt-app', 'pt-app--recovery');
      if (store.warning) root.append(h('p', { class: 'pt-warn', role: 'alert', text: store.warning }));
      const p = pet();
      root.append(U.reviewNotice());
      if (!p || (form && form.mode === 'pet')) { root.append(petForm()); return; }
      if (form && form.mode === 'med') { root.append(medForm(p, form.med)); return; }
      root.append(head(p), tabs(), body(p));
    }

    /* ---------- pet quick-add ---------- */
    function petForm() {
      const name = h('input', { class: 'pt-input', id: 'rc-pname', dataset: { keep: '1' }, maxlength: String(P.LIMITS.name), autocomplete: 'off', placeholder: 'e.g. Bruno' });
      const sp = h('select', { class: 'pt-input pt-select', id: 'rc-psp' }, h('option', { value: '' }, 'Choose…'), C.SPECIES.map((x) => h('option', { value: x.id }, x.name)));
      const err = h('p', { class: 'pt-error', role: 'alert' });
      const has = store.get().pets.length > 0;
      return h('section', { class: 'pt-onb', 'aria-labelledby': 'rc-pt' },
        h('h2', { id: 'rc-pt', class: 'pt-h2', text: 'Who is recovering?' }),
        h('p', { class: 'pt-muted', text: 'Track the medicines your vet prescribed, how your pet is doing each day, and follow-up dates. Everything stays on this device.' }),
        h('div', { class: 'pt-row' }, h('label', { class: 'pt-field', for: 'rc-pname' }, h('span', { class: 'pt-label', text: 'Pet’s name' }), name), h('label', { class: 'pt-field', for: 'rc-psp' }, h('span', { class: 'pt-label', text: 'Species' }), sp)),
        err,
        h('div', { class: 'pt-acts' }, U.actionBtn('Continue', async () => {
          if (!sp.value) { err.textContent = 'Choose the species.'; sp.focus(); return; }
          await store.update((s) => P.addPet(s, { name: name.value, species: sp.value }));
          form = { mode: 'med' }; render(); U.say('Pet added');
        }, { iconName: 'next' }), has ? h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { form = null; render(); } }, 'Cancel') : null));
    }

    /* ---------- prescription form: copies the vet's instructions, nothing is calculated ---------- */
    function medForm(p, med) {
      const v = med || { name: '', dose: '', instructions: '', times: ['08:00'], start: P.dayKey(), end: '', prescriber: '' };
      const f = (id, label, el, hint) => h('label', { class: 'pt-field', for: id }, h('span', { class: 'pt-label', text: label }), hint ? h('span', { class: 'pt-hint', text: hint }) : null, el);
      const name = h('input', { class: 'pt-input', id: 'rc-mname', dataset: { keep: '1' }, maxlength: String(P.LIMITS.name), autocomplete: 'off', value: v.name });
      const dose = h('input', { class: 'pt-input', id: 'rc-mdose', dataset: { keep: '1' }, maxlength: String(P.LIMITS.text), autocomplete: 'off', value: v.dose, placeholder: 'Exactly as written by your vet' });
      const ins = h('textarea', { class: 'pt-input pt-input--area', id: 'rc-mins', dataset: { keep: '1' }, rows: '2', maxlength: String(P.LIMITS.note), placeholder: 'e.g. give after food' });
      ins.value = v.instructions || '';
      const presc = h('input', { class: 'pt-input', id: 'rc-mpre', dataset: { keep: '1' }, maxlength: String(P.LIMITS.name), autocomplete: 'off', value: v.prescriber || '', placeholder: 'e.g. Shivraj Pet Clinic & Lab' });
      const start = h('input', { class: 'pt-input', id: 'rc-mstart', type: 'date', value: v.start, disabled: med ? true : false });
      const end = h('input', { class: 'pt-input', id: 'rc-mend', type: 'date', value: v.end || '' });
      const times = h('div', { class: 'pt-times' });
      let list = [...v.times];
      function drawTimes() {
        U.clear(times).append(...list.map((t, i) => {
          const inp = h('input', { class: 'pt-input pt-time', type: 'time', value: t, 'aria-label': `Time ${i + 1}` });
          inp.addEventListener('change', () => { list[i] = inp.value; });
          return h('span', { class: 'pt-time-row' }, inp, list.length > 1 ? h('button', { type: 'button', class: 'pt-icon-btn', 'aria-label': `Remove time ${i + 1}`, onclick: () => { list.splice(i, 1); drawTimes(); } }, icon('close')) : null);
        }), list.length < 8 ? h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { list.push('20:00'); drawTimes(); times.querySelector('.pt-time-row:last-of-type input').focus(); } }, icon('plus'), 'Add a time') : null);
      }
      drawTimes();
      const err = h('p', { class: 'pt-error', role: 'alert' });
      const save = U.actionBtn(med ? 'Save changes' : 'Save medicine', async () => {
        err.textContent = '';
        try {
          if (med) await store.update((s) => P.editMed(s, med.id, { name: name.value, dose: dose.value, instructions: ins.value, prescriber: presc.value, times: list, end: end.value || null }));
          else await store.update((s) => P.addMed(s, { petId: p.id, name: name.value, dose: dose.value, instructions: ins.value, prescriber: presc.value, times: list, start: start.value, end: end.value || null }));
          form = null; tab = 'today'; render(); U.say('Medicine saved'); onRemindersChange && onRemindersChange();
        } catch (e) { err.textContent = e.message; }
      }, { iconName: 'check' });
      return h('section', { class: 'pt-onb', 'aria-labelledby': 'rc-mt' },
        h('h2', { id: 'rc-mt', class: 'pt-h2', text: med ? `Edit ${med.name}` : `Add a medicine for ${p.name}` }),
        h('p', { class: 'pt-callout', role: 'note' }, icon('shield'), h('span', null, h('strong', { text: 'Copy the prescription exactly. ' }), 'This tool does not suggest medicines or work out doses. Never change a dose, or give human medicine, without asking your vet.')),
        f('rc-mname', 'Medicine name (as on the label)', name), f('rc-mdose', 'Amount each time', dose, 'Write it exactly as your vet wrote it'),
        h('fieldset', { class: 'pt-field' }, h('legend', { class: 'pt-label', text: 'Times each day' }), times),
        h('div', { class: 'pt-row' }, f('rc-mstart', 'First day', start), f('rc-mend', 'Last day (leave empty if your vet said “until told to stop”)', end)),
        f('rc-mins', 'Instructions (optional)', ins), f('rc-mpre', 'Prescribed by (optional)', presc),
        err, h('div', { class: 'pt-acts' }, save, h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { form = null; render(); } }, 'Cancel')));
    }

    /* ---------- header & tabs ---------- */
    function head(p) {
      const doses = P.dosesFor(store.get(), p.id);
      const given = doses.filter((d) => d.status === 'given').length;
      return h('header', { class: 'pt-head' },
        h('div', { class: 'pt-head__row' }, U.petPicker(store, { label: 'Pet' }),
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { form = { mode: 'pet' }; render(); } }, icon('plus'), 'Add pet')),
        doses.length ? h('p', { class: 'pt-progress__txt' }, h('strong', { text: `${given} of ${doses.length}` }), ` doses recorded today · ${P.fmtDay(P.dayKey())}`) : null);
    }
    function tabs() {
      const list = [['today', 'Today'], ['meds', 'Medicines'], ['journal', 'Recovery notes'], ['report', 'Vet report']];
      const nav = h('div', { class: 'pt-tabs', role: 'tablist', 'aria-label': 'Recovery sections' },
        list.map(([id, label]) => h('button', { type: 'button', role: 'tab', id: `rc-tab-${id}`, 'aria-controls': 'rc-panel', 'aria-selected': String(tab === id), tabindex: tab === id ? '0' : '-1', class: 'pt-tab', onclick: () => { tab = id; render(); root.querySelector(`#rc-tab-${id}`).focus(); } }, label)));
      nav.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const ids = list.map((x) => x[0]); let i = ids.indexOf(tab);
        i = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
        tab = ids[i]; render(); root.querySelector(`#rc-tab-${tab}`).focus(); e.preventDefault();
      });
      return nav;
    }
    function body(p) {
      const panel = h('section', { id: 'rc-panel', class: 'pt-panel', role: 'tabpanel', 'aria-labelledby': `rc-tab-${tab}`, tabindex: '-1' });
      ({ today, meds, journal, report })[tab](panel, p);
      return panel;
    }

    /* ---------- today ---------- */
    function today(panel, p) {
      const s = store.get();
      const doses = P.dosesFor(s, p.id);
      panel.append(h('h2', { class: 'pt-h3', text: `${p.name}’s medicines today` }));
      if (!s.meds.some((m) => m.petId === p.id)) {
        panel.append(h('p', { class: 'pt-muted', text: 'No medicines added yet.' }), h('button', { type: 'button', class: 'pt-btn pt-btn--primary', onclick: () => { form = { mode: 'med' }; render(); } }, icon('plus'), 'Add a medicine'));
      } else if (!doses.length) {
        panel.append(h('p', { class: 'pt-muted', text: 'No doses scheduled today.' }));
      } else {
        panel.append(h('ul', { class: 'pt-doses' }, doses.map((d) => doseRow(p, d))));
        if (doses.some((d) => d.status === 'unconfirmed' || d.status === 'missed')) panel.append(missedHelp(p));
      }
      const followUps = s.journal.filter((j) => j.petId === p.id && j.followUp && j.followUp >= P.dayKey()).sort((a, b) => a.followUp.localeCompare(b.followUp));
      if (followUps.length) panel.append(h('p', { class: 'pt-callout' }, icon('calendar'), h('span', null, h('strong', { text: 'Next vet follow-up: ' }), P.fmtDay(followUps[0].followUp))));
      panel.append(h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { tab = 'journal'; render(); } }, icon('edit'), 'Write today’s recovery note'));
    }

    function doseRow(p, d) {
      const [label, cls] = STATUS[d.status];
      const row = h('li', { class: `pt-dose ${cls}` },
        h('div', { class: 'pt-dose__time' }, h('strong', { text: P.fmtTime(d.time) }), h('span', { class: `pt-tag ${cls}`, text: label })),
        h('div', { class: 'pt-dose__body' }, h('strong', { text: d.med.name }), d.med.dose ? h('span', { text: d.med.dose }) : null, d.med.instructions ? h('span', { class: 'pt-muted', text: d.med.instructions }) : null,
          d.log ? h('span', { class: 'pt-muted pt-small', text: `Recorded ${P.fmtStamp(d.log.at)}${d.log.note ? ` · ${d.log.note}` : ''}` }) : null));
      const acts = h('div', { class: 'pt-dose__acts' });
      if (!d.log) {
        acts.append(U.actionBtn('Given', () => record(p, d, 'given'), { iconName: 'check', attrs: { 'aria-label': `Mark ${d.med.name} at ${P.fmtTime(d.time)} as given` } }),
          U.actionBtn('Skipped', () => record(p, d, 'skipped'), { cls: 'pt-btn pt-btn--ghost pt-btn--sm', attrs: { 'aria-label': `Mark ${d.med.name} at ${P.fmtTime(d.time)} as skipped` } }));
        if (d.status === 'unconfirmed') acts.append(U.actionBtn('Missed', () => record(p, d, 'missed'), { cls: 'pt-btn pt-btn--ghost pt-btn--sm', attrs: { 'aria-label': `Mark ${d.med.name} at ${P.fmtTime(d.time)} as missed` } }));
      } else {
        acts.append(U.actionBtn('Undo', async () => {
          const ok = await U.confirmBox({ title: 'Remove this record?', body: `${d.med.name} at ${P.fmtTime(d.time)} will go back to “not recorded”.`, ok: 'Remove record', danger: true });
          if (ok) { await store.update((s) => P.undoDose(s, { medId: d.med.id, day: d.day, time: d.time })); U.say('Record removed'); onRemindersChange && onRemindersChange(); }
        }, { cls: 'pt-btn pt-btn--ghost pt-btn--sm', iconName: 'undo' }));
      }
      row.append(acts);
      return row;
    }

    // Confirm before recording (TEST 11): nothing is ever marked automatically.
    async function record(p, d, status) {
      const words = { given: 'given', skipped: 'skipped', missed: 'missed' }[status];
      const note = h('input', { class: 'pt-input', maxlength: String(P.LIMITS.note), 'aria-label': 'Note (optional)', placeholder: 'Note (optional)' });
      const extra = h('div', null, status === 'given' ? null : h('p', { class: 'pt-muted', text: 'If a dose is skipped or missed, ask the vet who prescribed it what to do. Do not give a double dose unless they tell you to.' }), note);
      const ok = await U.confirmBox({ title: `Record ${d.med.name} at ${P.fmtTime(d.time)} as ${words}?`, body: `${p.name} · ${P.fmtDay(d.day)}`, ok: `Yes, ${words}`, extra });
      if (!ok) return;
      const res = await store.update((s) => P.recordDose(s, { medId: d.med.id, day: d.day, time: d.time, status, note: note.value }));
      if (res.duplicate) U.toast('This dose was already recorded.');
      else { U.toast(`Recorded as ${words}`, { undo: () => store.update((s) => P.undoDose(s, { medId: d.med.id, day: d.day, time: d.time })) }); U.say(`Recorded as ${words}`); }
      onRemindersChange && onRemindersChange();
    }

    function missedHelp(p) {
      return h('div', { class: 'pt-callout pt-callout--warn', role: 'note' }, icon('alert'),
        h('div', null, h('strong', { text: 'Missed a dose? ' }), 'Contact the vet who prescribed it before giving it late or doubling up.',
          h('div', { class: 'pt-acts' }, h('a', { class: 'pt-btn pt-btn--ghost pt-btn--sm', href: `tel:${C.CLINIC.phone}` }, icon('phone'), 'Call Shivraj Pet Clinic & Lab'),
            h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => U.whatsappPreview(`Hi Shivraj Pet Clinic & Lab, ${p.name} missed a dose of their medicine today. What should I do?`) }, icon('chat'), 'Prepare WhatsApp message'))));
    }

    /* ---------- medicines list ---------- */
    function meds(panel, p) {
      const s = store.get(); const list = s.meds.filter((m) => m.petId === p.id);
      panel.append(h('h2', { class: 'pt-h3', text: 'Prescribed medicines' }));
      if (!list.length) panel.append(h('p', { class: 'pt-muted', text: 'No medicines yet.' }));
      panel.append(h('ul', { class: 'pt-meds' }, list.map((m) => {
        const prog = P.courseProgress(s, m);
        const state = m.stopped ? `Stopped ${P.fmtDay(m.stopped)}` : m.end && P.dayKey() > m.end ? 'Course finished' : m.end ? `Until ${P.fmtDay(m.end)}` : 'Until your vet says stop';
        return h('li', { class: 'pt-med' },
          h('div', null, h('strong', { text: m.name }), h('span', { text: [m.dose, m.times.map(P.fmtTime).join(', ')].filter(Boolean).join(' · ') }), h('span', { class: 'pt-muted pt-small', text: `${state}${prog ? ` · ${prog.given} of ${prog.total} doses recorded as given` : ''}${m.prescriber ? ` · ${m.prescriber}` : ''}` })),
          h('div', { class: 'pt-med__acts' },
            h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { form = { mode: 'med', med: m }; render(); } }, icon('edit'), 'Edit'),
            h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { U.download(`${slug(p.name)}-${slug(m.name)}-reminders.ics`, P.icsFor(m, p.name), 'text/calendar'); U.toast('Calendar file downloaded. Open it to add reminders to your phone calendar.'); } }, icon('calendar'), 'Add to calendar'),
            m.stopped ? null : U.actionBtn('Stop', async () => {
              const ok = await U.confirmBox({ title: `Stop ${m.name}?`, body: 'Only stop a medicine when your vet has told you to. Past records are kept.', ok: 'Stop medicine', danger: true });
              if (ok) { await store.update((st) => P.stopMed(st, m.id)); onRemindersChange && onRemindersChange(); }
            }, { cls: 'pt-btn pt-btn--ghost pt-btn--sm' }),
            U.actionBtn('Delete', async () => {
              const ok = await U.confirmBox({ title: `Delete ${m.name} and all its records?`, body: 'This cannot be undone. Export a backup first if you may need it.', ok: 'Delete', danger: true });
              if (ok) { await store.update((st) => P.deleteMed(st, m.id)); onRemindersChange && onRemindersChange(); }
            }, { cls: 'pt-btn pt-btn--ghost pt-btn--sm', iconName: 'trash' })));
      })), h('button', { type: 'button', class: 'pt-btn pt-btn--primary', onclick: () => { form = { mode: 'med' }; render(); } }, icon('plus'), 'Add a medicine'));
    }
    const slug = (x) => P.clean(x, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pet';

    /* ---------- recovery journal ---------- */
    function journal(panel, p) {
      const s = store.get();
      const pick = {};
      const scale = (key) => {
        const name = `rc-j-${key}`;
        return h('fieldset', { class: 'pt-field pt-seg' }, h('legend', { class: 'pt-label', text: SCALE_LABEL[key] }),
          h('div', { class: 'pt-seg__opts' }, SCALES[key].map(([v, l]) => h('label', { class: 'pt-seg__opt' }, h('input', { type: 'radio', name, value: v, onchange: () => { pick[key] = v; } }), h('span', { text: l })))));
      };
      const note = h('textarea', { class: 'pt-input pt-input--area', id: 'rc-jnote', dataset: { keep: '1' }, rows: '3', maxlength: String(P.LIMITS.note), placeholder: 'Wound, stitches, toilet, sleep, anything you noticed' });
      const fu = h('input', { class: 'pt-input', type: 'date', id: 'rc-jfu' });
      const err = h('p', { class: 'pt-error', role: 'alert' });
      panel.append(h('h2', { class: 'pt-h3', text: `How is ${p.name} today?` }),
        h('div', { class: 'pt-seg-grid' }, Object.keys(SCALES).map(scale)),
        h('label', { class: 'pt-field', for: 'rc-jnote' }, h('span', { class: 'pt-label', text: 'Notes' }), note),
        h('label', { class: 'pt-field', for: 'rc-jfu' }, h('span', { class: 'pt-label', text: 'Next follow-up date from your vet (optional)' }), fu),
        err,
        U.actionBtn('Save note', async () => {
          if (!Object.keys(pick).length && !note.value.trim()) { err.textContent = 'Choose at least one option or write a note.'; return; }
          const j = await store.update((st) => P.addJournal(st, { petId: p.id, ...pick, note: note.value, followUp: fu.value }));
          U.say('Note saved');
          if (WORRY(j)) U.toast('Not eating, not drinking, not moving or not getting up after surgery or illness needs a vet today. Call the clinic.', { ms: 10000 });
        }, { iconName: 'check' }));
      const entries = s.journal.filter((j) => j.petId === p.id).sort((a, b) => (b.day + b.at).localeCompare(a.day + a.at));
      if (entries.length) {
        panel.append(h('h3', { class: 'pt-group__t', text: 'Earlier notes' }), h('ul', { class: 'pt-journal' }, entries.slice(0, 30).map((j) => h('li', { class: `pt-jentry${WORRY(j) ? ' is-worry' : ''}` },
          h('strong', { text: P.fmtDay(j.day) }),
          h('span', { text: Object.keys(SCALES).filter((k) => j[k]).map((k) => `${SCALE_LABEL[k]}: ${(SCALES[k].find(([v]) => v === j[k]) || [, j[k]])[1]}`).join(' · ') }),
          j.note ? h('p', { text: j.note }) : null, j.followUp ? h('span', { class: 'pt-muted pt-small', text: `Follow-up: ${P.fmtDay(j.followUp)}` }) : null,
          h('button', { type: 'button', class: 'pt-icon-btn', 'aria-label': `Delete note from ${P.fmtDay(j.day)}`, onclick: async () => { const ok = await U.confirmBox({ title: 'Delete this note?', ok: 'Delete', danger: true }); if (ok) await store.update((st) => P.deleteJournal(st, j.id)); } }, icon('trash'))))));
      }
      panel.append(h('div', { class: 'pt-callout', role: 'note' }, icon('alert'), h('span', null, 'Call a vet the same day if your pet stops eating or drinking, will not get up, has bleeding, swelling, discharge or a bad smell from a wound, or opens their stitches. ', h('a', { href: link('/tools/pet-health-check'), text: 'Use the Pet Health Check' }), '.')));
    }

    /* ---------- vet report ---------- */
    function report(panel, p) {
      const days = h('select', { class: 'pt-input pt-select', 'aria-label': 'Days to include' }, [7, 14, 30].map((n) => h('option', { value: String(n) }, `Last ${n} days`)));
      panel.append(h('h2', { class: 'pt-h3', text: 'Report for your vet' }), h('p', { class: 'pt-muted', text: 'A one-page summary of medicines given, skipped or missed and your recovery notes. Made on this device. Print it or save as PDF and show it at the follow-up.' }),
        h('div', { class: 'pt-inline' }, days, U.actionBtn('Open printable report', () => {
          const s = store.get(); const n = Number(days.value); const from = P.addDays(P.dayKey(), -(n - 1));
          const meds = s.meds.filter((m) => m.petId === p.id);
          const medRows = meds.map((m) => `<tr><td><strong>${P.esc(m.name)}</strong><br><small>${P.esc(m.dose)}</small></td><td>${m.times.map(P.fmtTime).join(', ')}</td><td>${P.esc(P.fmtDay(m.start))}${m.end ? ` to ${P.esc(P.fmtDay(m.end))}` : ''}${m.stopped ? `<br><small>Stopped ${P.esc(P.fmtDay(m.stopped))}</small>` : ''}</td><td>${['given', 'skipped', 'missed'].map((st) => `${st}: ${s.logs.filter((l) => l.medId === m.id && l.status === st && l.day >= from).length}`).join('<br>')}</td></tr>`).join('');
          const logRows = s.logs.filter((l) => meds.some((m) => m.id === l.medId) && l.day >= from).sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time))
            .map((l) => `<tr><td>${P.esc(P.fmtDay(l.day))} ${P.fmtTime(l.time)}</td><td>${P.esc(meds.find((m) => m.id === l.medId).name)}</td><td>${P.esc(l.status)}</td><td>${P.esc(l.note)}</td></tr>`).join('');
          const jRows = s.journal.filter((j) => j.petId === p.id && j.day >= from).sort((a, b) => a.day.localeCompare(b.day))
            .map((j) => `<tr><td>${P.esc(P.fmtDay(j.day))}</td><td>${Object.keys(SCALES).filter((k) => j[k]).map((k) => `${SCALE_LABEL[k]}: ${P.esc((SCALES[k].find(([v]) => v === j[k]) || [, j[k]])[1])}`).join('<br>')}</td><td>${P.esc(j.note)}</td></tr>`).join('');
          U.printReport(`Recovery report: ${p.name}`, `<p>${P.esc(p.name)} · ${P.esc(U.speciesName(p.species))} · ${P.esc(P.fmtDay(from))} to ${P.esc(P.fmtDay(P.dayKey()))}</p>`
            + `<h2>Medicines</h2>${medRows ? `<table><tr><th>Medicine</th><th>Times</th><th>Course</th><th>Recorded</th></tr>${medRows}</table>` : '<p><small>none</small></p>'}`
            + `<h2>Dose records</h2>${logRows ? `<table><tr><th>When</th><th>Medicine</th><th>Status</th><th>Note</th></tr>${logRows}</table>` : '<p><small>none</small></p>'}`
            + `<h2>Recovery notes</h2>${jRows ? `<table><tr><th>Day</th><th>Observations</th><th>Notes</th></tr>${jRows}</table>` : '<p><small>none</small></p>'}`);
        }, { iconName: 'print' })));
      panel.append(U.contactBar({ waText: `Hi Shivraj Pet Clinic & Lab, I have a question about ${p.name}'s recovery.`, compact }));
    }
    return { render };
  }

  g.PT_APPS = g.PT_APPS || {};
  g.PT_APPS.recovery = mount;
}(typeof self !== 'undefined' ? self : this));
