// Release safety: publishing gate, extension manifests, no remote code, no PII in URLs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const C = require('../../assets/js/pettools/content.js');
const REL = path.join(ROOT, 'release', 'shivraj-pet-tools');

test('content is not marked approved without a named reviewer and date', () => {
  if (C.REVIEW.status === 'approved') { assert.ok(C.REVIEW.reviewer); assert.ok(C.REVIEW.approvedOn); }
  else assert.equal(C.REVIEW.status, 'pending');
});
test('a normal build never publishes unapproved tool pages', () => {
  const tools = require('../../src/pages/tools');
  if (!tools.APPROVED) tools.pages().forEach((p) => { if (p.path !== '/tools/my-pets') assert.equal(p.noindex, true, p.path); });
  const src = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
  assert.match(src, /TOOLS_ON = tools\.APPROVED \|\| process\.env\.PET_TOOLS_PREVIEW === '1'/);
  assert.match(src, /fs\.rmSync\(path\.join\(ROOT, 'tools'\)/);
});
test('tool pages never claim 24/7 or after-hours emergency service', () => {
  const tools = require('../../src/pages/tools');
  const all = tools.pages().map((p) => p.body).join(' ') + JSON.stringify(C);
  assert.doesNotMatch(all, /24\s*[x×/]\s*7|round the clock|open all night/i);
  assert.match(all, /does not offer after-hours emergency service/);
});
test('no prices or fees invented in the tools', () => {
  const all = JSON.stringify(C) + require('../../src/pages/tools').pages().map((p) => p.body).join(' ');
  assert.doesNotMatch(all, /₹|Rs\.?\s?\d|INR\s?\d/);
});
const exts = fs.existsSync(REL) ? ['exotic-care', 'health-check', 'recovery'] : [];
exts.forEach((id) => {
  const dir = path.join(REL, id, 'unpacked');
  test(`${id}: Manifest V3, minimal permissions, strict CSP, no host access`, () => {
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    assert.equal(m.manifest_version, 3);
    const allowed = id === 'recovery' ? ['storage', 'alarms', 'notifications'] : ['storage'];
    assert.deepEqual(m.permissions, allowed);
    assert.equal(m.host_permissions, undefined); assert.equal(m.content_scripts, undefined);
    assert.match(m.content_security_policy.extension_pages, /script-src 'self'; object-src 'none'/);
    ['16', '32', '48', '128'].forEach((s) => assert.ok(fs.existsSync(path.join(dir, m.icons[s]))));
  });
  test(`${id}: no remote scripts, eval or inline handlers`, () => {
    fs.readdirSync(dir).filter((f) => /\.(js|html)$/.test(f)).forEach((f) => {
      const t = fs.readFileSync(path.join(dir, f), 'utf8');
      assert.doesNotMatch(t, /<script[^>]+src=["']https?:/i, f);
      assert.doesNotMatch(t, /\beval\(|new Function\(/, f);
      if (f.endsWith('.html')) assert.doesNotMatch(t, /\son[a-z]+=["']/i, f);
      assert.doesNotMatch(t, /fetch\(|XMLHttpRequest|sendBeacon/, f);
    });
  });
});
test('website tool code sends no data anywhere', () => {
  const dir = path.join(ROOT, 'assets/js/pettools');
  fs.readdirSync(dir).filter((f) => f.endsWith('.js')).forEach((f) => assert.doesNotMatch(fs.readFileSync(path.join(dir, f), 'utf8'), /fetch\(|XMLHttpRequest|sendBeacon|gtag\(/, f));
});
