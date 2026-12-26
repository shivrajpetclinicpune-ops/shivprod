// Free Pet Tools pages (/tools …). Built only when PET_TOOLS_PREVIEW=1 or the vet has approved the content
// (assets/js/pettools/content.js REVIEW.status === 'approved'); see build.js and docs/pet-tools/DEPLOYMENT.md.
const clinic = require('../../data/clinic');
const C = require('../../assets/js/pettools/content.js');
const { esc, pageHead, faqList, contactPair } = require('../components');
const { SITE } = require('../layout');

const APPROVED = C.REVIEW.status === 'approved';
const SCRIPTS = ['pettools/content', 'pettools/core', 'pettools/ui'];
const STYLES = ['pettools'];
const crumbs = (extra = []) => [['Free pet tools', '/tools'], ...extra];

const S = require('../../assets/js/pettools/symptoms.js');
const REVIEWER_ID = `${SITE}/about#pritesh`;
const [revName, revReg] = String(C.REVIEW.reviewer || '').split(', ');
const revDate = C.REVIEW.approvedOn ? new Date(`${C.REVIEW.approvedOn}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '';
const draftBanner = APPROVED ? `<div class="ptp-reviewed" role="note"><div class="wrap">Medically reviewed by <a href="/about">${esc(revName)}</a>${revReg ? ` (${esc(revReg)})` : ''}, ${esc(clinic.name)} · ${esc(revDate)}</div></div>` : `<div class="ptp-draft" role="note"><div class="wrap"><strong>Preview, not public yet.</strong> The medical content on these pages is waiting for review by the vets at ${esc(clinic.name)}. This preview is hidden from search engines.</div></div>`;
const noscript = (what) => `<div class="pt-noscript">This ${what} needs JavaScript. You can still call the clinic on <a href="tel:${clinic.phone}">${clinic.phoneDisplay}</a> or <a href="https://wa.me/${C.CLINIC.whatsapp}" target="_blank" rel="noopener">message us on WhatsApp</a>.</div>`;
const appSlot = (app, label, what) => `<div class="ptp-app" data-pt-app="${app}" aria-busy="true" aria-label="${esc(label)}">${noscript(what)}</div>`;

const breadcrumbSchema = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...items].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${p === '/' ? '/' : p}` })) });
const appSchema = ({ name, path, description }) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, url: `${SITE}${path}`, description,
  applicationCategory: 'HealthApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true, inLanguage: 'en-IN',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  provider: { '@type': 'VeterinaryCare', name: clinic.name, url: SITE, telephone: clinic.phone },
});
const reviewSchema = (path, name) => (APPROVED ? { '@context': 'https://schema.org', '@type': 'MedicalWebPage', url: `${SITE}${path}`, name, inLanguage: 'en-IN', lastReviewed: C.REVIEW.approvedOn, reviewedBy: { '@type': 'Person', '@id': REVIEWER_ID, name: revName }, publisher: { '@id': `${SITE}/#clinic` } } : null);
const faqSchema = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

const cta = (waText) => `<section class="ptp-sec ptp-cta" aria-labelledby="ptp-cta-h">
  <div class="wrap ptp-cta__grid">
    <div>
      <h2 class="display display--sm" id="ptp-cta-h">Need a vet in Pimple Nilakh?</h2>
      <p class="muted">${esc(clinic.name)}, ${esc(clinic.address.street)}, ${esc(clinic.address.locality)}, Pune ${esc(clinic.address.pin)}. Near Pimple Saudagar, Wakad, Vishal Nagar and Aundh.</p>
      <p class="muted">${esc(C.CLINIC.hours)}. ${esc(C.CLINIC.afterHours)}</p>
    </div>
    ${contactPair({ waText })}
  </div>
</section>`;

const safety = `<section class="ptp-sec ptp-safety" aria-labelledby="ptp-safe-h">
  <div class="wrap">
    <h2 class="display display--sm" id="ptp-safe-h">How these tools keep you safe</h2>
    <ul class="ptp-points">
      <li><strong>Free, no sign-up.</strong> No account, no ads, and we never ask for your phone number to use them.</li>
      <li><strong>Your records stay on your phone.</strong> Pet profiles, checklists and medicine records are saved in your browser, not on our server. <a href="/tools/privacy">Privacy details</a>.</li>
      <li><strong>Guidance, not a diagnosis.</strong> The tools help you decide how soon to see a vet. They never name an illness or suggest a medicine or dose.</li>
      <li><strong>Emergencies first.</strong> Emergency warning signs are always one tap away. If the clinic is closed, go to the nearest open 24-hour veterinary hospital.</li>
    </ul>
  </div>
</section>`;

