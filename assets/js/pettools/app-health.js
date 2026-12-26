/* Pet Health Check & Early Warning: educational urgency guidance, never a diagnosis. */
(function (g) {
  'use strict';
  const C = g.PT_CONTENT; const P = g.PT_CORE; const U = g.PT_UI; const { h, icon } = U;
  const DRAFT = 'spt:health-draft';

  // Draft answers live only for this browsing session (sessionStorage / chrome.storage.session), never in analytics or URLs.
  const draft = {
    async get() {
      try { if (g.chrome && chrome.storage && chrome.storage.session) return (await chrome.storage.session.get(DRAFT))[DRAFT] || null; return JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch (e) { return null; }
    },
    async set(v) {
      try { if (g.chrome && chrome.storage && chrome.storage.session) await chrome.storage.session.set({ [DRAFT]: v }); else sessionStorage.setItem(DRAFT, JSON.stringify(v)); } catch (e) { /* not saved: tool still works */ }
    },
    async clear() { try { if (g.chrome && chrome.storage && chrome.storage.session) await chrome.storage.session.remove(DRAFT); else sessionStorage.removeItem(DRAFT); } catch (e) { /* ignore */ } },
  };

  function mount(root, { store, compact = false, siteBase = '' }) {
    const link = (path) => (siteBase ? siteBase + path : path);
    let a = {}; let step = 'start'; let qi = 0; let petName = '';
    draft.get().then((d) => { if (d && d.step && d.step !== 'start') { a = d.a || {}; step = d.step; qi = d.qi || 0; petName = d.petName || ''; } render(); });
    render();

    const save = () => draft.set({ a, step, qi, petName });
    function go(next) { step = next; save(); render(); focusTop(); }
    function focusTop() { const t = root.querySelector('[data-focus]'); if (t) t.focus(); }
    function render() { U.rerender(root, draw); }

    function draw() {
      U.clear(root).classList.add('pt-app', 'pt-app--health');
      root.append(h('div', { class: 'pt-hc-top' }, U.reviewNotice(),
        step !== 'result' ? h('button', { type: 'button', class: 'pt-urgent-link', onclick: () => { step = 'emergency'; save(); render(); focusTop(); } }, icon('alert'), 'Is it an emergency? See the signs') : null));
      ({ start, emergency, questions, result })[step]();
    }

    /* 1. species (and optionally a saved pet) */
    function start() {
      const s = store.get();
      const box = h('section', { class: 'pt-step', 'aria-labelledby': 'hc-t' },
        h('p', { class: 'pt-kicker', text: 'Step 1' }), h('h2', { id: 'hc-t', class: 'pt-h2', tabindex: '-1', dataset: { focus: '1' }, text: 'Which pet are you worried about?' }),
        h('p', { class: 'pt-muted', text: 'About 2 minutes. Your answers stay on this device and are not sent anywhere.' }));
      if (s.pets.length) {
        box.append(h('p', { class: 'pt-label', text: 'Your saved pets' }), h('div', { class: 'pt-chips' }, s.pets.map((p) => h('button', { type: 'button', class: 'pt-chip', onclick: () => { a = { species: p.species }; petName = p.name; go('emergency'); } }, `${p.name} · ${U.speciesName(p.species)}`))));
        box.append(h('p', { class: 'pt-label', text: 'Or choose a type of pet' }));
      }
      box.append(h('div', { class: 'pt-choice-grid' }, C.SPECIES.map((sp) => h('button', { type: 'button', class: 'pt-choice', onclick: () => { a = { species: sp.id }; petName = ''; go('emergency'); } }, h('span', { class: `pt-sp pt-sp--${sp.id}`, 'aria-hidden': 'true' }), h('span', { text: sp.name })))));
      box.append(h('p', { class: 'pt-muted pt-small', text: 'This tool gives general guidance about how soon to see a vet. It does not diagnose illness or replace an examination.' }));
      root.append(box);
    }

    /* 2. emergency screen: any tick interrupts immediately (TEST 07) */
    function emergency() {
      const signs = P.emergencySigns(a.species);
      const box = h('section', { class: 'pt-step pt-step--em', 'aria-labelledby': 'hc-em' },
        h('p', { class: 'pt-kicker', text: 'Step 2 · Emergency check' }),
        h('h2', { id: 'hc-em', class: 'pt-h2', tabindex: '-1', dataset: { focus: '1' }, text: 'Is your pet showing any of these right now?' }),
        h('p', { class: 'pt-muted', text: 'Tap any that apply. If one does, you will see what to do straight away.' }),
        h('ul', { class: 'pt-em-list' }, signs.map((e) => h('li', null, h('button', { type: 'button', class: 'pt-em', onclick: () => { a.emergency = [e.id]; go('result'); } }, icon('alert'), h('span', { text: e.text }))))),
        h('div', { class: 'pt-acts' },
          h('button', { type: 'button', class: 'pt-btn pt-btn--primary', onclick: () => { a.emergency = []; qi = 0; go('questions'); } }, h('span', { text: 'None of these' }), icon('next')),
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => go('start') }, icon('back'), 'Back')));
      root.append(box);
    }

    /* 3. one question per screen, conditional questions only when relevant */
    function questions() {
      const list = P.activeQuestions(a);
      if (qi >= list.length) { go('result'); return; }
      const q = list[qi];
      const total = list.length;
      const multi = q.type === 'multi';
      const chosen = new Set(multi ? (a[q.id] || []) : a[q.id] ? [a[q.id]] : []);
      const err = h('p', { class: 'pt-error', role: 'alert' });
      const opts = h('div', { class: 'pt-opts', role: multi ? 'group' : 'radiogroup', 'aria-labelledby': 'hc-q' }, q.options.map(([v, label]) => {
        const b = h('button', { type: 'button', class: 'pt-opt', role: multi ? 'checkbox' : 'radio', 'aria-checked': String(chosen.has(v)) }, h('span', { class: 'pt-opt__box', 'aria-hidden': 'true' }, icon('check')), h('span', { text: label }));
        b.addEventListener('click', () => {
          if (multi) { chosen.has(v) ? chosen.delete(v) : chosen.add(v); b.setAttribute('aria-checked', String(chosen.has(v))); a[q.id] = [...chosen]; save(); }
          else { a[q.id] = v; save(); next(); }
        });
        return b;
      }));
      function next() {
        if (multi && !chosen.size) { err.textContent = 'Choose at least one, or choose “Something else”.'; return; }
        a = P.normalise(a); qi += 1; save(); render(); focusTop();
      }
      root.append(h('section', { class: 'pt-step', 'aria-labelledby': 'hc-q' },
        h('div', { class: 'pt-steps', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(total), 'aria-valuenow': String(qi + 1), 'aria-label': `Question ${qi + 1} of ${total}` }, h('span', { style: `width:${((qi + 1) / total) * 100}%` })),
        h('p', { class: 'pt-kicker', text: `Question ${qi + 1} of ${total}` }),
        h('h2', { id: 'hc-q', class: 'pt-h2', tabindex: '-1', dataset: { focus: '1' }, text: q.title }), q.hint ? h('p', { class: 'pt-muted', text: q.hint }) : null,
        opts, err,
        h('div', { class: 'pt-acts' },
          multi ? h('button', { type: 'button', class: 'pt-btn pt-btn--primary', onclick: next }, h('span', { text: 'Next' }), icon('next')) : null,
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { if (qi === 0) go('emergency'); else { qi -= 1; save(); render(); focusTop(); } } }, icon('back'), 'Back'))));
    }

    /* 4. result: the action first; promotion never ahead of urgent guidance */
    function result() {
      const r = P.evaluate(a);
      const lvl = r.outcome; const em = r.level === 4;
      const open = P.clinicOpen();
      const label = (qid, val) => { const q = C.QUESTIONS.find((x) => x.id === qid); const o = q && q.options.find(([v]) => v === val); return o ? o[1] : val; };
      const picked = [...(r.answers.emergency || []).map((id) => C.EMERGENCY.find((e) => e.id === id).text), ...(r.answers.concern || []).map((c) => label('concern', c))];
      const box = h('section', { class: `pt-result pt-result--${lvl.id}`, 'aria-labelledby': 'hc-r' },
        h('p', { class: 'pt-result__lvl' }, icon(em ? 'alert' : r.level === 3 ? 'clock' : r.level === 2 ? 'calendar' : 'paw'), h('span', { text: `Guidance: ${lvl.short}` })),
        h('h2', { id: 'hc-r', class: 'pt-h2', tabindex: '-1', dataset: { focus: '1' }, text: lvl.title }),
        h('p', { class: 'pt-result__text', text: lvl.text }));
      if (em) {
        box.append(h('div', { class: 'pt-acts pt-acts--em' },
          h('a', { class: 'pt-btn pt-btn--danger pt-btn--lg', href: `tel:${C.CLINIC.phone}` }, icon('phone'), h('span', { text: open ? `Call the clinic now: ${C.CLINIC.phoneDisplay}` : `Call ${C.CLINIC.phoneDisplay}` })),
          h('a', { class: 'pt-btn pt-btn--ghost', href: C.CLINIC.maps, target: '_blank', rel: 'noopener' }, icon('map'), 'Directions to the clinic')),
          h('p', { class: 'pt-em-note', text: open ? 'The clinic is open now. Call as you leave so the team is ready.' : C.CLINIC.afterHours }));
      }
      box.append(h('h3', { class: 'pt-group__t', text: 'Why' }), h('ul', { class: 'pt-list' }, r.reasons.map((x) => h('li', { text: x }))));
      if (picked.length) box.append(h('h3', { class: 'pt-group__t', text: 'What you told us' }), h('ul', { class: 'pt-list' }, picked.map((x) => h('li', { text: x }))));
      if (!em) box.append(h('h3', { class: 'pt-group__t', text: 'Go to a vet straight away if you see' }), h('ul', { class: 'pt-list' }, C.WATCH_FOR.map((x) => h('li', { text: x }))));
      box.append(h('h3', { class: 'pt-group__t', text: 'Have this ready for the vet' }), h('ul', { class: 'pt-list' }, [
        'When it started and how it has changed', 'What and how much they have eaten and drunk today', 'Any medicines, supplements or new foods', 'A photo or video of the problem, if it comes and goes', 'For poisoning: the packet or a photo of what was eaten',
      ].map((x) => h('li', { text: x }))));
      const notes = h('textarea', { class: 'pt-input pt-input--area', id: 'hc-notes', dataset: { keep: '1' }, rows: '3', maxlength: String(P.LIMITS.note), 'aria-label': 'Anything else to tell the vet (optional)', placeholder: 'Anything else to tell the vet (optional)' });
      notes.value = a._notes || '';
      notes.addEventListener('change', () => { a._notes = P.clean(notes.value, P.LIMITS.note); save(); });
      box.append(notes);
      box.append(h('div', { class: 'pt-acts' },
        em ? null : h('a', { class: 'pt-btn pt-btn--primary', href: `tel:${C.CLINIC.phone}` }, icon('phone'), h('span', { text: 'Call the clinic' })),
        em ? null : h('a', { class: 'pt-btn pt-btn--ghost', href: C.CLINIC.book, target: '_blank', rel: 'noopener' }, icon('calendar'), 'Book a consultation'),
        h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => U.whatsappPreview(`Hi Shivraj Pet Clinic & Lab,\n${P.healthSummary(r, { petName, includeNotes: notes.value })}`, { title: 'Message for the clinic' }) }, icon('chat'), 'Prepare WhatsApp message'),
        h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => U.printReport('Pet health check summary', `<div class="warn"><strong>${P.esc(lvl.title)}</strong><br>${P.esc(lvl.text)}</div><h2>Answers</h2><pre style="white-space:pre-wrap;font:inherit">${P.esc(P.healthSummary(r, { petName, includeNotes: notes.value }))}</pre><h2>Why</h2><ul>${r.reasons.map((x) => `<li>${P.esc(x)}</li>`).join('')}</ul>`) }, icon('print'), 'Printable summary'),
        h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: async () => { a = {}; qi = 0; petName = ''; await draft.clear(); go('start'); } }, icon('undo'), 'Start again'),
        em ? null : h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', onclick: () => { qi = 0; go('questions'); } }, icon('edit'), 'Change answers')));
      box.append(h('p', { class: 'pt-muted pt-small' }, 'This is general guidance based on your answers, not a diagnosis. If you are worried, contact a vet whatever the result says. ', h('a', { href: link('/tools/privacy'), target: '_blank', rel: 'noopener', text: 'How your answers are handled' })));
      root.append(box);
      if (!em) root.append(U.contactBar({ waText: 'Hi Shivraj Pet Clinic & Lab, I used the pet health check and would like advice.', compact }));
      U.say(`Guidance: ${lvl.title}`);
    }
    return { render };
  }

  g.PT_APPS = g.PT_APPS || {};
  g.PT_APPS.health = mount;
}(typeof self !== 'undefined' ? self : this));
