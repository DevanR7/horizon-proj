"use client";

import React from "react";
import { motion } from "motion/react";

export interface SegmentOption<T extends string = string> {
  id: T;
  label?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tooltip?: string;
}

export interface PublicSegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
  size?: "sm" | "md";
}

/**
 * PublicSegmentedControl:
 * Non-boxy, smooth pill switcher with sliding background indicator.
 * Perfect for view modes (grid vs showcase), tab selectors, etc.
 */
export function PublicSegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  layoutId = "public-segmented-control-active",
  className = "",
  size = "md",
}: PublicSegmentedControlProps<T>) {
  const isSm = size === "sm";

  return (
    <div
      role="tablist"
      className={`inline-flex items-center p-1 rounded-full bg-stone-100/90 dark:bg-stone-900/80 backdrop-blur-md border border-stone-200/70 dark:border-stone-800/70 shadow-2xs ${className}`}
    >
      {options.map((opt) => {
        const isSelected = value === opt.id;
        const Icon = opt.icon;

        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            title={opt.tooltip || opt.label}
            onClick={() => onChange(opt.id)}
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-full transition-colors font-geist cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 ${
              isSm ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs sm:text-sm"
            } ${
              isSelected
                ? "text-sky-600 dark:text-sky-400 font-semibold"
                : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
            }`}
          >
            {isSelected && (
              <motion.div
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-xs"
              />
            )}

            <span className="relative z-10 flex items-center gap-1.5">
              {Icon && <Icon className={isSm ? "w-3.5 h-3.5" : "w-4 h-4"} />}
              {opt.label && <span>{opt.label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default PublicSegmentedControl;