/* ---------- hub ---------- */
function hub() {
  const faqs = [
    { q: 'Are these pet tools really free?', a: 'Yes. All three tools are free to use, with no account, no ads and no sign-up. They are made by the vets at Shivraj Pet Clinic & Lab in Pimple Nilakh, Pune.' },
    { q: 'Where is my pet’s information saved?', a: 'Only in the browser on your own phone or computer. Nothing is sent to the clinic unless you choose to share a summary on WhatsApp yourself. You can download a backup or delete everything at any time.' },
    { q: 'Can the health check tell me what is wrong with my pet?', a: 'No. It does not diagnose. It looks at warning signs and tells you how urgently to contact a vet: now, today, in the next day or two, or to watch closely.' },
    { q: 'Does the medicine tracker tell me how much medicine to give?', a: 'No. You copy in exactly what your vet prescribed. The tracker reminds you, records each dose when you confirm it, and makes a report for your follow-up visit.' },
    { q: 'Which pets does the exotic care companion cover?', a: 'Rabbits, guinea pigs, hamsters, pet birds such as budgies, cockatiels, lovebirds, conures and parrots, and turtles and tortoises.' },
    { q: 'Do you offer emergency service at night?', a: `No. ${clinic.name} does not offer after-hours emergency service. Emergencies are seen during opening hours only. At night and on Wednesdays, go to the nearest open 24-hour veterinary hospital.` },
  ];
  const tools = [
    { path: '/tools/exotic-pet-care', name: 'Exotic Pet Care Companion', for: 'Rabbits, guinea pigs, hamsters, birds, turtles', text: 'A daily care checklist made for your pet, a food guide, a searchable symptom guide and the warning signs that need a vet.', points: ['Daily and weekly checklist', 'Symptom guide by body area', 'Care report for your vet'] },
    { path: '/tools/pet-health-check', name: 'Pet Health Check', for: 'Dogs, cats and exotic pets', text: 'Not sure if it can wait? Check emergency signs first, answer a few questions, and get clear guidance on how soon to see a vet.', points: ['Emergency signs first', 'One question at a time', 'Summary you can send the clinic'] },
    { path: '/tools/recovery-tracker', name: 'Recovery & Medicine Tracker', for: 'After surgery or illness', text: 'Keep track of the medicines your vet prescribed, record each dose, note how your pet is doing and take a report to the follow-up.', points: ['Dose checklist with undo', 'Calendar reminders', 'Printable vet report'] },
  ];
  const body = `${pageHead({ crumbs: [['Free pet tools', '/tools']], kicker: 'Free · No sign-up · Works on your phone', title: 'Free pet care tools from a Pune vet clinic', lead: `Daily care for rabbits, birds and turtles, a quick check on how soon your pet needs a vet, and a medicine tracker for recovery. Made by the vets at ${esc(clinic.name)}, Pimple Nilakh.` })}
${draftBanner}
<section class="ptp-sec" aria-labelledby="ptp-pick-h">
  <div class="wrap">
    <h2 class="ptp-h" id="ptp-pick-h">What do you need today?</h2>
    <ul class="ptp-pick">
      <li><a href="/tools/pet-health-check"><strong>My pet seems unwell</strong><span>Check how urgent it is</span></a></li>
      <li><a href="/tools/recovery-tracker"><strong>My pet is on medicines</strong><span>Track doses and recovery</span></a></li>
      <li><a href="/tools/exotic-pet-care"><strong>I have a rabbit, bird, turtle or small pet</strong><span>Daily care routine</span></a></li>
      <li><a href="/tools/my-pets"><strong>Manage my pets</strong><span>Profiles and backup</span></a></li>
    </ul>
  </div>
</section>
<section class="ptp-sec" aria-label="The three tools">
  <div class="wrap ptp-tools">
    ${tools.map((t, i) => `<article class="ptp-tool">
      <p class="ptp-tool__n">0${i + 1}</p>
      <h2 class="ptp-tool__t"><a href="${t.path}">${t.name}</a></h2>
      <p class="ptp-tool__for">${t.for}</p>
      <p>${t.text}</p>
      <ul>${t.points.map((p) => `<li>${p}</li>`).join('')}</ul>
      <a class="btn btn--ghost btn--sm" href="${t.path}"><span class="btn__label">Open ${t.name.split(' ')[0] === 'Pet' ? 'the health check' : 'the tool'}</span></a>
    </article>`).join('')}
  </div>
</section>
${safety}
<section class="ptp-sec ptp-ext" aria-labelledby="ptp-ext-h">
  <div class="wrap">
    <h2 class="ptp-h" id="ptp-ext-h">Free Chrome extensions for pet owners</h2>
    <p class="muted">The same three tools as free Chrome extensions for your computer: the exotic pet care checklist with its symptom guide, the pet health check, and the pet medicine reminder, whose dose alerts work even when this website is closed. No account, no ads, and your data stays on your computer. They will be linked here as soon as the Chrome Web Store publishes them.</p>
  </div>
</section>
<section class="ptp-sec" aria-labelledby="ptp-faq-h">
  <div class="wrap ptp-narrow">
    <h2 class="ptp-h" id="ptp-faq-h">Questions about the free tools</h2>
    ${faqList(faqs)}
  </div>
</section>
${cta('Hi Shivraj Pet Clinic & Lab, I found your free pet tools and have a question.')}`;
  return {
    path: '/tools', title: 'Free Pet Care Tools | Shivraj Pet Clinic & Lab, Pune', noindex: !APPROVED, styles: STYLES, scripts: SCRIPTS.concat('pettools/boot'), bodyClass: 'page-tools',
    description: 'Free pet care tools from a Pimple Nilakh, Pune vet clinic: exotic pet daily care, a pet health check for urgent signs, and a medicine and recovery tracker. No sign-up.',
    schema: [breadcrumbSchema([['Free pet tools', '/tools']]), faqSchema(faqs)], body,
  };
}

