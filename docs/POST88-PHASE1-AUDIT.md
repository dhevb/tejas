# Post-PR #88 Phase 1 — Read-only integration audit

**Recorded before any branch changes.**  
**Main:** `246b81431807b207e3adc7adb8311ad7c818cd3d` — Merge pull request #88 from `dhevb/content/owner-approved-improvements`  
**Production:** Vercel automatic deploy READY (do not re-deploy).  
**Freeze:** Registration/payment/auth/schema logic frozen through **1 December 2026 IST EOD**. Registration remains open until owner closes.

---

## 1. PR tip summary

| PR | State | Branch | Head (short) | Merge-base w/ main | Unique commits vs main | Tip-only commits | Files vs main |
|----|-------|--------|--------------|--------------------|------------------------|------------------|---------------|
| #80 | OPEN | `fix/p0-p1-p2a-master-prompt-v2` | `13d182d` | `f380141` (pre-#88) | 7 | 1 (docs SHA refresh) | 38 |
| #81 | OPEN | `seo/p4b-search-readiness` | `72adfa5` | `f380141` | 8 | 2 (P4b) | 57 |
| #82 | OPEN | `design/p2b-site-improvements` | `68418b6` | `f380141` | 7 | 1 (P2b) | 53 |
| #83 | OPEN | `content/p6-mock-test-quality` | `1a9102c` | `f380141` | 9 | 3 (P6 + Class 4 revert) | 50 |
| #84 | OPEN | `accessibility/p5-performance` | `65ea430` | `f380141` | 7 | 1 (P5) | 65 |
| #85 | OPEN | `feat/p8-results-readiness` | `8095a82` | `f380141` | 8 | 2 (P8 + DEMO-GOLD) | 50 |
| #86 | OPEN | `security/p7-privacy-reconciliation` | `871c170` | `f380141` | 9 | 3 (P7 + harden) | 58 |
| #87 | OPEN | `content/p3-complete-cleanup` | `36693e4` | `f380141` | 7 | 1 (P3) | 58 |

**Stacking:** No PR tip among #80–#87 is an ancestor of another tip. They are **sibling branches** that all contain the same **shared foundation** commit stack, then diverge with tip-only work.

### Shared foundation (duplicated inherited commits — do not merge 8×)

Present in every #80–#87 tip:

1. `bcc79db` — Ship Master Prompt v2 P0-P2a, P3/P4a/P7 without registration freezes  
2. `095fd78` — Add non-registration completion tracker  
3. `de60cd2` — Update tracker with PRs #81–#87  
4. `a3b9c1c` — Final non-registration completion report  
5. `21eeab0` — Remove unapproved Bytespider disallow (pending D6)  
6. `61c884e` — Record review-fix rebase SHAs / four-command / Preview QA  

Blind-merging any of these branches onto post-#88 main would replay the foundation once **and** fight PR #88 owner-approved navigation/registration copy.

---

## 2. Conflict matrix (vs current main / PR #88)

Legend: **H** = hard conflict with #88 owner-approved content · **S** = soft/content overlap needing careful merge · **OK** = mostly additive · **HOLD** = blocked / owner decision / freeze

