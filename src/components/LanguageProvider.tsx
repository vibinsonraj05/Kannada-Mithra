"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { uiCopy, type UiCopyKey } from "@/lib/ui-copy";
import type { UiLanguageCode } from "@/lib/ui-languages";

type LanguageContextValue = {
  language: UiLanguageCode;
  setLanguage: (language: UiLanguageCode) => void;
  t: (key: UiCopyKey, values?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage: UiLanguageCode }) {
  const [language, setLanguageState] = useState(initialLanguage);
  const [translatedCopy, setTranslatedCopy] = useState<Record<string, string>>({});
  const [translatedLanguage, setTranslatedLanguage] = useState<UiLanguageCode>("en");
  const setLanguage = useCallback((nextLanguage: UiLanguageCode) => {
    setLanguageState(nextLanguage);
    localStorage.setItem("kannadamitra-ui-language", nextLanguage);
  }, []);

  useEffect(() => {
    if (language === "en") return;

    const cacheKey = `kannadamitra-ui-copy-v1-${language}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const messages = JSON.parse(cached) as Record<string, string>;
        Promise.resolve().then(() => {
          setTranslatedCopy(messages);
          setTranslatedLanguage(language);
        });
        return;
      } catch {
        localStorage.removeItem(cacheKey);
      }
    }

    const controller = new AbortController();
    fetch(`/api/ui-language?language=${language}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load the selected language.");
        return (await response.json()) as { messages: Record<string, string> };
      })
      .then(({ messages }) => {
        if (controller.signal.aborted) return;
        setTranslatedCopy(messages);
        setTranslatedLanguage(language);
        localStorage.setItem(cacheKey, JSON.stringify(messages));
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("Could not load app language", error);
      });

    return () => controller.abort();
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    t: (key, values) => {
      let message = (language === "en" ? uiCopy[key] : translatedLanguage === language ? translatedCopy[key] : undefined) ?? uiCopy[key] ?? String(key);
      if (values) {
        for (const [name, replacement] of Object.entries(values)) {
          message = message.replaceAll(`{${name}}`, String(replacement));
        }
      }
      return message;
    },
  }), [language, setLanguage, translatedCopy, translatedLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