/* ---------- exotic care ---------- */
function exotic() {
  const sp = Object.entries(C.EXOTIC);
  const faqs = [
    { q: 'How often should I check on my rabbit or guinea pig?', a: 'Every day. Check that they have eaten, drunk and passed normal droppings. Rabbits and guinea pigs can become seriously ill within hours when they stop eating.' },
    { q: 'When is a rabbit that is not eating an emergency?', a: 'If your rabbit has not eaten or passed droppings for 12 hours or more, treat it as an emergency and see a vet straight away.' },
    { q: 'What should I check for my pet bird every day?', a: 'Fresh water and food, normal droppings, and that your bird is alert and not fluffed up or sitting on the cage floor. Keep birds away from smoke and non-stick pan fumes.' },
    { q: 'What symptoms should I watch for in my rabbit, bird, guinea pig or turtle?', a: `The tool has a symptom guide with ${Object.values(S.LIST).reduce((n, l) => n + l.length, 0)} signs owners can spot at home, grouped by body area: breathing, eyes and nose, teeth, droppings, skin and shell, movement and behaviour. Search it, note when a sign started, and book a vet check.` },
    { q: 'Can the symptom guide tell me what illness my pet has?', a: 'No. It helps you notice and describe changes. Only a vet who examines your pet can diagnose an illness. If your pet is struggling to breathe, has collapsed, is bleeding heavily or cannot pass urine or droppings, go to a vet now.' },
    { q: 'Do turtles need UVB light?', a: 'Yes. Turtles and tortoises need UVB light or safe natural sunlight to use calcium properly. Without it they can develop soft shells and bone problems.' },
  ];
  const signs = sp.map(([id, s]) => `<section class="ptp-sign" aria-labelledby="ptp-s-${id}">
      <h3 id="ptp-s-${id}">${esc(s.plural)}: <a href="${s.service}">vet care in Pune</a></h3>
      <ul>${s.warning.map((w) => `<li><span class="ptp-sign__lvl ptp-sign__lvl--${w.level}">${w.level === 'emergency' ? 'Go now' : 'Today'}</span>${esc(w.text)}</li>`).join('')}</ul>
    </section>`).join('');
  const body = `${pageHead({ crumbs: crumbs([['Exotic pet care', '/tools/exotic-pet-care']]), kicker: 'Free tool · Rabbits · Guinea pigs · Hamsters · Birds · Turtles', title: 'Exotic pet daily care checklist', lead: 'A care routine made for your pet, what to feed and avoid, a searchable symptom guide, and the warning signs that mean it is time to see an exotic vet. Saved on your phone, no sign-up.' })}
${draftBanner}
<section class="ptp-sec ptp-sec--app"><div class="wrap">${appSlot('exotic', 'Exotic Pet Care Companion', 'care checklist')}</div></section>
<section class="ptp-sec" aria-labelledby="ptp-signs-h">
  <div class="wrap">
    <h2 class="ptp-h" id="ptp-signs-h">Warning signs in exotic pets</h2>
    <p class="muted">Small pets, birds and reptiles hide illness. If you see any of these, contact a vet. ${esc(clinic.name)} has an <a href="/services/exotic-animal-centre">Exotic Animal Centre</a> in Pimple Nilakh, Pune.</p>
    <div class="ptp-signs">${signs}</div>
  </div>
</section>
<section class="ptp-sec" aria-labelledby="ptp-sym-h">
  <div class="wrap">
    <h2 class="ptp-h" id="ptp-sym-h">Symptom guide for rabbits, birds, guinea pigs and turtles</h2>
    <p class="muted">Open the Symptom guide tab in the tool above to search every sign. Some examples:</p>
    <div class="ptp-signs">${Object.entries(S.LIST).map(([id, list]) => `<section class="ptp-sign" aria-labelledby="ptp-y-${id}"><h3 id="ptp-y-${id}">${esc(C.EXOTIC[id].plural)}: ${list.length} signs</h3><ul>${[...new Set(list.map((x) => x.g))].slice(0, 6).map((g) => `<li><strong>${esc(S.GROUPS[g])}:</strong> ${esc(list.find((x) => x.g === g).t)}</li>`).join('')}</ul></section>`).join('')}</div>
  </div>
</section>
${safety}
<section class="ptp-sec" aria-labelledby="ptp-faq-h"><div class="wrap ptp-narrow"><h2 class="ptp-h" id="ptp-faq-h">Exotic pet care questions</h2>${faqList(faqs)}</div></section>
${cta('Hi Shivraj Pet Clinic & Lab, I have a question about my exotic pet.')}`;
  return {
    path: '/tools/exotic-pet-care', title: 'Exotic Pet Care Checklist: Rabbit, Bird, Turtle | Shivraj Pet Clinic & Lab', noindex: !APPROVED, styles: STYLES, scripts: SCRIPTS.concat('pettools/symptoms', 'pettools/app-exotic', 'pettools/boot'), bodyClass: 'page-tools',
    description: 'Free exotic pet care checklist and symptom guide for rabbits, guinea pigs, hamsters, birds and turtles: food guide and vet warning signs, from exotic vets in Pimple Nilakh, Pune.',
    schema: [breadcrumbSchema(crumbs([['Exotic pet care', '/tools/exotic-pet-care']])), appSchema({ name: 'Exotic Pet Care Companion', path: '/tools/exotic-pet-care', description: 'Daily care checklist, food guide and warning signs for exotic pets.' }), reviewSchema('/tools/exotic-pet-care', 'Exotic Pet Care Companion'), faqSchema(faqs)].filter(Boolean), body,
  };
}

