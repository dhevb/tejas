import { currentCycle } from "@/content/current-cycle";
import { siteConfig } from "@/config/seo";

export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;
  const body = `# TEJAS Olympiad 2026–27

> TEJAS Olympiad 2026–27 is organised by the Department of Holistic Education (DHE), Vidya Bharti Institute of Training & Research Trust (VBITR), Kurukshetra. It is conducted in the 6th Edition of Shiksha Mahakumbh.

## Key facts

- Subjects: English (Classes 3–10), Mathematics (Classes 3–10), Future Tech (Classes 6–10).
- Exam dates: Mathematics 9 December 2026, English 10 December 2026, Future Tech 11 December 2026. Each exam is 60 minutes (10 minutes OMR practice + 50 minutes answering), held offline at the student's own school.
- Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.
- Registration fee: ₹150 per student per stream (the school retains ₹30 and remits ₹120 to TEJAS).
- E-book + 5 mock tests: ₹49 per stream in the student portal (18 e-books and 90 mock tests published).
- Results will be declared on 12 January 2027.
- Awards: cash prizes, medals and e-certificates.
- Contact: ${currentCycle.olympiadEmail}, ${currentCycle.phones.map((phone) => phone.display).join(", ")}. Office: ${currentCycle.address}.

## Main pages

- [Home](${base}/): cycle overview and exam-day information.
- [Olympiads](${base}/olympiads): the three 2026–27 subjects.
- [Syllabus](${base}/syllabus): class-wise syllabus for all subjects, with PDFs.
- [FAQ](${base}/faq): answers about registration, exams, preparation and awards.
- [Student portal guide](${base}/learn): how e-books and mock tests work.
- [Schools](${base}/schools): information for schools; school registration is closed for this cycle.
- [Hall of Fame](${base}/hall-of-fame): winners of the 1st DHE English Olympiad 2025.
- [Contact](${base}/contact): official contact channels.
- [Results](${base}/results): results information for 12 January 2027.

## Full text

- [llms-full.txt](${base}/llms-full.txt): key facts plus the complete FAQ.
`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
