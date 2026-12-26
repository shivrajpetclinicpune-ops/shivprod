// Writes docs/pet-tools/clinical-rules-register.csv from content.js (run: node scripts/pet-tools-register.js).
// The vet fills the last three columns; never fill them on their behalf.
const fs = require('fs'); const path = require('path');
const C = require('../assets/js/pettools/content.js');
const S = require('../assets/js/pettools/symptoms.js');
const q = (s) => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
const src = (a) => (a || []).map((k) => C.SOURCES[k].url).join(' ');
const rows = [['id', 'tool', 'species', 'type', 'text_shown_to_owner', 'detail', 'sources', 'review_status', 'vet_decision (approve/edit/remove)', 'vet_notes']];
Object.entries(C.EXOTIC).forEach(([sp, s]) => {
  s.daily.forEach((t) => rows.push([t.id, 'exotic', sp, `daily:${t.cat}${t.only ? ` (${t.only.join('/')})` : ''}`, t.text, t.why, src(t.src)]));
  s.weekly.forEach((t) => rows.push([t.id, 'exotic', sp, 'weekly', t.text, t.why, src(t.src)]));
  s.foods.forEach((f, i) => rows.push([`${sp}-food-${i + 1}`, 'exotic', sp, `food:${f.verdict}`, f.name, f.note, src(f.src)]));
  s.warning.forEach((w, i) => rows.push([`${sp}-warn-${i + 1}`, 'exotic', sp, `warning:${w.level}`, w.text, '', src(w.src)]));
  s.habitat.forEach((x, i) => rows.push([`${sp}-habitat-${i + 1}`, 'exotic', sp, 'habitat', x, '', src(s.habitatSrc)]));
  if (s.legalNote) rows.push([`${sp}-legal`, 'exotic', sp, 'legal note', s.legalNote, 'Check wording for Wildlife (Protection) Act species', '']);
});
C.EMERGENCY.forEach((e) => rows.push([e.id, 'health', e.species === 'all' ? 'all' : e.species.join('/'), 'emergency sign → level 4', e.text, '', src(e.src)]));
C.RULES.forEach((r) => rows.push([r.id, 'health', 'per rule', `rule → level ${r.level} (${C.LEVELS[r.level].short})`, r.reason, r.test.toString().replace(/\s+/g, ' '), '']));
Object.entries(C.LEVELS).forEach(([l, v]) => rows.push([`LEVEL-${l}`, 'health', 'all', 'outcome text', v.title, v.text, '']));
C.WATCH_FOR.forEach((w, i) => rows.push([`WATCH-${i + 1}`, 'health', 'all', 'go-now list on result', w, '', '']));
Object.entries(S.LIST).forEach(([sp, list]) => list.forEach((x) => rows.push([x.id, 'exotic', sp, `symptom:${x.g}`, x.t, x.d || [S.GUIDANCE.record, S.GUIDANCE.book].join(' '), ''])));
rows.push(['RC-MISSED', 'recovery', 'all', 'missed dose message', 'Contact the vet who prescribed it before giving it late or doubling up.', '', '']);
rows.push(['RC-WORRY', 'recovery', 'all', 'journal alert', 'Not eating, not drinking, not moving or not getting up after surgery or illness needs a vet today.', '', '']);
rows.push(['RC-WOUND', 'recovery', 'all', 'journal guidance', 'Call a vet the same day if your pet stops eating or drinking, will not get up, has bleeding, swelling, discharge or a bad smell from a wound, or opens their stitches.', '', '']);
const out = rows.map((r, i) => (i ? [...r, C.REVIEW.status, C.REVIEW.status === 'approved' ? 'approve' : '', C.REVIEW.status === 'approved' ? `Approved by ${C.REVIEW.reviewer} on ${C.REVIEW.approvedOn}` : ''] : r).map(q).join(',')).join('\r\n');
fs.writeFileSync(path.join(__dirname, '..', 'docs/pet-tools/clinical-rules-register.csv'), '\ufeff' + out + '\r\n');
console.log(`${rows.length - 1} items written (content v${C.REVIEW.version}, ${C.REVIEW.status})`);
