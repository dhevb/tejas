# Frontend academic inspection

Read-only inspection of `origin/main` at `8087d752aa6fdf127d64e2c8dd71622b2801271a` (merge of PR #140). No PDF, source, database, or Production file was changed except this report.

Sample-paper text was extracted from the PDF text layer. Class 9 Mathematics and Class 3 Mathematics books, and the Future Tech covers, have no text layer. Those pages were rendered and read as page images. A printed total is treated as verified only when the PDF states it. Question counts below are the totals printed on page 1. A text scan also found question numbers 1 through that total, with no gap, in every sample paper.

## 1. Executive Summary

All 18 sample-paper PDFs are present and were read. Every paper is a multiple-choice OMR paper. Page 1 of each paper says there is no negative marking, one mark per correct answer, four options, and 10 minutes for OMR details plus 50 minutes to answer.

The Sample Papers page does not state a question total or a negative-marking rule. Its English card says “short writing tasks.” The English PDFs contain no writing task. They are reading, grammar, vocabulary, and HOTS multiple-choice questions.

The Class 9 Mathematics book table of contents and `content/syllabus/official-2026-27.ts` list the same 15 topics. The book spells one title “Mensuring Space.” The syllabus spells it “Measuring Space.”

The Fahrenheit conversion items in the Class 3 book are arithmetically correct. On the same printed page, the question “2°C, then dropped by 6°C” has no correct option.

Future Tech covers say Book 1 is Classes 6–8 and Book 2 is Classes 9–10. The subject page says the same. The official syllabus and the Classes 9–10 sample paper still include Book 1 topics for the senior group. The portal catalog’s cover note for Book 1 does not match the cover that was read.

## 2. 18 PDFs Inspection Table

Instructions on every paper, page 1: 50 or 40 or 45 compulsory MCQs; options (A)–(D); one correct option; 1 mark each; no negative marking; 10 min OMR + 50 min answering; blue or black ball pen; no calculator, phone, or other electronic device. Source folder: `public/sample-papers/`.

| File | Class on page 1 | Questions printed | Negative marking | Form | Main sections | Instruction page |
|---|---|---:|---|---|---|---:|
| `english/english-class-3-sample-paper.pdf` | Class 3 | 40 | None | MCQ | Reading; Parts of Speech; Vocabulary; HOTS | 1 |
| `english/english-class-4-sample-paper.pdf` | Class 4 | 40 | None | MCQ | Reading; Parts of Speech; Vocabulary; HOTS | 1 |
| `english/english-class-5-sample-paper.pdf` | Class 5 | 40 | None | MCQ | Reading; Parts of Speech; Vocabulary; HOTS | 1 |
| `english/english-class-6-sample-paper.pdf` | Class 6 | 45 | None | MCQ | Reading; Grammar; Vocabulary; HOTS | 1 |
| `english/english-class-7-sample-paper.pdf` | Class 7 | 45 | None | MCQ | Reading; Grammar; Vocabulary; HOTS | 1 |
| `english/english-class-8-sample-paper.pdf` | Class 8 | 45 | None | MCQ | Reading; Grammar; Vocabulary; HOTS | 1 |
| `english/english-class-9-sample-paper.pdf` | Class 9 | 50 | None | MCQ, including assertion-reason | Reading (assertion and reason); Grammar; Vocabulary; HOTS | 1 |
| `english/english-class-10-sample-paper.pdf` | Class 10 | 50 | None | MCQ, including assertion-reason | Reading (assertion and reason); Grammar; Vocabulary; HOTS | 1 |
| `mathematics/mathematics-class-3-sample-paper.pdf` | Class 3 | 40 | None | MCQ | Multiple-choice; HOTS | 1 |
| `mathematics/mathematics-class-4-sample-paper.pdf` | Class 4 | 40 | None | MCQ | Multiple-choice; HOTS | 1 |
| `mathematics/mathematics-class-5-sample-paper.pdf` | Class 5 | 40 | None | MCQ | Multiple-choice; HOTS | 1 |
| `mathematics/mathematics-class-6-sample-paper.pdf` | Class 6 | 50 | None | MCQ | Multiple-choice; HOTS; Assertion and reasoning | 1 |
| `mathematics/mathematics-class-7-sample-paper.pdf` | Class 7 | 50 | None | MCQ | Multiple-choice; HOTS; Assertion and reasoning | 1 |
| `mathematics/mathematics-class-8-sample-paper.pdf` | Class 8 | 50 | None | MCQ | Multiple-choice; HOTS; Assertion and reasoning | 1 |
| `mathematics/mathematics-class-9-sample-paper.pdf` | Class 9 | 50 | None | MCQ | Multiple-choice; HOTS; Assertion and reasoning | 1 |
| `mathematics/mathematics-class-10-sample-paper.pdf` | Class 10 | 50 | None | MCQ | Multiple-choice; HOTS; Assertion and reasoning | 1 |
| `future-tech/future-tech-classes-6-8-sample-paper.pdf` | 6–8 (Junior) | 40 | None | MCQ | Introduction to IoT; IoT with Arduino | 1 |
| `future-tech/future-tech-classes-9-10-sample-paper.pdf` | 9–10 (Senior) | 50 | None | MCQ | Introduction to IoT; IoT with Arduino; IoT with ESP32; IoT with Raspberry Pi | 1 |

These printed totals match the marks on the subject pages and in `content/syllabus/official-2026-27.ts`: English 40 / 45 / 50, Mathematics 40 / 50, Future Tech 40 / 50.

## 3. English Sample Papers Findings

Page 1 of each English PDF states the question count in the “Total Questions” field and again in instruction 1: “This question paper contains N multiple-choice questions.”

Classes 3–5 passages are narrative comprehension. Classes 6–8 add grammar and vocabulary. Classes 9 and 10 label Section A “Reading Comprehension (Assertion & Reasoning).” Examples of the question form, not a full inventory: Class 10 asks for indirect speech and passive voice; Class 3 uses a reading passage, “The Little Potter of Khurja.”

No English paper asks the student to write a sentence, paragraph, or answer in their own words. The response method on page 1 is shading an OMR circle.

The website card in `content/sample-papers.ts` does not mention 40, 45, or 50, and it does not mention negative marking. Those facts exist in the PDFs and on the English subject pattern in `content/olympiads/english.ts`.

## 4. Maths Sample Papers Findings

Page 1 of each Mathematics PDF uses the same instruction block as English. Classes 3–5 print 40 questions. Classes 6–10 print 50. Classes 6–10 add “Section C – Assertion & Reasoning.” Classes 3–5 use “Section A – Multiple-Choice Questions” and “Section B – Higher Order Thinking Skills (HOTS).”

Opening items show the level without being a topic inventory: Class 3 asks the number after 4,099; Class 4 asks the perimeter of a square of side 6 cm; Class 9 asks `p(2)` for `p(x) = x² − 5x + 6`.

One Class 7 item mentions “−2 for each wrong answer” inside a quiz scenario. That is a word problem. The paper’s own rule, page 1, remains “There is no negative marking.”

`content/sample-papers.ts` describes Mathematics as “Number sense, geometry, patterns, and reasoning for one class.” That does not state a false total or a false marking rule. It also does not say the paper is multiple choice.

## 5. Future Tech Sample Papers Findings

The junior paper, page 1, is labelled “Class / Group 6–8 (Junior)” and has two sections: Introduction to IoT, then IoT with Arduino. Question 1 asks what IoT stands for.

The senior paper, page 1, is labelled “Class / Group 9–10 (Senior)” and has four sections: Introduction to IoT, IoT with Arduino, IoT with ESP32, and IoT with Raspberry Pi. Its first visible question is about Bluetooth Low Energy on a fitness band.

Both papers print “Negative Marking: None” and the same seven general instructions.

The junior paper matches Book 1’s scope. The senior paper tests Book 1 topics and Book 2 topics. That is wider than an exclusive “Book 2 only” mapping.

## 6. Class 9 Maths Academic Review

Source: `content/portal/sources/math-class-09-ebook.pdf`, 147 pages, no text layer. The table of contents was read from PDF page 5. Printed page numbers below are the numbers in that table.

| No. | Topic in the book | Printed page |
|---:|---|---:|
| 1 | Coordinate Geometry | 6 |
| 2 | Polynomials | 13 |
| 3 | Number System | 19 |
| 4 | Introduction to Euclids Geometry | 25 |
| 5 | Lines and Angles | 33 |
| 6 | Sequences and Progressions | 46 |
| 7 | Triangles: Congruence Theorems | 55 |
| 8 | Mensuring Space: Perimeter and Area | 64 |
| 9 | Exploring Algebraic Identities | 76 |
| 10 | 4-Gons Quadrilaterals | 85 |
| 11 | Circles | 94 |
| 12 | Linear Equations in Two Variables | 102 |
| 13 | Surface Area and Volume | 109 |
| 14 | Statistics | 124 |
| 15 | Probability | 133 |

`content/syllabus/official-2026-27.ts`, mathematics class 9, lists the same 15 topics in the same order. No topic is present in only one of the two lists.

Differences of wording, not of coverage:

- Book: “Mensuring Space.” Syllabus: “Measuring Space.” The book spelling is the error. PDF page 5.
- Book: “Introduction to Euclids Geometry.” Syllabus: “Introduction to Euclid's Geometry.”
- Book: “4-Gons Quadrilaterals.” Syllabus: “4-Gons (Quadrilaterals).”

Chapter 1 begins on PDF page 6, footer “CLASS -9” and printed page 6. Its learning objectives include coordinates, quadrants, midpoint, and distance. This inspection did not re-check every formula on that page.

`content/olympiads/mathematics.ts` tells students to “Revise NCERT chapters for your grade.” The Class 9 book titles are the TEJAS list above. “Sequences and Progressions” and “4-Gons” are in that TEJAS list. Calling the preparation source NCERT is a website mismatch with this book.

## 7. Class 3 Fahrenheit Question Review

Source: `content/portal/sources/math-class-03-ebook.pdf`, 89 pages, no text layer. The table of contents is PDF page 5. Temperature is chapter 9 and starts at printed page 74, which is PDF page 74.

PDF page 74 lists the topics covered: conversion of units, types of thermometers, Celsius to Fahrenheit, and Fahrenheit to Celsius.

The Fahrenheit items are in Champion’s Corner on PDF page 77.

1. “Convert the 41°F temperature to degree Celsius(°C).” Options: 5°C, 10°C, 20°C, 30°C.
   `(41 − 32) × 5/9 = 5`. Option A is correct. The arithmetic is right.
2. “Convert the 70°C temperature to degree Fahrenheit(°F).” Options: 148°F, 157°F, 159°F, 158°F.
   `70 × 9/5 + 32 = 158`. Option D is correct. The arithmetic is right.
3. “What is the normal human body temperature in degree Fahrenheit (°F).” Options: 95.6°F, 98.6°F, 96.6°F, 97.6°F.
   Option B, 98.6°F, matches the 37°C body temperature used elsewhere on pages 74 and 77.

The wording “degree Celsius” and “degree Fahrenheit” is singular. The calculations themselves are correct. The chapter opener on page 74 states that these conversions are part of the chapter, so this inspection does not treat the presence of the formula as a mistake.

A different item on PDF page 77 is wrong. “The temperature at night was 2°C. The next morning, it dropped by 6°C. What was the morning temperature?” Options: 5°C, 4°C, 2°C, 9°C. `2 − 6 = −4`, and −4°C is not among the options. Suggested correction: include −4°C as the keyed option. This is not one of the three Fahrenheit conversion items.

## 8. Future Tech Book Mapping Verification

Owner mapping used as the reference: Book 1 is Classes 6–8. Book 2 is Classes 9–10.

| Place | What it says | Matches the owner mapping |
|---|---|---|
| `ft-book-1-ebook.pdf` cover, PDF page 1 | “Future Tech” and “6-8” | Yes |
| `ft-book-1-ebook.pdf` title page, PDF page 2 | “BOOK 1”, “IoT using Arduino”, “For Classes 6 – 8” | Yes |
| `ft-book-2-ebook.pdf` cover, PDF page 1 | “Future Tech” and “9-10” | Yes |
| `ft-book-2-ebook.pdf` title page, PDF page 2 | “BOOK 2”, “IoT using ESP32 and Raspberry Pi”, “For Classes 9 – 10” | Yes |
| `content/olympiads/technology.ts` book description | “Book 1 is for Classes 6–8 and Book 2 is for Classes 9–10.” | Yes |
| `content/portal/catalog.json` `assignedClasses` | Book 1: 6, 7, 8. Book 2: 9, 10 | Yes, for the assigned-class arrays |
| `content/portal/catalog.json` `coverClassStatement` for Book 1 | “Cover: For Classes 6-8 & 9-10. About the series: Book-1 is for both groups.” | No. The cover and title page that were read say 6–8 |
| `content/syllabus/official-2026-27.ts` | Junior group: Book 1. Senior group: “Book 1 and Book 2” | Senior group does not match an exclusive Book 2 mapping |
| `lib/portal/model.ts` `booksForStreamSyllabus` | Classes 9 and 10 receive Book 1 and Book 2 | Same tension as the syllabus |
| Classes 6–8 sample paper | IoT and Arduino only | Agrees with Book 1 |
| Classes 9–10 sample paper | IoT, Arduino, ESP32, and Raspberry Pi | Tests Book 1 material as well as Book 2 |
| `content/sample-papers.ts` | One paper for 6–8 and one paper for 9–10 | The grouping matches. The card does not name the books |

Book 1’s catalog field `mappingStatus` is already `conflict_awaiting_approval`. The cover read in this inspection supports Classes 6–8, not “6–8 and 9–10.”

## 9. Website Copy Mismatches

| Current text | Where | PDF evidence | Suggested text |
|---|---|---|---|
| “Reading, vocabulary, grammar, and short writing tasks for one class.” | `content/sample-papers.ts`, English `description` | Every English PDF, page 1, is multiple choice with OMR shading. No writing task was found. | “Reading, grammar, and vocabulary multiple-choice questions for one class.” |
| “Number sense, geometry, patterns, and reasoning for one class.” | `content/sample-papers.ts`, Mathematics `description` | Mathematics PDFs, page 1, are MCQ papers of 40 or 50 questions. | “Multiple-choice mathematics questions for one class. Classes 3–5 have 40 questions. Classes 6–10 have 50.” |
| “Digital literacy and computational thinking, shared across a class group.” | `content/sample-papers.ts`, Future Tech `description` | Junior PDF: IoT and Arduino. Senior PDF: IoT, Arduino, ESP32, and Raspberry Pi. | “One IoT paper for Classes 6–8, and one IoT paper for Classes 9–10. The senior paper also includes ESP32 and Raspberry Pi.” |
| Sample Papers page does not state totals or “Negative Marking: None.” | `app/sample-papers/page.tsx` and the explorer | Every sample PDF, page 1, prints both. Subject pages already print the matching totals. | If the card should teach the rule, use the printed sentence: “Each correct answer carries 1 mark. There is no negative marking.” Do not invent a different rule. |
| “Revise NCERT chapters for your grade.” | `content/olympiads/mathematics.ts` | Class 9 book contents, PDF page 5, use the TEJAS titles, including “Sequences and Progressions” and “4-Gons.” | “Revise the chapters in the TEJAS Mathematics book for your class.” |
| Book 1 cover note says the cover is for Classes 6–8 and 9–10. | `content/portal/catalog.json`, `ft-book-1.coverClassStatement` | Cover page 1 shows 6-8. Title page 2 says “For Classes 6 – 8.” | “Cover and title page: Classes 6–8. Title: IoT using Arduino.” |

## 10. Recommended Frontend Corrections

These are recommendations only. Nothing in this list was edited.

1. Replace the English card sentence so it does not say “short writing tasks.”
2. Name the Mathematics and Future Tech papers as multiple-choice IoT or mathematics papers, using only the counts printed on page 1.
3. If negative marking is shown, quote the PDF sentence “There is no negative marking.” The sample-paper page currently omits it rather than contradicting it.
4. Replace the Book 1 `coverClassStatement` so it records Classes 6–8.
5. Decide whether the senior syllabus line “Book 1 and Book 2” stays. The covers and `technology.ts` describe an exclusive split. The senior sample paper still contains Book 1 sections.
6. Correct Class 3 PDF page 77, question “dropped by 6°C,” only in a later content revision. The three Fahrenheit conversions do not need a new numerical answer.

## 11. NOT VERIFIED / Missing Evidence

- No sample-paper PDF was missing. All 18 files in `public/sample-papers/` were opened.
- Individual answer keys inside the sample papers were not checked. The inspection verified the printed instructions, form, sections, and stated totals.
- Class 9 and Class 3 books have no text layer. Pages outside the contents pages and the Class 3 temperature chapter, PDF pages 74–77, were not read one by one.
- A skipped question number 18 on Class 3 PDF page 77 was not confirmed. The vision read showed 16, 17, 19, and 20 in one column. That gap is NOT VERIFIED.
- Class 9 formula typography on PDF page 6 was not re-measured from the glyphs, so no formula is marked wrong.
- Whether “Sequences and Progressions” is suitable for Class 9 beyond the fact that the book and the syllabus both include it is NOT VERIFIED as an error.
- Mock-test DOCX files were not used as evidence.

## 12. Owner Decisions Required

1. Should Classes 9–10 be taught and tested on Book 1 as well as Book 2? The covers and the Future Tech subject page say Book 1 is Classes 6–8. The syllabus, `booksForStreamSyllabus`, and the senior sample paper include Book 1 topics for Classes 9–10.
2. Should the Class 3 temperature chapter keep Celsius–Fahrenheit conversion? The arithmetic of the three conversion items is correct, and page 74 lists the conversions as topics. The suitability for Class 3 is a curriculum decision.
3. Should PDF page 77, “2°C dropped by 6°C,” be corrected so −4°C is an option? That item is mathematically unanswered by the printed choices.
4. Should the Sample Papers cards replace “short writing tasks” and the generic Mathematics and Future Tech lines before the next frontend change?

No Production deploy, database write, secret read, or source edit was made for this inspection.
