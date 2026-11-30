# TEJAS P6 – Mock test quality report

- Branch: `content/p6-mock-test-quality` (isolated worktree `tejas-p6`)
- Base / PR target: `fix/p0-p1-p2a-master-prompt-v2`
- Scope: content + UI only. `app/api/learn/tests/**` (start and submit scoring routes) is **not modified**.

## What changed

| # | Item | Result |
|---|------|--------|
| 1 | `scripts/extract-english-rc-passages.mjs` | Reads `eng-class-03…10-mocks.docx` from `content/portal/sources/` (dependency-free zip/XML reader) and writes `passage: { title, text }` onto each English test with a Section C block. 40/40 tests populated. Text is copied verbatim from the Word booklets. Idempotent: second run reports `passages updated: 0` and writes nothing. `--check` (exit 1 if out of date) and `--dry-run` supported. Only the `passage` key is touched. |
| 2 | Content QA test | `lib/portal/mock-test-quality.test.ts` (added to `npm test`): every English test with Section C has a non-empty passage (title, text ≥ 200 chars, no swallowed question/option text); extractor `--check` must be a no-op. |
| 3 | Test UI | `app/learn/tests/[testId]/page.tsx` passes `test.passage` (from the server-side catalog, no API change) to `test-runner.tsx`. The passage is shown in an open, collapsible `<details>` directly above Q23 (“Reading passage for Questions 23–25”). Q24 and Q25 get a collapsed “Show the reading passage again” `<details>`. Passage is rendered as escaped text. |
| 3b | “Not scored” for Q23–25 | **BLOCKED – REGISTRATION FREEZE.** Not implemented, deliberately. `submitAttempt` still scores all 25 questions and reports `Score x/25`. Showing “Not scored” in the UI while those answers still count would mislead students. Excluding Q23–25 needs a change to the frozen submit scoring path (`app/api/learn/tests/**` / `scoreAnswers`). Documented only. |
| 4 | `explanationAvailable:false` | `scripts/apply-p6-mock-quality-fixes.mjs` (idempotent) set `explanationAvailable:false` on all 2,000 English + Maths questions whose explanation is “See the official answer key booklet.” (40 English + 40 Maths tests × 25) and on those 80 tests. Future Tech (10 tests) untouched and keeps real explanations. Result page now reads **“Correct answer: X”** only; the placeholder explanation text is no longer shown (`readOwnAttempt` returns `explanation: null` when `explanationAvailable` is false, in both `store.ts` and `remote-store.ts`). Staff console shows “Answer key only” instead of “Missing”. |
| 4b | Gate adjustment | `contentChecked()` in `lib/portal/model.ts` previously required `explanationAvailable`; with the flag now false the tests would have stopped opening. It now requires only: questions > 0, answer key present, 4 options per question. It also now **requires a passage** for any test with a Section C block. |
| 5 | Maths Class 3 `4/0` | `mat-c03-mt03` Q12 option D: `4/0` → `4/20`. Correct answer stays C (`4/10`). QA test asserts this and that no option anywhere matches a zero denominator. |
| 6 | Content QA | Every test (all 90): question count = declared, exactly 4 options keyed A–D, non-empty, no duplicate option values (whitespace-normalised, case-sensitive), `correct` = compact key = explanation-row key, answer key flag set. |
| 7 | Review approval | `reviewStatus` / `publicationStatus` untouched. **TODO(owner):** organisational approval of the mock tests; QA test fails if anything is flipped to `approved`. |

## Extra finding (owner decision still open)

The zero-denominator scan found a second case beyond the one requested: `mat-c04-mt04` Q14 option D is `5/0` in the source material (question “9/11 − 4/11?”, correct C `5/11`). An earlier unapproved change to `4/11` was **reverted** to the source-backed `5/0`. The QA allowlist documents this single remaining zero-denominator distractor. **TODO(owner):** choose and confirm any replacement distractor; do not invent one in-repo without that decision. Correct answer unchanged.

## Notes / caveats

- Source `.docx` files are unchanged. Re-running `scripts/extract_subject_mocks.py` would regenerate `subject-catalog-fragment.json` with `4/0`, `5/0` and the old flags; re-run `scripts/apply-p6-mock-quality-fixes.mjs` and `scripts/extract-english-rc-passages.mjs` afterwards. `subject-catalog-fragment.json` was intentionally not edited (intermediate file, not read at runtime).
- `catalog.json` diff is large (≈2,200 lines) mainly from the flag changes; formatting/EOL preserved (`JSON.stringify(…, 2)` + LF round-trips the original).
- Original dup-option check (case-insensitive) flagged 5 questions (capitalisation/punctuation drills, e.g. “Where is the Lotus Temple?” vs “…!”). These options differ by case or punctuation and are intentional, so the QA test compares exact normalised text.

## Verification (post-rebase head `fd2a3ba`)

- `npm test` / `npx tsc --noEmit` / `npm run lint` / `npm run build`: **PASS** on rebased head
- `git diff base -- app/api/learn/tests`: empty (freeze respected)
- Preview: https://tejas-git-content-p6-mock-test-quality-dhe-projects.vercel.app
- Not done: live browser/E2E check of the test page with a signed-in student (needs a student session and published test) — **NOT TESTED** under registration freeze.
