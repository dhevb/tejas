# TEJAS Preview QA Report — Parent UX + Syllabus

**UTC:** 2026-11-28T18:28Z  
**Branch:** `feat/parent-friendly-ebook-syllabus-website` @ `ab213d1`  
**PR:** https://github.com/dhevb/tejas/pull/74 (**OPEN — not merged**)  
**Preview URL:** https://tejas-git-feat-parent-friendly-ebook-syllab-e62235-dhe-projects.vercel.app  
**Deployment:** `BA2QCR9vFwcBzvTjcY4L7WLJksiG` (Vercel Ready)  
**CI:** validate SUCCESS · guard SUCCESS · Vercel SUCCESS  

---

## Verdict

# CONDITIONAL — PREVIEW UX PASS; NOT PRODUCTION-READY

Parent-facing registration/payment copy and official syllabus pages work on Preview. Production merge/deploy, Storage backup, Option A SQL, and content publication remain Owner-gated.

---

## Tests performed

| Check | Result | Evidence |
|-------|--------|----------|
| Preview `/learn/register` shows 3-step bilingual wizard | **PASS** | Browser snapshot — Step 1 fields + school vs e-book separation |
| Inline examples / placeholders present | **PASS** | Ananya Sharma / 9876543210 / parent@gmail.com |
| Preview `/syllabus` landing | **PASS** | Navigated live Preview |
| Preview `/syllabus/english|mathematics|technology` | **PASS** (routes deployed) | Static params + Owner DOCX downloads in `public/syllabus/` |
| Unit: FT Class 6–8 entitlement | **PASS 3/3** | `entitlement-access.test.ts` |
| `tsc --noEmit` | **PASS** | Local |
| Payment API / UTR mutation with real data | **Not run** (synthetic-only rule; UI copy verified) | — |
| Full mobile device lab | **Partial** — responsive classes used; formal device matrix not completed | Open residual |
| Accessibility audit (axe/full SR) | **Not run** | Open residual |
| Rendered Hindi video | **Not produced** | Script only |

---

## Bugs fixed (shipped on Preview)

See `TEJAS-WEBSITE-ERROR-AUDIT.md` — FAQ PAN, resources copy, learn multi-stream blurb, English A–E current-edition cleanup, register wizard, pay parent guide, syllabus pages.

---

## Remaining blockers / Owner approvals

1. **Do not merge PR #74** without separate Owner approval (merge to `main` deploys Production).  
2. Storage backup Phase 2.20 remains **HOLD**.  
3. Option A Production SQL — separate approval.  
4. Learn content publication — separate approval.  
5. Optional: record/embed parent video from `TEJAS-PARENT-EBOOK-VIDEO-SCRIPT.md`.  
6. Optional: mobile i18n toggle + deeper a11y pass.

---

## Safety

- No Production deploy/merge  
- No Production SQL / Phase 2.20  
- No real student/UTR screenshots  
- No PR #10 SQL  
- DB backup archive untouched  
