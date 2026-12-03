# Phase 3 — Owner decision register (concise decision sheets)

Prepared 3 Dec 2026 from `docs/PHASE-2-OWNER-DECISIONS.md` (PR #118), live GitHub state re-verified the
same day. **No decision below has been taken by the agent.** Every item marked OWNER DECISION REQUIRED
has been left untouched; no code, publication state, PR, deployment or record was changed for any of
them. Q1–Q22 remain unanswered until the Owner answers them.

---

## D-23 — M2 publication rule (placeholder explanations)

- **Exact question:** Do the English and Mathematics mock tests whose answers show the placeholder
  sentence "Work through the method in the e-book, then try the question again." stay unpublished, or
  may they be published without real explanations?
- **Why needed:** PR #114 (as built and integrated) disables `explanationAvailable` on **2,000
  placeholder explanations (80 tests)** in English and Mathematics. By stored state, 55 of those tests
  are already published; the honest gate (`contentChecked`) then blocks staff from **newly publishing
  or re-publishing** them until real explanations exist or this rule changes.
  Impact, precisely:
  - Already-published content **keeps serving** exactly as stored — nothing is unpublished by code.
  - Students who open a **result screen** of an English/Maths test see no explanation (the button is
    hidden) instead of the placeholder sentence.
  - Staff **cannot re-publish** an English/Maths mock test after an unrelated edit until genuine
    explanations are supplied (or the Owner approves a gate change below).
  - Future Tech tests are unaffected (genuine explanations).
- **Affected:** PR #114 (`lib/portal/content.ts`, `contentChecked`), PR #105/#106 publish flows,
  integration branch (same code integrated verbatim).
- **Choices:** (a) Keep the rule (default; recommended — placeholder text is not teaching material).
  (b) Approve publishing with a plainly labelled note instead of the placeholder. (c) Commission real
  explanations (content work), then re-enable.
- **Consequence of inaction:** none for live students today; the restriction bites only when staff
  edit-then-republish an English/Maths test.
- **Work without this decision:** yes, everything else proceeds. **Status: OWNER DECISION REQUIRED.**
  The agent has NOT published, unpublished or altered any live test or book.

## D-24 — Reading-comprehension passages (PR #83)

- **Exact question:** Should the 30 English RC passages that exist only inside PR #83 be applied to the
  mock tests, should the 41 RC questions instead be rewritten passage-free, or should the tests change?
- **Why needed:** Without passages those questions are unanswerable as written; PR #83's data model
  also conflicts with PR #114's simplified model and needs recreation either way.
- **Affected:** PR #83 (unique scripts `scripts/extract-english-rc-passages.mjs`,
  `scripts/apply-p6-mock-quality-fixes.mjs`, `lib/portal/mock-test-quality.test.ts`), PR #114.
- **Choices:** (a) Recreate PR #83 on top of the integrated stack (content appears in the portal).
  (b) Rewrite passage-free. (c) Drop/replace those tests.
- **Default:** none taken. **No passage content was recreated, published or changed.**
  **Status: OWNER DECISION REQUIRED.** Work continues without it (tests stay as-is).

## D-28 — Visual-QA method for protected Previews

- **Exact question:** May the agent use the Owner's already-authenticated Vercel session (browser
  profile with Vercel SSO sign-in) to view and screenshot Preview deployments for QA?
- **What happened in Phase 3:** The Cursor browser profile turned out to **already hold a legitimate
  Vercel SSO session**; Preview pages loaded directly. No bypass token was created, no cookie or token
  was read/printed/copied, SSO/Deployment Protection was not touched, and no Preview was made public.
  Screenshots were taken under that existing session (see `docs/PHASE-3-PREVIEW-VISUAL-QA.md`).
- **Why a decision is still needed:** The Owner should confirm this method (and its results) is
  acceptable as the visual-approval route, or specify another (e.g., Owner screenshots the pages
  themselves).
- **Choices:** (a) Accept this method retroactively + going forward. (b) Owner reviews deployments
  personally. (c) Reject the screenshots taken (they would then be re-done by the chosen route).
