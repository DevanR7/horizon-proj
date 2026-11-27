"use client";

import React from "react";
import { AlignLeft, AlignCenter, AlignRight, AlignJustify } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RichTextAlign } from "@/lib/sanitize";

interface AlignmentOption {
  value: RichTextAlign;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ALIGNMENT_OPTIONS: AlignmentOption[] = [
  {
    value: "left",
    label: "Kiri",
    description: "Rata kiri (Left)",
    icon: AlignLeft,
  },
  {
    value: "center",
    label: "Tengah",
    description: "Rata tengah (Center)",
    icon: AlignCenter,
  },
  {
    value: "right",
    label: "Kanan",
    description: "Rata kanan (Right)",
    icon: AlignRight,
  },
  {
    value: "justify",
    label: "Rapi",
    description: "Rata kiri-kanan (Justify)",
    icon: AlignJustify,
  },
];

export interface AlignmentPickerProps {
  value: RichTextAlign;
  onChange: (align: RichTextAlign) => void;
  label?: string;
  helperText?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Compact segmented control for aligning card headers, metrics, and rich-text blocks.
 */
export function AlignmentPicker({
  value,
  onChange,
  label = "Perataan Teks & Tata Letak",
  helperText,
  disabled = false,
  className,
}: AlignmentPickerProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <span className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {label}
        </span>
      )}
      <div
        role="group"
        aria-label={label}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 p-1"
      >
        {ALIGNMENT_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              aria-pressed={isActive}
              aria-label={option.description}
              title={option.description}
              onClick={() => onChange(option.value)}
              className={cn(
                "min-h-[38px] px-2.5 py-1.5 rounded-md inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40",
                isActive
                  ? "bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 shadow-sm border border-zinc-200/80 dark:border-zinc-700/80"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/60 dark:hover:bg-zinc-800/60",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
      {helperText && (
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {helperText}
        </p>
      )}
    </div>
  );
}
