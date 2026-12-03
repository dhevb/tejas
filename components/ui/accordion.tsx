"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionItemProps {
  question: string;
  answer: string;
  /** Stable anchor id so support can link straight to a question (Master List J2). */
  id?: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function slugifyQuestion(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function AccordionItem({ question, answer, id, isOpen, onToggle }: AccordionItemProps) {
  const anchorId = id ?? slugifyQuestion(question);
  const panelId = `${anchorId}-panel`;
  return (
    <div id={anchorId} className="scroll-mt-32 border-b border-stone-200 last:border-0">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron rounded-lg"
          aria-expanded={isOpen}
          aria-controls={panelId}
        >
          <span className="font-semibold text-tejas-ink">{question}</span>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-tejas-muted transition-transform",
              isOpen && "rotate-180"
            )}
            aria-hidden
          />
        </button>
      </h3>
      {/*
        Master List J1: the answer is always rendered in the HTML (search
        engines and AI crawlers can read it); it is only visually collapsed.
      */}
      <div id={panelId} role="region" aria-label={question} className={isOpen ? undefined : "hidden"}>
        <p className="pb-5 text-tejas-muted leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}

interface FAQAccordionProps {
  items: { question: string; answer: string; id?: string }[];
  defaultOpen?: number;
}

export function FAQAccordion({ items, defaultOpen = 0 }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-6 shadow-tejas">
      {items.map((item, index) => (
        <AccordionItem
          key={item.question}
          question={item.question}
          answer={item.answer}
          id={item.id}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
}
