/* My Pets: local profiles, backup (export), restore (import) and delete-all. */
(function (g) {
  'use strict';
  const C = g.PT_CONTENT; const P = g.PT_CORE; const U = g.PT_UI; const { h, icon } = U;

  function mount(root, { store, siteBase = '' }) {
    const link = (path) => (siteBase ? siteBase + path : path);
    let editing = null; // pet id | 'new' | null
    store.subscribe(() => render());
    render();
    function render() { U.rerender(root, draw); }

    function draw() {
      U.clear(root).classList.add('pt-app', 'pt-app--mypets');
      if (store.warning) root.append(h('p', { class: 'pt-warn', role: 'alert', text: store.warning }));
      const s = store.get();
      root.append(h('p', { class: 'pt-callout', role: 'note' }, icon('shield'), h('span', null, h('strong', { text: 'Saved only on this device. ' }), 'No account, no cloud. Clearing your browser data deletes these records, so download a backup now and then.')));
      if (editing) { root.append(petForm(editing === 'new' ? null : s.pets.find((p) => p.id === editing))); return; }
      if (!s.pets.length) root.append(h('p', { class: 'pt-muted', text: 'No pets saved yet. Add one here, or start any of the tools.' }));
      root.append(h('ul', { class: 'pt-pets' }, s.pets.map((p) => {
        const medCount = s.meds.filter((m) => m.petId === p.id && P.medActiveOn(m, P.dayKey())).length;
        const exotic = C.EXOTIC[p.species];
        return h('li', { class: 'pt-pet' },
          h('span', { class: `pt-sp pt-sp--${p.species}`, 'aria-hidden': 'true' }),
          h('div', { class: 'pt-pet__body' }, h('strong', { text: p.name }),
            h('span', { class: 'pt-muted', text: [U.speciesName(p.species), p.breed, p.age, p.weight ? `${p.weight} ${p.unit}` : ''].filter(Boolean).join(' · ') }),
            medCount ? h('span', { class: 'pt-small', text: `${medCount} medicine${medCount > 1 ? 's' : ''} today` }) : null),
          h('div', { class: 'pt-pet__acts' },
            exotic ? h('a', { class: 'pt-btn pt-btn--ghost pt-btn--sm', href: link('/tools/exotic-pet-care'), onclick: () => store.update((st) => { st.activePet = p.id; }) }, 'Daily care') : null,
            h('a', { class: 'pt-btn pt-btn--ghost pt-btn--sm', href: link('/tools/recovery-tracker'), onclick: () => store.update((st) => { st.activePet = p.id; }) }, 'Medicines'),
            h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { editing = p.id; render(); } }, icon('edit'), 'Edit'),
            U.actionBtn('Delete', async () => {
              const ok = await U.confirmBox({ title: `Delete ${p.name}?`, body: 'This deletes the profile, checklists, medicines, dose records and recovery notes for this pet on this device. It cannot be undone.', ok: 'Delete', danger: true });
              if (ok) { await store.update((st) => P.deletePet(st, p.id)); U.say(`${p.name} deleted`); }
            }, { cls: 'pt-btn pt-btn--ghost pt-btn--sm', iconName: 'trash' })));
      })), h('button', { type: 'button', class: 'pt-btn pt-btn--primary', onclick: () => { editing = 'new'; render(); } }, icon('plus'), 'Add a pet'));
      root.append(backup());
    }

    function petForm(p) {
      const v = p || { name: '', species: '', breed: '', age: '', sex: '', weight: '', unit: 'kg', vetNotes: '', notes: '' };
      const inp = (id, val, attrs = {}) => { const el = h('input', { class: 'pt-input', id, dataset: { keep: '1' }, autocomplete: 'off', maxlength: String(P.LIMITS.name), ...attrs }); el.value = val == null ? '' : val; return el; };
      const f = (id, label, el) => h('label', { class: 'pt-field', for: id }, h('span', { class: 'pt-label', text: label }), el);
      const name = inp('mp-name', v.name); const breed = inp('mp-breed', v.breed); const age = inp('mp-age', v.age, { maxlength: '30', placeholder: 'e.g. 3 years' });
      const weight = inp('mp-w', v.weight, { type: 'number', min: '0', step: '0.01', inputmode: 'decimal' });
      const unit = h('select', { class: 'pt-input pt-select', id: 'mp-unit', 'aria-label': 'Weight unit' }, ['kg', 'g'].map((u) => h('option', { value: u, selected: v.unit === u ? true : false }, u)));
      const sp = h('select', { class: 'pt-input pt-select', id: 'mp-sp', disabled: p ? true : false }, h('option', { value: '' }, 'Choose…'), C.SPECIES.map((x) => h('option', { value: x.id, selected: v.species === x.id ? true : false }, x.name)));
      const sex = h('select', { class: 'pt-input pt-select', id: 'mp-sex' }, [['', 'Not set'], ['male', 'Male'], ['female', 'Female'], ['unknown', 'Not sure']].map(([val, l]) => h('option', { value: val, selected: v.sex === val ? true : false }, l)));
      const vet = h('textarea', { class: 'pt-input pt-input--area', id: 'mp-vet', dataset: { keep: '1' }, rows: '2', maxlength: String(P.LIMITS.note), placeholder: 'Allergies, conditions, vaccination dates your vet gave you' }); vet.value = v.vetNotes || '';
      const err = h('p', { class: 'pt-error', role: 'alert' });
      return h('section', { class: 'pt-onb', 'aria-labelledby': 'mp-t' },
        h('h2', { id: 'mp-t', class: 'pt-h2', text: p ? `Edit ${p.name}` : 'Add a pet' }),
        h('div', { class: 'pt-row' }, f('mp-name', 'Name', name), f('mp-sp', 'Species', sp)),
        h('div', { class: 'pt-row' }, f('mp-breed', 'Breed or type (optional)', breed), f('mp-age', 'Age (optional)', age)),
        h('div', { class: 'pt-row' }, f('mp-sex', 'Sex (optional)', sex), h('div', { class: 'pt-field' }, h('label', { class: 'pt-label', for: 'mp-w', text: 'Weight (optional)' }), h('div', { class: 'pt-inline' }, weight, unit))),
        f('mp-vet', 'Notes from your vet (optional)', vet),
        err,
        h('div', { class: 'pt-acts' }, U.actionBtn('Save', async () => {
          if (!p && !sp.value) { err.textContent = 'Choose the species.'; sp.focus(); return; }
          if (p) await store.update((s) => P.editPet(s, p.id, { name: name.value, breed: breed.value, age: age.value, sex: sex.value, weight: weight.value, unit: unit.value, vetNotes: vet.value }));
          else await store.update((s) => P.addPet(s, { name: name.value, species: sp.value, breed: breed.value, age: age.value, sex: sex.value, weight: weight.value, unit: unit.value, vetNotes: vet.value }));
          editing = null; render(); U.say('Saved');
        }, { iconName: 'check' }), h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { editing = null; render(); } }, 'Cancel')));
    }

    function backup() {
      const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'pt-sr', id: 'mp-file' });
      file.addEventListener('change', async () => {
        const fl = file.files && file.files[0]; file.value = '';
        if (!fl) return;
        if (fl.size > P.MAX_IMPORT_BYTES) { U.toast('This file is too large (over 2 MB).'); return; }
        const text = await fl.text();
        const r = P.parseImport(text, fl.size);
        if (!r.ok) { U.toast(`Could not restore: ${r.errors.join(' ')}`, { ms: 9000 }); U.say('Restore failed'); return; }
        const names = r.state.pets.map((x) => x.name).join(', ') || 'no pets';
        const ok = await U.confirmBox({ title: 'Restore this backup?', body: `It contains: ${names}. Pets in the backup are added. A pet that is already saved from the same backup is replaced with the backup copy.`, ok: 'Restore' });
        if (!ok) return;
        await store.update((s) => P.mergeImport(s, r.state));
        U.toast('Backup restored'); U.say('Backup restored');
      });
      return h('section', { class: 'pt-backup', 'aria-labelledby': 'mp-b' },
        h('h2', { id: 'mp-b', class: 'pt-h3', text: 'Backup and restore' }),
        h('p', { class: 'pt-muted', text: 'Move your records to another phone or browser, or keep a copy. The backup file is not encrypted, so keep it somewhere private.' }),
        h('div', { class: 'pt-acts' },
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { const s = store.get(); if (!s.pets.length) { U.toast('Nothing to back up yet.'); return; } U.download(`shivraj-pet-tools-backup-${P.dayKey()}.json`, P.exportData(s)); U.say('Backup downloaded'); } }, icon('download'), 'Download backup'),
          h('label', { class: 'pt-btn pt-btn--ghost', for: 'mp-file' }, icon('undo'), 'Restore from a backup'), file,
          U.actionBtn('Delete everything', async () => {
            const ok = await U.confirmBox({ title: 'Delete all pet records on this device?', body: 'Every profile, checklist, medicine, dose record and note will be removed from this browser. This cannot be undone.', ok: 'Delete everything', danger: true });
            if (ok) { await store.clearAll(); U.toast('All records deleted'); }
          }, { cls: 'pt-btn pt-btn--ghost pt-btn--danger-text', iconName: 'trash' })),
        h('p', { class: 'pt-small' }, h('a', { href: link('/tools/privacy'), text: 'How these tools handle your data' })));
    }
    return { render };
  }

  g.PT_APPS = g.PT_APPS || {};
  g.PT_APPS.mypets = mount;
}(typeof self !== 'undefined' ? self : this));
