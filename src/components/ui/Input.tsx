import React, { forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  addonVariant?: "addon" | "inline";
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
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
            className="font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider text-[11px] font-sans"
          >
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        <div
          className={cn(
            "group relative flex items-center w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden",
            "focus-within:border-violet-500 dark:focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20",
            error && "border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500",
            disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none",
            wrapperClassName
          )}
        >
          {leftIcon && (
            <div
              className={cn(
                "w-10 h-10 flex items-center justify-center text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors group-focus-within:text-violet-600 dark:group-focus-within:text-violet-400",
                addonVariant === "addon"
                  ? "bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a]"
                  : ""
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
              "flex-1 h-10 bg-transparent text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none transition-all font-sans",
              "[&:-webkit-autofill]:[transition:background-color_5000s_ease-in-out_0s]",
              "[&:-webkit-autofill]:[-webkit-text-fill-color:rgb(24_24_27)] dark:[&:-webkit-autofill]:[-webkit-text-fill-color:rgb(255_255_255)]",
              leftIcon
                ? (addonVariant === "addon" ? "px-3" : "pl-1 pr-3")
                : "pl-3.5 pr-3",
              rightIcon && (addonVariant === "addon" ? "pr-3" : "pr-1"),
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="w-10 h-10 text-zinc-400 dark:text-[#71717a] flex items-center justify-center shrink-0">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="flex items-center gap-1 text-[11px] text-rose-500 dark:text-rose-400 font-medium font-sans">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
