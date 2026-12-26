/* Shivraj Pet Tools: small shared UI kit (no framework). All user text goes through text nodes or esc(). */
(function (g) {
  'use strict';
  const C = g.PT_CONTENT; const P = g.PT_CORE;

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => {
      if (v === false || v == null) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    kids.flat(Infinity).forEach((k) => { if (k == null || k === false) return; el.append(k.nodeType ? k : document.createTextNode(String(k))); });
    return el;
  }
  const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  const ICON = {
    check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', back: 'M15 18l-6-6 6-6', next: 'M9 6l6 6-6 6', close: 'M6 6l12 12M18 6L6 18',
    phone: 'M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.4 11.4 0 00.57 3.6 1 1 0 01-.25 1z',
    alert: 'M12 3l9.5 16.5h-19zM12 10v4M12 17.2v.01', download: 'M12 4v11M7 10l5 5 5-5M5 20h14', print: 'M7 9V4h10v5M7 17H5v-6h14v6h-2M7 14h10v6H7z',
    undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    calendar: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', chat: 'M4 5h16v11H8l-4 4z', map: 'M12 21s-6-5.6-6-11a6 6 0 0112 0c0 5.4-6 11-6 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    shield: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z', paw: 'M8 9a2 2 0 100-4 2 2 0 000 4zM16 9a2 2 0 100-4 2 2 0 000 4zM5 14a2 2 0 100-4 2 2 0 000 4zM19 14a2 2 0 100-4 2 2 0 000 4zM12 12c-3 0-5 3.5-5 5.5S9 20 12 20s5-.5 5-2.5S15 12 12 12z',
  };
  function icon(name, cls = 'pt-ic') {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICON[name] || ICON.paw); s.append(p); return s;
  }

  /* live region announcer for screen readers */
  let live;
  function say(msg) {
    if (!live) { live = h('div', { class: 'pt-sr', 'aria-live': 'polite', role: 'status' }); document.body.append(live); }
    live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30);
  }

  /* toast with optional Undo */
  let toastEl; let toastTimer;
  function toast(msg, { undo, ms = 5000 } = {}) {
    if (!toastEl) { toastEl = h('div', { class: 'pt-toast', role: 'status', 'aria-live': 'polite' }); document.body.append(toastEl); }
    clear(toastEl).append(h('span', { text: msg }));
    if (undo) toastEl.append(h('button', { type: 'button', class: 'pt-toast__undo', onclick: () => { hide(); undo(); } }, icon('undo'), 'Undo'));
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(hide, ms);
    function hide() { toastEl.classList.remove('is-on'); }
  }

  /* accessible confirm dialog (native <dialog>) returning a Promise<boolean> */
  function confirmBox({ title, body = '', ok = 'Confirm', cancel = 'Cancel', danger = false, extra }) {
    return new Promise((resolve) => {
      const dlg = h('dialog', { class: 'pt-dialog', 'aria-labelledby': 'pt-dlg-t' },
        h('h2', { id: 'pt-dlg-t', class: 'pt-dialog__t', text: title }),
        body ? h('p', { class: 'pt-dialog__b', text: body }) : null,
        extra || null,
        h('div', { class: 'pt-dialog__acts' },
          h('button', { type: 'button', class: 'pt-btn pt-btn--ghost', value: 'cancel', onclick: () => close(false) }, cancel),
          h('button', { type: 'button', class: `pt-btn ${danger ? 'pt-btn--danger' : 'pt-btn--primary'}`, onclick: () => close(true) }, ok)));
      const opener = document.activeElement;
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(false); });
      document.body.append(dlg); dlg.showModal();
      function close(v) { dlg.close(); dlg.remove(); if (opener && opener.focus) opener.focus(); resolve(v); }
    });
  }

  /* a button that can't be double-fired while its async action runs (TEST 38) */
  function actionBtn(label, fn, { cls = 'pt-btn pt-btn--primary', iconName, attrs = {} } = {}) {
    const b = h('button', { type: 'button', class: cls, ...attrs }, iconName ? icon(iconName) : null, h('span', { text: label }));
    b.addEventListener('click', async (e) => {
      if (b.dataset.busy) return;
      b.dataset.busy = '1'; b.setAttribute('aria-busy', 'true');
      try { await fn(e); } catch (err) { errorToast(err); } finally { delete b.dataset.busy; b.removeAttribute('aria-busy'); }
    });
    return b;
  }
  function errorToast(err) {
    const m = String(err && err.message || err);
    const map = { 'storage-full': 'Your browser storage is full. Export a backup, then delete old records.', 'storage-unavailable': 'Saving is turned off in this browser (private mode or blocked storage). Your work will not be kept.', 'storage-write-failed': 'Could not save. Please try again.' };
    toast(map[m] || m, { ms: 8000 }); say(map[m] || m);
  }

  /* stores: website = localStorage, extension = chrome.storage.local, fallback = memory with a warning */
  async function openStore() {
    let adapter; let warn = '';
    if (g.chrome && g.chrome.storage && g.chrome.storage.local) adapter = P.chromeAdapter(g.chrome.storage.local);
    else { try { adapter = P.localAdapter(); } catch (e) { adapter = P.memoryAdapter(); warn = 'Saving is not available in this browser (private mode or blocked storage). You can still use the tool, but nothing will be kept after you close this page.'; } }
    const store = P.createStore(adapter);
    await store.load();
    store.warning = warn;
    return store;
  }

  /* draft notice: shown on every tool until the clinic's vet approves the content */
  function reviewNotice() {
    if (C.REVIEW.status === 'approved') return null;
    return h('p', { class: 'pt-review', role: 'note' }, icon('shield'), h('span', null, h('strong', { text: 'Draft for veterinary review. ' }), 'This content is waiting for review by the vets at Shivraj Pet Clinic & Lab and is not yet approved advice.'));
  }

  /* clinic contact strip, honest about hours and after-hours care */
  function contactBar({ waText = 'Hi Shivraj Pet Clinic & Lab, I would like some advice about my pet.', compact = false } = {}) {
    const open = P.clinicOpen();
    return h('div', { class: `pt-contact${compact ? ' pt-contact--compact' : ''}` },
      h('p', { class: 'pt-contact__status' }, h('span', { class: `pt-dot${open ? ' is-open' : ''}`, 'aria-hidden': 'true' }), open ? 'The clinic is open now' : 'The clinic is closed right now', h('small', { text: C.CLINIC.hours })),
      h('div', { class: 'pt-contact__acts' },
        h('a', { class: 'pt-btn pt-btn--primary', href: `tel:${C.CLINIC.phone}` }, icon('phone'), h('span', { text: `Call ${C.CLINIC.phoneDisplay}` })),
        h('a', { class: 'pt-btn pt-btn--ghost', href: P.waUrl(waText), target: '_blank', rel: 'noopener' }, icon('chat'), h('span', { text: 'WhatsApp' })),
        compact ? null : h('a', { class: 'pt-btn pt-btn--ghost', href: C.CLINIC.book, target: '_blank', rel: 'noopener' }, icon('calendar'), h('span', { text: 'Book' })),
        compact ? null : h('a', { class: 'pt-btn pt-btn--ghost', href: C.CLINIC.maps, target: '_blank', rel: 'noopener' }, icon('map'), h('span', { text: 'Directions' }))),
      open ? null : h('p', { class: 'pt-contact__after', text: C.CLINIC.afterHours }));
  }

  /* editable WhatsApp preview: nothing is sent until the person taps "Open WhatsApp" themselves (TEST 21) */
  function whatsappPreview(text, { title = 'Message for the clinic' } = {}) {
    const ta = h('textarea', { class: 'pt-input pt-input--area', rows: '9', 'aria-label': 'Message text, edit before sending' });
    ta.value = text;
    const extra = h('div', null, h('p', { class: 'pt-muted', text: 'Check the message and remove anything you do not want to share. It will open in WhatsApp, and you press send yourself.' }), ta);
    return confirmBox({ title, ok: 'Open WhatsApp', cancel: 'Cancel', extra }).then((ok) => {
      if (!ok) return false;
      g.open(P.waUrl(ta.value), '_blank', 'noopener');
      return true;
    });
  }

  /* pet picker for a tool: filters to the species the tool supports */
  function petPicker(store, { allow, onChange, label = 'Pet' }) {
    const s = store.get();
    const pets = s.pets.filter((p) => !allow || allow.includes(p.species));
    if (!pets.length) return null;
    const sel = h('select', { class: 'pt-input pt-select', 'aria-label': `Choose ${label.toLowerCase()}` },
      pets.map((p) => h('option', { value: p.id, selected: p.id === s.activePet ? true : false }, `${p.name} · ${(C.SPECIES.find((x) => x.id === p.species) || {}).name}`)));
    sel.addEventListener('change', async () => { await store.update((st) => { st.activePet = sel.value; }); onChange && onChange(sel.value); });
    return h('label', { class: 'pt-picker' }, h('span', { class: 'pt-label', text: label }), sel);
  }

  function download(name, text, type = 'application/json') {
    const blob = new Blob([text], { type });
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* printable report in a new window, generated locally; the person saves it as PDF from the print dialog */
  function printReport(title, sectionsHtml) {
    // Extension pages: hand the (already escaped) report to report.html through session storage.
    if (g.chrome && g.chrome.runtime && g.chrome.runtime.id && g.chrome.storage && g.chrome.storage.session) {
      g.chrome.storage.session.set({ 'spt:report': { title, html: sectionsHtml, clinic: C.CLINIC.name, address: C.CLINIC.address, phone: C.CLINIC.phoneDisplay, day: P.fmtDay(P.dayKey()) } })
        .then(() => g.chrome.tabs.create({ url: g.chrome.runtime.getURL('report.html') }));
      return;
    }
    const w = g.open('', '_blank');
    if (!w) { toast('Allow pop-ups to open the printable report.'); return; }
    const css = 'body{font:14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;color:#0c2236;margin:32px;max-width:760px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 6px;border-bottom:1px solid #ccd6e0;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3e9ef;padding:6px 4px;text-align:left;vertical-align:top}small,.m{color:#586c80}.warn{border:1px solid #c03d1c;padding:8px 10px;margin:12px 0}@media print{body{margin:12mm}button{display:none}}';
    w.document.write(`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><title>${P.esc(title)}</title><style>${css}</style></head><body>`
      + `<h1>${P.esc(title)}</h1><p class="m">Made with the free pet tools from ${P.esc(C.CLINIC.name)} · ${P.esc(P.fmtDay(P.dayKey()))}</p>`
      + `${sectionsHtml}<p class="m">This report records what the pet parent noted. It is not a diagnosis. ${P.esc(C.CLINIC.name)}, ${P.esc(C.CLINIC.address)} · ${P.esc(C.CLINIC.phoneDisplay)}</p>`
      + '<p><button type="button" id="pt-print">Print or save as PDF</button></p></body></html>');
    w.document.close();
    // No inline handler: extension pages forbid inline script, so the button is wired from here.
    const b = w.document.getElementById('pt-print'); if (b) b.addEventListener('click', () => w.print());
  }

  /* Re-render without losing the person's place: keeps focus, caret and any half-typed text (data-keep fields). */
  function rerender(root, build) {
    const a = document.activeElement;
    const inside = a && root.contains(a) && a.id;
    const id = inside ? a.id : null;
    const keep = inside && a.dataset && a.dataset.keep ? a.value : null;
    let sel = null; try { if (inside && typeof a.selectionStart === 'number') sel = [a.selectionStart, a.selectionEnd]; } catch (e) { /* not a text field */ }
    const y = root.getBoundingClientRect().top;
    build();
    const dy = root.getBoundingClientRect().top - y; if (dy) g.scrollBy(0, dy);
    if (!id) return;
    const n = root.querySelector(`#${g.CSS && CSS.escape ? CSS.escape(id) : id}`);
    if (!n) return;
    if (keep !== null) n.value = keep;
    n.focus({ preventScroll: true });
    if (sel && n.setSelectionRange) try { n.setSelectionRange(sel[0], sel[1]); } catch (e) { /* ignore */ }
  }

  const reduceMotion = () => g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speciesName = (id) => (C.SPECIES.find((x) => x.id === id) || { name: 'Pet' }).name;

  g.PT_UI = { h, clear, icon, say, toast, confirmBox, actionBtn, errorToast, openStore, reviewNotice, contactBar, whatsappPreview, petPicker, download, printReport, rerender, reduceMotion, speciesName };
}(typeof self !== 'undefined' ? self : this));
