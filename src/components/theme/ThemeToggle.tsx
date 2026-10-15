"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
      title={theme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
      className={`relative p-2.5 rounded-xl border border-transparent hover:border-zinc-200 dark:hover:border-[#27272a] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white transition-all cursor-pointer flex items-center justify-center ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-[#e9bf93] transition-transform duration-300 hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 text-[#8f663c] transition-transform duration-300 hover:-rotate-12" />
      )}
    </button>
  );
}
