// Builds the three Chrome extensions (Manifest V3) from the same shared code as the website tools.
// Run: npm run build:extensions  → release/shivraj-pet-tools/<name>/unpacked + <name>-v<version>.zip
// No remote code, no network permissions, no host permissions. Everything is bundled and works offline.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const C = require('../assets/js/pettools/content.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'release', 'shivraj-pet-tools');
const VERSION = C.REVIEW.version;
const SITE = C.CLINIC.site;
const SHARED = ['content.js', 'core.js', 'ui.js'];

const EXT = [
  { id: 'exotic-care', app: 'exotic', file: 'app-exotic.js', extra: ['symptoms.js'], name: 'Exotic Pet Care Checklist: Rabbit, Bird, Turtle | Shivraj Pet Clinic', short: 'Exotic Pet Care',
    desc: 'Free rabbit, guinea pig, hamster, bird and turtle care checklist, food guide, 650-sign symptom guide and vet warning signs.', permissions: ['storage'] },
  { id: 'health-check', app: 'health', file: 'app-health.js', name: 'Pet Health Check: Does My Dog or Cat Need a Vet? | Shivraj Pet Clinic', short: 'Pet Health Check',
    desc: 'Free pet symptom checker for dogs, cats, rabbits and birds: emergency signs first, then how soon to see a vet. Not a diagnosis.', permissions: ['storage'] },
  { id: 'recovery', app: 'recovery', file: 'app-recovery.js', name: 'Pet Medicine Reminder & Recovery Tracker | Shivraj Pet Clinic', short: 'Pet Recovery Tracker',
    desc: 'Free pet medicine reminder: tick vet-prescribed doses, get dose alerts, log recovery after surgery and print a vet report.', permissions: ['storage', 'alarms', 'notifications'], background: true },
];

// Site tokens (subset of main.css) so pettools.css renders identically inside the extension.
const TOKENS = `@font-face{font-family:'Figtree';src:url('figtree-var.woff2') format('woff2');font-weight:300 900;font-display:swap}
:root{--paper:#fff;--sky:#eef6fd;--sky-2:#d9eaf8;--ink:#0c2236;--ink-2:#3b5169;--ink-3:#586c80;--blue:#1769d1;--blue-d:#0e54ad;--red-text:#c03d1c;--ok:#187a42;--line:rgba(12,34,54,.12);--line-2:rgba(12,34,54,.24);--f:'Figtree',system-ui,-apple-system,'Segoe UI',sans-serif;--ease:cubic-bezier(.16,1,.3,1);--s--1:.86rem;--s-0:1rem;--s-1:1.12rem;--s-2:1.3rem;--s-3:1.55rem;--pad-s:24px}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;background:#fff;color:var(--ink);font:400 15px/1.55 var(--f);-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit}
h1,h2,h3{margin:0;line-height:1.15}p{margin:0 0 1em}ul,ol{margin:0;padding:0}a{color:inherit;text-underline-offset:.2em}
:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
.ext-top{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line)}
.ext-top img{width:28px;height:28px;border-radius:6px}.ext-top strong{font-size:.95rem;line-height:1.2}.ext-top small{display:block;color:var(--ink-3);font-size:.78rem}
.ext-top a{margin-left:auto;font-size:.82rem;color:var(--blue);font-weight:650;white-space:nowrap}
.ext-main{padding:14px 16px 24px}.ext-main .pt-app{max-width:none}
body.is-popup{width:420px;min-height:520px;max-height:600px}
body.is-tab .ext-main{max-width:860px;margin:0 auto;padding:28px 24px 48px}
.ext-foot{padding:10px 16px 16px;border-top:1px solid var(--line);color:var(--ink-3);font-size:.78rem}
.ext-foot a{color:var(--ink-2)}
`;

const page = (e, title) => `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="ext.css">
<link rel="stylesheet" href="pettools.css">
</head>
<body>
<header class="ext-top"><img src="icons/icon-48.png" alt=""><div><strong>${e.short}</strong><small>${C.CLINIC.name}, Pune</small></div><a href="#" id="ext-open" hidden>Open full page</a></header>
<main class="ext-main"><div data-pt-app="${e.app}" aria-busy="true"></div></main>
<footer class="ext-foot">Free, no account. Your data stays on this computer. <a href="${SITE}/tools/privacy" target="_blank" rel="noopener">Privacy</a></footer>
${[...SHARED, ...(e.extra || []), e.file, 'popup.js'].map((s) => `<script src="${s}"></script>`).join('\n')}
</body>
</html>
`;

