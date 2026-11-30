"use client";

import React, { forwardRef } from "react";
import { Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminCheckboxProps {
  id?: string;
  name?: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
  variant?: "default" | "card";
}

export const AdminCheckbox = forwardRef<HTMLInputElement, AdminCheckboxProps>(
  (
    {
      id,
      name,
      label,
      description,
      checked,
      onChange,
      required,
      error,
      disabled,
      className,
      variant = "default",
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id || name || `admin-cb-${generatedId}`;

    const isCard = variant === "card";

    return (
      <div className={cn("flex flex-col gap-1 w-full", className)}>
        <label
          htmlFor={inputId}
          className={cn(
            "relative flex items-start gap-3 select-none cursor-pointer transition-all",
            isCard &&
              "p-3 sm:p-3.5 rounded-xl border bg-zinc-50 dark:bg-[#121215] border-zinc-200 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700",
            isCard && checked && "bg-rose-500/5 border-rose-500/30 dark:border-rose-500/30",
            error &&
              "border-rose-500/70 bg-rose-500/5 ring-1 ring-rose-500/30 rounded-xl p-2",
            disabled && "opacity-50 pointer-events-none cursor-not-allowed"
          )}
        >
          {/* Hidden native input for form accessibility */}
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            required={required}
            className="sr-only"
          />

          {/* Custom Styled Checkbox Box */}
          <div
            className={cn(
              "w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-150",
              checked
                ? "bg-[#800020] border-[#800020] text-white shadow-xs shadow-[#800020]/30"
                : "bg-white dark:bg-[#18181b] border-zinc-300 dark:border-[#3f3f46] hover:border-zinc-400 dark:hover:border-zinc-500",
              error && !checked && "border-rose-500 bg-rose-50 dark:bg-rose-950/20 ring-2 ring-rose-500/20"
            )}
          >
            {checked && <Check className="w-3 h-3 stroke-[3]" />}
          </div>

          {/* Label & Description Text */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                {label}
              </span>
              {required && (
                <span className="text-rose-500 text-[11px] font-bold" title="Wajib">
                  *
                </span>
              )}
            </div>
            {description && (
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                {description}
              </p>
            )}
          </div>

          {error && !checked && (
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          )}
        </label>

        {/* Inline error feedback */}
        {error && (
          <p className="flex items-center gap-1 text-[11px] text-rose-500 dark:text-rose-400 font-medium font-sans pl-1">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

AdminCheckbox.displayName = "AdminCheckbox";
