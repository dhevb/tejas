# TEJAS Master Prompt v2 — P4b Search Readiness Report

- **Branch:** `seo/p4b-search-readiness` (isolated worktree `tejas-p4b`)
- **PR base:** `fix/p0-p1-p2a-master-prompt-v2`
- **Freeze:** registration code, API routes, schemas and forms untouched. The only school-register change is the `metadata` title in `app/schools/register/page.tsx` (H1 and body unchanged).

## Assumption to confirm

The "prompt examples" for titles/H1 were not in the repository or in the task text. Titles and H1s below follow the keyword-first pattern (`TEJAS Olympiad 2026–27 …`) built only from facts already on the site. Owner can swap wording; the strings sit at the top of each `page.tsx`.

## 1. Keyword-first titles and H1

`createMetadata` gained `titleAbsolute` (no ` | TEJAS` suffix) and `ogImage`.

| Page | `<title>` | H1 |
|---|---|---|
| `/` | TEJAS Olympiad 2026–27 \| Maths, English & Future Tech Olympiad | TEJAS Olympiad 2026–27: Maths, English & Future Tech (tagline "Find your spark..." kept as eyebrow) |
| `/olympiads` | TEJAS Olympiads 2026–27: Maths, English & Future Tech Exams | TEJAS Olympiad 2026–27: Mathematics, English & Future Tech |
| `/olympiads/{math,english,technology}` | TEJAS {Stream} Olympiad 2026–27: Classes …, Exam {date} | {Stream} Olympiad 2026–27 |
| `/syllabus` | TEJAS Olympiad Syllabus 2026–27: Class-wise Maths, English & Future Tech | TEJAS Olympiad Syllabus 2026–27 · पाठ्यक्रम |
| `/syllabus/{subject}` | TEJAS {Stream} Olympiad Syllabus 2026–27: Class N to M | same |
| `/learn` | TEJAS Olympiad E-book & Mock Tests, ₹49 per Stream \| Parent Guide | TEJAS E-book and Mock Tests for Olympiad Preparation |
| `/faq` | TEJAS Olympiad FAQ: Registration, Exam Dates, Fees & Results | TEJAS Olympiad 2026–27: Frequently Asked Questions |
| `/hall-of-fame` | TEJAS Olympiad Hall of Fame: 1st DHE English Olympiad 2025 Toppers | TEJAS Hall of Fame: 1st DHE English Olympiad 2025 |
| `/about` | About TEJAS Olympiad 2026–27 \| Department of Holistic Education (DHE) | About TEJAS Olympiad 2026–27 |
| `/documents` | TEJAS Olympiad 2026–27 Brochure & Invitation (Official PDF Documents) | TEJAS Olympiad 2026–27 brochure, invitation and 2025 report |
| `/schools/register` | TEJAS Olympiad School Registration 2026–27: Register Your School | unchanged (frozen) |

## 2. Structured data (`lib/seo/json-ld.ts`)

- **Organization:** `@id`, logo (`/brand/tejas-logo.jpg`), PostalAddress (E7, Orchid Towers, Sector-125, SAS Nagar, Punjab 140301), contactPoint (support email + first published phone), `sameAs: ["https://www.dhe.org.in"]`.
  - `foundingDate` is **not emitted**. `TODO(owner): foundingDate` marks the spot. No date was supplied, so none was invented.
- **Olympiad pages:** `Course` removed. `Event` added (offline attendance, scheduled, organiser DHE, Offer ₹150 from registration window). Dates come from the new `EXAM_DATE_BY_STREAM` in `content/current-cycle.ts` (9 / 10 / 11 Dec 2026). A test checks every Olympiad calendar matches it.
- **BreadcrumbList:** `/syllabus`, `/syllabus/{subject}`, `/hall-of-fame`, `/learn`, `/documents` (already on FAQ, about, Olympiad pages).
- **Product** on `/learn`: ₹49 INR, no ratings or reviews.
- **dateModified:** `WebPage`/`AboutPage`/`CollectionPage` node on home, Olympiads, syllabus, learn, FAQ, HoF, about, documents, glance page. Value is `CONTENT_LAST_UPDATED_ON` (2026-11-30), also used for the sitemap `lastModified`.
- **Visible "Last updated: 30 November 2026"** line (`components/seo/LastUpdated.tsx`) on the same key pages.

