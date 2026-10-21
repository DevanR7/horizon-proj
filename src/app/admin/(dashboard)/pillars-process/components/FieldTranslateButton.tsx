"use client";

import React from "react";
import { Sparkles, Loader2 } from "lucide-react";

interface FieldTranslateButtonProps {
  sourceLang: "en" | "id";
  isLoading?: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function FieldTranslateButton({
  sourceLang,
  isLoading = false,
  onClick,
  disabled = false,
  className = "",
}: FieldTranslateButtonProps) {
  const targetName = sourceLang === "en" ? "ID" : "EN";
  const tooltipText =
    sourceLang === "en"
      ? "Terjemahkan ke Bahasa Indonesia (EYD)"
      : "Translate to English";

  return (
    <button
      type="button"
      title={tooltipText}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-all cursor-pointer ${
        sourceLang === "en"
          ? "bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/20"
          : "bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20"
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? (
        <Loader2 className="w-2.5 h-2.5 animate-spin" />
      ) : (
        <Sparkles className="w-2.5 h-2.5" />
      )}
      <span>✨ ➜ {targetName}</span>
    </button>
  );
}
