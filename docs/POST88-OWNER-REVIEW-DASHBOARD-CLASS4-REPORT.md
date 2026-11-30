# Post-88 Owner Review — Dashboard reconciliation & Class 4 source

**Mode:** Read-only investigation.  
**Fetched:** 2026-11-30T20:08:41.940Z (IST ≈ 2026-12-01 01:38)  
**Production tip:** `origin/main` = `246b814` (PR #88). **Unchanged by this work.**  
**Evidence JSON:** `docs/_post88-dashboard-reconcile-evidence.json`

---

## 1. Dashboard reconciliation (aggregate-only)

### 1.1 Counting unit (exact)

| Layer | Detail |
|-------|--------|
| UI card | Owner Review → **“Total registrations”** → primary value = `displayOverview.schools` labeled **“Registration records”** |
| Code | `staffSnapshot()` in `lib/registration/store.ts` |
| Remote source | Supabase REST `GET /rest/v1/tejas_registrations?select=reference,record_snapshot&order=created_at.desc&limit=2000` (`listRegistrations` in `lib/registration/database.ts`) |
| Unit | **One row = one registration record** (school or individual submission), **not** unique schools, students, or student-streams |
| Status field | `record_snapshot.payment.status` (also mirrored on `tejas_registrations.status`) |

Related overview fields (different units):

| Field | Live value | Unit |
|-------|-----------:|------|
| `schools` (Total registrations card) | **266** | registration records |
| `uniqueSchools` | 142 | distinct school names |
| `schoolRegistrations` / `individualRegistrations` | 262 / 4 | channel split of records |
| `students` / `uniqueStudents` / `studentStreams` | 23425 / 22454 / 24876 | student rows / unique / stream entries |

**Conclusion:** Live “266” is registration-record count. It is **not** unique schools (142) and **not** students.

### 1.2 Status mapping (dashboard buckets)

| Owner label | Payment status(es) | Live count |
|-------------|-------------------|----------:|
| Verified / confirmed | `confirmed` | **116** |
| Rejected | `rejected` | **49** |
| Pending (combined) | `pending_instructions` + `awaiting_payment` + `reported` | **76 + 1 + 24 = 101** |
| Refund / adjustment | `refund_pending` | **0** |
| **Total** | sum of all statuses | **266** |

Dashboard UI cards:

- **Verified payments** → `confirmedCount` (excludes pending/reported/rejected/refund).  
- **Rejected / adjustment** → `rejectedCount` (+ refund amounts separately).  
- **Pending payments** → unfinished = awaiting + reported (TEJAS share / gross lines).

### 1.3 Mutual exclusivity

Live `payments` map:

```
pending_instructions 76
awaiting_payment      1
reported             24
confirmed           116
rejected             49
refund_pending        0
--------------------
SUM                 266  == total registration records
```

`confirmed + rejected + pendingCombined + refund = 116 + 49 + 101 + 0 = 266`.

**Categories are mutually exclusive and reconcile to the total.**  
Row-level histogram matched overview (0 duplicate reference groups; 0 missing statuses). API `limit=2000` is above 266 (no truncation artifact).

### 1.4 Expected 62 / 23 / 34 / 5 — what it was

Evidence: owner prompt **“TEJAS OWNER REVIEW DASHBOARD…”** dated **Wednesday, 25 Nov 2026, 19:28 IST**, stating:

> Current owner-reported snapshot  
> Total registrations: 62 · Verified: 34 · Rejected: 23 · Pending: 5  
> These are reference figures only. Never hardcode them.

Arithmetic: **23 + 34 + 5 = 62** → same mutually exclusive registration-record model as today.

Local untracked export `TEJAS-PRODUCTION-SCHOOLS-REGISTERED.csv` has **34 school rows** (aggregate only; names not listed here) — consistent with a **verified-school list** around that era, **not** a full 62-row registration dump. No dated DB dump of the exact 62 rows was found in-repo.

### 1.5 Why live differs (aggregate evidence)

Created-at day histogram of current registration records (no PII):

| createdAt (UTC date) | records |
|----------------------|--------:|
| 2026-11-01 | 2 |
| 2026-11-18 … 2026-11-23 | 26 |
| 2026-11-25 | 6 |
| 2026-11-26 … 2026-11-29 | 65 |
| **2026-11-30** | **139** |
| **Total** | **266** |

Interpretation (aggregate-only):

1. **Same unit** as the Nov 25 owner snapshot (registration records + payment-status buckets).  
2. **Not** a mis-count of students/streams (those are much larger: ~22k–24k).  
3. **Not** duplicate references (0 duplicate reference hash groups).  
4. Growth after the Nov 25 reference snapshot — especially **139 records dated 2026-11-30** — explains most of **266 − 62 = +204**.  
5. Status mix also shifted (confirmed 34→116, rejected 23→49, pending 5→101) as new and updated records accumulated. This investigation did **not** mutate any payment status.

### 1.6 Discrepancy table

| Bucket | Owner snapshot (25 Nov 2026) | Live now | Δ |
|--------|-----------------------------:|---------:|--:|
| Total registration records | 62 | 266 | +204 |
| Rejected | 23 | 49 | +26 |
| Verified / confirmed | 34 | 116 | +82 |
| Pending (awaiting + reported) | 5 | 101 | +96 |

---

## 2. Class 4 Maths — source review (`5/0`)

**No catalog rewrite. No publish. No replacement applied.**

| Field | Value |
|-------|--------|
| Catalog test id | `mat-c04-mt04` (Mock Test 4) |
| Book | `mat-class-04` — TEJAS Mathematics Class 4 |
| Question number | **14** |
| Source id | `TEJAS-MATH-04-MT04-Q014` |
| Source booklet | `content/portal/sources/math-class-04-mocks.docx` |
| DOCX SHA-256 | `d914fc84da637fcad91051e19d41717bab7603fa470f543c7f3b63cea2820d51` |
| Catalog test `sourceSha256` | **same** (byte match to DOCX) |

### Question (live catalog = source)

**Prompt:** What is 9/11 − 4/11?

| Key | Text | Role |
|-----|------|------|
| A | 5/22 | distractor |
| B | 13/11 | distractor |
| C | **5/11** | **correct** (`correct: "C"`) |
| D | **5/0** | source-backed distractor (zero denominator) |

DOCX window (source text):  
`14. What is 9/11 − 4/11?(A) 5/22(B) 13/11(C) 5/11(D) 5/0`

Proposed (Preview-only, **not** in live catalog): D → `4/11`  
Docs: `docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md`, Preview route `/preview/class4-maths-distractor`.

**Owner action still required:** Approve `4/11`, supply another distractor, or keep `5/0`.

---

## 3. Unresolved owner decisions (explicit)

1. **Dashboard figures** — Accept that live 266/49/116/101 supersedes the 25 Nov 2026 reference 62/23/34/5 (growth on same unit), or specify a different filter/export the owner wants tracked.  
2. **Class 4 Maths D** — Keep `5/0` / approve `4/11` / supply alternate text.  
3. **E-book publication** — All 18 books remain `awaiting_approval`; do not publish without owner.  
4. **Compression** — Not claimed complete (no E2E verification in this review).  
5. **D7** results policy / real results DB — HOLD.  
6. **D9** IndexNow — HOLD.  
7. **Held SQL / P8 draft migration** — HOLD (not applied).  
8. **P9** — HOLD until owner says start.  
9. **Registration closure** — remains open; no countdown/close messaging restore.  
10. **Merge / Production deploy** of integration Preview — blocked until explicit approval.

---

## 4. Confirmation — Production untouched

| Check | Result |
|-------|--------|
| `origin/main` | `246b814` (PR #88 merge) — **unchanged** |
| Data / payment statuses | **Read-only** admin snapshot GET only; **zero** status updates |
| SQL / migrations | **None applied** |
| Production deployment | **None initiated** |
| Catalog / Class 4 live D | Still **`5/0`** |
| E-book `publicationStatus` | Still **`awaiting_approval`** for all 18 |
| Registration open messaging | Preserved (not restored to close/countdown) |

---

## STOP

Waiting for owner approval. No further Production or merge action from this report.
