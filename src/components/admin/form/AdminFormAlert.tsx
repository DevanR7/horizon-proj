"use client";

import React from "react";
import { AlertCircle, AlertTriangle, ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormValidationError } from "./types";

export interface AdminFormAlertProps {
  /** Map of field error messages or array of FormValidationError */
  errors?: Record<string, string> | FormValidationError[] | string | null;
  /** Custom title (default: "Formulir Belum Lengkap") */
  title?: string;
  /** Custom description */
  description?: string;
  /** Callback when alert is closed/dismissed */
  onDismiss?: () => void;
  /** Callback when user clicks on a specific incomplete field pill/item */
  onFieldClick?: (field: string, tabId?: string) => void;
  /** Compact style for modals */
  compact?: boolean;
  /** Visual severity variant */
  variant?: "danger" | "warning";
  className?: string;
}

export function AdminFormAlert({
  errors,
  title = "Formulir Belum Lengkap",
  description,
  onDismiss,
  onFieldClick,
  compact = false,
  variant = "danger",
  className,
}: AdminFormAlertProps) {
  // Normalize errors into FormValidationError[]
  const errorItems: FormValidationError[] = React.useMemo(() => {
    if (!errors) return [];
    if (typeof errors === "string") {
      return [{ field: "general", label: "Formulir", message: errors }];
    }
    if (Array.isArray(errors)) {
      return errors;
    }
    return Object.entries(errors)
      .filter(([_, msg]) => Boolean(msg))
      .map(([field, msg]) => ({
        field,
        label: field,
        message: msg,
      }));
  }, [errors]);

  if (errorItems.length === 0) return null;

  const isWarning = variant === "warning";

  const handleScrollToField = (item: FormValidationError) => {
    if (onFieldClick) {
      onFieldClick(item.field, item.tabId);
    }

    if (typeof window !== "undefined") {
      const targetId = item.elementId || item.field;
      const el =
        document.getElementById(targetId) ||
        document.querySelector(`[name="${targetId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if ("focus" in el && typeof (el as any).focus === "function") {
          (el as any).focus();
        }
      }
    }
  };

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 py-1 text-xs transition-all",
        className
      )}
    >
      <div className="mt-0.5 shrink-0">
        {isWarning ? (
          <AlertTriangle className="w-4 h-4 text-amber-500" />
        ) : (
          <AlertCircle className="w-4 h-4 text-rose-500" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {title}:
          </span>
          <span className="text-zinc-600 dark:text-zinc-400 text-xs">
            {description || `${errorItems.length} kolom wajib belum lengkap atau perlu diperbaiki.`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
          {errorItems.map((item, idx) => (
            <button
              key={`${item.field}-${idx}`}
              type="button"
              onClick={() => handleScrollToField(item)}
              className="inline-flex items-center gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer transition-colors group"
              title="Klik untuk menuju ke kolom ini"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 group-hover:scale-125 transition-transform" />
              <span className="font-medium underline underline-offset-2">
                {item.label}
              </span>
              <span className="text-zinc-400 dark:text-zinc-500 text-[10px]">
                ({item.message})
              </span>
            </button>
          ))}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 transition-colors cursor-pointer shrink-0 mt-0.5"
          aria-label="Tutup pemberitahuan"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
