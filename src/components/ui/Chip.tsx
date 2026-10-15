"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ChipProps {
  /** Isi teks atau node label chip */
  label: React.ReactNode;
  /** Status terpilih (active/selected) */
  selected?: boolean;
  /** Callback saat chip diklik */
  onClick?: () => void;
  /** Callback saat tombol hapus (X) diklik */
  onRemove?: () => void;
  /** Ikon sebelum label */
  icon?: React.ReactNode;
  /** Tanda awalan dinamis (+ atau ✓) */
  prefix?: string;
  /** Ukuran chip */
  size?: "xs" | "sm" | "md";
  /** Varian warna */
  variant?: "purple" | "primary" | "emerald" | "amber" | "zinc";
  /** Status disable */
  disabled?: boolean;
  /** Class tambahan */
  className?: string;
}

export function Chip({
  label,
  selected = false,
  onClick,
  onRemove,
  icon,
  prefix,
  size = "sm",
  variant = "purple",
  disabled = false,
  className,
}: ChipProps) {
  const sizeClasses = {
    xs: "text-[10px] px-2 py-0.5 rounded gap-1",
    sm: "text-[11px] px-2.5 py-1 rounded-md gap-1.5",
    md: "text-xs px-3 py-1.5 rounded-lg gap-2",
  }[size];

  const variantSelectedClasses = {
    purple: "bg-purple-600 text-white border-purple-600 shadow-xs",
    primary: "bg-[#800020] text-white border-[#800020] shadow-xs",
    emerald: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
    amber: "bg-amber-500 text-black border-amber-500 shadow-xs",
    zinc: "bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 border-zinc-700 dark:border-zinc-300",
  }[variant];

  const variantUnselectedClasses = {
    purple:
      "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/5 hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-purple-400",
    primary:
      "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/5 hover:border-[#800020]/40 hover:text-[#800020] dark:hover:text-[#ffb2b6]",
    emerald:
      "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/5 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400",
    amber:
      "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/5 hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400",
    zinc: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/5 hover:border-zinc-400",
  }[variant];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center font-medium font-sans border transition-all cursor-pointer select-none leading-none shrink-0",
        sizeClasses,
        selected ? variantSelectedClasses : variantUnselectedClasses,
        disabled && "opacity-50 pointer-events-none cursor-not-allowed",
        className
      )}
    >
      {prefix && <span className="opacity-75">{prefix}</span>}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>

      {onRemove && (
        <span
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 p-0.5 rounded-full hover:bg-black/20 dark:hover:bg-white/20 transition-colors"
          title="Hapus"
        >
          <X className="w-2.5 h-2.5" />
        </span>
      )}
    </button>
  );
}

export default Chip;
