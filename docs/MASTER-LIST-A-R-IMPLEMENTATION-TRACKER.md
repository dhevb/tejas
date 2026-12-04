# TEJAS — Master List A–R Implementation Tracker

Phase 1 (3 December 2026): frontend, content, SEO and student-experience work from
"TEJAS — Master List: Design, Content & Frontend fixes (no backend)" (539-paragraph
source document, sections A–R, 117 numbered items).

**Rule for this phase: Preview only. No PR from this phase may be merged, and
Production must not change.** Every PR below is OPEN and carries the note
"Preview only — do not merge or deploy to Production".

## Baseline (verified 3 Dec 2026, re-verified at the end of the phase)

| Fact | Value |
|---|---|
| `origin/main` | `eb7e7bbe13d04760b14c1fcc6778481f58fa6027` (`eb7e7bb`) — unchanged all phase |
| Production deployment | `dpl_CGXqgC9KJobHeK4ea32sWRnNFch6`, Ready |
| Production alias | `tejas.dhe.org.in` → that deployment (unchanged) |
| `vercel.json` main-branch safety gate | `git.deploymentEnabled.main = false` — unchanged |
| Pre-existing open PRs | #104–#108 left open, unmerged, history untouched |
| Published learning content | 18 e-books, 90 mock tests — untouched on Production |

## PR index (all base `eb7e7bb`, all OPEN)

Preview URL pattern for every branch: `https://tejas-git-<branch>-dhe-projects.vercel.app/`
(all return HTTP 302 to Vercel SSO, which confirms a READY preview deployment;
authenticated visual QA inside Preview is therefore not possible — see Limitations).

