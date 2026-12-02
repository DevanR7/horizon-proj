"use client";

import React from "react";
import Link from "next/link";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useLanguage } from "@/context/LanguageContext";

export interface PublicErrorFrameProps {
  children: React.ReactNode;
}

/**
 * Lightweight, database-free shell for error boundaries and HTTP status views
 * so pages render consistently even when PostgreSQL or upstream services fail.
 */
export function PublicErrorFrame({ children }: PublicErrorFrameProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#f8f9ff] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 font-sans relative selection:bg-sky-500/30 selection:text-white">
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b0f17]/90">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-2.5 text-slate-900 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg px-1"
            aria-label="Horizon Home"
          >
            <AnimatedHorizonLogo size={24} className="text-slate-900 dark:text-slate-100" />
            <span className="font-geist font-bold text-sm tracking-tight">Horizon</span>
          </Link>

          <nav aria-label="Navigasi Cepat" className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Link href="/projects" className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors">
              {isId ? "Proyek" : "Projects"}
            </Link>
            <Link href="/experience" className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors">
              {isId ? "Pengalaman" : "Experience"}
            </Link>
            <Link href="/about" className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors">
              {isId ? "Tentang" : "About"}
            </Link>
            <Link href="/contact" className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors">
              {isId ? "Kontak" : "Contact"}
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">{children}</main>

      <footer className="w-full border-t border-slate-200 dark:border-slate-800 pt-5 pb-20 sm:pb-6 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>Horizon Portfolio</span>
          <Link
            href="/contact"
            className="font-medium text-sky-700 dark:text-sky-400 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
          >
            {isId ? "Laporkan kendala melalui Kontak" : "Report an issue via Contact"}
          </Link>
        </div>
      </footer>
    </div>
  );
}
