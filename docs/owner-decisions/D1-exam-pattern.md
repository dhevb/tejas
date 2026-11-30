# D1 — Exam pattern & duration wording for TEJAS Olympiad 2026–27

**Status: PARTIALLY RESOLVED (timing) — remaining pattern-publish scope still owner-gated.**

> Documentation only. Not imported by the app.

## Owner-approved timing (PR #88 — applied on main / this integration)

Public syllabus and olympiad duration display use:

| Segment | Minutes |
| --- | ---: |
| OMR Filling | 10 |
| Answering | 50 |
| **Total Duration** | **60** |

Do **not** label the 10-minute segment as “Reading time.” Use **OMR Filling**.

Live sources (post-PR #88):

- `content/syllabus/official-2026-27.ts` — `SYLLABUS_EXAM_DURATION` / band fields `omrFillingTimeMinutes`, `answeringTimeMinutes`, `totalDurationMinutes`
- `components/olympiads/OlympiadPortal.tsx` — OMR Filling / Answering / Total Duration table
- Syllabus PDF/DOCX public downloads aligned to the same wording

## Still blocked — pattern publication scope (do not invent)

Owner has **not** independently closed whether FAQ / Olympiad portal prose must fully mirror every syllabus band (question counts, section splits, negative-marking sentences outside `/syllabus`). Until the owner says otherwise:

- Keep PR #88 timing labels as above.
- Do not invent additional D1 = A/B resolutions.
- Do not publish unapproved mock or exam content merely to make UI look complete.

## Related holds

- **D7** results policy / real results database — blocked  
- **D9** IndexNow — HOLD  
- Registration remains open until the owner issues closing instructions (no automatic closure)
