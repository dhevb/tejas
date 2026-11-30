"use client";

import type { ElementType } from "react";
import { useI18n } from "@/lib/i18n/context";
import type { LocalizedString } from "@/content/types";

interface LocalizedTextProps {
  text: LocalizedString;
  as?: ElementType;
  className?: string;
}

export function LocalizedText({ text, as: Tag = "span", className }: LocalizedTextProps) {
  const { t, locale } = useI18n();
  // Hindi output must carry lang="hi" so screen readers switch voice.
  return (
    <Tag className={className} lang={locale === "hi" ? "hi" : undefined}>
      {t(text)}
    </Tag>
  );
}

/** Server-safe: pass locale explicitly */
export function getLocalized(text: LocalizedString, locale: "en" | "hi" = "en") {
  return text[locale];
}