| PR | Group | Branch | Head | GitHub checks | Preview |
|---|---|---|---|---|---|
| [#109](https://github.com/dhevb/tejas/pull/109) | G1 · A (+A13, O4) | `masterlist/g1-navigation-layout` | `ba4dc43` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#110](https://github.com/dhevb/tejas/pull/110) | G2 · B, C | `masterlist/g2-home-about` | `44d7967` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#111](https://github.com/dhevb/tejas/pull/111) | G3 · D, E, F (+O5) | `masterlist/g3-contact-resources-prepare` | `a49b2fd` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#112](https://github.com/dhevb/tejas/pull/112) | G4 · G, H, I | `masterlist/g4-olympiads-syllabus` | `0672778` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#113](https://github.com/dhevb/tejas/pull/113) | G5 · J, K | `masterlist/g5-faq-halloffame` | `35e1664` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#114](https://github.com/dhevb/tejas/pull/114) | G6 · L, M | `masterlist/g6-student-portal` | `b5fe816` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#115](https://github.com/dhevb/tejas/pull/115) | G7 · N | `masterlist/g7-review-dashboard` | `ba13691` | 4 pass, 2 skipped | 302 SSO ✓ |
| [#116](https://github.com/dhevb/tejas/pull/116) | G8 · O | `masterlist/g8-seo` | `44b43fb` | 4 pass, 2 skipped (Vercel check pending at last look) | 302 SSO ✓ |

Test evidence per PR (full suite on each branch, plus new focused tests):
#109: 272/272 (`g1-navigation.test.ts`, 9 tests) · #110: 267/267
(`g2-home-about.test.ts`, 4) · #111: 268/268 (`g3-contact-resources.test.ts`, 5) ·
#112: 271/271 (`g4-olympiads.test.ts`, 8) · #113: 267/267 (`g5-faq-hof.test.ts`, 4) ·
#114: 271/271 (`g6-portal.test.ts`, 8) · #115: 268/268 (`g7-review.test.ts`, 5) ·
#116: 269/269 (`g8-seo.test.ts`, 6). TypeScript clean, lint clean (one
pre-existing warning), production build succeeds, and a local built-server smoke
was run on every branch. Base suite on `eb7e7bb` is 263 tests; counts above
include each branch's own additions.

Status key: **Done** = implemented in the PR shown · **Dep** = implemented in a
dependency PR (do not duplicate) · **Owner** = blocked on an Owner decision (Q
register below) · **Already** = verified already complete on `main` ·
**Not done** = not implemented, reason stated.

## A — Navigation, footer, shared UI (PR #109)

| Item | Requirement (short) | Status before | Final status |
|---|---|---|---|
| A1 | Registration state decided on the server, fail closed, no polling hook | Hard-coded client `useState(true)` + polling | **Done** — `app/layout.tsx` computes `isOlympiadRegistrationOpen()`; hook deleted; built HTML has no "Register Now" |
| A2 | Nav "School Registration" → "Schools" info page | Top-level item pointed at closed form | **Done** — `/schools` info page added; registration form reachable from footer |
| A3 | Visible "Login" text | Icon-only | **Done** |
| A4 | Mobile accordion menu incl. mega-menu children; remove duplicate Syllabus button | Flat mobile menu | **Done** |
| A5 | Esc/outside-click/scroll-lock/`aria-controls`/focus management | Missing | **Done** in `TejasNavbar` + `MegaMenu` |
| A6 | Remove non-functional SearchBox | Placeholder search UI | **Done** (component deleted) |
| A7 | Mock Tests nav → `/learn` | Wrong target | **Done** (`config/navigation.ts`) |
| A8 | Remove "Not part of 2026–27" mega-menu subjects | Listed inactive subjects | **Done** |
| A9 | Footer links rebuilt once each; exam dates, results, syllabus, individual, legal | Duplicated/wrong links | **Done** |
| A10 | Footer blurb + default SEO description = official text | Outdated tagline text | **Done** |
| A11 | Footer address label "Office:" | — | **Done (G3)** — contact page shows `Office: {address}`; footer label follows the same wording |
| A12 | Social URLs in footer + `sameAs` | Not present | **Owner** — no verified social profiles exist (Q) |
| A13 | `/privacy`, `/terms`, `/refund-policy` draft pages | Missing (404) | **Done** — adapted from PR #80 drafts, marked "Draft — under review", no placeholder TODOs shown; legal wording itself remains **Owner** (Q) |
| A14 | Button height `h-13` → `h-14` | `h-13` | **Done** |
| A15 | Official Hindi name of DHE | — | **Owner** (Q); not rendered publicly |
| A16 | Remove `hi` alternate from SEO config | Present | **Done** |
| A17 | Remove printed-book mentions from current-cycle copy | Present in several pages | **Done** (cycle copy, registration pages, home, resources); historical 2025 records keep theirs |

## B — Homepage (PR #110)

| Item | Final status |
|---|---|
| B1 Learning section links only published material; mock card → `/learn` | **Done** |
| B2 Exam-day information box (verified facts only) | **Done** — `/#exam-day`: dates, 60 min (OMR 10 + answering 50), own school, contact, pending-proof guidance. No invented times/roll numbers/materials |
| B3 Step 1 closed-registration text | **Done** |
| B4 CTA → `/#exam-day` | **Done** |
| B5 Printed-book lines removed | **Done** |
| B6 "Does not promise a rank…" sentence removed | **Done** |
| B7 Acronym "for" sentence removed from FAQ answer | **Done (G5, J7)** |
| B8 `force-dynamic` → `revalidate = 300` | **Done** |
| B9 Event JSON-LD ×3 on home | **Done** — shared `olympiadEventJsonLd` helper |
| B10 Official homepage title/meta | **Done** |

## C — About page (PR #110)

| Item | Final status |
|---|---|
| C1 Hero + 2025 history (13–16 Oct 2025, 10,040 students, 25 schools) | **Done** — verified `pastEnglishOlympiad2025` figures; no "~140 schools" |
| C2 Pillar → "Offline OMR exams at your school" | **Done** |
| C3 Cycle-facts pillar/subtitle | **Done** |
| C4 Schools pillar + "Exam dates" CTA | **Done** |
| C5 Leadership names | **Owner** (Q). Note: convener data (Sonu Agnihotri Sharma) already exists in `content/current-cycle.ts` and is shown on Contact; naming leadership on About needs Owner confirmation |
| C6 Printed-book line removed | **Done** |
| C7 "E-book access is ₹49 per stream (subject)" note | **Done** |
| C8 Meta + AboutPage JSON-LD (no founder) | **Done** |

## D — Contact page (PR #111)

| Item | Final status |
|---|---|
| D1 Remove disabled contact form; verified channels with prefilled mailto subjects | **Done** |
| D2 Phone presentation | **Done (partial by design)** — phones shown without invented purpose labels; convener shown separately; purposes/hours are **Owner** (Q, with D3) |
| D3 Office hours / response time / WhatsApp | **Owner** (Q) — nothing invented or published |
| D4 Address + map link | **Done** — Google Maps search link derived from the verified address string; no invented destination |
| D5 Hero + meta (email + both phones) | **Done** |
| D6 Heading hierarchy h2, styled phone links, ContactPage JSON-LD | **Done** |

## E — Resources (PR #111)

| Item | Final status |
|---|---|
| E1 Mock-test card "All subjects" → `/learn` | **Done** |
| E2 Three e-book cards added | **Done** |
| E3 Syllabus PDF links (verified files 71/68/64 KB) | **Done** |
| E4 Direct document links (brochure 484 KB, invitation 585 KB, 2025 report 1177 KB) | **Done** |
| E5 School card → `/schools` | **Done** |
| E6 Hero + meta copy | **Done** |
| E7 Delete `public/syllabus/raw-pdf/*` + public `.docx` sources | **Done** |
| E8 Category ordering incl. `exam-week`/`syllabus` | **Done** |

## F — Preparation hub (PR #111)

| Item | Final status |
|---|---|
| F1 `/prepare` rebuilt (pattern as total marks + duration only, last-7-days plan, "18 e-books · 90 mock tests") | **Done** |
| F2 `/prepare/mock-tests` → "How mock tests work" (25 questions · 30 min · one attempt — verified against all 90 catalog tests) | **Done** |
| F3 `/prepare/ebook` deleted + 308 → `/learn`, removed from sitemap | **Done** |
| F4 2025-papers card | **Owner** decision taken the safe way: card removed from the prepare hub; publishing 2025 papers remains **Owner** (Q) |

## G — Olympiad listings (PR #112)

| Item | Final status |
|---|---|
| G1 Listing title | **Done** |
| G2 Coming-soon grid → one line | **Done** |
| G3 308 redirects for science/hindi/sanskrit/gk/ai/coding/innovation; out of sitemap | **Done** |
| G4 Card facts line (verified dates/classes/fees) | **Done** |
| G5 CTA "Syllabus", `revalidate = 300`, ItemList JSON-LD | **Done** |

## H — Mathematics, English, Future Tech pages (PR #112)

| Item | Final status |
|---|---|
| H1 Hero derives live registration state; closed state shows exam date · 60 min · own school; per-subject exam-day data | **Done** |
| H2 Closed-state CTAs → Syllabus / E-book | **Done** |
| H3 Calendar status derived from dates; Registration-closed and Results rows added | **Done** |
| H4 Awards headings/claims without verified basis (incl. QR wording) | **Done** — QR text removed; headings corrected to verified wording |
| H5 Certificate "layout preview" replaced by verified facts card | **Done** |
| H6 Hand-written subject meta titles/descriptions (no mid-word `slice(0,120)`) | **Done** |
| H7 Fees on subject pages (₹150 registration, ₹49 e-book + mocks) | **Done** via verified facts lines |
| H8 Event JSON-LD added; Course kept for active subjects only | **Done** |
| H-M1 Maths eligibility "Classes 3–10, separate paper per class" | **Done** |
| H-M2 Maths last-7-days roadmap + e-book entry | **Done** |
| H-M3 Maths "Class Toppers (all participating schools)"; sample hints relabelled ("Classes 7–8 — Algebra", "Classes 5–6 — Percentages") | **Done** |
| H-E1..E5 English: 8 e-book entries (Classes 3–10), skills incl. "Usage and error spotting", stale admit-card line replaced, awards "each class", unapproved Felicitation/QR/insights items removed | **Done** |
| H-T1..T3 Future Tech: content around verified Book 1 (IoT + Arduino, Classes 6–8) and Book 2 (ESP32 + Raspberry Pi, Classes 9–10); 3 real sample questions copied verbatim from `catalog.json` without answers; "Innovation Recognition" removed; FAQ corrected; OMR hero line | **Done** |
| Subject-expert content changes beyond the above | **Owner** (Q) — nothing published without evidence |

## I — Syllabus (PR #112)

| Item | Final status |
|---|---|
| I1 Syllabus pages use `createMetadata` (index title "TEJAS Olympiad Syllabus 2026–27 — Class-wise, All Subjects") | **Done** |
| I2 Syllabus routes in sitemap | **Done** |
| I3 Sitemap `lastModified` fixed content date (2026-12-03 IST) instead of `new Date()` per request | **Done** |
| I4 BreadcrumbList JSON-LD + e-book links; public source-file footer removed | **Done** |

## J — FAQ (PR #113)

| Item | Final status |
|---|---|
| J1 Answers always rendered in HTML (CSS-hidden when closed), stable anchors, `aria-controls` | **Done** |
| J2 Category navigation (General, Olympiads, Registration, Exams, Preparation, Portal, Awards, Results, Future) | **Done** |
| J3 Schools answer: PAN/printed/form instructions removed | **Done** |
| J4 Exam-format answer (`#exam-day` anchor; total marks + duration only) | **Done** |
| J5 Examination-levels answer leads with 2026–27 | **Done** |
| J6 Free-resources answer corrected | **Done** |
| J7 "…and books" + acronym sentence removed | **Done** |
| J8 New questions | **Done for answerable ones only** (exam venue, e-book opens usually within 1 hour, ₹49 per stream, mock attempts/page-close, forgot password → email support, no e-book download, results 12 Jan 2027). Tie-break, absence, admit-card/roll-number and ball-pen questions were **not** invented — a test guards their absence; they sit in Q |

## K — Hall of Fame (PR #113)

| Item | Final status |
|---|---|
| K1 School name hidden for `school` category — bug fixed; "School 1st" ordinal badge | **Done** |
| K2 Certificate preview with a real child's name removed from the page (the legitimate winner entry remains) | **Done** |
| K3 Label → "Overall Toppers — 1st DHE English Olympiad 2025 (25 schools)" | **Done** |
| K4 Empty upcoming categories removed; "TEJAS 2026–27 winners will be added after results on 12 January 2027." | **Done** |
| K5 Consent/correction note for minors' names | **Owner** (Q) — wording not invented |
| K6 Levels A–E explained | **Done** |
| K7 School filter added (grouped by school → Level A–E → rank) | **Done** |
| K8 School-name spellings | **Owner** (Q) — needs school confirmation evidence |

## L — Student portal (PR #114)

| Item | Final status |
|---|---|
| L1 Step 5 "enter the UTR and upload the payment screenshot" + portal-rules box | **Done** |
| L2 "Pay ₹49 for each subject separately — one transfer and one UTR per subject." | **Done** |
| L3 Payment-form screenshot/OCR copy | **Dep — PR #108** (incl. its dashboard OCR line; a guard test in #114 prevents duplication) |
| L4 Readable test names + status reasons ("Time ran out — ask support for a retake" / "Open" / "Completed") | **Done** |
| L5 Runner: visible countdown, localStorage answer saving (client-only), auto-submit at zero, no forced answers, unanswered-count confirmation, warning banner | **Done** — server stays authoritative for scoring/expiry |
| L6 English passages in test UI | **Dep — PR #83** (data, with M1) |
| L7 Result page: "Correct answer: X"; placeholder never shown as explanation | **Done** (with M2 data) |
| L8 Login subtitle, one-device notice, forgot-password email guidance, Show/Hide password, `robots: { index: false, follow: true }` | **Done**. Self-service reset links remain **Dep — PR #105** |
| L9 Register-page "already have an account" note | **Already** — verified on `main` (`app/learn/register/page.tsx`) |

## M — E-books and mock tests (PR #114)

| Item | Final status |
|---|---|
| M1 English reading passages (40/40 tests currently have none) | **Dep — PR #83**; not duplicated here |
| M2 Placeholder explanations (2,000 × "See the official answer key booklet.") no longer marked available — question + test flags flipped for English/Maths; Future Tech genuine explanations kept | **Done (data)** — 80 tests, 2,000 questions; 18 books / 90 tests / 25 questions each re-verified. Two synthetic staff tests that published a Maths test moved to a Future Tech fixture (publishing now honestly requires real explanations); named explicitly in PR #114 |
| M3 Future Tech `sourceFilename`/`sourceSha256` = real source DOCX + computed SHA-256; obsolete DOCX copies deleted | **Done** |
| M4 Approved `reviewStatus` string | **Owner** (Q) — catalog still carries `checked_awaiting_organisational_approval` ×90 |
| M5 Unused `VB_IOT_GUIDE_V06_*.pdf` sources deleted | **Done** (verified unreferenced) |
| M6 Maths Class 9 MT05 review | **Owner** (Q) |
| M7 Maths Class 3 MT04 Q23 review | **Owner** (Q) |
| M8 Future Tech Book-1 mapping decision | **Owner** (Q) |

## N — Owner registration review dashboard (PR #115)

| Item | Final status |
|---|---|
| N1 Confirmed-only headline "Confirmed unique students" + "OMR sheets (student × stream)", computed client-side from confirmed rows; old figure labelled "(all statuses)" | **Done** |
| N2 Rejected card shows counts only; rejected/refund amounts never counted as received | **Done** |
| N3 Confirmation dialog (school, amounts, UTR) before Verify/Reject/Refund | **Done** |
| N4 "Back to pending" (`awaiting_payment`) with mandatory reason note | **Done** |
| N5 Reference pattern accepts any 4-digit year | **Done** |
| N6 Neutral owner-login wording; public "Owner review" link removed | **Done** |

Preserved in N: stored fee fields, masked PAN, Owner-only access, audit history,
complete Excel export. No real record was changed.

## O — SEO and structured data (PR #116, plus G1/G3/G4)

| Item | Final status |
|---|---|
| O1 Organization JSON-LD: logo, address, contactPoint | **Done (#116)**; `sameAs` + `founder` **Owner** (Q) — test-asserted absent |
| O2 Product JSON-LD on `/learn`; Event JSON-LD home + subject pages | **Done** (#116; Events in #110/#112) |
| O3 `/llms.txt` + `/llms-full.txt` from verified facts + FAQ | **Done (#116)**. Note overlap: legacy PR #81 also adds llms files from a stale base — at release, keep one implementation (this one is generated from current verified data) |
| O4 `/results` indexable placeholder page (12 January 2027) | **Done (#109)** |
| O5 `/beta` deleted, 308 → `/contact`, out of sitemap | **Done (#111, mirrored in #112 sitemap)** |
| O6 `noindex` on `/rankings` + `/scholarships` | **Done (#116)** |
| O7 `app/favicon.ico` (32×32) + `app/apple-icon.png` (180×180) from official logo | **Done (#116)**; legacy PR #82 also touched icons/home — release conflict expected, keep current-cycle versions |
| O8 Descriptive link text ("Explore English/Mathematics/Future Tech") | **Done (#116)** |
| O9 Stale `/olympiads/english` old-build claim | **Not reproducible on current `main`** — the live route serves the current build (verified in Phase P probes); the stale build described in the source document no longer exists. No code change needed |

## P — Production operational checks (no PR; read-only, performed 3 Dec 2026)

- Production routes `/`, `/learn/login`, `/olympiads`, `/contact`,
  `/olympiads/english`, `/faq`, `/sitemap.xml` all return 200.
- Syllabus PDF Range request returns `206` with exactly the requested bytes.
- Auth boundaries unchanged by this phase (no backend, session, payment or
  entitlement code touched anywhere).
- Production deployment ID, alias, `origin/main` and the `vercel.json` gate
  re-verified identical before and after the phase.
- Desktop/mobile visual QA: **limited** — Vercel Preview SSO (302) blocks
  anonymous browsing, so per-branch evidence is the local production build
  served and checked page-by-page (HTML string/structure checks), plus unit and
  integration tests. Authenticated Preview screenshots were **not** possible and
  are **not** claimed.

## Q — Owner decision register (not implemented anywhere)

Each item: what is needed from the Owner. Until answered, the site keeps its
current safe wording and publishes nothing new.

1. **Roll-number delivery** — how do students receive roll numbers (school, portal, email)?
2. **Exam start/reporting time and what-to-bring** — official times and allowed items per subject.
3. **Absence rule** — what happens if a student is absent on exam day?
4. **Tie-break rule** — how are equal scores ranked?
5. **Results publication venue** — where exactly on 12 January 2027 (site page, schools, portal)?
6. **OMR sample / free sample publication** — may samples be published, and which files?
7. **Retention and refund policy wording** — approved text for the draft `/privacy`, `/terms`, `/refund-policy` pages (PR #109) before the "Draft — under review" note can be removed.
8. **Phone purposes, hours, WhatsApp** — which number is for what, support hours, WhatsApp availability (D2/D3).
9. **Leadership naming on About (C5)** — names/titles to publish, if any (convener data already exists in code for Contact).
10. **Official Hindi name of DHE (A15)** — exact string; until then it is not rendered.
11. **Social profile URLs (A12/O1 `sameAs`)** — verified official profile links.
12. **2025 paper publication (F4)** — approve or keep unpublished (card already removed).
13. **Hall of Fame consent line (K5) and school-name spellings (K8)** — approved consent wording and verified spellings.
14. **Certificate/QR claims** — may any QR-verification wording be used? (Removed everywhere in this phase; re-add only with a working verification system.)
15. **Future Tech "Innovation Recognition"** — real award or remove permanently? (Removed in #112 pending the answer.)
16. **Awards wording "…and books"** — do school-level winners receive books in 2026–27? (Removed from FAQ in #113 pending the answer.)
17. **Subject reviews M6/M7** — expert verdicts for Maths Class 9 MT05 and Class 3 MT04 Q23.
18. **Future Tech Book-1 mapping (M8)** — confirm book↔class mapping statement for the FT page.
19. **Approved `reviewStatus` string (M4)** — the exact published status text for the catalog.
20. **₹98 allocation policy** — when one ₹98 transfer covers two streams, how is it allocated? (Reconciliation tooling is PR #107; policy is the Owner's.)
21. **Class-only correction policy** — may staff correct class without stream change, and under what proof?
22. **"Per stream" fee confirmation for individuals** — already asserted in the Phase-1 instruction; kept as the published wording.

## R — Security/backend backlog (inspected, deliberately NOT implemented)

Per the Master List, R items stay out of frontend PRs. Existing state on `main`:

- **Payment-proof storage** — proposal exists at `docs/LEARN-PAYMENT-PROOF-STORAGE-PROPOSAL.md`; activation (private bucket, retention) needs Owner approval.
- **Rate limiting** — login/registration endpoints need IP + account-level limits; not added.
- **Failed-login lockout** — no persistent counter/lockout policy approved yet.
- **Email provider for reset links** — none configured; PR #105 implements staff-issued, hash-only, 30-minute single-use reset tokens without an email provider. Provider choice is the Owner's.
- **Proof re-upload / historical retention** — single-slot supersede vs history retention undecided.
- **UTR reuse prevention** — reconciliation queue exists in PR #107; a hard UTR registry is a backend decision.
- **Database grants/RLS** — audit notes exist at `docs/PORTAL_POST_MIGRATION_PRIVILEGE_AUDIT.md`; no grant changes made.
- **Roll numbers** — currently school-supplied by design; any delivery system is a backend decision (see Q1).

No storage, email, retention, lockout or database change was activated in this phase.

## Dependencies and expected release-time conflicts (for the Owner's release PRs)

- PRs #104–#108 stay independent; G6 deliberately avoids #108's dashboard copy
  (guard-tested) and #105's reset flow; passages stay with PR #83.
- Legacy PRs #80–#87 (stale November bases) overlap this phase: #80 (legal page
  text — reused, updated), #81 (llms/SEO), #82 (home/icons), #83 (passages).
  Treat them as superseded where this phase covers the same ground; close or
  rebase them only under Owner instruction.
- Cross-branch additive conflicts expected at release in `package.json` (test
  list), `app/sitemap.ts`, `next.config.ts`, and the two updated legacy copy
  guards (`lib/registration/registration.test.ts`,
  `lib/portal/access-rules.test.ts`, `content/current-cycle.test.ts`).
  Identical shared helpers (e.g. `olympiadEventJsonLd`, the F3/O5 redirects) were
  duplicated verbatim across branches to keep each merge result identical.

## Limitations

- Preview deployments sit behind Vercel SSO: no anonymous or authenticated
  browser screenshots of Preview were possible. Visual evidence is from local
  production builds of each branch, checked page by page.
- The Master List's per-PR screenshot requirement (375/768/1366/1920 px) could
  not be met under SSO and is explicitly **not** claimed as done.
- Nothing in this phase was merged. Production is byte-identical to the
  baseline above.