## 3. Internal links

- Olympiad page → new "Prepare for …" section: that stream's syllabus, `/learn` (₹49), `/about/tejas-olympiad`. (Hero already linked syllabus and e-book.)
- Syllabus subject page → added `/learn` link beside the existing Olympiad link. Syllabus index → links to the three Olympiad pages and `/learn`.
- `/learn` → links to the three Olympiad pages (syllabus links already existed). `/olympiads` → links to syllabus, learn, glance page.
- **Footer verified:** already lists `/syllabus`, `/syllabus/english|mathematics|technology` and **Individual registration** (`/schools/register/individual`). Added "TEJAS at a glance" to the footer.
- Individual registration is also linked in the body of `/schools/register` (unchanged).

## 4. `llms.txt` and `llms-full.txt`

Route handlers `app/llms.txt/route.ts` and `app/llms-full.txt/route.ts` (static `text/plain`) call `lib/seo/llms.ts`.

- **Sources (allow-list):** `current-cycle`, `officialSyllabi` (exam pattern questions/marks/sections and class-wise chapters), `faqItems`, active Olympiad name/grades/description/eligibility.
- **Left out:** e-book/mock-test content and sample questions, answer keys, payment/bank/UTR details, registrations, convener name, phone numbers (FAQ phone numbers are redacted to "see /contact"). Only `tejas@dhe.org.in` appears.
- **Exam duration omitted** from the syllabus bands and stated as "to be confirmed" (D1).
- Tests scan the output for extra emails, phone numbers, convener name, "answer key", UTR/IFSC/account and sample-question text.

## 5. `/about/tejas-olympiad`

New page: at-a-glance table plus question-style H2s (What is…, Who organises…, Which classes…, When are the exams and results…, How long is the exam…, How do schools register…, How can students prepare…). Same Q&A feeds `FAQPage` JSON-LD. In the sitemap, footer and linked from about, Olympiads and each Olympiad page.

`TODO(owner): D1` — exam duration. The page shows "To be confirmed". Existing Olympiad data holds conflicting durations (Mathematics 60 min, Future Tech 45 min, English 50+10 min; syllabus says 50 min + 10 min), so none was used.

## 6. IndexNow

`public/735cd8a735cd8a735cd8a735cd8a735cd.txt` kept. `docs/INDEXNOW-BLOCKED-D9.md` records **BLOCKED D9** for `scripts/indexnow-ping.ts` (not created). Existing `scripts/post-launch.mjs` is unchanged.

## 7. Open Graph images

Added `opengraph-image` routes for `/olympiads`, `/syllabus`, `/learn`, `/results` (shared card in `lib/seo/og-card.tsx`). Pages now pass `ogImage` to `createMetadata`, because an explicit `openGraph.images` otherwise overrides the file route (found in the first build; fixed). Olympiad detail and syllabus subject pages reuse the section card. `robots.ts` allows `/learn/opengraph-image` while `/learn/` stays blocked. The `/learn` card says "Rs. 49" because `next/og` tries to download a font for `₹` at build time and failed offline.

## Verification

- `npm test`: 196/196 pass (17 new tests in `lib/seo/seo.test.ts`, added to the `test` script).
- `npx tsc --noEmit`: clean.
- `npm run lint`: 0 errors (only the existing `<img>` warnings, plus one in the new OG card that matches the existing `app/opengraph-image.tsx`).
- `npm run build`: passes. Built HTML checked: Olympiad page has `Event`, `WebPage`, `BreadcrumbList` and no `Course`; `og:image` points at the section cards; glance page H2s present; `/llms.txt` and `/llms-full.txt` prerender as static.

## Not done / owner items

- D1 exam duration, `foundingDate`, D9 IndexNow script.
- `/learn` is `force-dynamic`, so its JSON-LD was checked in source and tests, not in prerendered HTML.
- No live Google Rich Results or social-card validation was run (needs a deployed URL).
