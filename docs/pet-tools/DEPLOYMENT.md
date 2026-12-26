# Free Pet Tools: preview, release and rollback

## Safety switch
`build.js` builds `/tools` pages only when **either** the content is approved (`REVIEW.status === 'approved'` in `assets/js/pettools/content.js`) **or** `PET_TOOLS_PREVIEW=1` is set. Every other build deletes `tools/` and `tools.html`, so an unrelated push can never publish unreviewed medical content. Preview pages are `noindex` and show a "Preview, not public yet" banner.

## Local preview
```
npm run build:tools-preview      # builds the site + /tools pages
npm run serve                    # http://localhost:4321/tools
npm run build                    # afterwards: back to a normal build (removes /tools)
```
Do not commit after a preview build. `git status` should show no `tools/` folder.

## Tests
`npm run test:tools` runs 43 tests: the urgency rules, duplicate-dose protection, import validation, storage errors, two tabs saving at once, clinic hours, the publishing gate, extension manifests and the no-network rule.

## Release (only after the vet's written approval AND the owner's go-ahead)
1. Apply the vet's edits, set `REVIEW` to approved (see veterinary-review.md), run `npm run test:tools`.
2. `npm run build`. Check that `/tools` pages exist and `sitemap.xml` now lists 5 tool URLs (My pets stays noindex).
3. Optional: add a "Free pet tools" link to the footer or nav in `src/layout.js`.
4. Commit and push to the `shivraj` remote (the method is in the agency's notes). Vercel deploys automatically.
5. Check live: `/tools`, `/tools/exotic-pet-care`, `/tools/pet-health-check`, `/tools/recovery-tracker`, `/tools/privacy` all return 200; run one flow on a phone.

## Chrome extensions
`npm run build:extensions` → `release/shivraj-pet-tools/` (gitignored). Store submission steps are in `release/shivraj-pet-tools/START-HERE.md`. Rebuild the zips after approval so they no longer show the draft notice, and retake the screenshots.

## Rollback
- **Fast (minutes):** in Vercel → Deployments, promote the previous deployment.
- **Code:** set `REVIEW.status` back to `'pending'` (or `git revert` the release commit), push. The next build removes every `/tools` page.
- **Extensions:** in the Chrome Web Store dashboard, unpublish the item, or upload the previous zip as a new version. Users' data stays on their devices either way.
