import { currentCycle } from "@/content/current-cycle";
import { siteConfig } from "@/config/seo";
import { faqItems } from "@/data/faq";

export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;
  const faq = faqItems
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join("\n\n");
  const body = `# TEJAS Olympiad 2026–27 — full information

TEJAS Olympiad 2026–27 is organised by the Department of Holistic Education (DHE), Vidya Bharti Institute of Training & Research Trust (VBITR), Kurukshetra. It is conducted in the 6th Edition of Shiksha Mahakumbh.

## Facts

- Subjects and eligibility: English — Classes 3–10; Mathematics — Classes 3–10; Future Tech — Classes 6–10.
- Exam dates: Mathematics 9 December 2026, English 10 December 2026, Future Tech 11 December 2026.
- Exam format: 60 minutes in total (10 minutes OMR practice + 50 minutes answering), offline at the student's own school.
- Registration: opened 3 November 2026, closed 1:00 PM IST on 1 December 2026. Fee ₹150 per student per stream; the school retains ₹30 and remits ₹120 to TEJAS.
- Preparation: e-book + 5 mock tests cost ₹49 per stream in the student portal at ${base}/learn (18 e-books, 90 mock tests published).
- Results: 12 January 2027 (${base}/results).
- Awards: cash prizes, medals and e-certificates.
- Syllabus: ${base}/syllabus (class-wise pages and PDFs for English, Mathematics and Future Tech).
- Contact: ${currentCycle.olympiadEmail}; ${currentCycle.phones.map((phone) => phone.display).join("; ")}; Office: ${currentCycle.address}.

## Frequently asked questions (from ${base}/faq)

${faq}
`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
