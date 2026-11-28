# TEJAS Parent-Friendly E-book Registration Plan

**Branch:** `feat/parent-friendly-ebook-syllabus-website`  
**Audience:** Parents with limited technical experience  
**Scope:** Individual e-book purchase journey only (not school Olympiad registration)

---

## Separation from school registration

| Journey | URL | Fee |
|---------|-----|-----|
| School Olympiad registration | `/schools/register` | ₹150 / student-stream (school retains ₹30) |
| Individual e-book account | `/learn/register` → `/learn/pay` | ₹49 / stream |

UI now states this separation on the e-book registration form.

---

## Implemented journey (Preview)

### Step 1 — Student details
- Student name, parent name, mobile, email, school
- Examples / placeholders
- Why we ask (login email, contact)
- Inline validation (mobile 6–9…, email shape, name length)

### Step 2 — Subjects & class
- Multi-stream checkboxes
- ₹49 per stream total
- Warning: do not repurchase already purchased streams
- Class limited to intersection of selected streams

### Step 3 — Password & confirm
- Password ≥ 8
- After-account checklist: dashboard → pay → UTR → Reported vs Verified → open e-book
- Support contacts

### Payment page (`/learn/pay`)
- Parent guide in Hindi/English
- One subject per UTR
- Reported ≠ Verified explained
- Screenshot + UTR both required

### Progress
- Visible 3-step indicator (EN + HI)

---

## Preserved security (unchanged)

- Payment/entitlement RPCs and ₹49 fee
- Multi-stream support
- UTR uniqueness / idempotency
- Auth/session cookies
- PDF access + mock entitlement + FT companion rules
- No RLS / Storage / auth weakening

---

## Remaining UX (optional Owner follow-ups)

- Full Hindi locale for every portal string via i18n toggle on mobile
- Video embed on `/learn/register` after Owner records video
- Optional SMS reminders (needs separate product auth)

---

## Owner approval to ship

Separate authorization required to merge this branch / deploy Production. Preview first.
