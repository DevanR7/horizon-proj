"use client";

import React from "react";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Dynamic Island / Notch floating preferences bar placed on the top-right of the login page.
 */
export function AdminLoginNotch() {
  return (
    <aside
      aria-label="Display and Language Preferences"
      className="fixed top-4 right-4 sm:top-6 sm:right-6 md:right-8 z-50 flex items-center gap-1.5 p-1 sm:p-1.5 pl-2 sm:pl-2.5 rounded-full bg-white/75 dark:bg-[#111216]/85 backdrop-blur-2xl border border-zinc-200/90 dark:border-white/10 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.12)] dark:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.65)] ring-1 ring-black/[0.04] dark:ring-white/[0.07] transition-all duration-300 hover:scale-[1.02] hover:border-zinc-300 dark:hover:border-white/20 select-none group"
    >
      {/* Language Selector (Segmented EN / ID with Globe Icon) */}
      <LanguageToggle
        variant="admin"
        className="bg-transparent dark:bg-transparent border-0 shadow-none p-0 text-xs"
      />

      {/* Sleek Island Divider */}
      <div className="w-px h-3.5 bg-zinc-300/80 dark:bg-white/15 mx-0.5 shrink-0" />

      {/* Theme Mode Switcher */}
      <ThemeToggle className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-0 bg-transparent hover:bg-zinc-200/60 dark:hover:bg-white/[0.08] text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer p-0" />
    </aside>
  );
}
