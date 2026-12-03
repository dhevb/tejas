# Phase 5 — Bracket System: audit, official-rules search, design & Owner decisions

## Before-state audit (verified 3 Dec 2026, repo-wide search)

| Area searched | Finding | Classification |
|---|---|---|
| Bracket/tournament/knockout/fixture/seeding code (`lib/`, `app/`, `components/`) | **Nothing exists.** Only hits are OCR "fixture" test data, a kabaddi word-problem in the Maths catalog, and IPv6 "brackets" | Missing |
| Database schema / migrations / RLS for brackets | No bracket tables, functions or policies in `supabase/migrations/` or `held-migrations/` | Missing |
| Student portal / Learn Staff integration | No bracket routes, panels or navigation; nothing to regress | Missing |
| Scoring / attempts data flow | `scoreAnswers()` in `lib/portal/model.ts` scores mock attempts server-side — reusable as an input source later, untouched | Already implemented (for mocks; not brackets) |
| Server authorization | `authorizeLearnStaffMutation` (Owner-only, same-origin, rate-limited, fail-closed) + `requireLearnStaffRequest` — the exact gate a bracket admin API must reuse | Already implemented and verified |
| Old prototypes / branches / PRs | No bracket branch exists; PR #85's results work is on HOLD and was not touched | Missing |
| Results / Roll Number | Deliberately excluded from this phase; existing functionality unchanged | Out of scope |

## Official-rules search — result: NO bracket rules exist

Sources checked: repository code/docs, Master List tracker, and the official brochure
(`tejas-olympiad-2026-27-brochure.pdf`) and invitation (`tejas-olympiad-2026-27-invitation.pdf`).
The official programme is a **single offline OMR examination per stream** with **class-wise prizes**
(₹3,100 / ₹2,100 / ₹1,500 + ten ₹500 consolations, medals, e-certificates). The "five levels" line
describes the **2025** exam's Level A–E groupings. There is no qualification round, no bracket, no
match, no seeding, no tie-break procedure anywhere. **Inventing any of these would contradict the
published programme**, so every rule below is OWNER DECISION REQUIRED and nothing rule-shaped was
implemented.

## What WAS implemented (rule-neutral core)

`lib/bracket/core.ts` + `lib/bracket/core.test.ts` (8 tests, all passing):

- Pure, deterministic state machine over a **configured** match graph (matches + advance edges are
  data, not a chosen format).
- `validateBracketDefinition` — duplicate entrants/matches, self-matches, unknown entrants,
  dangling edges, slots fed twice, cycles, winner consistency.
- `completeMatch` — Owner-only; idempotency-keyed (same key+winner retry = safe no-op; conflicting
  retry rejected — duplicate/race safe); winner must be a participant; both slots must be set.
- `verifyMatch` — Owner-only, idempotent; required before advancement.
- `advanceWinner` — Owner-only, idempotent; never overwrites a different entrant (SLOT_CONFLICT).
- Every accepted transition returns an audit event; inputs are never mutated.
- **Scores are not accepted at all** — a future wiring must derive results server-side from attempt
  data, never trust client values.
- `supabase/held-migrations/20261203000100_tejas_bracket_DRAFT.sql` — proposed schema parked in
  held-migrations (**not applied anywhere**), mirroring the existing RLS + revoke/grant
  service-role-only posture, with rollback noted in the file header.

Deliberately NOT built (would embed unapproved rules or touch held areas): qualification logic,
seeding, format generation, tie-breaks, absence/DQ handling, any public/student/staff UI or API
route, result publication, roll-number anything.

## OWNER DECISION REQUIRED — bracket rule sheet

| ID | Question | Options (technical impact) |
|---|---|---|
| B-1 | Should TEJAS have a bracket at all, given the official single-exam + class-wise-prize programme? | (a) No — close this line. (b) A post-exam showcase bracket among toppers. (c) A separate online mock-test bracket in the portal. Each implies different data and fairness duties. |
| B-2 | Who qualifies, and on what basis? | Exam rank per class/stream (needs Results — currently HELD), mock-test scores, school nomination, or top-N per school. Needs the qualification data source approved first. |
| B-3 | How many qualify? | Fixed N per class/stream vs proportion. Drives bracket size and byes. |
| B-4 | Individual or team (school) based? | Entrant identity model (student vs school team). |
| B-5 | Format? | Single elimination, double elimination, groups+knockout, Swiss, leaderboard-only. The core supports any configured graph; generation logic waits for this choice. |
| B-6 | Grouping/seeding? | Rank-based seeding, random draw (needs witnessed/randomness policy), geographic grouping. |
| B-7 | What is a "match" played on? | A mock test in the portal (reuses attempt scoring), a live quiz, or offline at schools. Determines scoring source and anti-cheating needs. |
| B-8 | Tie-break rule? | Higher accuracy, faster completion, additional tie-break test, shared win. Must be published before use (Q3 territory). |
| B-9 | Absent / no-show / disqualification handling? | Walkover to opponent, replacement entrant, or match void. Needs a published rule. |
| B-10 | Who verifies and publishes outcomes, and what is the correction/appeal path? | Owner-verification is already enforced in the core; publication channel and correction window need Owner definition (and overlap the held Results area). |

Until B-1…B-10 are answered, the safe state is exactly what this PR provides: a tested,
format-agnostic core and a parked schema — nothing student-facing.

## Security notes

- All mutations Owner-only inside the core (staff/student actors are rejected in tests); future API
  wiring must use `authorizeLearnStaffMutation` (same-origin + Owner + fail-closed rate limit).
- Duplicate completion and retry races are handled by idempotency keys + conflict rejection;
  advancement cannot overwrite an occupied slot.
- Proposed tables follow the repo's established pattern: RLS on, no public policies,
  service-role-only grants — no weakening of existing RLS/grants.
- No real student, score, attempt or payment data was read or changed; all tests use synthetic ids.
