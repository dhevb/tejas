# D1 — Exam pattern wording for TEJAS Olympiad 2026–27

**Status: BLOCKED — OWNER DECISION D1.** Neither option below is live. The public site keeps its current neutral exam-format wording until the owner picks A or B.

> This file is documentation only. It is not imported by the app and changes no behaviour.
> The original D1 option wording was not present in the repository, so Options A and B below are drafted from what the repository does contain (the official syllabus DOCX data in `content/syllabus/official-2026-27.ts` and the current FAQ text). The owner should confirm that A and B match the intended D1 choices before either is applied.

## What is live today (unchanged by this PR)

| Place | Current wording |
| --- | --- |
| `data/faq.ts` — "What is the exam format?" | The 1st DHE English Olympiad (2025) used MCQ papers on OMR sheets, and its published description says there was no negative marking. TEJAS Olympiad 2026–27 notes on this website state the dates and class ranges. They do not state a negative-marking rule. |
| `components/olympiads/OlympiadPortal.tsx` — Exam Pattern section | Says the question-paper pattern, duration, and number of questions have not been published in the 2026–27 notes. |
| `/syllabus/[subject]` pages | Already show the pattern bands and "no negative marking" taken from the official syllabus DOCX. |

Because the syllabus pages already publish a pattern while the FAQ and Olympiad pages say none is published, the two disagree. That disagreement is what D1 resolves.

## Option A — Publish the pattern from the official syllabus

Use the pattern in the official syllabus DOCX everywhere, so the FAQ and Olympiad pages agree with `/syllabus`.

Facts available in `content/syllabus/official-2026-27.ts`:

| Stream | Classes | Questions / marks | Time |
| --- | --- | --- | --- |
| English | 3–5 | 40 | 50 min + 10 min |
| English | 6–8 | 45 | 50 min + 10 min |
| English | 9–10 | 50 | 50 min + 10 min |
| Mathematics | 3–5 | 50 | 60 min |
| Mathematics | 6–10 | 50 (45 MCQ + 5 Assertion & Reasoning) | 60 min |
| Future Tech | 6–8 (Junior, Book 1) | 40 (Intro to IoT 15, Arduino 25) | 60 min |
| Future Tech | 9–10 (Senior, Books 1 and 2) | 50 (Intro to IoT 10, Arduino 10, ESP32 15, Raspberry Pi 15) | 60 min |

General rules in the DOCX: all questions compulsory, 1 mark each, four options with one correct, OMR answer sheet, **no negative marking**, no calculators or electronic devices.

Draft FAQ answer if A is chosen (do not apply until approved):

```ts
// data/faq.ts — "What is the exam format?"
answer:
  "TEJAS Olympiad 2026–27 papers are MCQ papers marked on OMR sheets. Each question carries 1 mark and has four options with one correct answer. There is no negative marking. The number of questions and the time allowed depend on the stream and class group; see the official syllabus for each stream.",
```

Draft Olympiad-page paragraph if A is chosen:

```tsx
// components/olympiads/OlympiadPortal.tsx — #pattern section
"The question-paper pattern, number of questions, and time allowed for this stream are listed in the official syllabus."
```

Follow-ups under A: re-populate `examPattern`, `duration`, and `questions` in `content/olympiads/{english,mathematics,technology}.ts` from the table above (`technology.ts` currently has `examPattern: []`, `questions: 0` with a `TODO(owner)` marker), and confirm the Mathematics Class 3–5 vs 6–10 split.

## Option B — Keep the pattern unpublished on the Olympiad and FAQ pages

Do not state question counts, duration, or negative marking outside the official syllabus download. The FAQ and Olympiad pages stay as they are today. The syllabus pages would then need to be reviewed, because they currently show the pattern bands.

Draft wording if B is chosen (do not apply until approved):

```ts
// data/faq.ts — "What is the exam format?"
answer:
  "The 1st DHE English Olympiad (2025) used MCQ papers on OMR sheets, and its published description says there was no negative marking. TEJAS Olympiad 2026–27 notes on this website state the dates and class ranges. They do not state a negative-marking rule.",
```

Follow-ups under B: decide whether `/syllabus/[subject]` should hide the `examBands` table and the "no negative marking" line, or whether the DOCX download alone carries the pattern.

## What this PR did and did not do

- Did: move the 2025 "five levels (A–E)" text out of the exam-format answer and into the "What was the 1st DHE English Olympiad?" FAQ item only; rename the old "examination levels" FAQ item to "Which classes can take part?".
- Did: fix the Hindi typo `नegative` → `नेगेटिव` in `content/olympiads/english.ts`.
- Did not: pick A or B, change the live exam-format answer in either direction, or add question counts, durations, or marking rules to any live page.
- Removed unpublished invented section splits from `content/olympiads/technology.ts` (`examPattern` is now empty, and `duration` and `questions` carry a `TODO(owner)` marker). These fields are not rendered on the public pages.

## To close D1

Reply with "D1 = A" or "D1 = B". Then apply the matching draft above in a separate PR.
