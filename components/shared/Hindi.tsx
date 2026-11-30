import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { containsDevanagari, splitHindi } from "@/lib/i18n/hindi";

/** Server-safe: mark a piece of Hindi text so assistive technology reads it in Hindi. */
export function Hi({
  children,
  as: Tag = "span",
  className,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag lang="hi" className={cn("font-hindi", className)}>
      {children}
    </Tag>
  );
}

/**
 * Server-safe: render a string that may mix English and Hindi, wrapping each
 * Devanagari run in lang="hi". Plain English strings render unchanged.
 */
export function Bilingual({ text }: { text: string }) {
  if (!containsDevanagari(text)) return <>{text}</>;
  return (
    <>
      {splitHindi(text).map((segment, index) =>
        segment.hindi ? (
          <span key={index} lang="hi">
            {segment.text}
          </span>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
