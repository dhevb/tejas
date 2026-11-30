# D9 — Google / search indexing task (ON HOLD)

**Status:** Hold until owner reviews the Preview work in PR `content/owner-approved-improvements`.  
**Do not** create IndexNow keys, activate external indexing integrations, or push URLs to search APIs without a separate owner instruction.

## Remaining owner review items (after this Preview PR)

1. Confirm public syllabus PDF pages and marks/duration tables on Preview.
2. Confirm Hall of Fame overall-winner list against the 2025 brief report PDF.
3. Confirm AI crawler accessibility (`robots.ts` Allow) is acceptable.
4. Decide Class 4 Maths distractor proposal (`docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md`).
5. Only then instruct: activate IndexNow / Search Console steps (D9).

## Suggested D9 checklist (not started)

- [ ] Owner confirms production hostname for indexing
- [ ] Owner supplies or approves IndexNow key material
- [ ] Add key file under public web root (if IndexNow chosen)
- [ ] Submit sitemap URL already published at `/sitemap.xml`
- [ ] Optional: Bing/Yandex IndexNow ping for changed public URLs only
- [ ] Do not submit authenticated, payment, or personal-data URLs

## Explicitly out of scope until instructed

- Creating API keys
- Calling IndexNow or Google Indexing APIs
- Changing Production DNS or Search Console property ownership
