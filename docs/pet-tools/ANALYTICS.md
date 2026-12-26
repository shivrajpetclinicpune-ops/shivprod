# Free Pet Tools: measurement plan (no personal data)

**Today:** no tool events are sent. The site's GA4 counts page views of /tools pages, which is enough to start.

Measure monthly (GA4 → Pages, plus Search Console → Pages filtered by `/tools`):
- Page views and users per tool page; landing pages from Google search; referrals (WhatsApp shows as direct/unknown).
- Clicks on tel: and WhatsApp links from /tools pages (already tracked site-wide if enhanced measurement is on).
- Chrome Web Store dashboard: installs, weekly users, uninstalls, ratings.
- At the clinic: ask new patients "How did you hear about us?" and add "free pet tools" as an answer.

**If events are added later**, only these, with no free text, pet names, medicines or answers: `tool_open` {tool}, `tool_start` {tool, species}, `health_result` {level 1–4}, `report_print` {tool}, `contact_click` {tool, channel}. Update /tools/privacy before adding any.
