"use client";

import { useLanguage } from "@/context/LanguageContext";

export function AdminLoginSecurityFooter() {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <footer className="w-full max-w-4xl flex items-center justify-center gap-2 mt-6 text-zinc-500 dark:text-zinc-400 text-xs z-10 select-none font-sans">
      <span>Horizon</span>
      <span className="text-zinc-400 dark:text-zinc-600">·</span>
      <span>{isId ? "Panel Portofolio" : "Portfolio Console"}</span>
    </footer>
  );
}
