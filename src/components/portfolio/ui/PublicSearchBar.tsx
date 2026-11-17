"use client";

import React, { useRef } from "react";
import { Search, X } from "lucide-react";

export interface PublicSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onClear?: () => void;
}

/**
 * PublicSearchBar:
 * Minimalist, pill-shaped search input that minimizes rigid boxy aesthetics.
 * Uses soft organic contours, gentle backdrop-blur, and clean micro-interactions.
 */
export function PublicSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  autoFocus = false,
  onClear,
}: PublicSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange("");
    onClear?.();
    inputRef.current?.focus();
  };

  return (
    <div
      className={`group relative flex items-center w-full transition-all duration-200 ${className}`}
    >
      <div className="absolute left-3.5 flex items-center pointer-events-none text-stone-400 group-focus-within:text-sky-600 dark:group-focus-within:text-sky-400 transition-colors">
        <Search className="w-4 h-4" />
      </div>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full pl-10 pr-9 py-2 sm:py-2.5 rounded-full bg-stone-100/80 dark:bg-stone-900/60 backdrop-blur-md border border-stone-200/70 dark:border-stone-800/70 text-xs sm:text-sm text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-sky-500/60 focus:ring-3 focus:ring-sky-500/15 shadow-2xs focus:shadow-sm transition-all"
      />

      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center p-1 rounded-full text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export default PublicSearchBar;
