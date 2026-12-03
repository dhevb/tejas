# Phase 2 — Consolidated Owner Decision Register

Date: 3 December 2026. Consolidates the 22 decisions from the Master List
tracker (PR #117) with decisions discovered in Phase 2 (D-23 onwards).
Nothing here has been decided on the Owner's behalf; until a decision lands,
the site keeps its current safe wording and publishes nothing new.

## A. Required before any release

| ID | Exact question | Why it matters | Affects | Evidence today | Blocked until decided |
|---|---|---|---|---|---|
| D-23 | After M2 (PR #114), staff cannot newly publish an English/Maths mock test until real explanations exist. Accept this, fund/write real explanations, or approve a publication-gate change? | #106's fixtures exposed the gate; at release the same rule governs real staff publishing | #114 (M2), #106, staff publishing | `contentChecked` requires explanations; already-published tests unaffected; 2,000 placeholder explanations documented | Final form of #114 + whether #106's fixture fix (IF-5) is the accepted pattern |
| D-24 | May the English reading passages from PR #83 be published after recreation on the integrated tree + content-QA? | 40/40 English tests currently have no passage; students meet unseen passages in the real exam pattern | #83 (recreate), #114 (L6/M1) | Passages exist only on the stale #83 branch with extraction scripts; correctness vs source documents unverified in this programme | L6/M1 remain unimplemented |
| D-28 | Which Preview visual-QA method is approved: (a) Owner opens previews logged into Vercel and screenshots, (b) Owner creates a Vercel automation-bypass secret kept in a local env file (never in chat/git), or (c) accept `vercel curl` HTML checks + local builds? | Authenticated/visual Preview QA cannot be claimed without one of these | All PRs' Preview QA column | SSO returns 302 to `vercel.com/sso-api`; `vercel curl` with the Owner's local CLI session already fetches real preview HTML (verified on #109/#113/#116 previews) | "Preview visual QA" sign-off for every PR |
| D-30 | Authorise the read-only Production ₹98 reconciliation scan (PR #107's queue against real data)? | Without it the ₹98 cases cannot be enumerated; Phase rules forbid scanning real payment records uninvited | #107, Q20 | Tooling is read-only and Owner-gated; no scan has been run | #107 can only be fixture-tested |
| D-29a | Close PRs #80, #81, #82, #87 as superseded? | They conflict with main and duplicate #109–#116; leaving them invites accidental stale merges | #80, #81, #82, #87 | Dependency graph documents the overlap file-by-file | Repository hygiene (not code) |

## B. Content decisions (not release-blocking for the frontend set)

| ID | Question | Affects |
|---|---|---|
| Q1 | Roll-number delivery — school, portal or email? | FAQ, exam-day copy, #85 |
| Q2 | Exam start/reporting times and what-to-bring per subject? | Homepage exam-day box, FAQ (answers deliberately not invented) |
| Q3 | Absence rule on exam day? | FAQ |
| Q4 | Tie-break rule for equal scores? | FAQ, awards pages |
| Q5 | Where exactly will results appear on 12 January 2027? | `/results` (#109), #85 |
| Q6 | May OMR/free samples be published, and which files? | Resources |
| Q7 | Approved wording for privacy/terms/refund pages (currently marked "Draft — under review" in #109)? | #109 legal pages |
| Q8 | Phone purposes, support hours, WhatsApp availability? | Contact (D2/D3), #111 |
| Q9 | Leadership names/titles for About? (Convener data already exists in code for Contact.) | About (C5), #110 |
| Q10 | Official Hindi name of DHE (A15)? | Footer/brand strings |
| Q11 | Verified social profile URLs for footer + `sameAs`? | #109 footer, #116 JSON-LD (test-asserted absent until then) |
| Q12 | Publish the 2025 papers? (Card already removed in #111.) | Resources/Prepare |
| Q13 | Hall-of-Fame consent line + verified school-name spellings? | #113 (K5/K8) |
| Q14 | May any certificate/QR verification claim be published? (Removed everywhere; #85's mock verify page must not ship as a claim.) | #112, #113, #85 |
| Q15 | Is Future Tech "Innovation Recognition" a real award? (Removed in #112 pending the answer.) | #112 |
| Q16 | Do school-level winners receive books in 2026–27 ("…and books" removed from FAQ)? | #113 |
| Q17 | Subject-expert verdicts: Maths Class 9 MT05 (M6), Class 3 MT04 Q23 (M7)? | Catalog content |
| Q18 | Future Tech Book-1 ↔ class mapping statement (M8)? | #112 FT page |
| Q19 | Approved `reviewStatus` string for the catalog (M4)? | #114 catalog metadata |
| Q20 | ₹98 single-transfer allocation policy across two streams? | #107 resolutions (policy, not tooling) |
| Q21 | Class-only correction policy (proof required)? | #106 usage policy |
| Q22 | Confirm "₹49 per stream" wording for individual buyers (already published per Phase-1 instruction)? | #114 copy |

## C. Legacy-PR decisions

| ID | Question | Affects |
|---|---|---|
| D-25 | PR #84: cherry-pick its accessibility/performance work (book-file, reader, shared components) onto the integrated tree? Its Hindi/i18n components contradict the English-only rule — exclude them? | #84 |
| D-26 | PR #85: close it, or keep only the results-readiness design doc? Its `/verify/[code]` page, certificate specimens and held roll-number migration must not merge as features without Q1/Q5/Q14 | #85, #63 |
| D-27 | PR #86 (bank-statement upload + matching subsystem) vs PR #107 (read-only queue in the staff console): adopt one line. #86 needs a dedicated security review before any merge | #86, #107 |
| D-29b | PR #83 recreation: commission it as a fresh PR from the integrated tree (passages + runner UI + content-QA gates), after D-24 | #83 |

## D. Future backend/security backlog (decisions + separate approval)

| ID | Item | State |
|---|---|---|
| D-31 | IP + account rate limiting; failed-login lockout policy | Not implemented anywhere; recommended before wider staff use |
| D-32 | Email provider for self-service reset links (PR #105 works without one: staff-issued, hash-only, 30-min, single-use) | Provider choice + cost is the Owner's |
| D-33 | Payment-proof private storage + retention period | Proposal doc exists on main (`docs/LEARN-PAYMENT-PROOF-STORAGE-PROPOSAL.md`); activation needs approval |
| D-34 | Proof re-upload: single-slot supersede vs full history | Undecided |
| D-35 | Hard UTR uniqueness registry (beyond #107's read-only queue + #108's fail-safe) | Backend decision |
| D-36 | Database grants/RLS audit follow-through | Notes exist (`docs/PORTAL_POST_MIGRATION_PRIVILEGE_AUDIT.md`); no changes made |
| D-37 | Roll-number system (school-supplied today) | Tied to Q1; PR #63/#85 hold related drafts |
