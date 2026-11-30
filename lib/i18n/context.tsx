"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";

export type Locale = "en" | "hi";

interface I18nContextValue {
  locale: Locale;
  /** No-op: public website is English-only; तेजस brand lockup is the only Hindi text retained. */
  setLocale: (locale: Locale) => void;
  t: <T extends Record<"en", string>>(strings: T) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const setLocale = useCallback((_locale: Locale) => {
    /* Language toggle removed — site remains English-only. */
  }, []);

  const t = useCallback(<T extends Record<"en", string>>(strings: T) => strings.en, []);

  return (
    <I18nContext.Provider value={{ locale: "en", setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
