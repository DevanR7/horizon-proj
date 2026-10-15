"use client";

import React, { useContext, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Save,
  Check,
  AlertCircle,
  Loader2,
  Undo2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useSidebar } from "./SidebarContext";

export type FloatingBarStatus = "idle" | "changed" | "saving" | "saved" | "error";

export interface AdminFloatingBarProps {
  /** Whether the floating bar is visible (default: true) */
  show?: boolean;
  /** Status state for status dot and contextual messaging */
  status?: FloatingBarStatus;
  /** Title or status message */
  message?: React.ReactNode;
  /** Subtitle or hint text (hidden on small viewports) */
  description?: React.ReactNode;
  /** Form ID to link with native button type="submit" */
  form?: string;
  /** Primary save handler (if not using native form submit) */
  onSave?: () => void;
  /** Cancel or Reset handler (renders a discard button if provided) */
  onCancel?: () => void;
  /** Primary button text (default: "Simpan Perubahan") */
  saveLabel?: string;
  /** Cancel button text (default: "Batal") */
  cancelLabel?: string;
  /** Loading state for the save button */
  isLoading?: boolean;
  /** Disabled state for the save button */
  disabled?: boolean;
  /** Custom icon for the save button */
  saveIcon?: React.ReactNode;
  /** Additional middle/secondary actions (e.g. step navigation) */
  extraActions?: React.ReactNode;
  /** Keyboard shortcut hint text (default: "Ctrl+S") */
  shortcutHint?: string;
  /** Whether to listen to global Ctrl+S / Cmd+S shortcut (default: true) */
  enableKeyboardShortcut?: boolean;
  /** Additional custom class names for the outer container */
  className?: string;
}

function useSafeSidebar() {
  try {
    return useSidebar();
  } catch {
    return { isCollapsed: false, isExpanded: true };
  }
}

export function AdminFloatingBar({
  show = true,
  status = "idle",
  message = "Perubahan Formulir Aktif",
  description,
  form,
  onSave,
  onCancel,
  saveLabel = "Simpan Perubahan",
  cancelLabel = "Batal",
  isLoading = false,
  disabled = false,
  saveIcon,
  extraActions,
  shortcutHint = "Ctrl+S",
  enableKeyboardShortcut = true,
  className,
}: AdminFloatingBarProps) {
  const { isCollapsed } = useSafeSidebar();

  // Global Ctrl+S / Cmd+S handler
  useEffect(() => {
    if (!enableKeyboardShortcut || !show) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (disabled || isLoading) return;

        if (form) {
          const formEl = document.getElementById(form) as HTMLFormElement | null;
          if (formEl) {
            formEl.requestSubmit();
          }
        } else if (onSave) {
          onSave();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableKeyboardShortcut, show, disabled, isLoading, form, onSave]);

  const renderStatusDot = () => {
    switch (status) {
      case "saving":
        return <Loader2 className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-spin shrink-0" />;
      case "saved":
        return <Check className="w-4 h-4 text-emerald-500 shrink-0" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
      case "changed":
        return (
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
          </span>
        );
      case "idle":
      default:
        return (
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500" />
          </span>
        );
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 60, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.96 }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 30,
            mass: 0.8,
          }}
          className={cn(
            "fixed bottom-5 sm:bottom-6 z-40 transition-all duration-300 ease-in-out font-sans select-none",
            "left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-max sm:max-w-3xl sm:min-w-[440px]",
            isCollapsed
              ? "lg:left-[calc(50%+2.5rem)] lg:-translate-x-1/2"
              : "lg:left-[calc(50%+8rem)] lg:-translate-x-1/2",
            className
          )}
        >
          <div className="relative rounded-2xl bg-white/95 dark:bg-[#18181b]/95 backdrop-blur-xl border border-zinc-200/90 dark:border-white/[0.12] px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-[0_12px_45px_rgba(0,0,0,0.18)] dark:shadow-[0_14px_45px_rgba(0,0,0,0.7)] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-6">
            {/* Subtle glow effect */}
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-transparent to-purple-500/10 -z-10 blur-sm pointer-events-none" />

            {/* Left: Status & Message */}
            <div className="flex items-center gap-2.5 min-w-0">
              {renderStatusDot()}
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white font-geist truncate">
                  {message}
                </span>
                {description && (
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans truncate hidden md:inline-block">
                    {description}
                  </span>
                )}
              </div>
            </div>

            {/* Middle: Optional Extra Actions */}
            {extraActions && (
              <div className="flex items-center gap-2 shrink-0">
                {extraActions}
              </div>
            )}

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-2.5 ml-auto sm:ml-0 shrink-0">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onCancel}
                  disabled={isLoading}
                  leftIcon={<Undo2 className="w-3.5 h-3.5" />}
                  className="font-medium"
                >
                  {cancelLabel}
                </Button>
              )}

              <Button
                form={form}
                type={form ? "submit" : "button"}
                onClick={form ? undefined : onSave}
                variant="primary"
                size="sm"
                isLoading={isLoading}
                disabled={disabled}
                leftIcon={saveIcon || <Save className="w-4 h-4" />}
                className="font-semibold shadow-sm"
              >
                <span>{saveLabel}</span>
                {shortcutHint && (
                  <kbd className="ml-2 hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-geist font-medium rounded bg-white/20 text-white/95 leading-none">
                    {shortcutHint}
                  </kbd>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
