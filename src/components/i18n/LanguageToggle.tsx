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
          "relative inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-zinc-100/90 dark:bg-[#16161a] border border-zinc-200/80 dark:border-white/[0.08] text-xs font-geist font-medium select-none shadow-2xs backdrop-blur-md transition-colors",
          className
        )}
      >
        {/* Interactive Rotating Globe Button */}
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={`Toggle language (currently ${language.toUpperCase()})`}
          title={`Klik untuk beralih bahasa (Sekarang: ${language === "en" ? "English" : "Bahasa Indonesia"})`}
          className="flex items-center justify-center w-7 h-7 rounded-lg text-zinc-400 hover:text-zinc-800 dark:text-[#a1a1aa] dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-[#27272a]/60 transition-colors cursor-pointer mr-0.5 group shrink-0"
        >
          <motion.div
            animate={{
              rotate: language === "id" ? 180 : 0,
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <Globe className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] group-hover:scale-110 transition-transform" />
          </motion.div>
        </button>

        {/* Subtle Separator */}
        <div className="w-px h-3.5 bg-zinc-200/90 dark:bg-[#27272a] mr-1 shrink-0" />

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
              ? "text-[#800020] dark:text-[#ffb2b6]"
              : "text-zinc-500 hover:text-zinc-900 dark:text-[#a1a1aa] dark:hover:text-white"
          )}
        >
          {language === "en" && (
            <motion.div
              layoutId="adminLangActiveIndicator"
              className="absolute inset-0 rounded-lg bg-white dark:bg-[#281318] border border-zinc-200/90 dark:border-[#800020]/60 shadow-xs"
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            />
          )}
          <span className="relative z-10">EN</span>
          {language === "en" && (
            <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#800020] dark:bg-[#ffb2b6] shadow-xs" />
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
              ? "text-[#800020] dark:text-[#ffb2b6]"
              : "text-zinc-500 hover:text-zinc-900 dark:text-[#a1a1aa] dark:hover:text-white"
          )}
        >
          {language === "id" && (
            <motion.div
              layoutId="adminLangActiveIndicator"
              className="absolute inset-0 rounded-lg bg-white dark:bg-[#281318] border border-zinc-200/90 dark:border-[#800020]/60 shadow-xs"
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
            />
          )}
          <span className="relative z-10">ID</span>
          {language === "id" && (
            <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#800020] dark:bg-[#ffb2b6] shadow-xs" />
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
          "relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200/80 dark:border-[#27272a] hover:border-[#800020]/40 bg-zinc-100/90 dark:bg-[#16161a] text-xs font-geist font-medium text-zinc-700 dark:text-[#e4e1e5] transition-all cursor-pointer select-none group shadow-2xs",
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
          <Globe className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] group-hover:scale-110 transition-transform" />
        </motion.div>
        <motion.span
          key={language}
          initial={{ opacity: 0.3, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-bold uppercase tracking-wider text-[11px] text-[#800020] dark:text-[#ffb2b6]"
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
          "relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-stone-200/60 dark:border-white/10 hover:border-[#C29B72]/40 bg-[#fcfaf6]/50 dark:bg-[#1C1917]/50 backdrop-blur-md text-xs font-geist font-medium text-zinc-700 dark:text-zinc-300 transition-all cursor-pointer select-none group shadow-xs",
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
          <Globe className="w-3.5 h-3.5 text-[#C29B72] dark:text-[#e9bf93] group-hover:scale-110 transition-transform" />
        </motion.div>
        <motion.span
          key={language}
          initial={{ opacity: 0.3, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="font-bold uppercase tracking-wider text-[11px] text-[#8f663c] dark:text-[#e9bf93]"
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
        "relative inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-[#fcfaf6]/50 dark:bg-[#1C1917]/50 border border-stone-200/60 dark:border-white/10 backdrop-blur-md text-xs font-geist font-medium select-none transition-all shadow-xs",
        className
      )}
    >
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={`Toggle language (currently ${language.toUpperCase()})`}
        className="flex items-center justify-center w-7 h-7 rounded-lg text-zinc-400 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer mr-0.5 group shrink-0"
      >
        <motion.div
          animate={{
            rotate: language === "id" ? 180 : 0,
            scale: [1, 1.15, 1],
          }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          <Globe className="w-3.5 h-3.5 text-[#C29B72] dark:text-[#e9bf93] group-hover:scale-110 transition-transform" />
        </motion.div>
      </button>

      <div className="w-px h-3.5 bg-stone-200/80 dark:bg-[#2E2A27] mr-1 shrink-0" />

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
            ? "text-[#8f663c] dark:text-[#e9bf93]"
            : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        )}
      >
        {language === "en" && (
          <motion.div
            layoutId="publicLangActiveIndicator"
            className="absolute inset-0 rounded-lg bg-white dark:bg-[#2E2A27] border border-stone-200/80 dark:border-[#C29B72]/40 shadow-xs"
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          />
        )}
        <span className="relative z-10">EN</span>
        {language === "en" && (
          <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#C29B72] dark:bg-[#e9bf93] shadow-xs" />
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
            ? "text-[#8f663c] dark:text-[#e9bf93]"
            : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        )}
      >
        {language === "id" && (
          <motion.div
            layoutId="publicLangActiveIndicator"
            className="absolute inset-0 rounded-lg bg-white dark:bg-[#2E2A27] border border-stone-200/80 dark:border-[#C29B72]/40 shadow-xs"
            transition={{ type: "spring", stiffness: 480, damping: 34 }}
          />
        )}
        <span className="relative z-10">ID</span>
        {language === "id" && (
          <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#C29B72] dark:bg-[#e9bf93] shadow-xs" />
        )}
      </motion.button>
    </div>
  );
}
