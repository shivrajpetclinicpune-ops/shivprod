/* Exotic Pet Care Companion: rabbits, guinea pigs, hamsters, pet birds, turtles and tortoises. */
(function (g) {
  'use strict';
  const C = g.PT_CONTENT; const P = g.PT_CORE; const U = g.PT_UI; const { h, icon } = U;
  const ALLOW = Object.keys(C.EXOTIC);
  const S = g.PT_SYMPTOMS || { GROUPS: {}, LIST: {} };

  function mount(root, { store, compact = false, siteBase = '' }) {
    let tab = 'today';
    let adding = false;
    const link = (path) => (siteBase ? siteBase + path : path);
    store.subscribe(() => render());
    render();

    function pet() { const s = store.get(); const p = s.pets.find((x) => x.id === s.activePet && ALLOW.includes(x.species)); return p || s.pets.find((x) => ALLOW.includes(x.species)); }

    function render() { U.rerender(root, draw); }
    function draw() {
      U.clear(root).classList.add('pt-app', 'pt-app--exotic');
      if (store.warning) root.append(h('p', { class: 'pt-warn', role: 'alert', text: store.warning }));
      const p = pet();
      if (!p || adding) { root.append(onboarding()); return; }
      root.append(head(p), tabs(), body(p));
    }

    /* ---------- onboarding ---------- */
    function onboarding() {
      let species = null; let variant = null;
      const nameIn = h('input', { class: 'pt-input', id: 'ex-name', maxlength: String(P.LIMITS.name), autocomplete: 'off', placeholder: 'e.g. Snowy' });
      const ageIn = h('input', { class: 'pt-input', id: 'ex-age', maxlength: '30', autocomplete: 'off', placeholder: 'e.g. 2 years' });
      const varBox = h('fieldset', { class: 'pt-field', hidden: true });
      const grid = h('div', { class: 'pt-choice-grid', role: 'radiogroup', 'aria-label': 'Choose your pet' },
        ALLOW.map((id) => {
          const b = h('button', { type: 'button', class: 'pt-choice', role: 'radio', 'aria-checked': 'false', dataset: { id } }, h('span', { class: `pt-sp pt-sp--${id}`, 'aria-hidden': 'true' }), h('span', { text: C.EXOTIC[id].name }));
          b.addEventListener('click', () => { species = id; variant = null; grid.querySelectorAll('.pt-choice').forEach((x) => x.setAttribute('aria-checked', String(x === b))); showVariants(); });
          return b;
        }));
      function showVariants() {
        const sp = C.EXOTIC[species];
        U.clear(varBox).hidden = false;
        varBox.append(h('legend', { class: 'pt-label', text: 'Which describes your pet best?' }),
          ...sp.variants.map((v) => h('label', { class: 'pt-radio' }, h('input', { type: 'radio', name: 'ex-var', value: v.id, onchange: () => { variant = v.id; } }), h('span', { text: v.label }))),
          sp.legalNote ? h('p', { class: 'pt-muted', text: sp.legalNote }) : null);
      }
      const err = h('p', { class: 'pt-error', role: 'alert' });
      const start = U.actionBtn('Create my care routine', async () => {
        if (!species) { err.textContent = 'Choose your pet first.'; grid.querySelector('button').focus(); return; }
        if (!variant) { err.textContent = 'Choose the option that fits your pet best.'; const r = varBox.querySelector('input'); if (r) r.focus(); return; }
        await store.update((s) => P.addPet(s, { species, variant, name: nameIn.value, age: ageIn.value }));
        adding = false; tab = 'today'; render(); U.say('Care routine created');
      }, { iconName: 'next' });
      const hasPets = store.get().pets.some((x) => ALLOW.includes(x.species));
      return h('section', { class: 'pt-onb', 'aria-labelledby': 'ex-onb-t' },
        U.reviewNotice(),
        h('h2', { id: 'ex-onb-t', class: 'pt-h2', text: hasPets ? 'Add another pet' : 'Let’s set up your pet’s daily care' }),
        h('p', { class: 'pt-muted', text: 'Takes under a minute. Everything stays on this device. No account needed.' }),
        h('p', { class: 'pt-label', text: 'Your pet' }), grid, varBox,
        h('div', { class: 'pt-row' }, h('label', { class: 'pt-field', for: 'ex-name' }, h('span', { class: 'pt-label', text: 'Name (optional)' }), nameIn), h('label', { class: 'pt-field', for: 'ex-age' }, h('span', { class: 'pt-label', text: 'Age (optional)' }), ageIn)),
        err, h('div', { class: 'pt-acts' }, start, hasPets ? h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { adding = false; render(); } }, 'Cancel') : null),
        h('p', { class: 'pt-muted pt-small' }, 'Have a dog or cat? Try the ', h('a', { href: link('/tools/pet-health-check'), text: 'Pet Health Check' }), '.'));
    }

    /* ---------- header ---------- */
    function head(p) {
      const s = store.get();
      const prog = P.dayProgress(s, p);
      const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
      return h('header', { class: 'pt-head' },
        U.reviewNotice(),
        h('div', { class: 'pt-head__row' },
          U.petPicker(store, { allow: ALLOW, label: 'Pet' }),
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost pt-btn--sm', onclick: () => { adding = true; render(); } }, icon('plus'), 'Add pet')),
        h('div', { class: 'pt-progress', role: 'group', 'aria-label': 'Today’s care progress' },
          h('div', { class: 'pt-progress__txt' }, h('strong', { text: `${prog.done} of ${prog.total}` }), ` daily tasks done · ${P.fmtDay(P.dayKey())}`),
          h('div', { class: 'pt-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(prog.total), 'aria-valuenow': String(prog.done), 'aria-label': 'Daily tasks done' }, h('span', { style: `width:${pct}%` }))),
        h('button', { type: 'button', class: 'pt-urgent-link', onclick: () => { tab = 'warning'; render(); focusPanel(); } }, icon('alert'), `Warning signs for ${C.EXOTIC[p.species].plural.toLowerCase()}`));
    }

    function tabs() {
      const list = [['today', 'Today'], ['week', 'This week'], ['habitat', 'Habitat'], ['food', 'Food guide'], ['warning', 'Warning signs'], ['symptoms', 'Symptom guide'], ['report', 'Report']];
      const nav = h('div', { class: 'pt-tabs', role: 'tablist', 'aria-label': 'Care sections' },
        list.map(([id, label]) => h('button', { type: 'button', role: 'tab', id: `ex-tab-${id}`, 'aria-controls': 'ex-panel', 'aria-selected': String(tab === id), tabindex: tab === id ? '0' : '-1', class: 'pt-tab', onclick: () => { tab = id; render(); focusPanel(true); } }, label)));
      nav.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const ids = list.map((x) => x[0]); let i = ids.indexOf(tab);
        i = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
        tab = ids[i]; render(); root.querySelector(`#ex-tab-${tab}`).focus(); e.preventDefault();
      });
      return nav;
    }
    function focusPanel(tabFocus) { const el = root.querySelector(tabFocus ? `#ex-tab-${tab}` : '#ex-panel'); if (el) el.focus(); }

    function body(p) {
      const panel = h('section', { id: 'ex-panel', class: 'pt-panel', role: 'tabpanel', 'aria-labelledby': `ex-tab-${tab}`, tabindex: '-1' });
      const sp = C.EXOTIC[p.species];
      ({ today, week, habitat, food, warning, symptoms, report })[tab](panel, p, sp);
      return panel;
    }

    /* ---------- today ---------- */
    function today(panel, p, sp) {
      const s = store.get();
      const day = P.dayKey();
      const entry = s.exotic[p.id] || { days: {}, custom: [] };
      const done = new Set((entry.days[day] || { done: [] }).done);
      const groups = {};
      P.careTasks(p).daily.forEach((t) => { (groups[t.cat] = groups[t.cat] || []).push(t); });
      panel.append(h('h2', { class: 'pt-h3', text: `${p.name}’s care today` }));
      Object.entries(groups).forEach(([cat, items]) => {
        panel.append(h('div', { class: 'pt-group' }, h('h3', { class: 'pt-group__t', text: C.CATS[cat] }), h('ul', { class: 'pt-checks' }, items.map((t) => taskRow(p, t, done.has(t.id))))));
      });
      if (entry.custom.length) panel.append(h('div', { class: 'pt-group' }, h('h3', { class: 'pt-group__t', text: 'Your own tasks' }), h('ul', { class: 'pt-checks' }, entry.custom.map((t) => taskRow(p, { id: t.id, text: t.text, custom: true }, done.has(t.id))))));
      const prog = P.dayProgress(s, p, day);
      if (prog.total && prog.done === prog.total) panel.append(h('p', { class: 'pt-done', role: 'status' }, icon('check'), 'Today’s routine is done. Ticking tasks does not mean your pet is well, so keep watching for the warning signs.'));
      // custom task
      const inp = h('input', { class: 'pt-input', id: 'ex-new', dataset: { keep: '1' }, maxlength: String(P.LIMITS.text), 'aria-label': 'New task', placeholder: 'Add your own task, e.g. medicine from the vet' });
      const add = U.actionBtn('Add task', async () => {
        const text = P.clean(inp.value); if (!text) { inp.focus(); return; }
        await store.update((st) => { const e = P.careEntry(st, p.id); if (e.custom.length >= P.LIMITS.custom) throw new Error('You can add up to 30 of your own tasks.'); e.custom.push({ id: `c-${P.uid()}`, text }); });
        U.say('Task added');
      }, { cls: 'pt-btn pt-btn--ghost', iconName: 'plus' });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') add.click(); });
      panel.append(h('div', { class: 'pt-inline' }, inp, add));
      // note
      const note = h('textarea', { class: 'pt-input pt-input--area', id: 'ex-note', dataset: { keep: '1' }, rows: '3', maxlength: String(P.LIMITS.note), 'aria-label': 'Notes for today' });
      note.value = (entry.days[day] || {}).note || '';
      let t; note.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => store.update((st) => { const e = P.careEntry(st, p.id); (e.days[day] = e.days[day] || { done: [], note: '' }).note = P.clean(note.value, P.LIMITS.note); }).then(() => U.say('Note saved')).catch(U.errorToast), 600); });
      panel.append(h('label', { class: 'pt-field' }, h('span', { class: 'pt-label', text: 'Notes for today (anything unusual you noticed)' }), note));
      panel.append(historyStrip(p));
    }

    function taskRow(p, t, isDone) {
      const id = `ex-${t.id}`;
      const cb = h('input', { type: 'checkbox', id, class: 'pt-check__in', checked: isDone ? true : false });
      cb.addEventListener('change', async () => {
        cb.disabled = true;
        try {
          const now = await store.update((s) => P.toggleTask(s, p.id, t.id, P.dayKey(), cb.checked));
          U.say(now ? `${t.text}: done` : `${t.text}: not done`);
          if (now) U.toast('Saved', { ms: 2500, undo: () => store.update((s) => P.toggleTask(s, p.id, t.id, P.dayKey(), false)) });
        } catch (e) { U.errorToast(e); cb.checked = !cb.checked; } finally { cb.disabled = false; }
      });
      const row = h('li', { class: `pt-check${isDone ? ' is-done' : ''}` },
        cb, h('label', { for: id, class: 'pt-check__box' }, h('span', { class: 'pt-check__mark', 'aria-hidden': 'true' }, icon('check')), h('span', { class: 'pt-check__t', text: t.text })));
      if (t.why) row.append(h('details', { class: 'pt-why' }, h('summary', null, 'Why this matters'), h('p', { text: t.why }), srcLine(t.src)));
      if (t.custom) row.append(h('button', { type: 'button', class: 'pt-icon-btn', 'aria-label': `Remove task: ${t.text}`, onclick: async () => {
        const ok = await U.confirmBox({ title: 'Remove this task?', body: t.text, ok: 'Remove', danger: true }); if (!ok) return;
        await store.update((s) => { const e = P.careEntry(s, p.id); e.custom = e.custom.filter((c) => c.id !== t.id); }); U.say('Task removed');
      } }, icon('trash')));
      return row;
    }

    function srcLine(src = []) {
      if (!src.length) return null;
      return h('p', { class: 'pt-src' }, 'Source: ', src.map((k, i) => [i ? ', ' : '', h('a', { href: C.SOURCES[k].url, target: '_blank', rel: 'noopener', text: C.SOURCES[k].title })]));
    }

    function historyStrip(p) {
      const hist = P.history(store.get(), p, 7);
      return h('div', { class: 'pt-history' }, h('h3', { class: 'pt-group__t', text: 'Last 7 days' }),
        h('ol', { class: 'pt-days' }, hist.map((d) => {
          const pct = d.total ? d.done / d.total : 0;
          const lbl = P.parseDay(d.day).toLocaleDateString('en-IN', { weekday: 'short' });
          return h('li', { class: 'pt-day', title: `${P.fmtDay(d.day)}: ${d.done} of ${d.total}` }, h('span', { class: 'pt-day__bar', style: `--pt-f:${pct}` }), h('span', { class: 'pt-day__l', text: lbl }), h('span', { class: 'pt-sr', text: `${P.fmtDay(d.day)}: ${d.done} of ${d.total} tasks` }));
        })), h('p', { class: 'pt-muted pt-small', text: 'Missed a day? That’s fine. Pick up again today.' }));
    }

    /* ---------- weekly ---------- */
    function week(panel, p) {
      const s = store.get(); const wk = P.weekStart(P.dayKey());
      const done = new Set(((s.exotic[p.id] || {}).weeks || {})[wk] || []);
      panel.append(h('h2', { class: 'pt-h3', text: 'Once a week' }), h('p', { class: 'pt-muted', text: `Week starting ${P.fmtDay(wk)}` }),
        h('ul', { class: 'pt-checks' }, P.careTasks(p).weekly.map((t) => {
          const id = `exw-${t.id}`;
          const cb = h('input', { type: 'checkbox', id, class: 'pt-check__in', checked: done.has(t.id) ? true : false });
          cb.addEventListener('change', async () => { cb.disabled = true; try { await store.update((st) => P.toggleWeekly(st, p.id, t.id, P.dayKey(), cb.checked)); } catch (e) { U.errorToast(e); } cb.disabled = false; });
          return h('li', { class: `pt-check${done.has(t.id) ? ' is-done' : ''}` }, cb, h('label', { for: id, class: 'pt-check__box' }, h('span', { class: 'pt-check__mark', 'aria-hidden': 'true' }, icon('check')), h('span', { class: 'pt-check__t', text: t.text })), h('details', { class: 'pt-why' }, h('summary', null, 'Why this matters'), h('p', { text: t.why }), srcLine(t.src)));
        })));
      if (p.species === 'turtle' || p.species === 'bird' || p.species === 'rabbit' || p.species === 'guineapig' || p.species === 'hamster') panel.append(h('p', { class: 'pt-muted', text: 'Tip: write the weight in the notes on the Today tab, so your vet can see the trend.' }));
    }

    /* ---------- habitat ---------- */
    function habitat(panel, p, sp) {
      panel.append(h('h2', { class: 'pt-h3', text: `A good home for ${sp.plural.toLowerCase()}` }), h('p', { class: 'pt-lead', text: sp.intro }),
        h('ul', { class: 'pt-list' }, sp.habitat.map((x) => h('li', { text: x }))), srcLine(sp.habitatSrc), sp.legalNote ? h('p', { class: 'pt-muted', text: sp.legalNote }) : null,
        h('p', null, h('a', { class: 'pt-link', href: link(sp.service), target: '_blank', rel: 'noopener' }, `${sp.name} care at Shivraj Pet Clinic & Lab`, icon('next'))));
    }

    /* ---------- food library ---------- */
    function food(panel, p, sp) {
      const q = h('input', { class: 'pt-input', type: 'search', 'aria-label': 'Search foods', placeholder: 'Search, e.g. fruit' });
      const list = h('ul', { class: 'pt-foods' });
      const VER = { routine: ['Routine', 'is-ok'], ask: ['Ask your vet', 'is-ask'], avoid: ['Avoid', 'is-avoid'] };
      const status = h('p', { class: 'pt-sr', 'aria-live': 'polite' });
      function draw() {
        const term = q.value.trim().toLowerCase();
        const items = sp.foods.filter((f) => !term || `${f.name} ${f.note}`.toLowerCase().includes(term));
        U.clear(list).append(...items.map((f) => h('li', { class: 'pt-food' }, h('span', { class: `pt-tag ${VER[f.verdict][1]}`, text: VER[f.verdict][0] }), h('div', null, h('strong', { text: f.name }), h('p', { text: f.note }), srcLine(f.src)))));
        if (!items.length) list.append(h('li', { class: 'pt-muted', text: 'Nothing found. If you are unsure about a food, ask us before giving it.' }));
        status.textContent = `${items.length} foods shown`;
      }
      q.addEventListener('input', draw); draw();
      panel.append(h('h2', { class: 'pt-h3', text: `Food guide for ${sp.plural.toLowerCase()}` }), q, status, list,
        h('p', { class: 'pt-muted', text: 'Not on the list? Don’t guess. Ask your vet before giving a new food.' }));
    }

    /* ---------- warning signs (never behind animation) ---------- */
    function warning(panel, p, sp) {
      const em = sp.warning.filter((w) => w.level === 'emergency'); const td = sp.warning.filter((w) => w.level === 'today');
      panel.append(h('h2', { class: 'pt-h3', text: `When a ${sp.name.toLowerCase()} needs a vet` }),
        h('div', { class: 'pt-alert pt-alert--em' }, h('h3', null, icon('alert'), 'Go to a vet now'), h('ul', null, em.map((w) => h('li', { text: w.text })))),
        h('div', { class: 'pt-alert pt-alert--today' }, h('h3', null, icon('clock'), 'Call a vet today'), h('ul', null, td.map((w) => h('li', { text: w.text })))),
        srcLine([...new Set(sp.warning.flatMap((w) => w.src))]),
        U.contactBar({ waText: `Hi Shivraj Pet Clinic & Lab, I am worried about my ${sp.name.toLowerCase()}.`, compact }),
        h('h3', { class: 'pt-group__t', text: 'Read more from our vets' }), h('ul', { class: 'pt-list' }, sp.articles.map(([t, u]) => h('li', null, h('a', { href: link(u), target: '_blank', rel: 'noopener', text: t })))));
    }

    /* ---------- symptom guide: signs an owner can see, never a diagnosis ---------- */
    function symptoms(panel, p, sp) {
      const all = S.LIST[p.species] || [];
      const G = S.GUIDANCE || { record: '', book: '', now: [] };
      panel.append(h('h2', { class: 'pt-h3', text: `Symptom guide for ${sp.plural.toLowerCase()}` }));
      if (!all.length) {
        panel.append(h('p', { class: 'pt-muted', text: `The symptom guide for ${sp.plural.toLowerCase()} is coming soon. Use the Warning signs tab, or ask us.` }));
        return;
      }
      panel.append(h('p', { class: 'pt-muted', text: `${all.length} signs that owners notice at home, checked by the vets at Shivraj Pet Clinic & Lab. It helps you describe what you see. It cannot tell you what illness your pet has.` }),
        h('div', { class: 'pt-alert pt-alert--em' }, h('h3', null, icon('alert'), 'Go to a vet now if your pet is'), h('ul', null, G.now.map((x) => h('li', { text: x })))),
        h('div', { class: 'pt-alert pt-alert--today' }, h('h3', null, icon('clock'), 'Noticed one of the signs below?'), h('ul', null, h('li', { text: G.record }), h('li', { text: G.book }))));
      const used = [...new Set(all.map((x) => x.g))];
      const q = h('input', { class: 'pt-input', type: 'search', 'aria-label': 'Search symptoms', placeholder: 'Search, e.g. sneezing, droppings, limping' });
      const grp = h('select', { class: 'pt-input pt-select', 'aria-label': 'Body area' }, h('option', { value: '' }, 'All body areas'), used.map((k) => h('option', { value: k }, S.GROUPS[k])));
      const status = h('p', { class: 'pt-sr', 'aria-live': 'polite' });
      const list = h('div', { class: 'pt-sym' });
      function draw() {
        const term = q.value.trim().toLowerCase(); const gk = grp.value;
        const items = all.filter((x) => (!gk || x.g === gk) && (!term || `${x.t} ${x.d || ''} ${S.GROUPS[x.g]}`.toLowerCase().includes(term)));
        U.clear(list);
        used.filter((k) => items.some((x) => x.g === k)).forEach((k) => {
          list.append(h('div', { class: 'pt-group' }, h('h3', { class: 'pt-group__t', text: S.GROUPS[k] }),
            h('ul', { class: 'pt-list pt-sym__list' }, items.filter((x) => x.g === k).map((x) => (x.d ? h('li', null, h('details', { class: 'pt-why' }, h('summary', null, x.t), h('p', { text: x.d }))) : h('li', { text: x.t }))))));
        });
        if (!items.length) list.append(h('p', { class: 'pt-muted', text: 'Nothing found. Describe what you see in the notes on the Today tab, and ask us.' }));
        status.textContent = `${items.length} signs shown`;
      }
      q.addEventListener('input', draw); grp.addEventListener('change', draw); draw();
      panel.append(h('div', { class: 'pt-inline' }, q, grp), status, list,
        h('p', { class: 'pt-small pt-muted' }, 'Not sure how urgent it is? Use the ', h('a', { href: link('/tools/pet-health-check'), text: 'Pet Health Check' }), '.'),
        U.contactBar({ waText: `Hi Shivraj Pet Clinic & Lab, I noticed a symptom in my ${sp.name.toLowerCase()}.`, compact }));
    }

    /* ---------- report ---------- */
    function report(panel, p, sp) {
      const s = store.get(); const e = s.exotic[p.id] || { days: {}, custom: [] };
      const qs = h('textarea', { class: 'pt-input pt-input--area', id: 'ex-qs', dataset: { keep: '1' }, rows: '4', maxlength: String(P.LIMITS.note), 'aria-label': 'Questions for your vet' });
      qs.value = e.questions || '';
      qs.addEventListener('change', () => store.update((st) => { P.careEntry(st, p.id).questions = P.clean(qs.value, P.LIMITS.note); }).catch(U.errorToast));
      const days = h('select', { class: 'pt-input pt-select', 'aria-label': 'Days to include' }, [7, 14, 30].map((n) => h('option', { value: String(n) }, `Last ${n} days`)));
      const go = U.actionBtn('Open printable report', async () => {
        await store.update((st) => { P.careEntry(st, p.id).questions = P.clean(qs.value, P.LIMITS.note); });
        const st = store.get(); const n = Number(days.value); const ent = st.exotic[p.id] || { days: {} };
        const tasks = [...P.careTasks(p).daily, ...(ent.custom || [])];
        const rows = P.history(st, p, n).map((d) => { const dd = ent.days[d.day] || { done: [], note: '' }; return `<tr><td>${P.esc(P.fmtDay(d.day))}</td><td>${d.done}/${d.total}</td><td>${P.esc(tasks.filter((t) => !dd.done.includes(t.id)).map((t) => t.text).join('; ')) || '<small>none</small>'}</td><td>${P.esc(dd.note)}</td></tr>`; }).join('');
        U.printReport(`Care report: ${p.name}`, `<h2>Pet</h2><p>${P.esc(p.name)} · ${P.esc(sp.name)}${p.variant ? ` · ${P.esc((sp.variants.find((v) => v.id === p.variant) || {}).label || '')}` : ''}${p.age ? ` · ${P.esc(p.age)}` : ''}</p>`
          + `<h2>Daily routine</h2><ul>${tasks.map((t) => `<li>${P.esc(t.text)}</li>`).join('')}</ul>`
          + `<h2>Last ${n} days</h2><table><tr><th>Day</th><th>Done</th><th>Not done</th><th>Notes</th></tr>${rows}</table>`
          + `<h2>Questions for the vet</h2><p>${P.esc(ent.questions || '') || '<small>none</small>'}</p>`);
      }, { iconName: 'print' });
      panel.append(h('h2', { class: 'pt-h3', text: 'Care report for your vet' }), h('p', { class: 'pt-muted', text: 'Made on this device. Print it or save it as a PDF and bring it to your appointment.' }),
        h('label', { class: 'pt-field' }, h('span', { class: 'pt-label', text: 'Questions for your vet' }), qs), h('div', { class: 'pt-inline' }, days, go));
    }

    return { render };
  }

  g.PT_APPS = g.PT_APPS || {};
  g.PT_APPS.exotic = mount;
}(typeof self !== 'undefined' ? self : this));
