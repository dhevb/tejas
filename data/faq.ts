import type { FAQItem } from "@/types";

/**
 * Master List J: answers use only verified TEJAS facts. Questions that need an
 * Owner decision (exam start time, roll-number delivery, what to bring,
 * absence and tie-break rules) are deliberately not answered here.
 */
export const faqItems: FAQItem[] = [
  {
    category: "General",
    question: "What is TEJAS?",
    answer:
      "TEJAS (Talent Exploration for Junior Aspiring Scholars) is the Olympiad conducted by the Department of Holistic Education. The current cycle is TEJAS Olympiad 2026–27.",
  },
  {
    category: "General",
    question: "What is the relationship between TEJAS and Shiksha Mahakumbh?",
    answer:
      "The 1st DHE English Olympiad (2025) was conducted under Shiksha Mahakumbh 5th Edition. TEJAS Olympiad 2026–27 is placed in the 6th Edition of Shiksha Mahakumbh and is administered by the Department of Holistic Education, a unit of Vidya Bharti Institute of Training & Research Trust.",
  },
  {
    category: "General",
    question: "What was the 1st DHE English Olympiad?",
    answer:
      "Conducted 13–16 October 2025 across 25 schools in Punjab, Haryana and Chandigarh with 10,040+ students (Classes I–X). Organised by Olympiad Cell, DHE in collaboration with English Connection under Shiksha Mahakumbh 5th Edition. MCQ format with OMR sheets.",
  },
  {
    category: "Olympiads",
    question: "Which Olympiads are active in the current TEJAS edition?",
    answer:
      "TEJAS Mathematics on 9 December 2026 and TEJAS English on 10 December 2026 are for Classes 3–10. TEJAS Future Tech on 11 December 2026 is for Classes 6–10. The examinations are offline, at the participating schools. Results to be declared on 12 January 2027.",
  },
  {
    category: "Registration",
    question: "How do schools participate?",
    answer:
      "School registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026. New school and individual registrations are no longer accepted. The registration fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120 to TEJAS. Schools with a pending payment upload the proof from their confirmation page. Write to tejas@dhe.org.in or call +91 99886 90588 or +91 79034 31900.",
  },
  {
    category: "Exams",
    id: "exam-day",
    question: "What is the exam format?",
    answer:
      "The exam is MCQ on an OMR sheet: OMR Filling 10 minutes, Answering 50 minutes, Total Duration 60 minutes, offline at participating schools. Each subject page (Mathematics, English, Future Tech under Olympiads) publishes the total marks by class in its Exam Pattern table.",
  },
  {
    category: "Exams",
    id: "exam-venue",
    question: "Where is the exam held?",
    answer:
      "At the student's own school. Schools receive the question papers and OMR sheets and conduct the exam on campus on 9, 10 or 11 December 2026, by stream.",
  },
  {
    category: "Exams",
    question: "What are the examination levels?",
    answer:
      "In 2026–27 there is a separate paper and prizes for each class: English and Mathematics are for Classes 3–10 and Future Tech is for Classes 6–10. In the 2025 English Olympiad, levels were grouped: Level A: Class I–II, Level B: Class III–IV, Level C: Class V–VI, Level D: Class VII–VIII, Level E: Class IX–X.",
  },
  {
    category: "Awards",
    question: "What awards do winners receive?",
    answer:
      "Every participant receives an e-certificate. Outstanding students receive gold, silver, and bronze medals. Overall toppers in each class, in every stream, across participating schools receive ₹3,100, ₹2,100, ₹1,500, and ten consolation prizes of ₹500 each. School-level winners receive certificates and medals. The school with the highest student participation is recognised, and its principal receives a Certificate of Appreciation.",
  },
  {
    category: "Preparation",
    question: "Are mock tests and resources free?",
    answer:
      "Syllabus PDFs and official documents are free. E-books with 5 mock tests cost ₹49 per stream.",
  },
  {
    category: "Portal",
    id: "ebook-after-payment",
    question: "When does the e-book open after payment?",
    answer:
      "After your payment is verified — usually within 1 hour — the e-book and its 5 mock tests open in your student dashboard. If it takes longer, write to tejas@dhe.org.in with the UTR.",
  },
  {
    category: "Portal",
    question: "Is the ₹49 per stream or per student?",
    answer:
      "₹49 per stream (subject). Each stream's e-book includes its 5 mock tests. Pay for each subject separately — one transfer and one UTR per subject.",
  },
  {
    category: "Portal",
    id: "mock-test-attempts",
    question: "How many attempts does a mock test allow?",
    answer:
      "One attempt per mock test. A mock test runs for 30 minutes; answer every question before submitting, and do not close the page, switch device or let the phone lock during the test. If a test closes early, write to tejas@dhe.org.in for help.",
  },
  {
    category: "Portal",
    id: "forgot-password",
    question: "I forgot my password. What should I do?",
    answer:
      "Write to tejas@dhe.org.in from the registered email with the student's name and class. Do not create a second account.",
  },
  {
    category: "Portal",
    question: "Can I download the e-book?",
    answer:
      "No. E-books open only inside the student portal, for the account that paid for the stream.",
  },
  {
    category: "Results",
    id: "results-date",
    question: "When will the results be declared?",
    answer:
      "Results for TEJAS Olympiad 2026–27 will be declared on 12 January 2027 and will be announced on the results page of this website.",
  },
  {
    category: "Future",
    question: "What Olympiads are planned next?",
    answer:
      "Science, Hindi, Sanskrit, General Knowledge, AI, Coding, and Innovation are listed as coming soon. They are not open for TEJAS Olympiad 2026–27, and no launch date has been published.",
  },
];
