"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps {
  /** Apakah switch sedang aktif */
  checked: boolean;
  /** Callback saat status berubah */
  onChange: (checked: boolean) => void;
  /** Label teks samping switch */
  label?: React.ReactNode;
  /** Deskripsi singkat di bawah label */
  description?: React.ReactNode;
  /** Ikon pendukung sebelum label */
  icon?: React.ReactNode;
  /** Status disable */
  disabled?: boolean;
  /** Ukuran switch (sm, md, lg) */
  size?: "sm" | "md" | "lg";
  /** Varian warna aksen saat aktif */
  color?: "primary" | "amber" | "emerald" | "purple" | "rose";
  /** ID untuk elemen input */
  id?: string;
  /** Name untuk form serialization */
  name?: string;
  /** Class styling tambahan pada container */
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  icon,
  disabled = false,
  size = "md",
  color = "primary",
  id,
  name,
  className,
}: SwitchProps) {
  const switchId = id || (name ? `switch-${name}` : undefined);

  const sizeConfig = {
    sm: {
      track: "w-8 h-4.5",
      thumb: "w-3.5 h-3.5",
      translate: "translate-x-3.5",
      offset: "left-[2px] top-[2px]",
    },
    md: {
      track: "w-10 h-5.5",
      thumb: "w-4.5 h-4.5",
      translate: "translate-x-4.5",
      offset: "left-[2px] top-[2px]",
    },
    lg: {
      track: "w-12 h-6.5",
      thumb: "w-5.5 h-5.5",
      translate: "translate-x-5.5",
      offset: "left-[2px] top-[2px]",
    },
  }[size];

  const colorConfig = {
    primary: "bg-[#800020] dark:bg-[#a01535]",
    amber: "bg-amber-500",
    emerald: "bg-emerald-500",
    purple: "bg-purple-600",
    rose: "bg-rose-500",
  }[color];

  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 select-none",
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      {(label || description || icon) && (
        <div
          onClick={handleToggle}
          className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
        >
          {icon && <div className="shrink-0">{icon}</div>}
          <div className="flex flex-col min-w-0">
            {label && (
              <label
                htmlFor={switchId}
                className="text-xs font-semibold text-zinc-900 dark:text-white block cursor-pointer truncate"
              >
                {label}
              </label>
            )}
            {description && (
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block truncate">
                {description}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Switch Track & Thumb */}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50",
          sizeConfig.track,
          checked
            ? colorConfig
            : "bg-zinc-200 dark:bg-zinc-700/80 hover:bg-zinc-300 dark:hover:bg-zinc-700"
        )}
      >
        {name && (
          <input
            type="hidden"
            name={name}
            value={checked ? "on" : ""}
          />
        )}
        <span
          className={cn(
            "pointer-events-none absolute rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ease-in-out",
            sizeConfig.thumb,
            sizeConfig.offset,
            checked ? sizeConfig.translate : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

export default Switch;
