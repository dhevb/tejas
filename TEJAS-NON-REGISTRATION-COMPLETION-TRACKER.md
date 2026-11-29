# TEJAS Non-Registration Completion Tracker

**Reference:** TEJAS-Cursor-Master-Prompt-v2.md (29 Nov 2026)  
**Base shipped:** [PR #80](https://github.com/dhevb/tejas/pull/80) (`fix/p0-p1-p2a-master-prompt-v2`, `bcc79db`) — OPEN, checks green  
**Updated:** 30 Nov 2026  
**Rule:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no owner D1–D9 decisions silently chosen.

## Classification legend

| Status | Meaning |
|--------|---------|
| DONE — VERIFIED | Implemented, tested, in a PR |
| IN PROGRESS | Active branch/PR |
| BLOCKED — OWNER DECISION | Waiting on D1–D9 |
| BLOCKED — REGISTRATION FREEZE | Needs frozen files/logic |
| NOT APPLICABLE | Out of scope / already N/A |

---

## P0 — Countdown

| Task | Status | Evidence |
|------|--------|----------|
| REGISTRATION_CLOSES_AT + Countdown hide ≤0 + remove aria-live | DONE — VERIFIED | PR #80 |
| Unit test ISO equality | DONE — VERIFIED | PR #80 |

## P1 — Late registration display / copy

| Task | Status | Evidence |
|------|--------|----------|
| LATE_REGISTRATION_OPEN + registrationPhase | DONE — VERIFIED | PR #80 |
| Site-wide late banner | DONE — VERIFIED | PR #80 |
| School register payment-proof copy | DONE — VERIFIED | PR #80 (text only) |
| /learn steps 5–6 access copy | DONE — VERIFIED | PR #80 |
| Wrong-account payment copy | DONE — VERIFIED | PR #80 |
| Phase-aware home/calendar/FAQ/documents | DONE — VERIFIED (partial) | PR #80; remaining copy → content/p1 or P3 |
| Server cut-off / form gate | NOT APPLICABLE | Must stay open (freeze) |

## P2a — Design bugs

| Task | Status | Evidence |
|------|--------|----------|
| button lg h-14 | DONE — VERIFIED | PR #80 |
| Navbar 5 links + More, remove search/lang toggle | DONE — VERIFIED | PR #80 |
| :lang(hi) letter-spacing | DONE — VERIFIED | PR #80 |

## P2b — Design improvements

| Task | Status | Notes |
|------|--------|-------|
| Home 11→7 sections | IN PROGRESS | design/p2b-site-improvements |
| One CTA label “Register your school” | IN PROGRESS | |
| Typography ≥12px body 16/17 | IN PROGRESS | |
| Syllabus cards / Print | IN PROGRESS | |
| /learn 5 steps presentation | IN PROGRESS | |
| Mobile bottom bar | IN PROGRESS | |
| Olympiad tabs 13→5 | IN PROGRESS | |
| Favicon 32/180; SVG logo | IN PROGRESS | TODO(owner) real SVG |
| Organiser strip / HoF podium / About story | IN PROGRESS | team names TODO(owner) |

## P3 — Content cleanup

| Task | Status | Notes |
|------|--------|-------|
| D1 exam pattern Option A/B | BLOCKED — OWNER DECISION | Prepare both; do not pick |
| D2 Maths 6–10 pattern | BLOCKED — OWNER DECISION | |
| Duration wording unify | BLOCKED — OWNER DECISION | TODO(owner) confirm 50+10 |
| Future Tech IoT rewrite | IN PROGRESS | content/p3-complete-cleanup |
| Individual registration home wording | DONE — VERIFIED | PR #80 |
| Syllabus mock-test practise line | IN PROGRESS | |
| FAQ awards remove “and books” | DONE — VERIFIED | PR #80 |
| Outdated / negative / printed-book public copy | IN PROGRESS | fee/DB columns untouched |
| Coming-soon olympiad cards + redirects | DONE — VERIFIED (partial) | PR #80 redirects; pages may remain |
| Hall of Fame empty categories | IN PROGRESS | |
| CertificatePreview remove | IN PROGRESS | |
| Contact form remove | DONE — VERIFIED | PR #80 |
| /beta → /contact | DONE — VERIFIED | PR #80 |
| D4 Hindi org name; D5 English Connection | BLOCKED — OWNER DECISION | |
| HoF school name / medal claims | BLOCKED — OWNER DECISION | neutral wording + TODO |

## P4a — SEO critical

| Task | Status | Evidence |
|------|--------|----------|
| Syllabus createMetadata | DONE — VERIFIED | PR #80 |
| Sitemap fixed dates; no /beta | DONE — VERIFIED | PR #80 |
| Remove ?lang=hi hreflang | DONE — VERIFIED | PR #80 |
| not-found / learn/login robots | DONE — VERIFIED | PR #80 |
| robots AI bots + Bytespider | DONE — VERIFIED | PR #80 |
| D6 disallow GPTBot/ClaudeBot | BLOCKED — OWNER DECISION | currently allow |

## P4b — Search readiness

| Task | Status | Notes |
|------|--------|-------|
| Titles/H1 keyword-first | IN PROGRESS | seo/p4b-search-readiness |
| JSON-LD Organization/Event/Product | IN PROGRESS | foundingDate/sameAs TODO(owner) |
| Internal links Olympiad↔Syllabus↔E-book | IN PROGRESS | |
| /llms.txt + /llms-full.txt | IN PROGRESS | |
| /about/tejas-olympiad glance | IN PROGRESS | duration gated by D1 |
| /results placeholder | DONE — VERIFIED | PR #80 |
| IndexNow script | BLOCKED — OWNER DECISION | D9 |

## P4c — OG images / utm

| Task | Status | Notes |
|------|--------|-------|
| Per-page OG images | IN PROGRESS | with P4b or P5 |
| utm guidance in README | IN PROGRESS | |

## P5 — A11y + performance

| Task | Status | Notes |
|------|--------|-------|
| lang=hi central LocalizedText | IN PROGRESS | accessibility/p5-performance |
| Descriptive link text | IN PROGRESS | |
| Heading order; syllabus no nested main | IN PROGRESS | |
| E-book Range + Cache-Control + progress | IN PROGRESS | not frozen |
| compress-ebooks.sh (no replace) | IN PROGRESS | TODO(owner) approve files |
| Home next/image | IN PROGRESS | |

## P6 — Mock-test quality

| Task | Status | Notes |
|------|--------|-------|
| Extract RC passages from DOCX → catalog | IN PROGRESS | content/p6-mock-test-quality |
| Render passage in test UI | IN PROGRESS | submit API frozen |
| Q23–25 score exclusion | BLOCKED — REGISTRATION FREEZE | touches submit API → after 1 Dec / P9 |
| explanationAvailable false EN/Maths | IN PROGRESS | |
| Maths 4/0 → 4/20 + QA | IN PROGRESS | |
| Content-QA 4 options / keys / passages | IN PROGRESS | |
| reviewStatus approval | BLOCKED — OWNER DECISION | |
| Sample paper PDFs | BLOCKED — OWNER DECISION | needs owner files |

## P7 — Security / privacy

| Task | Status | Evidence |
|------|--------|----------|
| CSP Report-Only | DONE — VERIFIED | PR #80 |
| Dependabot | DONE — VERIFIED | PR #80 |
| Policy drafts privacy/terms/refund | DONE — VERIFIED | PR #80 |
| Analytics no PII | DONE — VERIFIED | PR #80 (review) |
| Bank reconciliation read-only | IN PROGRESS | security/p7-privacy-reconciliation |
| Staff session fail-closed | BLOCKED — REGISTRATION FREEZE | P9 / staff.ts |

## P8 — Results readiness (safe)

| Task | Status | Notes |
|------|--------|-------|
| /results UI placeholder | DONE — VERIFIED | PR #80 |
| Results lookup UI design (no real data) | IN PROGRESS | feat/p8-results-readiness |
| Certificate template design | IN PROGRESS | |
| /verify/[code] design | IN PROGRESS | |
| Additive migration files (design only) | IN PROGRESS | stop before apply |
| D7 tie rule / lookup / marks / signatories | BLOCKED — OWNER DECISION | |
| Production data / OMR upload | BLOCKED — OWNER DECISION | + no Prod SQL |

## P9 — Registration-affecting

| Task | Status | Notes |
|------|--------|-------|
| All P9 items | BLOCKED — REGISTRATION FREEZE | Until 2 Dec + owner “start P9” |

## P10 — Next session

| Task | Status | Notes |
|------|--------|-------|
| Paid content out of git, Hindi /hi, gateway, etc. | NOT APPLICABLE | After results / later session |

---

## PR index

| Phase | Branch | PR | SHA |
|-------|--------|----|-----|
| P0–P2a + partial P1/P3/P4a/P7 | fix/p0-p1-p2a-master-prompt-v2 | [#80](https://github.com/dhevb/tejas/pull/80) | bcc79db |
| P2b | design/p2b-site-improvements | TBD | |
| P3 | content/p3-complete-cleanup | TBD | |
| P4b | seo/p4b-search-readiness | TBD | |
| P5 | accessibility/p5-performance | TBD | |
| P6 | content/p6-mock-test-quality | TBD | |
| P7 recon | security/p7-privacy-reconciliation | TBD | |
| P8 | feat/p8-results-readiness | TBD | |
