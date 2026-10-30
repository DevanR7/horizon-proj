"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Language, Translations, translations } from "@/lib/i18n/translations";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  isSwitching: boolean;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem("horizon-lang") as Language | null;
      let initialLang: Language = "en";
      if (stored === "en" || stored === "id") {
        initialLang = stored;
      } else {
        // Auto-detect browser language if available
        const browserLang = navigator.language?.toLowerCase();
        if (browserLang.startsWith("id")) {
          initialLang = "id";
        }
      }
      setLanguageState(initialLang);
      if (typeof document !== "undefined") {
        document.documentElement.lang = initialLang;
        document.cookie = `horizon-lang=${initialLang}; path=/; max-age=31536000; SameSite=Lax`;
      }
    } catch {
      // Storage unavailable fallback
    }

    const handleCustomChange = (e: Event) => {
      const detail = (e as CustomEvent<Language>).detail;
      if (detail === "en" || detail === "id") {
        setLanguageState(detail);
      }
    };
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "horizon-lang" && (e.newValue === "en" || e.newValue === "id")) {
        setLanguageState(e.newValue as Language);
      }
    };

    window.addEventListener("horizon-language-change", handleCustomChange);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("horizon-language-change", handleCustomChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const setLanguage = (lang: Language) => {
    if (lang !== language) {
      setIsSwitching(true);
      setLanguageState(lang);
      try {
        localStorage.setItem("horizon-lang", lang);
        if (typeof document !== "undefined") {
          document.documentElement.lang = lang;
          document.cookie = `horizon-lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
        }
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("horizon-language-change", { detail: lang }));
        }
      } catch {}
      window.setTimeout(() => {
        setIsSwitching(false);
      }, 350);
    }
  };

  const toggleLanguage = () => {
    const nextLang: Language = language === "en" ? "id" : "en";
    setLanguage(nextLang);
  };

  const currentTranslations = translations[language] || translations.en;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: currentTranslations,
        isSwitching,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: "en" as Language,
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: translations.en,
      isSwitching: false,
    };
  }
  return context;
}

// Inline helper component for declarative translations with smooth motion transition
export function T({
  k,
  path,
  fallback,
  className = "",
}: {
  k?: string;
  path?: (t: Translations) => string;
  fallback?: string;
  className?: string;
}) {
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  let val: any = fallback || "";
  try {
    if (k) {
      const parts = k.split(".");
      let curr: any = t;
      for (const p of parts) {
        curr = curr?.[p];
      }
      val = typeof curr === "string" ? curr : fallback || "";
    } else if (path) {
      val = path(t) || fallback || "";
    }
  } catch {
    val = fallback || "";
  }

  if (!mounted) {
    return <span className={className}>{val}</span>;
  }

  return (
    <motion.span
      key={`${language}-${k || ""}-${val}`}
      initial={{ opacity: 0.2, filter: "blur(3px)", y: 1.5 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={cn("inline-block", className)}
    >
      {val}
    </motion.span>
  );
}

// Universal animated text wrapper that smoothly cross-fades and de-blurs when language switches
export function Trans({
  children,
  className = "",
  as = "span",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "span" | "div" | "p" | "h1" | "h2" | "h3";
}) {
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    const FallbackComponent = as;
    return <FallbackComponent className={className}>{children}</FallbackComponent>;
  }

  const MotionComponent = as === "div" ? motion.div : as === "p" ? motion.p : motion.span;

  return (
    <MotionComponent
      key={language}
      initial={{ opacity: 0.2, filter: "blur(3px)", y: 1.5 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={cn(as === "span" ? "inline-block" : "", className)}
    >
      {children}
    </MotionComponent>
  );
}
