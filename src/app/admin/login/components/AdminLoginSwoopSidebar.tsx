"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useLanguage } from "@/context/LanguageContext";
import {
  Home,
  Globe,
  Sun,
  Moon,
  FolderGit2,
  Layers,
} from "lucide-react";
import { motion } from "motion/react";

interface AdminLoginSwoopSidebarProps {
  className?: string;
}

/**
 * Komponen Cadangan (Spare / Standby):
 * Curved / Swoop Edge Protruding Sidebar dengan tombol Theme Switcher (Squircle Prominen),
 * Language Switcher, dan Quick Nav Links.
 *
 * Cara Mengaktifkan:
 * Ubah `ENABLE_SWOOP_SIDEBAR = true` di file `AdminLoginWelcoming.tsx`.
 */
export function AdminLoginSwoopSidebar({ className = "" }: AdminLoginSwoopSidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useLanguage();

  const isLight = theme === "light";
  const isId = language === "id";

  return (
    <div
      aria-label="Protruding Swoop Navigation Rail"
      className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 w-[58px] sm:w-[62px] h-[340px] select-none ${className}`}
    >
      {/* Organic Swoop Shape (SVG Silhouette with Soft Glow Shadow) */}
      <svg
        viewBox="0 0 60 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_12px_30px_rgba(108,53,222,0.45)] dark:drop-shadow-[0_16px_36px_rgba(0,0,0,0.7)]"
      >
        <defs>
          <linearGradient id="spareSwoopGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="50%" stopColor="#6c35de" />
            <stop offset="100%" stopColor="#581c87" />
          </linearGradient>
        </defs>
        <path
          d="M 0,0 C 0,22 60,22 60,44 L 60,296 C 60,318 0,318 0,340 Z"
          fill="url(#spareSwoopGradient)"
        />
      </svg>

      {/* Rail Items Container: perfectly aligned within the straight body (y=44 to y=296) */}
      <div className="relative z-10 w-full h-full pt-[46px] pb-[46px] px-2 flex flex-col items-center justify-between">
        {/* Item 1: Theme Switcher (Prominent Squircle) */}
        <button
          type="button"
          onClick={toggleTheme}
          title={
            isLight
              ? isId
                ? "Mode Terang (Klik untuk Mode Gelap)"
                : "Light Mode (Click for Dark)"
              : isId
              ? "Mode Gelap (Klik untuk Mode Terang)"
              : "Dark Mode (Click for Light)"
          }
          aria-label="Toggle Theme Mode"
          className="group relative w-10 h-10 rounded-2xl bg-white dark:bg-[#161224] text-[#6c35de] dark:text-violet-300 shadow-[0_6px_18px_rgba(0,0,0,0.18)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)] flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200"
        >
          {isLight ? (
            <Sun className="w-4 h-4 text-amber-500 hover:rotate-45 transition-transform duration-300" />
          ) : (
            <Moon className="w-4 h-4 text-violet-600 dark:text-violet-300 hover:-rotate-12 transition-transform duration-300" />
          )}

          {/* Floating Tooltip */}
          <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-zinc-900/90 dark:bg-white/95 text-white dark:text-zinc-900 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-1 group-hover:translate-x-0 shadow-lg z-50">
            {isLight
              ? isId
                ? "Mode Terang"
                : "Light Mode"
              : isId
              ? "Mode Gelap"
              : "Dark Mode"}
          </span>
        </button>

        {/* Item 2: Language Switcher (Globe with dynamic EN/ID pill) */}
        <button
          type="button"
          onClick={toggleLanguage}
          title={
            isId
              ? "Beralih Bahasa (Sekarang: Indonesia)"
              : "Toggle Language (Current: English)"
          }
          className="group relative w-9 h-9 rounded-xl flex flex-col items-center justify-center text-white/85 hover:text-white hover:bg-white/15 transition-all duration-200 cursor-pointer"
        >
          <motion.div
            animate={{
              rotate: language === "id" ? 180 : 0,
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <Globe className="w-3.5 h-3.5" />
          </motion.div>
          <span className="text-[9px] font-bold font-mono tracking-wider mt-0.5 leading-none">
            {language.toUpperCase()}
          </span>

          {/* Floating Tooltip */}
          <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-zinc-900/90 dark:bg-white/95 text-white dark:text-zinc-900 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-1 group-hover:translate-x-0 shadow-lg z-50">
            {isId ? "Bahasa Indonesia" : "English (US)"}
          </span>
        </button>

        {/* Item 3: Return to Public Portfolio */}
        <Link
          href="/"
          title={isId ? "Kembali ke Beranda" : "Return to Homepage"}
          className="group relative w-9 h-9 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-all duration-200"
        >
          <Home className="w-4 h-4 transition-transform group-hover:scale-110" />

          {/* Floating Tooltip */}
          <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-zinc-900/90 dark:bg-white/95 text-white dark:text-zinc-900 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-1 group-hover:translate-x-0 shadow-lg z-50">
            {isId ? "Beranda Publik" : "Public Home"}
          </span>
        </Link>

        {/* Item 4: Case Studies Link */}
        <Link
          href="/case-studies"
          title={isId ? "Koleksi Proyek" : "Case Studies"}
          className="group relative w-9 h-9 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-all duration-200"
        >
          <FolderGit2 className="w-4 h-4 transition-transform group-hover:scale-110" />

          {/* Floating Tooltip */}
          <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-zinc-900/90 dark:bg-white/95 text-white dark:text-zinc-900 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-1 group-hover:translate-x-0 shadow-lg z-50">
            {isId ? "Studi Kasus" : "Case Studies"}
          </span>
        </Link>

        {/* Item 5: Engineering Process Link */}
        <Link
          href="/process"
          title={isId ? "Metodologi Rekayasa" : "Engineering Process"}
          className="group relative w-9 h-9 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-all duration-200"
        >
          <Layers className="w-4 h-4 transition-transform group-hover:scale-110" />

          {/* Floating Tooltip */}
          <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-zinc-900/90 dark:bg-white/95 text-white dark:text-zinc-900 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-1 group-hover:translate-x-0 shadow-lg z-50">
            {isId ? "Metodologi Rekayasa" : "Engineering Process"}
          </span>
        </Link>
      </div>
    </div>
  );
}

export default AdminLoginSwoopSidebar;
