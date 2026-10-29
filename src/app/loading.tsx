"use client";

import React, { useEffect, useState } from "react";
import { LoadingSpinner } from "@/components/ui/Loading";
import { useLanguage } from "@/context/LanguageContext";

export default function RootLoading() {
  const { language, t } = useLanguage();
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
    ? t?.loading?.page || "Memuat halaman..."
    : t?.loading?.page || "Loading page...";

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#fcfaf6] dark:bg-[#141211] text-[#1e1b19] dark:text-[#F5F2EB] relative overflow-hidden select-none transition-colors duration-300">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#C29B72]/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-5 z-10 animate-fadeIn">
        {/* Animated Horizon Arc Graphic */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#C29B72]/30 animate-ping opacity-30" />
          <div className="w-14 h-14 rounded-2xl bg-[#141211] bg-gradient-to-br from-[#C29B72]/20 to-[#9E7D63]/15 border border-[#C29B72]/30 flex items-center justify-center p-3 shadow-xl backdrop-blur-md">
            <img
              src="/Horizon-Logo-White.svg"
              alt="Horizon"
              className="w-8 h-8 object-contain filter drop-shadow-md animate-pulse"
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="font-geist text-sm font-semibold tracking-wider uppercase text-zinc-700 dark:text-zinc-300">
            Project Horizon Arc
          </span>
          <LoadingSpinner size="sm" variant="gradient" label={loadingLabel} />
        </div>
      </div>
    </div>
  );
}