/* ---------- health check ---------- */
function health() {
  const faqs = [
    { q: 'How do I know if my pet needs an emergency vet?', a: 'Breathing trouble, collapse, heavy bleeding, a seizure, suspected poisoning, a serious injury, severe pain or straining to pee with nothing coming out all need a vet straight away.' },
    { q: 'Is this pet symptom checker a diagnosis?', a: 'No. It does not diagnose or suggest treatment. It tells you how urgently to contact a vet based on the signs you choose. If you are worried, contact a vet whatever the result says.' },
    { q: 'What if the clinic is closed?', a: `${clinic.name} is open ${C.CLINIC.hours}. ${C.CLINIC.afterHours}` },
    { q: 'Are my answers sent to the clinic?', a: 'No. Your answers stay on your device and are cleared when you close the tab. You can choose to prepare a WhatsApp message, which you check and send yourself.' },
  ];
  const em = C.EMERGENCY.filter((e) => e.species === 'all');
  const body = `${pageHead({ crumbs: crumbs([['Pet health check', '/tools/pet-health-check']]), kicker: 'Free tool · Dogs · Cats · Exotic pets · About 2 minutes', title: 'Pet health check: does my pet need a vet?', lead: 'Check the emergency signs first, then answer a few simple questions. You get clear guidance on how soon to see a vet. It is not a diagnosis.' })}
${draftBanner}
<section class="ptp-sec ptp-sec--app"><div class="wrap">${appSlot('health', 'Pet Health Check', 'health check')}</div></section>
<section class="ptp-sec" aria-labelledby="ptp-em-h">
  <div class="wrap ptp-narrow">
    <h2 class="ptp-h" id="ptp-em-h">Go to a vet straight away if your pet has</h2>
    <ul class="ptp-emlist">${em.map((e) => `<li>${esc(e.text)}</li>`).join('')}</ul>
    <p class="muted">Read more: <a href="/blog/pet-emergency-signs-never-ignore">pet emergency signs you should never ignore</a> and <a href="/blog/information-for-vet-during-emergency">what to tell the vet in an emergency</a>.</p>
  </div>
</section>
${safety}
<section class="ptp-sec" aria-labelledby="ptp-faq-h"><div class="wrap ptp-narrow"><h2 class="ptp-h" id="ptp-faq-h">Pet health check questions</h2>${faqList(faqs)}</div></section>
${cta('Hi Shivraj Pet Clinic & Lab, I am worried about my pet.')}`;
  return {
    path: '/tools/pet-health-check', title: 'Pet Health Check: Does My Pet Need a Vet? | Shivraj Pet Clinic & Lab, Pune', noindex: !APPROVED, styles: STYLES, scripts: SCRIPTS.concat('pettools/app-health', 'pettools/boot'), bodyClass: 'page-tools',
    description: 'Free pet symptom urgency check for dogs, cats, rabbits, birds and turtles. Emergency signs first, then clear guidance on how soon to see a vet in Pune. Not a diagnosis.',
    schema: [breadcrumbSchema(crumbs([['Pet health check', '/tools/pet-health-check']])), appSchema({ name: 'Pet Health Check', path: '/tools/pet-health-check', description: 'Emergency signs and urgency guidance for pet owners. Not a diagnosis.' }), reviewSchema('/tools/pet-health-check', 'Pet Health Check'), faqSchema(faqs)].filter(Boolean), body,
  };
}

