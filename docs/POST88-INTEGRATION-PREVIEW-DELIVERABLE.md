# Post-PR #88 Integration — Preview deliverable

**STOP — Preview only. No merge to main. No Production deploy/promote. No SQL applied.**

| Item | Value |
|------|-------|
| Base main | `246b814` (PR #88 merged) |
| Integration branch | `integrate/post88-p80-p87-preview` |
| Tip commit | `30b54ac` |
| Preview URL | https://tejas-cixj80mak-dhe-projects.vercel.app |
| Vercel deployment | `4Ph7gVaxECKTBT7FpueY2DrGaKZi` |
| GitHub deployment id | `8176639159` |

Phase 1 audit: `docs/POST88-PHASE1-AUDIT.md`

---

## 1. Conflict matrix (summary)

Sibling PRs #80–#87 share foundation `bcc79db`…`61c884e` (duplicated inherited commits). Blind merges would replay late-registration / “closes in” UX against PR #88.

| Surface | Rule applied |
|---------|----------------|
| Registration open / countdown | **Keep #88** `REGISTRATION_REMAINS_OPEN`; exclude LateRegistrationBanner / close countdown |
| Navbar / E-book / About documents | **Keep #88** |
| robots AI Allow | **Keep #88**; D9 IndexNow HOLD |
| D1 timing | Corrected to **OMR Filling 10 + Answering 50 = 60** |
| Held P8 SQL | File present under `supabase/held-migrations/` — **not applied** |

Full matrix: Phase 1 audit §2.

---

## 2. Included commits / excluded changes

### On integration branch (from main)

1. `4c08023` — foundation legal pages + Phase 1 audit (no late-reg)  
2. `ded24a3` — P3 Future Tech cleanup (#87 tip) with #88 preserves  
3. `8f90693` / `531c260` — P2b favicon/mobile bar + P4b SEO helpers  
4. `c51726a` — P5–P8 tip work (a11y/ebook range, mock QA, reconciliation, results design)  
5. `30b54ac` — verification fixes (Event schema, open copy, JSX test tsconfig)

### Tip-only SHAs intentionally ported (not whole PR merges)

| PR | Included tip SHAs (intent) | Excluded / held |
|----|----------------------------|-----------------|
| #80 | Selective foundation legal/dependabot only | Late phase, close countdown, navbar overwrite |
| #81 | `8f9040c`, `72adfa5` (SEO libs/OG/llms/D9 doc) | Full page keyword-title roll-out; IndexNow activation |
| #82 | `68418b6` additive (favicon, MobileActionBar) | Navbar/MegaMenu/FloatingCTA/#88 undo |
| #83 | `f96513f`…`1a9102c` mock QA | Class 4 distractor still **5/0** pending owner; no scoring API change |
| #84 | `65ea430` a11y + book-file + compress script | Compression **not** claimed complete |
| #85 | `b8f2695`, `8095a82` design UI | Held SQL not applied; D7 / real DB blocked |
| #86 | `860dc85`…`871c170` owner read-only recon | Payment mutation; staff fail-closed pre-freeze-end |
| #87 | `36693e4` content cleanup + D1 doc fix | Stale A/B D1; HoF overwrite of #88 |

Original PR branches #80–#87 left intact (not merged).

---

## 3. Test / build results

| Command | Result |
|---------|--------|
| `npm test` | **PASS** 260/260 |
| `npx tsc --noEmit` | **PASS** |
| `npm run lint` | **PASS** (2 existing `<img>` warnings in OG helpers) |
| `npm run build` | **PASS** (63 static routes) |

---

## 4. E-book / mock inventory

Catalog totals match expected **18 books / 90 mocks**:

| Stream | Books | Mocks |
|--------|------:|------:|
| English | 8 | 40 |
| Mathematics | 8 | 40 |
| Future Tech | 2 | 10 |

**Publication:** all 18 books are `awaiting_approval` in `content/portal/catalog.json` — **not** marked published/approved for UI completeness. Entitlement remains catalog-gated / paywall. Compression script present; **end-to-end compression not verified** → do not claim complete.

**Class 4 Maths distractor:** source-backed **`5/0`** retained; owner confirmation still required for any replacement (report separately below).

---

## 5. Owner dashboard aggregate reconciliation (Production read-only)

Source: `https://tejas.dhe.org.in` overview counters only (no student/school/PAN/UTR exposed).

| Bucket | Owner expected | Observed now | Δ |
|--------|---------------:|-------------:|--:|
| Total registrations | 62 | **266** | +204 |
| Rejected | 23 | **49** | +26 |
| Verified/confirmed | 34 | **116** | +82 |
| Pending (awaiting+reported) | 5 | **101** (77+24) | +96 |

Also observed: uniqueSchools **142**; schoolRegistrations **262**; individualRegistrations **4**.

**No records were changed.** Owner should confirm whether the expected 62/23/34/5 referred to a filtered subset (e.g. a prior snapshot) versus current live registration rows.

---

## 6. Preview browser QA (synthetic only)

Verified on Preview:

- Home: “Registration remains open”; MobileActionBar Syllabus | E-book | Register  
- `/schools/register`: form open; open-status copy; no automatic close  
- Footer: privacy/terms/refund/results + syllabus subject links  
- Owner surfaces: `/schools/register/review` and `/api/owner/reconciliation/export` require auth (fail closed without session)

No real registrations or payments submitted.

---

## 7. Remaining owner decisions / blocked items

| ID | Item | Status |
|----|------|--------|
| D1 (timing) | OMR Filling 10 + Answering 50 = 60 | **Applied** (PR #88 + this branch) |
| D1 (pattern publish scope FAQ/Olympiad prose) | Beyond timing | Still owner-gated; do not invent |
| D6 | Extra crawler policy beyond #88 AI Allow | Open if needed |
| D7 | Results policy / real results DB / signatories | **BLOCKED** |
| D9 | IndexNow automation | **HOLD** (`docs/INDEXNOW-BLOCKED-D9.md`) |
| Class 4 Maths | Distractor `5/0` vs proposed `4/11` | **Needs owner confirmation** |
| P7 staff fail-closed | Full staff activation | Blocked until freeze ends |
| P8 held SQL | `...DRAFT.sql` | **Do not apply** |
| P9 | — | **Do not start** unless owner says so |
| Registration close | Automatic / late-banner close | **Forbidden** until owner instructs |
| Freeze | Reg/login/payment/UTR/OCR/scoring APIs | Through **1 Dec 2026 IST EOD** |
| Ebook publish | Approve `awaiting_approval` books | Owner only |
| Dashboard counts | 62/23/34/5 vs live 266/49/116/101 | Owner interpret discrepancy |

---

## 8. Production release recommendation

### **CONDITIONAL**

Safe to keep on **Preview** for owner review. **Not READY** for Production promotion until:

1. Owner accepts live dashboard aggregate discrepancy (or clarifies expected bucket definition).  
2. Owner confirms Class 4 Maths distractor.  
3. Owner decides ebook `awaiting_approval` → publish (or keep gated).  
4. Freeze ends / owner allows any remaining registration/payment surfaces if needed.  
5. Explicit owner approval to merge this branch and deploy Production (this report does **not** authorize that).

**BLOCKED** items (D7, D9, held SQL, P9, registration closure) must stay blocked.

---

## STOP

Waiting for explicit owner approval. Do not merge, promote, or deploy Production.
