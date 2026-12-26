# Shivraj Pet Tools: release pack (START HERE)

Three free Chrome extensions (Manifest V3, version 0.9.0) made from the same code as the website tools.

| Folder | What it is |
|---|---|
| `exotic-care/` | Exotic Pet Care Companion: `unpacked/` (load in Chrome) and `exotic-care-v0.9.0.zip` (upload to the Store) |
| `health-check/` | Pet Health Check |
| `recovery/` | Pet Medicine & Recovery Tracker (has reminders) |
| `store-screenshots/` | 1280×800 screenshots. They show the draft notice: retake them after approval |
| `STORE-LISTING.md` | Names, descriptions, privacy answers to paste into the Store |

## Status: NOT ready to submit
1. Dr. Pritesh must approve the content (`docs/pet-tools/veterinary-review.md`).
2. Then rebuild: `npm run build:extensions` (the draft notice disappears once content is approved).
3. The clinic owner pays the one-time US$5 developer fee themselves at https://chrome.google.com/webstore/devconsole on the Google account that will own the listings. Nobody else should enter card details.
4. The owner (or the agency, with the owner's go-ahead) uploads each zip, pastes the listing text, answers the privacy questions, and accepts the developer agreement themselves.
5. The Store needs a public privacy policy URL: https://www.shivrajpetclinicpune.com/tools/privacy, so the website tools must be live first.

## Try them now (no Store needed)
Chrome → `chrome://extensions` → turn on Developer mode → Load unpacked → choose an `unpacked` folder.