| Surface | #80 found. | #81 SEO | #82 P2b | #83 P6 | #84 P5 | #85 P8 | #86 P7 | #87 P3 | Resolution rule |
|---------|---------|---------|---------|--------|--------|--------|--------|--------|-----------------|
| `content/current-cycle.ts` | **H** late phase / closes-at | **H** | **H** (via found.) | found. | found. | found. | found. | **H** | **Keep #88** `REGISTRATION_REMAINS_OPEN`; reject `registrationPhase` late/closed public copy |
| `components/shared/Countdown.tsx` | **H** default “closes in”; hide at 0 | found. | **S** | found. | found. | found. | found. | found. | **Keep #88** default “Registration window”; no close implication |
| `LateRegistrationBanner` + `app/layout.tsx` | **H** implies post-close “late” | found. | found. | found. | found. | found. | found. | found. | **Exclude** until owner closes registration |
| `TejasNavbar` / nav / E-book | **H** | **S** | **H** | found. | **S** | found. | found. | found. | **Keep #88** navbar, E-book icon+label, Documents not primary |
| `app/about` / documents section | **S** | **S** | **S** | found. | **S** | found. | found. | **S** | **Keep #88** About documents; port additive SEO/a11y only |
| `app/robots.ts` | **S** (older) | **S** | found. | found. | found. | **S** | found. | found. | **Keep #88** AI Allow + private Disallow; D9 IndexNow HOLD |
| `app/schools/register*` | **S** copy | **S** | **S** | found. | found. | found. | **S** review panel | **S** | No API/validation changes; keep open messaging |
| Legal pages privacy/terms/refund | **OK** add | via found. | via found. | via found. | via found. | via found. | via found. | via found. | Include once from foundation |
| `app/results` design | **OK** stub | OG | — | — | — | **OK** P8 UI | — | — | Design only; D7 / real DB HOLD |
| Held SQL (`supabase/held-migrations`) | — | — | — | — | — | **HOLD** | — | — | **Do not apply** |
| Mock catalog / RC / distractors | — | — | — | **S**/HOLD Class4 | — | — | — | — | Include QA content; Class 4 5/0 stays pending owner; no scoring API change |
| Reconciliation owner APIs | — | — | — | — | — | — | **OK** read-only | — | Include; no payment mutation; staff fail-closed stays blocked |
| D1 exam-pattern doc | — | — | — | — | — | — | — | **H** stale A/B | Rewrite to owner-approved **10 min OMR filling + 50 min answering = 60**; do not invent other decisions |
| Hall of Fame | — | SEO | — | — | a11y | — | — | **S** | Prefer **#88** approved HoF display; port only non-conflicting cleanup |
| IndexNow | — | **HOLD** D9 doc | — | — | — | — | — | — | Keep HOLD doc; no activation |
| E-book compression script | — | — | — | — | script only | — | — | — | Include script; **do not claim compression complete** without E2E verify |

### Sensitive overlapping files (all eight tips touch via foundation)

`app/about/page.tsx`, `app/documents/page.tsx`, `app/robots.ts`, `app/schools/register/page.tsx`, `school-registration-form.tsx`, `TejasNavbar.tsx`, `Countdown.tsx`, `content/current-cycle.ts` (+ test), `HomeLanding.tsx`, `lib/registration/official-bank.ts` (+ test).

---

## 3. Registration countdown / closure risk (PR #80 foundation)

**Finding: display-layer risk is real; API cut-off is not present in the scanned foundation.**