/* ---------- recovery ---------- */
function recovery() {
  const faqs = [
    { q: 'What should I watch after my pet’s surgery?', a: 'Eating, drinking, energy, the wound and the stitches. Call your vet the same day if your pet stops eating or drinking, will not get up, or the wound bleeds, swells, smells or opens.' },
    { q: 'What if I miss a dose of my pet’s medicine?', a: 'Contact the vet who prescribed it before giving it late. Do not give a double dose unless your vet tells you to.' },
    { q: 'Will the tracker remind me?', a: 'On the website you can add each medicine to your phone calendar for reminders. The Chrome extension, coming soon, will also show reminders on your computer.' },
    { q: 'Can the clinic see my pet’s records?', a: 'No. Records are saved only on your device. You can print the vet report or save it as a PDF and show it at your follow-up visit.' },
  ];
  const body = `${pageHead({ crumbs: crumbs([['Recovery tracker', '/tools/recovery-tracker']]), kicker: 'Free tool · After surgery or illness', title: 'Pet medicine and recovery tracker', lead: 'Record the medicines your vet prescribed, tick off each dose, note how your pet is doing every day, and take a clear report to the follow-up. It never suggests medicines or doses.' })}
${draftBanner}
<section class="ptp-sec ptp-sec--app"><div class="wrap">${appSlot('recovery', 'Recovery & Medicine Tracker', 'medicine tracker')}</div></section>
<section class="ptp-sec" aria-labelledby="ptp-how-h">
  <div class="wrap ptp-narrow">
    <h2 class="ptp-h" id="ptp-how-h">How it works</h2>
    <ol class="ptp-steps"><li><strong>Copy the prescription.</strong> Medicine name, amount and times, exactly as your vet wrote them.</li><li><strong>Tick each dose.</strong> Confirm when you give it. Made a mistake? Undo it.</li><li><strong>Note the recovery.</strong> Eating, drinking, energy and moving, plus any notes.</li><li><strong>Show your vet.</strong> Print the report or save it as a PDF for the follow-up.</li></ol>
    <p class="muted">After surgery at our clinic? See <a href="/services/soft-tissue-surgery">soft tissue surgery</a>, <a href="/services/dog-neutering">dog neutering</a> and <a href="/services/cat-spaying">cat spaying</a> for what to expect.</p>
  </div>
</section>
${safety}
<section class="ptp-sec" aria-labelledby="ptp-faq-h"><div class="wrap ptp-narrow"><h2 class="ptp-h" id="ptp-faq-h">Recovery tracker questions</h2>${faqList(faqs)}</div></section>
${cta('Hi Shivraj Pet Clinic & Lab, I have a question about my pet’s recovery.')}`;
  return {
    path: '/tools/recovery-tracker', title: 'Pet Medicine & Recovery Tracker | Shivraj Pet Clinic & Lab, Pune', noindex: !APPROVED, styles: STYLES, scripts: SCRIPTS.concat('pettools/app-recovery', 'pettools/boot'), bodyClass: 'page-tools',
    description: 'Free pet medicine reminder and recovery tracker for after surgery or illness. Record vet-prescribed doses, recovery notes and print a report. From a Pimple Nilakh, Pune vet clinic.',
    schema: [breadcrumbSchema(crumbs([['Recovery tracker', '/tools/recovery-tracker']])), appSchema({ name: 'Recovery & Medicine Tracker', path: '/tools/recovery-tracker', description: 'Track vet-prescribed medicines, doses and recovery notes.' }), reviewSchema('/tools/recovery-tracker', 'Recovery & Medicine Tracker'), faqSchema(faqs)].filter(Boolean), body,
  };
}

