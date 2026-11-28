# TEJAS Website Error Audit

**Date (UTC):** 2026-11-28  
**Code base:** `feat/parent-friendly-ebook-syllabus-website`  
**Live Production inspected:** `https://tejas.dhe.org.in` (read-only)  
**Backup / Production deploy:** not in scope (HOLD)

---

## Method

- Code inspection of homepage, `/prepare/ebook`, `/learn/*`, `/schools/register`, FAQ, contact, resources, olympiad content.
- Live FAQ and navigation check on Production.
- Issues listed only after reproduction against code and/or live pages.
- Fixes applied on isolated Preview branch only.

---

## Prioritized bug list

| ID | Pri | Issue | Reproduction | Status |
|----|-----|-------|--------------|--------|
| W1 | **P1** | FAQ says school + staff PAN are two separate mandatory fields | Live FAQ “How do schools participate?” + `data/faq.ts` vs form “PAN Number (School / Authorised Staff Member)” + whose-PAN radio | **Fixed** in branch (FAQ aligned to one PAN + whose-PAN) |
| W2 | **P1** | Prepare/resources copy says English/Math e-books “have not been supplied” / Future-Tech-only portal | `data/resources.ts` prepareCategories | **Fixed** |
| W3 | **P1** | `/learn` said account stores “one stream” while registration allows multi-stream | `app/learn/page.tsx` | **Fixed** |
| W4 | **P1** | English olympiad teacher/school guides still instruct A–E levels for current edition | `content/olympiads/english.ts` | **Fixed** (current edition → Classes 3–10; 2025 archive A–E retained) |
| W5 | **P1** | English page claimed “website has not published an English mock test” while portal sells Eng mocks | `content/olympiads/english.ts` preparation roadmap | **Fixed** |
| W6 | **P2** | No official syllabus landing; olympiad `syllabus: []` | Routes missing `/syllabus` | **Fixed** — `/syllabus` + subject pages from Owner DOCX |
| W7 | **P2** | E-book registration is one long form; hard for parents; weak Hindi guidance | `/learn/register` | **Fixed** — 3-step bilingual wizard |
| W8 | **P2** | Payment page under-explains Reported vs Verified / one-UTR-per-stream in Hindi | `/learn/pay` | **Fixed** — parent guide + bilingual status copy |
| W9 | **P3** | `/schools/books` and `/help` 404 if bookmarked | No routes | **Documented** — no current nav links; leave 404 or add redirects later if Owner wants |
| W10 | **P3** | Desktop language toggle; mobile menu lacks equivalent | `TejasNavbar` / i18n | **Open** — usability; not blocking registration |
| W11 | **P3** | Mixed Hindi strings (“सक्रिय streams”) | `config/navigation.ts` | **Open** — cosmetic |
| W12 | **P2** | English olympiad exam pattern on subject page did not match Owner syllabus DOCX bands | `content/olympiads/english.ts` | **Fixed** to official 40/45/50 band summary + link to `/syllabus/english` |

### Not live bugs (clarifications)

- School registration vs e-book registration are separate by design — copy now states this on e-book register.
- Production content remains unpublished for learn books — expected; not a website error.

---

## Safety

No Production deployment, SQL, Storage, payment, or entitlement rule weakening in this audit.
