"use client";

import React from "react";
import { Languages, Loader2 } from "lucide-react";
import { Tooltip } from "@/components/ui";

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
      ? "Terjemahkan field ini ke Bahasa Indonesia (ID)"
      : "Translate this field to English (EN)";

  return (
    <Tooltip content={tooltipText} side="top">
      <button
        type="button"
        aria-label={tooltipText}
        onClick={onClick}
        disabled={disabled || isLoading}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium transition-colors cursor-pointer shrink-0 select-none bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      >
        {isLoading ? (
          <Loader2 className="w-2.5 h-2.5 animate-spin text-current" />
        ) : (
          <Languages className="w-2.5 h-2.5 text-zinc-400" />
        )}
        <span>➜ {targetName}</span>
      </button>
    </Tooltip>
  );
}

export default FieldTranslateButton;
