"use client";

import { useLanguage } from "@/context/LanguageContext";
import { Globe } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface LanguageToggleProps {
  className?: string;
  variant?: "pill" | "button" | "compact" | "admin" | "admin-compact";
}

export function LanguageToggle({ className = "", variant = "pill" }: LanguageToggleProps) {
  const { language, setLanguage, toggleLanguage } = useLanguage();

  if (variant === "admin") {
    return (
      <div
        role="radiogroup"
        aria-label="Language Selector"
        className={cn(
          "relative inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-geist font-medium select-none shadow-2xs backdrop-blur-md transition-colors",
          className
        )}
      >
        {/* Interactive Rotating Globe Button */}
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={`Toggle language (currently ${language.toUpperCase()})`}
          title={`Klik untuk beralih bahasa (Sekarang: ${language === "en" ? "English" : "Bahasa Indonesia"})`}
          className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer mr-0.5 group shrink-0"
        >
          <motion.div
            animate={{
              rotate: language === "id" ? 180 : 0,
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <Globe className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 group-hover:scale-110 transition-transform" />
          </motion.div>
        </button>

        {/* Subtle Separator */}
        <div className="w-px h-3.5 bg-slate-200/90 dark:bg-slate-800 mr-1 shrink-0" />

        {/* Segmented EN Button */}
        <motion.button
          type="button"
          role="radio"
          aria-checked={language === "en"}
          whileTap={{ scale: 0.94 }}
          onClick={() => setLanguage("en")}
          title="Switch to English (US)"
          className={cn(
            "relative px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wider transition-colors duration-200 cursor-pointer flex items-center gap-1.5 z-10",
            language === "en"
              ? "text-sky-700 dark:text-sky-400"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          )}
        >
          {language === "en" && (
            <motion.div
              layoutId="adminLangActiveIndicator"
              className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-sky-500/40 shadow-xs"
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            />
          )}
          <span className="relative z-10">EN</span>
          {language === "en" && (
            <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 shadow-xs" />
          )}
        </motion.button>

        {/* Segmented ID Button */}
        <motion.button
          type="button"
          role="radio"
          aria-checked={language === "id"}
          whileTap={{ scale: 0.94 }}
          onClick={() => setLanguage("id")}
          title="Beralih ke Bahasa Indonesia (ID)"
          className={cn(
            "relative px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wider transition-colors duration-200 cursor-pointer flex items-center gap-1.5 z-10",
            language === "id"
              ? "text-sky-700 dark:text-sky-400"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          )}
        >
          {language === "id" && (
            <motion.div
              layoutId="adminLangActiveIndicator"
              className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-sky-500/40 shadow-xs"
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            />
          )}
          <span className="relative z-10">ID</span>
          {language === "id" && (
            <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 shadow-xs" />
          )}
        </motion.button>
      </div>
    );
  }

  if (variant === "admin-compact") {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={toggleLanguage}
        aria-label={`Switch to ${language === "en" ? "Indonesian" : "English"}`}
        title={`Beralih ke ${language === "en" ? "Bahasa Indonesia" : "English"}`}
        className={cn(
          "relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 bg-slate-100/90 dark:bg-slate-900 text-xs font-geist font-medium text-slate-700 dark:text-slate-200 transition-all cursor-pointer select-none group shadow-2xs",
          className
        )}
      >
        <motion.div
          animate={{
            rotate: language === "id" ? 180 : 0,
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          <Globe className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 group-hover:scale-110 transition-transform" />
        </motion.div>
        <motion.span
          key={language}
          initial={{ opacity: 0.3, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-bold uppercase tracking-wider text-[11px] text-sky-700 dark:text-sky-400"
        >
          {language.toUpperCase()}
        </motion.span>
      </motion.button>
    );
  }

  if (variant === "compact") {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={toggleLanguage}
        aria-label={`Switch to ${language === "en" ? "Indonesian" : "English"}`}
        title={`Beralih ke ${language === "en" ? "Bahasa Indonesia" : "English"}`}
        className={cn(
          "relative inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-transparent bg-transparent hover:bg-black/5 dark:hover:bg-white/10 text-xs font-geist font-medium text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer select-none group min-h-[44px] min-w-[44px]",
          className
        )}
      >
        <motion.div
          animate={{
            rotate: language === "id" ? 180 : 0,
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          <Globe className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
        </motion.div>
        <motion.span
          key={language}
          initial={{ opacity: 0.3, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-geist font-semibold uppercase tracking-wider text-xs text-slate-800 dark:text-slate-200 group-hover:text-slate-950 dark:group-hover:text-white"
        >
          {language.toUpperCase()}
        </motion.span>
      </motion.button>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Language Selector"
      className={cn(
        "relative inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md text-xs font-geist font-medium select-none transition-all shadow-xs",
        className
      )}
    >
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={`Toggle language (currently ${language.toUpperCase()})`}
        className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer mr-0.5 group shrink-0"
      >
        <motion.div
          animate={{
            rotate: language === "id" ? 180 : 0,
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          <Globe className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 group-hover:scale-110 transition-transform" />
        </motion.div>
      </button>

      <div className="w-px h-3.5 bg-slate-200/80 dark:bg-slate-800 mr-1 shrink-0" />

      <motion.button
        type="button"
        role="radio"
        aria-checked={language === "en"}
        whileTap={{ scale: 0.94 }}
        onClick={() => setLanguage("en")}
        title="Switch to English"
        className={cn(
          "relative px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wider transition-colors duration-200 cursor-pointer flex items-center gap-1.5 z-10",
          language === "en"
            ? "text-sky-700 dark:text-sky-400"
            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        )}
      >
        {language === "en" && (
          <motion.div
            layoutId="publicLangActiveIndicator"
            className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-sky-500/30 shadow-xs"
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          />
        )}
        <span className="relative z-10">EN</span>
        {language === "en" && (
          <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 shadow-xs" />
        )}
      </motion.button>

      <motion.button
        type="button"
        role="radio"
        aria-checked={language === "id"}
        whileTap={{ scale: 0.94 }}
        onClick={() => setLanguage("id")}
        title="Beralih ke Bahasa Indonesia"
        className={cn(
          "relative px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wider transition-colors duration-200 cursor-pointer flex items-center gap-1.5 z-10",
          language === "id"
            ? "text-sky-700 dark:text-sky-400"
            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        )}
      >
        {language === "id" && (
          <motion.div
            layoutId="publicLangActiveIndicator"
            className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-sky-500/30 shadow-xs"
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          />
        )}
        <span className="relative z-10">ID</span>
        {language === "id" && (
          <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 shadow-xs" />
        )}
      </motion.button>
    </div>
  );
}
