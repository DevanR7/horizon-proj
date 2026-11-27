"use client";

import React, { useRef, useEffect } from "react";
import { Search, X } from "lucide-react";

export interface PublicSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onClear?: () => void;
  enableShortcut?: boolean;
}

/**
 * PublicSearchBar:
 * Minimalist, pill-shaped search input that minimizes rigid boxy aesthetics.
 * Uses soft organic contours, gentle backdrop-blur, and clean micro-interactions.
 * Supports power-user keyboard shortcut `/` to quickly focus the input.
 */
export function PublicSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  autoFocus = false,
  onClear,
  enableShortcut = true,
}: PublicSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!enableShortcut) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isEditable = (e.target as HTMLElement)?.isContentEditable;
      if (tag === "input" || tag === "textarea" || tag === "select" || isEditable) {
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableShortcut]);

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

      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          enableShortcut && (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono text-stone-400 dark:text-stone-500 border border-stone-300/70 dark:border-stone-700/70 select-none bg-stone-50 dark:bg-stone-800/60">
              /
            </kbd>
          )
        )}
      </div>
    </div>
  );
}

export default PublicSearchBar;
