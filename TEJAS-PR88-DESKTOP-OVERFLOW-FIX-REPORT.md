# TEJAS PR #88 — Desktop Horizontal Overflow Fix (Preview Only)

**Branch:** `content/owner-approved-improvements`  
**Scope:** Preview only. No merge, Production deploy, SQL, or backend/registration behaviour changes.

---

## 1. Root cause

At viewport **1366×768**, desktop navigation (`xl:` / ≥1280px) rendered inside `nav.max-w-7xl` (~1280px):

| Block | Approx. width |
|-------|----------------|
| Logo | 150px |
| Main nav links (8 items, `whitespace-nowrap`) | ~825px |
| CTA cluster (user + Syllabus + E-book + Register Now) | ~363px |

Flex children did not shrink. The CTA cluster painted past the right edge of the centered `max-w-7xl` box to **x ≈ 1436**, so:

- `document.documentElement.scrollWidth` = **1436**
- `window.innerWidth` = **1366**
- **Δ = +70px** document-level horizontal overflow

Horizontal scroll then clipped the left side of the logo, hero heading, and description — matching the attached screenshot.

**Offending element (before):**  
`div.hidden.items-center.gap-2.xl:flex` containing Syllabus / E-book / Register Now (`right: 1436`).

Not caused by `100vw`, negative margins, hero, or syllabus tables. Exam Pattern `overflow-x-auto` is local to the table and was not the document offender.

---

## 2. Fix (no blanket `overflow-x: hidden`)

**Files:**

- `components/layout/TejasNavbar.tsx`
- `components/layout/MegaMenu.tsx`

**Changes:**

1. Removed **duplicate** desktop outline buttons **Syllabus** and **E-book** from the navbar CTA cluster (both already exist in `mainNav` / Learning).
2. Kept **Student sign-in** + **Register Now** as the only desktop CTAs.
3. Tightened nav/MegaMenu horizontal padding slightly (`px-1.5` / `xl:px-2` / `2xl:px-2.5`).
4. Added `w-full min-w-0` on the nav shell and `min-w-0` / `shrink-0` where appropriate so flex layout stays within `max-w-7xl`.
5. Mobile drawer still offers Syllabus / E-book / Register (with `Button asChild`).

Design, typography, navigation destinations, registration links, and backend behaviour are unchanged.

---

## 3. Before / after measurements

### Before (Preview head prior to this fix, `/syllabus/english` @ 1366×768)

| Metric | Value |
|--------|-------|
| `innerWidth` | 1366 |
| `scrollWidth` | 1436 |
| Δ | **+70** |
| Overflow | **yes** |
| Worst offender right edge | CTA group **1436** |

### After (local Playwright matrix — see `docs/qa-screenshots/pr88-overflow-matrix.json`)

All combinations: **scrollWidth ≤ innerWidth** (Δ = 0), `overflow: false`, logo left edge ≥ 0.

| Viewport | Pages checked | `iw` / `sw` | logoLeft |
|----------|---------------|-------------|----------|
| 1366×768 | english, math, FT, home, register | 1366 / 1366 | 75 |
| 1920×1080 | same | 1920 / 1920 | 352 |
| 375×812 | same | 375 / 375 | 16 |
| 390×844 | same | 390 / 390 | 16 |

Screenshots: `docs/qa-screenshots/pr88-overflow-after-{1366,1920,375,390}-*.png`

---

## 4. Commands

| Command | Result |
|---------|--------|
| `npm test` | **PASS** 183/183 |
| `npx tsc --noEmit` | **PASS** |
| `npm run lint` | **PASS** (existing img warnings only) |
| `npm run build` | **PASS** (exit 0) |

---

## 5. Safety

- PR #88 remains open; Preview-only commit.
- No Production deploy, SQL, schema, auth, payment, or registration API changes.
- Registration remains open; Class 4 `5/0` untouched.

Stop for owner review after Preview redeploy.