const POPUP_JS = (e) => `/* Starts the tool in the popup or a full tab. */
(async function () {
  const inTab = new URLSearchParams(location.search).has('tab');
  document.body.classList.add(inTab ? 'is-tab' : 'is-popup');
  const open = document.getElementById('ext-open');
  if (!inTab) { open.hidden = false; open.addEventListener('click', (ev) => { ev.preventDefault(); chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?tab=1') }); window.close(); }); }
  const store = await PT_UI.openStore();
  const root = document.querySelector('[data-pt-app]');
  root.removeAttribute('aria-busy');
  PT_APPS['${e.app}'](root, { store, compact: !inTab, siteBase: '${SITE}'${e.background ? ", onRemindersChange: () => chrome.runtime.sendMessage({ type: 'rearm' }).catch(() => {})" : ''} });
  // Links to the clinic website always open in a new tab, never inside the popup.
  document.addEventListener('click', (ev) => { const a = ev.target.closest('a[href^="http"]'); if (a) a.target = '_blank'; });
}());
`;

const REPORT_HTML = `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><title>Report</title><link rel="stylesheet" href="report.css"></head>
<body><main id="r"><p>Loading report…</p></main><script src="report.js"></script></body></html>
`;
const REPORT_CSS = 'body{font:14px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;color:#0c2236;margin:32px auto;max-width:760px;padding:0 16px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 6px;border-bottom:1px solid #ccd6e0;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3e9ef;padding:6px 4px;text-align:left;vertical-align:top}small,.m{color:#586c80}.warn{border:1px solid #c03d1c;padding:8px 10px;margin:12px 0}button{font:inherit;padding:10px 16px;border-radius:999px;border:1.5px solid #0c2236;background:#fff;cursor:pointer}@media print{body{margin:12mm}button{display:none}}\n';
const REPORT_JS = `/* Renders a report prepared by the tool (content is escaped by the tool before it is stored). */
(async function () {
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r = (await chrome.storage.session.get('spt:report'))['spt:report'];
  const main = document.getElementById('r');
  if (!r) { main.textContent = 'This report has expired. Open it again from the tool.'; return; }
  document.title = r.title;
  const doc = new DOMParser().parseFromString('<div>' + r.html + '</div>', 'text/html');
  doc.querySelectorAll('script,iframe,object,embed,link,meta,style').forEach((n) => n.remove());
  doc.querySelectorAll('*').forEach((n) => [...n.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^(href|src)$/i.test(a.name)) n.removeAttribute(a.name); }));
  main.innerHTML = '<h1>' + esc(r.title) + '</h1><p class="m">Made with the free pet tools from ' + esc(r.clinic) + ' · ' + esc(r.day) + '</p>';
  main.append(...doc.body.firstChild.childNodes);
  const foot = document.createElement('p'); foot.className = 'm';
  foot.textContent = 'This report records what the pet parent noted. It is not a diagnosis. ' + r.clinic + ', ' + r.address + ' · ' + r.phone;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Print or save as PDF'; b.addEventListener('click', () => window.print());
  main.append(foot, b);
}());
`;

// Background service worker: one alarm for the next scheduled dose; nothing is ever marked automatically.
const BACKGROUND_JS = `importScripts('content.js', 'core.js');
const KEY = PT_CORE.KEY;
async function state() { const o = await chrome.storage.local.get(KEY); const v = o[KEY] ? PT_CORE.validateState(o[KEY]) : null; return v && v.ok ? v.state : null; }
async function rearm() {
  await chrome.alarms.clear('dose');
  const s = await state();
  if (!s || !s.prefs.remindersOn) return;
  const next = PT_CORE.nextDose(s, new Date());
  if (next) chrome.alarms.create('dose', { when: next.when.getTime() });
}
chrome.runtime.onInstalled.addListener(rearm);
chrome.runtime.onStartup.addListener(rearm);
chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch[KEY]) rearm(); });
chrome.runtime.onMessage.addListener((m) => { if (m && m.type === 'rearm') rearm(); });
chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name !== 'dose') return;
  const s = await state();
  if (s) {
    const now = new Date();
    const due = PT_CORE.dosesFor(s, null, PT_CORE.dayKey(now), now).filter((d) => d.status === 'due');
    if (due.length) {
      const priv = s.prefs.privateNotifications !== false;
      const pet = (id) => (s.pets.find((p) => p.id === id) || {}).name || 'your pet';
      chrome.notifications.create('dose-' + Date.now(), {
        type: 'basic', iconUrl: 'icons/icon-128.png', priority: 2, requireInteraction: true,
        title: 'Pet medicine due',
        message: priv ? 'A medicine is due now. Open the tracker to record it.' : due.map((d) => pet(d.med.petId) + ': ' + d.med.name + ' at ' + PT_CORE.fmtTime(d.time)).join('\\n'),
      });
    }
  }
  setTimeout(rearm, 1000);
});
chrome.notifications.onClicked.addListener((id) => { chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?tab=1') }); chrome.notifications.clear(id); });
`;

