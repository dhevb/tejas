# TEJAS P2b — Site improvements report

Branch: `design/p2b-site-improvements` (stacks on `fix/p0-p1-p2a-master-prompt-v2`, which includes PR #80).

## Registration freeze — respected
No changes to `app/api/register/**`, `app/api/learn/*`, `app/schools/register/**` forms/handlers, `lib/registration/**`, `lib/portal/{session,store,remote-store,utr-payment-recovery}`, or `supabase/migrations`. No fee / UTR / OCR / payment behaviour changed.
The only touch under `app/schools/register/` is the **metadata title** in `page.tsx` (`School registration` → `Register your school`).

## Files changed

| Area | Files |
| --- | --- |
| Home | `features/home/HomeLanding.tsx` (rewritten), `features/home/RegisterCTASection.tsx`, `features/home/ForSchoolsSection.tsx` (label only) |
| Typography | `app/globals.css`, `components/shared/Countdown.tsx`, `components/shared/CertificatePreview.tsx`, `components/layout/MegaMenu.tsx`, `components/layout/TejasNavbar.tsx` |
| Syllabus | `app/syllabus/page.tsx`, `app/syllabus/[subject]/page.tsx`, `content/syllabus/class-links.ts` (new), `components/shared/PrintButton.tsx` (new) |
| /learn | `app/learn/page.tsx` |
| Mobile bar / floating CTA | `components/shared/MobileActionBar.tsx` (new), `components/shared/FloatingCTA.tsx`, `hooks/useFooterVisible.ts` (new), `app/layout.tsx` |
| Olympiad portal | `components/olympiads/OlympiadPortal.tsx` |
| CTA label | `config/navigation.ts`, `app/documents/page.tsx`, `app/prepare/ebook/page.tsx`, `data/faq.ts`, `content/olympiads/english.ts` |
| Favicon | `app/favicon.ico` (new, 32×32), `app/apple-icon.png` (new, 180×180), `app/icon.jpg` (removed), `config/seo.ts` |
| Tests | `content/current-cycle.test.ts` |

## 1. Home — 7 sections
Before (13 blocks): hero, glance, streams, Why TEJAS (6 cards), process (5 steps), dates, blue CTA, Learning & resources (6 cards), Schools register, Recognition, FAQ, "Also on TEJAS" strip.

After:
1. **Hero** with two path cards — *I am a school* → **Register your school**; *I am a parent or student* → **E-book · ₹49** and **Syllabus · पाठ्यक्रम** — plus a stat strip: 10,040 students in 2025 · 25 schools in 2025 · 3 streams in 2026–27 · ₹49 e-book per stream (2025 numbers read from `pastEnglishOlympiad2025`).
2. **Three streams** — each card has **Syllabus** (per-subject) and **E-book ₹49** buttons.
3. **Why TEJAS Olympiad?** — 3 cards (was 6).
4. **One timeline** merging process + dates: Registration → Preparation → Maths 9 Dec → English 10 Dec → Future Tech 11 Dec → Results 12 Jan 2027.
5. **Be a part of TEJAS Olympiad 2026–27** (blue CTA) — "Register your school" + "Registration Guidelines".
6. **Recognition from the 2025 English Olympiad**.
7. **FAQ**.

Removed: Learning & resources grid (Olympiad guides / Prepare hub / Resources / Mock-test info cards), the separate "Schools register their students" section (redundant — fee line moved into the blue CTA), the "Also on TEJAS" link strip, and the glance cards.

## 2. CTA label → "Register your school"
Before → after: hero `Register Your School`; `Register Now` (RegisterCTASection); `School registration` (ForSchoolsSection, documents hero, prepare/ebook link, OlympiadPortal secondary button, footer ×3, header "School Registration" nav item); `Register a school` (OlympiadPortal ×2). `FloatingCTA` default is now "Register your school". Duplicate same-destination secondary buttons were removed. The mobile bar uses the short word "Register" with `aria-label="Register your school"` (space).

## 3. Typography
- `globals.css`: body `1rem` (16px); `.font-hindi` / `:lang(hi)` `1.0625rem` (17px), and Hindi combined with `text-xs`/`text-sm` is forced to 17px.
- Nothing below 12px: `text-[11px]` (home stream dates — section rewritten), `text-[10px]` (MegaMenu badge, CertificatePreview), navbar "OLYMPIAD" `0.68rem` → `text-xs`; countdown `Unit` labels `text-xs` (12px) → `text-sm` 14px.
- Print rules added so syllabus pages print/save cleanly (header/footer/bottom bar hidden).

## 4. Syllabus pages
- Compact hero (index `py-8`, subject `py-6`) instead of `PageHero`.
- Index cards: one round button per class (3–10, or 6–10 for Future Tech) deep-linking to `#class-N`; Future Tech classes map to the Junior (6–8) / Senior (9–10) group cards. Cards are no longer a single wrapping link (no nested links).
- Subject page: "Jump to your class" buttons, **Print / Save as PDF** button (browser print dialog; the official DOCX download link remains), chapter cards have anchor ids and avoid page breaks when printed.
- Raw URLs replaced: `/schools/register` → "Register your school"; `/learn/register` → "See how the e-book works"; the Hindi line no longer says `/learn`.
- Also removed raw `/schools/register` text from `/learn`, `/documents`, `data/faq.ts` and `content/olympiads/english.ts` (EN + HI).

## 5. /learn
Added a presentational 5-step flow — **Account · खाता बनाएँ → Log in · लॉग इन करें → Pay ₹49 · ₹49 भुगतान करें → Upload screenshot + UTR · स्क्रीनशॉट और UTR भेजें → Book opens · पुस्तक खुलती है** — plus a large (64px tall) **Create account · खाता बनाएँ** CTA in the hero and under the flow. The hero's long arrow-sentence (EN + HI) was replaced with one short line. The detailed 7-step guide, publication status and mistakes sections are unchanged and remain the source of truth. No behaviour change.

## 6. Mobile ≤768px
`MobileActionBar` — fixed bottom bar **Syllabus | E-book | Register** (`md:hidden`, safe-area padding; `main` gets `pb-16` on mobile). Hidden on `/schools/register*` and `/learn/*` sub-pages so it never covers form controls. Both the bar and desktop `FloatingCTA` hide while the footer is in view (`useFooterVisible`, IntersectionObserver).

## 7. OlympiadPortal tabs
Nav is now **Overview · Syllabus · E-book · Awards · FAQ** (Syllabus only for the 3 active streams; E-book hidden for coming-soon streams). New `#syllabus` and `#ebook` sections link to `/syllabus/<slug>` and the e-book flow. Careers / Outcomes / Guides (and other secondary) are no longer in the nav; their sections still render lower on the page.

## 8. Favicon
`app/favicon.ico` (32×32, PNG-in-ICO) and `app/apple-icon.png` (180×180) generated from `public/brand/tejas-logo.jpg`. `app/icon.jpg` (806px) removed and the `icons` block dropped from `createMetadata` so Next's file convention is used.

## Tests
- `npx tsc --noEmit` — pass
- `npm run lint` — pass (2 pre-existing `<img>` warnings)
- `npm test` — 179 tests; the one failure was a stale assertion in `content/current-cycle.test.ts` (portal must not contain `id="syllabus"` / `>Syllabus<`), written before official syllabus pages existed. Updated to assert the Syllabus tab only links to `/syllabus/<slug>` and never inlines `olympiad.syllabus`; passes.
- `npm run build` — pass

## TODO(owner)
- Replace the auto-generated favicon / apple icon with a purpose-built lamp SVG icon set (the 32px downscale of the full seal is hard to read). See comment in `config/seo.ts`.
- Confirm whether to keep the lower secondary Olympiad-portal sections (Skills, Outcomes, Careers, Guides, Roadmap) or delete them.
- Decide whether `/learn` detailed 7-step guide should be collapsed behind a "Full details" toggle.

## BLOCKED / not done (freeze)
- `app/schools/register/individual/page.tsx` still has a CTA labelled "School registration" (it is under the frozen register tree) and `app/learn/register/register-form.tsx` shows a raw `/schools/register` string; both left untouched.
- No browser/visual regression run on a real phone; layout verified by typecheck, lint, tests and production build only (an attempted local `next start` smoke test hung in the sandbox and was abandoned).