| Check | Result |
|-------|--------|
| Does foundation gate `/api` registration / payment? | **No** — `registrationPhase` / `LATE_REGISTRATION_OPEN` appear only under `content/` (display helpers + tests) |
| Does UI imply closure after 30 Nov IST? | **Yes** — after `REGISTRATION_CLOSES_AT` (`2026-11-30T23:59:59+05:30`), phase becomes `"late"` (or `"closed"` if late flag false). Banner: “Late registration is open…”. Home glance / calendar helpers use “Completed” / closed copy paths |
| Countdown default label | Foundation: **“Registration closes in”** (main/#88: **“Registration window”**) |
| Countdown at T≤0 | Foundation returns `null` (hides timer) — does not submit close, but reinforces “window ended” |
| Today (1 Dec 2026 IST) | Foundation would already show **late** phase if integrated as-is |

**Integration rule:** Do **not** bring `LateRegistrationBanner`, `registrationPhase` public copy, or “closes in” countdown defaults onto the integration branch. Preserve #88 `REGISTRATION_REMAINS_OPEN` messaging. Forms/APIs stay open; no automatic closure.

---

## 4. Stale owner-decision text — D1 (PR #87)

`docs/owner-decisions/D1-exam-pattern.md` on #87 still frames D1 as **BLOCKED A vs B** (publish syllabus pattern vs keep unpublished), with time bands like “50 min + 10 min” / “60 min” without the owner-approved OMR wording.

**Owner-approved (PR #88):** **OMR Filling 10 minutes + Answering 50 minutes = Total 60 minutes.**

**Integration rule:** When including P3, **correct** that doc to record the approved timing wording. Do **not** invent resolutions for other D2–D9 items. Leave IndexNow **D9 HOLD**. Do not decide D1–D9 independently beyond applying the explicitly approved timing text.

---

## 5. Tip-only intended work (what to integrate)

| PR | Tip-only SHAs | Intended include | Exclude / hold |
|----|---------------|------------------|----------------|
| Shared found. `bcc79db`…`61c884e` | 6 commits | **Selective:** privacy/terms/refund pages, results stub if needed, dependabot, non-conflicting P4a robots pieces already superseded by #88 | **Reject:** late-registration system, close countdown, navbar/docs nav that fights #88, Bytespider-only experiments superseded by #88 AI Allow |
| #80 | `13d182d` | Tracker/report refresh only (optional) | No registration close UX |
| #81 | `8f9040c`, `72adfa5` | P4b SEO: titles, JSON-LD, llms.txt, OG images, glance; `docs/INDEXNOW-BLOCKED-D9.md` | IndexNow activation; robots regressions vs #88 |
| #82 | `68418b6` | P2b: favicon/apple-icon, MobileActionBar, PrintButton, class-links, learn/syllabus UX **without** replacing #88 navbar | Navbar/MegaMenu/FloatingCTA changes that undo #88 E-book/About/Documents |
| #83 | `f96513f`, `fbecabe`, `1a9102c` | P6 mock QA content + tests; Class 4 remains **source 5/0** pending owner | Publishing unapproved distractor `4/11`; scoring API/schema edits |
| #84 | `65ea430` | P5 a11y markup, ranged book-file delivery, compress script | Claiming compression done; weakening CSP; fighting #88 home/nav |
| #85 | `b8f2695`, `8095a82` | P8 results/certificate **design** + demo verify; DEMO-GOLD Class 10 fix | Applying held SQL; real results DB; D7 policy |
| #86 | `860dc85`, `3b8adf6`, `871c170` | Owner-only read-only reconciliation export/match | Payment status mutation; staff fail-closed activation before freeze ends |
| #87 | `36693e4` | Future Tech / content cleanup; fix D1 timing text; non-conflicting copy | Overwriting #88 HoF approvals; inventing other owner decisions |

---

## 6. Proposed integration order (Preview branch only)

Create **`integrate/post88-p80-p87-preview`** from `origin/main` (`246b814`). **Do not merge** stale PR branches. **Do not push to main.** Prefer cherry-pick / path-filtered port:

1. **Baseline:** branch from main (PR #88 intact).  
2. **Foundation selective port** — legal pages + dependabot only; skip registration-phase/banner/navbar.  
3. **#87 P3** content cleanup + D1 timing correction (before SEO copy freezes).  
4. **#82 P2b** additive UX (icons, mobile bar) with #88 nav preserved.  
5. **#81 P4b** SEO / metadata / llms; robots = #88 ∩ P4b private paths; D9 HOLD.  
6. **#84 P5** a11y + ebook range delivery.  
7. **#83 P6** mock quality (Class 4 confirmation called out separately).  
8. **#86 P7** owner reconciliation (read-only).  
9. **#85 P8** design surfaces + held SQL file as **held only**.  
10. **#80** tracker docs if still useful; no close UX.  
11. Conflict policy everywhere: **PR #88 wins** on navbar, E-book, About documents, registration-open copy, HoF approved display, robots AI Allow.

---

## 7. Explicit non-goals for Phase 2+

- No Production deploy / promote / SQL / Supabase mutation / schema  
- No backup/DR activation; no P9  
- No merge of PR #80–#87 into main; keep each PR + review history intact  
- No PR #10 / #63 held SQL  
- Registration stays open; freeze on registration/login/payment/UTR/OCR/scoring APIs / validation / auth / rate-limit  

---

## 8. Phase 1 gate

Audit recorded in this file and `docs/POST88-PHASE1-AUDIT.json`. **Phase 2 may begin** (fresh integration branch from current main only).