/* ---------- my pets ---------- */
function mypets() {
  const body = `${pageHead({ crumbs: crumbs([['My pets', '/tools/my-pets']]), title: 'My pets', lead: 'Your pet profiles for all three tools. Saved only on this device. Download a backup to move them to another phone or browser.' })}
${draftBanner}
<section class="ptp-sec ptp-sec--app"><div class="wrap">${appSlot('mypets', 'My pets', 'page')}</div></section>`;
  return { path: '/tools/my-pets', title: 'My Pets | Free Pet Tools | Shivraj Pet Clinic & Lab', noindex: true, styles: STYLES, scripts: SCRIPTS.concat('pettools/app-mypets', 'pettools/boot'), bodyClass: 'page-tools', description: 'Manage your pet profiles for the free pet tools. Saved only on your device.', body };
}

/* ---------- privacy ---------- */
function privacy() {
  const body = `${pageHead({ crumbs: crumbs([['Privacy', '/tools/privacy']]), title: 'Free pet tools: privacy', lead: 'Short version: your pet records stay on your device. We do not collect them, sell them or use them for ads.' })}
${draftBanner}
<section class="ptp-sec"><div class="wrap ptp-narrow prose">
  <h2 class="ptp-h">What is saved, and where</h2>
  <p>Pet profiles, care checklists, medicines, dose records and recovery notes are saved in your browser’s storage on your own phone or computer (in the Chrome extensions, in Chrome’s extension storage). They are not sent to ${esc(clinic.name)} or anyone else.</p>
  <p>Health check answers are kept only until you close the tab, so you do not lose them if the page reloads.</p>
  <h2 class="ptp-h">What we do not do</h2>
  <ul><li>No account, sign-up or login.</li><li>No advertising, and no selling or sharing of data.</li><li>We do not send your answers, pet names or medicines to our analytics.</li></ul>
  <h2 class="ptp-h">Website analytics</h2>
  <p>Like the rest of this website, these pages use Google Analytics to count page visits. It does not receive what you type into the tools.</p>
  <h2 class="ptp-h">Sharing with the clinic</h2>
  <p>When you choose “Prepare WhatsApp message”, you see the full message first and can edit it. It opens WhatsApp, and you press send yourself. Printable reports are created on your device.</p>
  <h2 class="ptp-h">Backups and deleting</h2>
  <p>“Download backup” on <a href="/tools/my-pets">My pets</a> saves a file to your device. It is not encrypted, so keep it private. “Delete everything” removes all records from this browser. Clearing your browser data also deletes them.</p>
  <h2 class="ptp-h">Medical safety</h2>
  <p>The tools give general guidance and record what you enter. They do not diagnose, prescribe or calculate doses. ${esc(C.CLINIC.afterHours)}</p>
  <h2 class="ptp-h">Questions</h2>
  <p>Email <a href="mailto:${clinic.email}">${clinic.email}</a> or call <a href="tel:${clinic.phone}">${clinic.phoneDisplay}</a>.</p>
</div></section>`;
  return { path: '/tools/privacy', title: 'Free Pet Tools Privacy | Shivraj Pet Clinic & Lab', noindex: !APPROVED, styles: STYLES, bodyClass: 'page-tools', description: 'How the free pet tools from Shivraj Pet Clinic & Lab handle your data: saved only on your device, no sign-up, no ads.', body };
}

module.exports = { APPROVED, pages: () => [hub(), exotic(), health(), recovery(), mypets(), privacy()] };