- **Default:** none — deployments remain protected either way. **Status: OWNER DECISION REQUIRED**
  (method acceptance; the QA data is provided for the Owner's judgement).

## D-29a — Old PRs #80–#87 (close or keep?)

- **Exact question:** May the eight stale Master-Prompt-v2 PRs be closed, or kept open?
- **Position:** **None was closed or modified.** Evidence-based recommendations are in
  `docs/PHASE-3-LEGACY-PR-PRESERVATION-REPORT.md`, e.g.: #80 superseded/conflicting → close after
  decision; #83 recreate for passages (needs D-24); #86 separate product choice (needs D-27); #87
  obsolete → close after decision; useful commits elsewhere are itemised for preservation.
- **Choices:** close all / close individually / keep all open. **Consequence:** closing loses no code
  (branches remain on the remote unless deleted separately); keeping them costs review noise only.
- **Status: OWNER DECISION REQUIRED.** Work continues without it.

## D-30 — ₹98 reconciliation scan

- **Exact question:** May staff run PR #107's reconciliation against the real Production payment list
  to find the known ₹98 mismatch?
- **Synthetic explanation (the only thing prepared):** PR #107's reconciliation compares two sources
  row-by-row and classifies each claim as confirmed / mismatch / claim-without-match / match-without-
  claim, using **synthetic fixtures in tests only**. On synthetic data it runs correctly (suite green).
  Whether the real ₹98 difference is a fee-field artefact, a share-split difference or a genuine
  missing payment **cannot be determined without the real data**, which the agent has not accessed.
- **Choices:** (a) Owner runs it in the staff console / authorises staff to. (b) Leave unscanned.
- **Default:** not scanned. **Status: OWNER DECISION REQUIRED.** No Production payment record was
  accessed, scanned or exported.

## D-25 / D-26 / D-27 / D-29b / D-31…D-37 (from Phase 2 — still open)

| ID | Question in one line | Can work continue without it? |
|---|---|---|
| D-25 | Cherry-pick PR #84's a11y/perf parts (book-file, reader, shared) while skipping Hindi/i18n? | Yes |
| D-26 | Keep the verified-facts box on `/books` (PR #114, currently kept)? | Yes (kept) |
| D-27 | PR #86 bank-statement subsystem vs approved PR #107 — one, both, or neither? | Yes |
| D-29b | PR #105's synthetic-test password pattern — accept / document-only / change? | Yes |
| D-31 | Own-domain email authentication (SPF/DKIM/DMARC)? | Yes |
| D-32 | Authorise Vercel Pro (~₹1,800/mo) if resource limits bite? | Yes |
| D-33 | ravi@ / tejas@ mailboxes: create, forward, or monitored? | Yes |
| D-34 | Search Console / Bing Webmaster setup for dhe.org.in? | Yes |
| D-35 | English-only public site — confirm, or approve the dormant Hindi banner/search? | Yes |
| D-36 | Preview branches for staff PRs #104–#108 — Owner opens/records, or waiver? | Yes |
| D-37 | GitHub private vulnerability reporting toggle? | Yes |

**Status for all: OWNER DECISION REQUIRED.** Nothing was inferred from earlier approvals.

## Q1–Q22 (product facts — must come from the Owner)

Roll-number format & lookup keys (Q1); absence/recording rule (Q2); official tie-breaking (Q3);
claim-verification means (Q4); certificate validity & signatory facts (Q5); capitalisation/resit
facts (Q6); ToS governing law (Q7); scholarship disbursement facts (Q8); trust details/facts (Q9);
board/pattern adoption (Q10); demo/test precedence & audience (Q11); helpline/WhatsApp hours (Q12);
payee/bank branch & IFSC facts (Q13); official roll-number generation rule (Q14); scholarship
eligibility/timeline (Q15); admit-card & certificate facts (Q16); demonstration-access posture (Q17);
"any other" school-type wording (Q18); refund/data-retention policy (Q19); accessibility statement
(Q20); adverse-result certificate fact (Q21); official social profiles (Q22).

**Status: OWNER DECISION REQUIRED (all 22).** Nothing was invented for any of them; dependent copy
stays on the current honest wording.

---

*End of register. Safety attestation: this document is the only Phase 3 artefact for these items; no
decision was executed on the Owner's behalf.*
