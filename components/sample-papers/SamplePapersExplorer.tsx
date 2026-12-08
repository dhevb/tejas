"use client";

import { useEffect, useState } from "react";
import { BookOpen, Cpu, FileText } from "lucide-react";
import { AnalyticsEvents } from "@/lib/analytics/events";
import {
  formatSamplePaperSize,
  papersForSubject,
  resolveSamplePaper,
  SAMPLE_PAPER_SUBJECTS,
  type SamplePaperSubjectId,
} from "@/content/sample-papers";

const icons = {
  english: BookOpen,
  mathematics: FileText,
  "future-tech": Cpu,
} as const;

export function SamplePapersExplorer() {
  const [subject, setSubject] = useState<SamplePaperSubjectId | null>(null);
  const [classNumber, setClassNumber] = useState<number | null>(null);

  useEffect(() => {
    AnalyticsEvents.samplePapersPageView();
  }, []);

  const selectedSubject = SAMPLE_PAPER_SUBJECTS.find((item) => item.id === subject);
  const papers = subject ? papersForSubject(subject) : [];
  const selectedPaper = subject && classNumber ? resolveSamplePaper(subject, classNumber) : undefined;

  function chooseSubject(next: SamplePaperSubjectId) {
    setSubject(next);
    setClassNumber(null);
    AnalyticsEvents.samplePaperSubjectSelected(next);
  }

  function chooseClass(next: number) {
    if (!subject) return;
    setClassNumber(next);
    const paper = resolveSamplePaper(subject, next);
    if (paper) AnalyticsEvents.samplePaperClassSelected(subject, paper.classLabel);
  }

  return (
    <div id="papers" className="scroll-mt-28">
      <div className="grid gap-4 md:grid-cols-3">
        {SAMPLE_PAPER_SUBJECTS.map((item) => {
          const Icon = icons[item.id];
          const active = subject === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => chooseSubject(item.id)}
              aria-pressed={active}
              className={`rounded-3xl border bg-white p-5 text-left shadow-tejas transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron ${
                active ? "border-tejas-saffron" : "border-tejas-border hover:border-tejas-saffron/50"
              }`}
            >
              <Icon className="h-6 w-6 text-tejas-saffron" aria-hidden />
              <h2 className="mt-4 text-xl font-bold text-tejas-blue">{item.label}</h2>
              <p className="mt-2 text-sm leading-relaxed text-tejas-muted">{item.description}</p>
              <p className="mt-3 text-sm leading-relaxed text-tejas-ink">{item.questionBands}</p>
              <p className="mt-2 text-sm leading-relaxed text-tejas-ink">{item.marking}</p>
              <p className="mt-3 text-sm font-semibold text-tejas-ink">{item.classRange}</p>
              <p className="mt-1 text-sm text-tejas-muted">{item.arrangement}</p>
              <span className="mt-4 inline-flex text-sm font-semibold text-tejas-saffron">View Sample Papers</span>
            </button>
          );
        })}
      </div>

      {selectedSubject && (
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-tejas-ink">Choose a class</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-tejas-muted">
            {selectedSubject.id === "future-tech"
              ? "Future Tech has two common papers. Class 6, 7, or 8 downloads the Classes 6–8 paper. Class 9 or 10 downloads the Classes 9–10 paper."
              : `${selectedSubject.label} has one free PDF for each class from 3 to 10.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={`${selectedSubject.label} classes`}>
            {selectedSubject.classes.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseClass(item)}
                aria-pressed={classNumber === item}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron ${
                  classNumber === item ? "bg-tejas-saffron text-white" : "bg-white text-tejas-ink ring-1 ring-tejas-border"
                }`}
              >
                Class {item}
              </button>
            ))}
          </div>
          {selectedPaper && selectedSubject.id === "future-tech" && (
            <p className="mt-4 text-sm font-medium text-tejas-ink" role="status">
              Class {classNumber} uses the {selectedPaper.classLabel} common sample paper.
            </p>
          )}
        </div>
      )}

      {papers.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {papers.map((item) => {
            const highlighted = selectedPaper?.id === item.id;
            return (
              <article
                key={item.id}
                className={`rounded-3xl border bg-white p-5 shadow-tejas ${highlighted ? "border-tejas-saffron" : "border-tejas-border"}`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-tejas-saffron">Free Sample Paper</p>
                <h3 className="mt-2 text-lg font-bold text-tejas-ink">{item.subjectLabel}</h3>
                <p className="mt-1 text-sm text-tejas-muted">{item.classLabel}</p>
                <p className="mt-2 text-sm leading-relaxed text-tejas-ink">{item.questions} multiple-choice questions. Each correct answer carries 1 mark. There is no negative marking.</p>
                {item.subject === "future-tech" && (
                  <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
                    This one PDF is common to {item.classLabel}. It is not a separate paper for each class.
                  </p>
                )}
                <p className="mt-3 text-sm text-tejas-ink">PDF · {formatSamplePaperSize(item.bytes)}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={item.href}
                    download={item.filename}
                    onClick={() => AnalyticsEvents.samplePaperDownload(item.id)}
                    className="inline-flex min-h-11 items-center rounded-xl bg-tejas-saffron px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-blue"
                  >
                    Download PDF
                  </a>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-tejas-blue ring-1 ring-tejas-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron"
                  >
                    Preview PDF
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
