import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  addonVariant?: "addon" | "inline";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      addonVariant = "addon",
      id,
      name,
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || name;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans"
          >
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        <div
          className={cn(
            "group relative flex items-center w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden",
            "focus-within:border-[#800020] focus-within:ring-1 focus-within:ring-[#800020]",
            error && "border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500",
            disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none"
          )}
        >
          {leftIcon && (
            <div
              className={cn(
                "h-10 flex items-center justify-center text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors group-focus-within:text-[#800020] dark:group-focus-within:text-[#ffb2b6]",
                addonVariant === "addon"
                  ? "px-3 bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a]"
                  : "pl-3.5 pr-1"
              )}
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            required={required}
            disabled={disabled}
            className={cn(
              "flex-1 h-10 px-3 bg-transparent text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-[#574142] focus:outline-none transition-all font-sans",
              rightIcon && "pr-2",
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="pr-3 text-zinc-400 dark:text-[#71717a] flex items-center justify-center shrink-0">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-[11px] text-rose-500 font-medium font-sans">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
