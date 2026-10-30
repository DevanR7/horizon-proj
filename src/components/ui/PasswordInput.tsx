"use client";

import React, { forwardRef, useState, useMemo } from "react";
import { Eye, EyeOff, Check, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordRequirement {
  id: string;
  label: string;
  validator: (password: string) => boolean;
}

export const DEFAULT_PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  {
    id: "length",
    label: "Minimal 8 karakter",
    validator: (pwd) => pwd.length >= 8,
  },
  {
    id: "uppercase",
    label: "Huruf besar (A-Z)",
    validator: (pwd) => /[A-Z]/.test(pwd),
  },
  {
    id: "lowercase",
    label: "Huruf kecil (a-z)",
    validator: (pwd) => /[a-z]/.test(pwd),
  },
  {
    id: "number",
    label: "Angka (0-9)",
    validator: (pwd) => /[0-9]/.test(pwd),
  },
  {
    id: "symbol",
    label: "Simbol khusus (!@#$)",
    validator: (pwd) => /[^A-Za-z0-9]/.test(pwd),
  },
];

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  addonVariant?: "addon" | "inline";
  wrapperClassName?: string;
  /** Tampilkan indikator meter kompleksitas password (default: true) */
  showStrengthMeter?: boolean;
  /** Tampilkan daftar checklist kriteria password (default: true) */
  showRequirements?: boolean;
  /** Daftar kriteria kustom (default: 5 kriteria standar) */
  requirements?: PasswordRequirement[];
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      error,
      helperText,
      leftIcon,
      addonVariant = "addon",
      id,
      name,
      required,
      disabled,
      value,
      onChange,
      showStrengthMeter = true,
      showRequirements = true,
      requirements = DEFAULT_PASSWORD_REQUIREMENTS,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || name || "password-input";
    const passwordStr = typeof value === "string" ? value : "";

    // Kalkulasi skor kompleksitas berdasarkan kriteria
    const { score, passedRequirements, strengthLabel, strengthColor, barColor } =
      useMemo(() => {
        if (!passwordStr) {
          return {
            score: 0,
            passedRequirements: {},
            strengthLabel: "",
            strengthColor: "text-zinc-400 dark:text-zinc-500",
            barColor: "bg-zinc-200 dark:bg-zinc-800",
          };
        }

        const passed: Record<string, boolean> = {};
        let count = 0;
        requirements.forEach((req) => {
          const isValid = req.validator(passwordStr);
          passed[req.id] = isValid;
          if (isValid) count++;
        });

        // Hitung persentase / skor 1 - 4
        if (count <= 1) {
          return {
            score: 1,
            passedRequirements: passed,
            strengthLabel: "Sangat Lemah",
            strengthColor: "text-rose-500 dark:text-rose-400",
            barColor: "bg-rose-500",
          };
        }
        if (count === 2) {
          return {
            score: 2,
            passedRequirements: passed,
            strengthLabel: "Lemah",
            strengthColor: "text-orange-500 dark:text-orange-400",
            barColor: "bg-orange-500",
          };
        }
        if (count === 3 || count === 4) {
          return {
            score: 3,
            passedRequirements: passed,
            strengthLabel: count === 4 ? "Kuat" : "Cukup",
            strengthColor:
              count === 4
                ? "text-emerald-500 dark:text-emerald-400"
                : "text-amber-500 dark:text-amber-400",
            barColor: count === 4 ? "bg-emerald-500" : "bg-amber-500",
          };
        }
        return {
          score: 4,
          passedRequirements: passed,
          strengthLabel: "Sangat Kuat",
          strengthColor: "text-emerald-600 dark:text-emerald-400",
          barColor: "bg-emerald-600",
        };
      }, [passwordStr, requirements]);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <div className="flex items-center justify-between">
            <label
              htmlFor={inputId}
              className="font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider text-[11px] font-sans"
            >
              {label} {required && <span className="text-rose-500">*</span>}
            </label>
            {showStrengthMeter && passwordStr.length > 0 && (
              <span
                className={cn(
                  "text-[10px] font-medium font-sans transition-colors",
                  strengthColor
                )}
              >
                Kekuatan: {strengthLabel}
              </span>
            )}
          </div>
        )}

        {/* Input Box dengan Toggle Visibility */}
        <div
          className={cn(
            "group relative flex items-center w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden",
            "focus-within:border-violet-500 dark:focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20",
            error && "border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/20",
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
            type={showPassword ? "text" : "password"}
            required={required}
            disabled={disabled}
            value={value}
            onChange={onChange}
            className={cn(
              "flex-1 h-10 bg-transparent text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none transition-all font-sans",
              "[&:-webkit-autofill]:[transition:background-color_5000s_ease-in-out_0s]",
              leftIcon
                ? addonVariant === "addon"
                  ? "px-3"
                  : "pl-1 pr-3"
                : "pl-3.5 pr-3",
              "pr-10",
              className
            )}
            {...props}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            className="absolute right-2.5 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Indikator Meter Password (Shadcn style segmented bar) */}
        {showStrengthMeter && passwordStr.length > 0 && (
          <div className="flex flex-col gap-1.5 mt-0.5 animate-in fade-in-50 duration-200">
            <div
              className="flex gap-1.5 h-1 w-full"
              role="progressbar"
              aria-valuenow={score * 25}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tingkat kekuatan kata sandi"
            >
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={cn(
                    "h-full flex-1 rounded-full transition-all duration-300",
                    score >= step ? barColor : "bg-zinc-200 dark:bg-zinc-800"
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* Pesan Error Standar */}
        {error ? (
          <p className="flex items-center gap-1.5 text-[11px] text-rose-500 dark:text-rose-400 font-medium font-sans mt-0.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {helperText}
          </p>
        ) : null}

        {/* Checklist Kriteria Password (Shadcn requirements list) */}
        {showRequirements && passwordStr.length > 0 && (
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] mt-1 animate-in fade-in-50 duration-200">
            {requirements.map((req) => {
              const isMet = Boolean(passedRequirements[req.id]);
              return (
                <div
                  key={req.id}
                  className={cn(
                    "flex items-center gap-1.5 transition-colors font-sans",
                    isMet
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : "text-zinc-400 dark:text-zinc-500"
                  )}
                >
                  {isMet ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <X className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                  )}
                  <span>{req.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

