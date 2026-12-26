# Free Pet Tools: security and privacy review (26 Dec 2026)

| Area | Finding | Status |
|---|---|---|
| Data collection | No server, no account, no form posts. Tool code has no `fetch`, XHR, beacon or analytics calls (enforced by a test). | OK |
| Storage | Website: `localStorage` key `spt:v1`. Extensions: `chrome.storage.local`. Health check drafts: `sessionStorage` / `chrome.storage.session` (cleared when the tab or browser closes). | OK |
| XSS | All user text goes into text nodes (`h()` helper) or through `esc()` for printable reports. The extension report page removes scripts, event handlers and URLs before inserting. A test injects markup through an import. | OK |
| Import | 2 MB limit, JSON parse in try/catch, schema/app check, every field validated and length-capped, control characters stripped, duplicates removed, merge confirmed by the user. | OK |
| URLs | No personal data in URLs. The WhatsApp link carries only the message the owner has just reviewed and chosen to send. | OK |
| Extensions | Manifest V3; permissions `storage` (+ `alarms`, `notifications` for recovery only); no host permissions, no content scripts; CSP `script-src 'self'; object-src 'none'`; no remote code, no eval, no inline handlers (tests). | OK |
| Notifications | Off until the owner turns them on. Pet and medicine names are hidden by default. | OK |
| Medical safety | Doses are never calculated or marked automatically; recording needs a confirmation; duplicates are impossible per medicine/day/time (tested with parallel clicks). | OK |
| Concurrency | Every save re-reads the stored copy first, so two tabs don't overwrite each other (tested). | OK |
| Backup file | Not encrypted; the UI says so. | Accepted |
| Website analytics | The site's existing GA4 records page views on /tools pages. Nothing typed into the tools is sent. | Accepted, disclosed on /tools/privacy |
| Residual | A shared computer: anyone using the same browser profile can see the records. "Delete everything" is on My pets. | Accepted |
