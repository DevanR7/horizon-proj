"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { PortfolioErrorState } from "@/components/portfolio/PortfolioErrorState";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-sans-local",
  display: "swap",
  weight: "200 800",
  preload: true,
});

const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--font-geist-local",
  display: "swap",
  weight: "100 900",
  preload: true,
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--font-mono-local",
  display: "swap",
  weight: "100 900",
  preload: false,
});

export default function GlobalRootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const detectedTheme = useSyncExternalStore<"dark" | "light">(
    () => () => {},
    () => {
      try {
        return localStorage.getItem("horizon-theme") === "light" ? "light" : "dark";
      } catch {
        return "dark";
      }
    },
    () => "dark"
  );

  const detectedLang = useSyncExternalStore<"id" | "en">(
    () => () => {},
    () => {
      try {
        const storedLang = localStorage.getItem("horizon-lang");
        if (storedLang === "id" || storedLang === "en") return storedLang;
        return navigator.language?.toLowerCase().startsWith("en") ? "en" : "id";
      } catch {
        return "id";
      }
    },
    () => "id"
  );

  const [themeOverride, setThemeOverride] = useState<"dark" | "light" | null>(null);
  const [langOverride, setLangOverride] = useState<"id" | "en" | null>(null);

  const theme = themeOverride ?? detectedTheme;
  const lang = langOverride ?? detectedLang;

  useEffect(() => {
    console.error("[GlobalRootError] Root layout exception caught:", error);
  }, [error]);

  const isId = lang === "id";

  return (
    <html
      lang={lang}
      className={`${theme} ${plusJakartaSans.variable} ${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <title>{isId ? "500: Kendala Sistem | Horizon" : "500: System Error | Horizon"}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-screen w-full flex flex-col justify-between bg-[#f8f9ff] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 font-sans antialiased">
        <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b0f17]/90">
          <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-slate-900 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              <AnimatedHorizonLogo size={24} className="text-slate-900 dark:text-slate-100" />
              <span className="font-geist font-bold text-sm tracking-tight">Horizon</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = lang === "id" ? "en" : "id";
                  setLangOverride(next);
                  try {
                    localStorage.setItem("horizon-lang", next);
                  } catch {}
                }}
                className="min-h-[44px] min-w-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101726] text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162032] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                aria-label={isId ? "Ganti bahasa" : "Switch language"}
              >
                {lang.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = theme === "dark" ? "light" : "dark";
                  setThemeOverride(next);
                  try {
                    localStorage.setItem("horizon-theme", next);
                  } catch {}
                }}
                className="min-h-[44px] px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101726] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162032] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {theme === "dark" ? (isId ? "Mode Terang" : "Light") : isId ? "Mode Gelap" : "Dark"}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center">
          <PortfolioErrorState
            type="500"
            error={error}
            reset={reset}
            languageOverride={lang}
          />
        </main>

        <footer className="w-full border-t border-slate-200 dark:border-slate-800 pt-5 pb-20 sm:pb-6 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>Horizon Portfolio</span>
            <Link
              href="/"
              className="font-medium text-sky-700 dark:text-sky-400 hover:underline"
            >
              {isId ? "Muat ulang ke Beranda" : "Return to Home"}
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
