# Free Pet Tools: veterinary review

**Status: PENDING.** Nothing in the tools is approved. Only the clinic's veterinarian can approve it.
Content version: 0.9.0 (`assets/js/pettools/content.js`, `REVIEW` block).

## What the reviewer needs to do
1. Open `clinical-rules-register.csv` (Excel or Google Sheets). It has 187 rows: every sentence an owner will see, the urgency rules, and the source each item came from.
2. For each row, fill `vet_decision` with **approve**, **edit** (write the new wording in `vet_notes`) or **remove**.
3. The rows that matter most (please read these first):
   - The **emergency signs** (`em-…`) and **rules** (`R-…`) for the Pet Health Check. One "emergency" answer always gives "Get emergency veterinary care now".
   - The **thresholds** taken from the clinic's own articles: rabbit no food or droppings for 12 hours or more = emergency; cat not eating should be seen within 24 hours; any bird contact with a cat = emergency.
   - The **turtle legal note** (Indian native turtles and tortoises are protected).
   - **Food guide verdicts** (routine / ask your vet / avoid).
4. Preview the tools before deciding: run `npm run build:tools-preview`, then open `/tools` locally (see DEPLOYMENT.md), or ask the agency for a preview link.

## Rules the content already follows
- No diagnosis, no disease names as a result, no probabilities, no medicine or dose advice.
- Unknown or "not sure" answers never lower urgency; the result falls back to "Book a vet consultation" or higher.
- Never claims 24/7 or after-hours service. Shows: "The clinic does not offer after-hours emergency service. At night and on Wednesdays, go to the nearest open 24-hour veterinary hospital straight away."
- No prices anywhere in the tools.
- Sources: the clinic's own blog articles, RSPCA, MSD Veterinary Manual (owner version), VCA, ASPCA. Each URL was checked (HTTP 200) on 26 Dec 2026.

## Approving (done by the agency only after the vet's written OK)
In `content.js` set `REVIEW.status = 'approved'`, `reviewer` = the vet's name and registration number, `approvedOn` = the date. Apply every edit/remove from the sheet first, rerun `node scripts/pet-tools-register.js`, and keep the signed sheet in the client pack. The tests refuse "approved" without a reviewer and date.

## Sign-off
| Reviewer | Registration | Date | Decision |
|---|---|---|---|
| | | | |

## Approval record (27 Dec 2026)
- Reviewer: Dr. Pritesh S. Vidhate, MSVC Reg. No. 9959 (Shivraj Pet Clinic & Lab).
- Evidence: WhatsApp from the clinic chat, 27 Dec 2026, 12:18–12:19 am: sent `register-150-new-symptoms.csv` and `register-837-combined.csv` (now in `docs/pet-tools/incoming/`) with "Use both files & deply the tool".
- Applied exactly as sent: 650 new symptom rows (Symptom guide tab, `symptoms.js`), and 4 text edits:
  rb-w-teeth (book a dental check-up today), bd-air ("kill birds over a period of time"), turtle-warn-6 ("Not eating for longer than 3 days"), turtle-legal (removed).
- Points to raise with him at the next update: PTFE / non-stick fumes can also kill birds within minutes of a single overheating; consider restoring "quickly" alongside his wording. Consider restoring the protected-species note for Indian turtles.
- The per-row vet_decision column was not filled; the whole-file go-ahead is recorded as approval of every row.
