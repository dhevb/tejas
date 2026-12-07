# Phase 2 — PR Dependency Graph

Date: 3 December 2026 · Mode: investigation + dry-run only · Nothing merged.

## Baseline (live-verified)

| Fact | Value |
|---|---|
| `origin/main` | `eb7e7bbe13d04760b14c1fcc6778481f58fa6027` |
| Production deployment | `dpl_CGXqgC9KJobHeK4ea32sWRnNFch6`, Ready, alias `tejas.dhe.org.in` |
| Safety gate | `vercel.json` → `git.deploymentEnabled.main = false` (unchanged) |
| Open PRs | 25 total: #10, #54, #63 (old, out of scope), #80–#87 (legacy), #104–#117 (current programme) |

## Change since the Phase 1 report

- **#104–#108: unchanged.** Heads still `5e5dd03`, `0b49a4d`, `c841739`,
  `47cf1d8`, `eba2900`; last updates 2 Dec 2026 (before the Phase 1 report).
- **#109–#117: unchanged** since creation in Phase 1 (heads in the Phase 1 report).
- **#80–#87: unchanged** since 30 Nov 2026.
- No PR was merged or closed by anyone. Last merge on the repo remains #103 (2 Dec).

## Branch topology

- #104–#117: all branch directly from `origin/main` @ `eb7e7bb`, all
  individually `MERGEABLE/CLEAN` against main, all checks green
  (guard, validate, Vercel, Vercel Preview Comments pass; backup and
  Supabase Preview skipped by design).
- #80: branches from old main @ `f380141`. Current main is **36 commits ahead**
  of that base; GitHub already reports #80 as `CONFLICTING/DIRTY` against main.
- #81–#87: stacked on the #80 line at `61c884e`. They are **not** descendants
  of #80's current head (`13d182d`) — verified with `git merge-base
  --is-ancestor` — so merging any of them into main would drag in their own
  7–9 commits of stale-base content, not just their PR diff. Their GitHub
  "checks pass" and `MERGEABLE` badges are computed against the stale #80
  branch, **not** against current main, and are not release evidence.

## Dependency edges (what depends on what)

| Edge | Type | Consequence |
|---|---|---|
| #114 (G6) → #108 | Content dependency | #114 deliberately keeps #108's dashboard line untouched; if #108 lands first, #114's guard test must be updated (proven in dry-run, fix IF-4) |
| #114 (M2 data) → #106 | Behavioural dependency | After M2, publishing an English/Maths test requires real explanations; #106's test fixtures publish a Maths test and fail on the combined tree (fix IF-5) |
| #114 (M2) → #83 | Data dependency | #83 adds the passages #114 defers to; must be recreated on top of #114's catalog (M2 flags preserved) |
| #109 → #80 | Content reuse | #109's legal drafts derive from #80's text; #80 itself is superseded by #109–#116 for every shared file (14 overlapping files) |
| #116 → #81 | Duplicate implementation | Both add `/llms.txt` + `/llms-full.txt`; #116's are generated from current verified data. Keep one (recommendation: #116) |
| #116 → #82 | Duplicate assets | Both add `favicon.ico`/`apple-icon.png`. #116's are generated from the official logo at the documented sizes |
| #112 ↔ #111 | Shared-file coupling | Both rewrite `app/sitemap.ts`, delete `app/beta`, delete `app/prepare/ebook`, edit `next.config.ts` redirects — designed duplicates; resolution in the conflict audit (IF-3) |
| #115 ↔ #86 | Shared file | Both touch `app/schools/register/review/review-dashboard.tsx`; #115 (verified counts, confirmation) vs #86 (bank-statement panel). Do not merge both without a deliberate combined review |
| #104 ↔ #105 | Duplicate helper | Both independently add `remoteAppendStaffAuditEvent` to `lib/portal/remote-store.ts` — textually compatible, semantically duplicate (fix IF-2) |
| #104–#107 cluster | Additive coupling | All four extend `lib/portal/store.ts`, `lib/portal/remote-store.ts`, `app/learn/staff/staff-console.tsx`, `package.json` in the same regions. Mergeable in sequence with documented resolutions (conflict audit) |
| #110 ↔ #112 ↔ #116 | Shared helpers | `olympiadEventJsonLd` duplicated verbatim (#110/#112) auto-merges clean; #116 extends the same file's Organization/product helpers cleanly |
| #85 → Owner decisions | Policy dependency | Contains a `/verify/[code]` page, certificate specimens and a **held draft roll-number migration** — all behind unanswered Owner decisions (Q1/Q14). Must not land as-is |
| #86 → #107 | Conceptual overlap | #107 = read-only mismatch queue inside the staff console; #86 = separate bank-statement upload/matching subsystem with its own API routes. Owner must choose one line |
| #84 → English-only rule | Policy conflict | Adds Hindi/i18n components (`lib/i18n/hindi.ts`, `components/shared/Hindi.tsx`) that contradict the site's English-only rule; also overlaps #109/#112/#113 components |
| #63 (old) | Backlog link | Migration-proposal docs PR; relates to the R security backlog (roll-number integrity). Leave open or close with #85's decision |

## Independent PRs (no dependency on any other open PR)

#109–#113, #115, #117 are independent of the #104–#108 cluster except for
`package.json` test-list additions. #104–#107 form one coupled cluster;
#108 is independent inside its group. #114 depends on #108 (copy) and
constrains #83. #116 depends on nothing but duplicates #81/#82 assets.

## Obsolete / superseded map (recommendations only — nothing closed)

| PR | Verdict | Reason |
|---|---|---|
| #80 | OBSOLETE — OWNER REVIEW REQUIRED | Conflicting with main today; all shared files superseded by #109–#116 with newer verified content. Unique remainder (official-bank helper, reports) should be diff-checked once, then closed |
| #81 | OBSOLETE — OWNER REVIEW REQUIRED | llms/JSON-LD superseded by #116; OG-image helpers are its only unique value |
| #82 | OBSOLETE — OWNER REVIEW REQUIRED | Icons superseded by #116; nav/home work superseded by #109/#110. `MobileActionBar`/`PrintButton` unique but unrequested by the Master List |
| #83 | BLOCKED BY DEPENDENCY | Unique passage data + extraction scripts; recreate on top of #114 (see release plan) |
| #84 | BLOCKED BY OWNER DECISION | Mixed unique a11y/perf value + policy-conflicting i18n; needs an item-level cherry-pick decision |
| #85 | BLOCKED BY OWNER DECISION | Ships decision-blocked features (certificate verification mock, roll-number draft migration) |
| #86 | BLOCKED BY OWNER DECISION | Alternative reconciliation subsystem competing with #107; bank-statement handling needs a security decision |
| #87 | OBSOLETE — OWNER REVIEW REQUIRED | Same files as #112/#113 with older content; Master List groups supersede it |
