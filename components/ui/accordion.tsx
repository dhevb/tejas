"use client";

interface FAQAccordionProps {
  items: { question: string; answer: string }[];
  defaultOpen?: number;
}

/** Answers stay in the server HTML. A closed <details> element still contains its answer. */
export function FAQAccordion({ items, defaultOpen = 0 }: FAQAccordionProps) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-6 shadow-tejas">
      {items.map((item, index) => (
        <details
          key={item.question}
          open={index === defaultOpen}
          className="border-b border-stone-200 py-1 last:border-0"
        >
          <summary className="cursor-pointer list-none py-4 font-semibold text-tejas-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron rounded-lg [&::-webkit-details-marker]:hidden">
            {item.question}
          </summary>
          <p className="pb-5 text-tejas-muted leading-relaxed">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