// Reminder switch shown inside the recovery extension (the website has no background reminders; it offers .ics instead).
const REMINDER_JS = `/* Recovery extension only: opt-in reminders and private notification wording. */
(async function () {
  const store = await PT_UI.openStore();
  const { h } = PT_UI;
  const box = h('section', { class: 'pt-callout', 'aria-label': 'Reminders' });
  function draw() {
    const p = store.get().prefs;
    PT_UI.clear(box).append(h('div', null,
      h('label', { class: 'pt-radio' }, h('input', { type: 'checkbox', checked: p.remindersOn ? true : false, onchange: async (e) => { if (e.target.checked) { const ok = await chrome.permissions.contains({ permissions: ['notifications'] }); if (!ok) { e.target.checked = false; return; } } await store.update((s) => { s.prefs.remindersOn = e.target.checked; }); chrome.runtime.sendMessage({ type: 'rearm' }).catch(() => {}); } }), h('span', { text: 'Remind me when a dose is due' })),
      h('label', { class: 'pt-radio' }, h('input', { type: 'checkbox', checked: p.privateNotifications !== false ? true : false, onchange: (e) => store.update((s) => { s.prefs.privateNotifications = e.target.checked; }) }), h('span', { text: 'Hide pet and medicine names in reminders' })),
      h('p', { class: 'pt-small pt-muted', text: 'Reminders appear while Chrome is running. Doses are only recorded when you tap Given.' })));
  }
  store.subscribe(draw); draw();
  document.querySelector('.ext-main').append(box);
}());
`;

function icons(dir) {
  fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
  const src = path.join(ROOT, 'images', 'icon-512.png');
  const py = `from PIL import Image\nim=Image.open(r'''${src}''').convert('RGBA')\nfor s in (16,32,48,128): im.resize((s,s),Image.LANCZOS).save(r'''${path.join(dir, 'icons')}'''+'/icon-%d.png'%s)\n`;
  execFileSync('python', ['-c', py]);
}

EXT.forEach((e) => fs.rmSync(path.join(OUT, e.id), { recursive: true, force: true }));
fs.mkdirSync(OUT, { recursive: true });
['START-HERE.md', 'STORE-LISTING.md'].forEach((f) => fs.copyFileSync(path.join(ROOT, 'docs/pet-tools', f), path.join(OUT, f)));
EXT.forEach((e) => {
  const dir = path.join(OUT, e.id, 'unpacked');
  fs.mkdirSync(dir, { recursive: true });
  [...SHARED, ...(e.extra || []), e.file].forEach((f) => fs.copyFileSync(path.join(ROOT, 'assets/js/pettools', f), path.join(dir, f)));
  fs.copyFileSync(path.join(ROOT, 'assets/css/pettools.css'), path.join(dir, 'pettools.css'));
  fs.copyFileSync(path.join(ROOT, 'assets/fonts/figtree-var.woff2'), path.join(dir, 'figtree-var.woff2'));
  fs.writeFileSync(path.join(dir, 'ext.css'), TOKENS);
  let html = page(e, e.short);
  if (e.background) html = html.replace('<script src="popup.js"></script>', '<script src="popup.js"></script>\n<script src="reminders.js"></script>');
  fs.writeFileSync(path.join(dir, 'popup.html'), html);
  fs.writeFileSync(path.join(dir, 'popup.js'), POPUP_JS(e));
  fs.writeFileSync(path.join(dir, 'report.html'), REPORT_HTML);
  fs.writeFileSync(path.join(dir, 'report.css'), REPORT_CSS);
  fs.writeFileSync(path.join(dir, 'report.js'), REPORT_JS);
  if (e.background) { fs.writeFileSync(path.join(dir, 'background.js'), BACKGROUND_JS); fs.writeFileSync(path.join(dir, 'reminders.js'), REMINDER_JS); }
  icons(dir);
  const manifest = {
    manifest_version: 3, name: e.name, short_name: e.short, version: VERSION, description: e.desc,
    homepage_url: `${SITE}/tools`,
    icons: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png', 48: 'icons/icon-48.png', 128: 'icons/icon-128.png' },
    action: { default_title: e.short, default_popup: 'popup.html', default_icon: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png' } },
    permissions: e.permissions,
    content_security_policy: { extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" },
    ...(e.background ? { background: { service_worker: 'background.js' } } : {}),
    minimum_chrome_version: '116',
  };
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  const zip = path.join(OUT, e.id, `${e.id}-v${VERSION}.zip`);
  // Python's zipfile: forward-slash entry names, manifest at the root, same result on every OS.
  execFileSync('python', ['-c', "import os,sys,zipfile\nd,z=sys.argv[1],sys.argv[2]\nwith zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:\n for r,_,fs in os.walk(d):\n  for n in sorted(fs):\n   p=os.path.join(r,n); f.write(p,os.path.relpath(p,d).replace(os.sep,'/'))", dir, zip]);
  console.log(`${e.id}: ${fs.readdirSync(dir).length} files, ${(fs.statSync(zip).size / 1024).toFixed(0)} KB zip`);
});
