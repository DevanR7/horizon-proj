"use client";

import React, { useEffect, useState } from "react";
import { LoadingSpinner } from "@/components/ui/Loading";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminRootLoading() {
  const { language } = useLanguage();
  const [activeLang, setActiveLang] = useState<"en" | "id">(language);

  // Sync immediately from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("horizon-lang") as "en" | "id" | null;
      if (stored === "en" || stored === "id") {
        setActiveLang(stored);
      } else {
        setActiveLang(language);
      }
    } catch {
      setActiveLang(language);
    }
  }, [language]);

  // Listen to custom horizon-language-change event
  useEffect(() => {
    const handleLangChange = (e: Event) => {
      const customEvent = e as CustomEvent<"en" | "id">;
      if (customEvent.detail === "en" || customEvent.detail === "id") {
        setActiveLang(customEvent.detail);
      }
    };
    window.addEventListener("horizon-language-change", handleLangChange);
    return () => window.removeEventListener("horizon-language-change", handleLangChange);
  }, []);

  const isId = activeLang === "id";
  const loadingLabel = isId
    ? "Memuat konsol admin..."
    : "Loading admin console...";

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f8f7f9] dark:bg-[#131316] text-zinc-900 dark:text-[#e4e1e5] relative overflow-hidden select-none transition-colors duration-300">
      {/* Background ambient light: subtle maroon brand glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#800020]/5 dark:bg-[#800020]/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-5 z-10 animate-fadeIn">
        {/* Horizon Admin Graphic Badge */}
        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] flex items-center justify-center p-3 shadow-xl backdrop-blur-md">
          <img
            src="/Horizon-Logo-White.svg"
            alt="Horizon Admin"
            className="w-8 h-8 object-contain filter drop-shadow-md dark:invert-0 invert"
          />
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="font-geist text-sm font-semibold tracking-wider uppercase text-zinc-700 dark:text-zinc-300">
            Project Horizon Admin
          </span>
          <LoadingSpinner size="sm" variant="maroon" label={loadingLabel} />
        </div>
      </div>
    </div>
  );
}

