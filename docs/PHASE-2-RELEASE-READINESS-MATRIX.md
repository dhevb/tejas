# Phase 2 — Release-Readiness Matrix

Date: 3 December 2026. Statuses use only the approved set. "Tests" = branch
suite + the Phase-2 dry-run where applicable. A green suite alone is never
treated as Production-ready: every PR still needs the Owner's visual-QA
method (D-28) and the release gates in the release plan.

| PR | Scope | Dependencies | Conflicts | Tests | Security | Preview QA | Recommendation |
|---|---|---|---|---|---|---|---|
| #104 | Owner paid-students Excel export | None | package.json; store/remote-store additive; duplicate helper with #105 (IF-2) | Branch green; integrated 332/332 | Owner-gated, audited export — reviewed | HTML via `vercel curl` possible; screenshots pending D-28 | **READY FOR OWNER REVIEW** |
| #105 | Login-ID support + staff-issued password reset | None | store.ts imports; staff-console block (IF-7); duplicate helper (IF-2) | Branch green; integrated green | Hash-only 30-min single-use tokens; mutation gate verified | Same as above | **READY FOR OWNER REVIEW** |
| #106 | Payment-safe stream correction | None (product); fixture interaction with #114 | staff-console block (IF-7); store.ts | Branch green; combined tree needs IF-5 fixture fix (proven) | Payment/attempt/audit preservation tested; mutation gate verified | Same as above | **READY AFTER DOCUMENTED FIX** (IF-5) |
| #107 | Read-only ₹98 reconciliation queue | Owner scan authorisation (D-30) for real use | remote-store appended function (IF-8) | Branch green; integrated green | Owner-gated, read-only, UTRs masked in export | Same as above | **READY FOR OWNER REVIEW** (real-data use BLOCKED BY OWNER DECISION D-30) |
| #108 | OCR advisory-only | None | Clean merge in dry-run order | Branch green; integrated green | Fail-safe: never auto-confirms; registry-down blocks approval | Same as above | **READY FOR OWNER REVIEW** |
| #109 | G1 navigation/footer/legal drafts | None (text adapted from #80) | package.json; sitemap pairing (IF-3) | 272/272 branch; integrated green | No API change | Preview HTML verified (no "Register Now") | **READY FOR OWNER REVIEW** (legal wording itself: Q7) |
| #110 | G2 homepage + About | None | package.json | 267/267; integrated green | No API change | Pending D-28 | **READY FOR OWNER REVIEW** |
| #111 | G3 contact/resources/prepare | Designed duplicates with #112 (IF-3/IF-6) | sitemap, copy guards | 268/268; integrated green after IF-3/IF-6 | No API change | Pending D-28 | **READY AFTER DOCUMENTED FIX** (IF-3/IF-6 at integration) |
| #112 | G4 olympiads/subject/syllabus | Designed duplicates with #111 | sitemap rewrite, next.config redirects | 271/271; integrated green | No API change | Pending D-28 | **READY AFTER DOCUMENTED FIX** (IF-3) |
| #113 | G5 FAQ + Hall of Fame | None | package.json | 267/267; integrated green | No new personal data published | Preview HTML verified (FAQ anchors) | **READY FOR OWNER REVIEW** |
| #114 | G6 student portal + M2/M3/M5 data | #108 (copy guard, IF-4); blocks #83 until recreated; D-23 policy | dashboard semantic guard; catalog vs #83 | 271/271 branch; combined tree needs IF-4 | localStorage draft is answers-only; server authoritative | Pending D-28 | **READY AFTER DOCUMENTED FIX** (IF-4; plus D-23 acceptance) |
| #115 | G7 Owner review dashboard | None | package.json; register page auto-merge | 268/268; integrated green | Client-only; PAN masked; no record changes | Pending D-28 | **READY FOR OWNER REVIEW** |
| #116 | G8 SEO/llms/icons | Duplicates #81/#82 (supersede) | package.json; JSON-LD auto-merge clean | 269/269; integrated green | No invented `sameAs`/founder (test-asserted) | Preview HTML verified (JSON-LD present) | **READY FOR OWNER REVIEW** |
| #117 | Master List tracker (docs) | None | None | n/a (docs) | Docs only | n/a | **READY FOR OWNER REVIEW** |
| #80 | Legacy P0–P2 master fixes | Base of #81–#87 line | Conflicting with main today (26 files vs integrated) | Passes on stale base only | Legal drafts reused by #109; rest superseded | Stale preview only | **OBSOLETE — OWNER REVIEW REQUIRED** |
| #81 | Legacy SEO readiness | Stacked on stale #80 line | 34 files vs integrated; llms duplicated by #116 | Passes on stale base only | OG helpers unique; IndexNow needs external key decision | Stale | **OBSOLETE — OWNER REVIEW REQUIRED** |
| #82 | Legacy site improvements | Stacked on stale #80 line | 33 files vs integrated; icons duplicated by #116 | Passes on stale base only | No unique risk | Stale | **OBSOLETE — OWNER REVIEW REQUIRED** |
| #83 | English RC passages + test quality | Needs #114 first (catalog), D-24 approval | catalog.json + test-runner vs #114 (30 files vs integrated) | Own suite on stale base | Content correctness unverified against sources in this programme | Stale | **BLOCKED BY DEPENDENCY** (recreate after #114; D-24) |
| #84 | Accessibility + e-book performance | Cherry-pick decision D-25 | 39 files vs integrated; component overlaps #109/#112/#113 | Passes on stale base only | i18n components conflict with English-only policy | Stale | **BLOCKED BY OWNER DECISION** (D-25) |
| #85 | Results readiness (design + mocks) | Q1/Q5/Q14 decisions | 27 files vs integrated; `/results` superseded by #109 | Passes on stale base only | Contains mock `/verify/[code]` + held draft migration — must not ship as-is | Stale | **BLOCKED BY OWNER DECISION** (D-26) |
| #86 | Bank-statement reconciliation | Competes with #107 (D-27) | 27 files vs integrated; review-dashboard vs #115 | Passes on stale base only | Own API routes + statement upload need dedicated security review | Stale | **BLOCKED BY OWNER DECISION** (D-27) |
| #87 | Legacy content cleanup | Stacked on stale #80 line | 42 files vs integrated; same files as #112/#113 with older content | Passes on stale base only | Superseded content | Stale | **OBSOLETE — OWNER REVIEW REQUIRED** |
| #10, #54, #63 | Old housekeeping (Nov) | #63 relates to D-37 | Clean vs main | Not re-run (out of scope) | #63 is docs-only migration proposal | n/a | **OBSOLETE — OWNER REVIEW REQUIRED** (recommendation; untouched this phase) |

Notes:
- "READY FOR OWNER REVIEW" still requires the release gates (visual QA per
  D-28, integration fixes applied on a release branch, Production smoke plan)
  before any merge. It is not merge authorisation.
- Preview QA column: HTTP/HTML evidence exists via `vercel curl` (Owner CLI
  session) for #109/#113/#116 previews; no screenshots exist for any PR.
