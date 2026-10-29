"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type PublicAlertType = "error" | "warning" | "info" | "success";

export interface PublicAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  type?: PublicAlertType;
  title: string;
  message: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  icon?: React.ReactNode;
}

export interface PublicAlertPayload {
  id?: string;
  type?: PublicAlertType;
  title: string;
  message: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  icon?: React.ReactNode;
}

const PUBLIC_ALERT_EVENT = "horizon:public-alert";
const PUBLIC_ALERT_CLOSE_EVENT = "horizon:public-alert-close";

/**
 * Imperative helper to trigger a public alert modal from anywhere on public pages.
 */
export function showPublicAlert(payload: PublicAlertPayload) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(PUBLIC_ALERT_EVENT, { detail: payload })
    );
  }
}

/**
 * Imperative helper to close the active public alert modal.
 */
export function closePublicAlert() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PUBLIC_ALERT_CLOSE_EVENT));
  }
}

const TYPE_CONFIG = {
  error: {
    containerBorder: "border-rose-500/30 dark:border-rose-500/30",
    badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    glow: "shadow-[0_0_40px_-10px_rgba(244,63,94,0.3)]",
    defaultIcon: <AlertCircle className="w-6 h-6" />,
    buttonBg: "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20",
  },
  warning: {
    containerBorder: "border-amber-500/30 dark:border-amber-500/30",
    badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    glow: "shadow-[0_0_40px_-10px_rgba(245,158,11,0.3)]",
    defaultIcon: <AlertTriangle className="w-6 h-6" />,
    buttonBg: "bg-[#C29B72] hover:bg-[#b08860] text-zinc-950 font-semibold shadow-[#C29B72]/20",
  },
  info: {
    containerBorder: "border-sky-500/30 dark:border-sky-500/30",
    badgeBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    glow: "shadow-[0_0_40px_-10px_rgba(14,165,233,0.3)]",
    defaultIcon: <Info className="w-6 h-6" />,
    buttonBg: "bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900 shadow-zinc-900/20",
  },
  success: {
    containerBorder: "border-emerald-500/30 dark:border-emerald-500/30",
    badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    glow: "shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)]",
    defaultIcon: <CheckCircle2 className="w-6 h-6" />,
    buttonBg: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20",
  },
};

export function PublicAlertModal({
  isOpen,
  onClose,
  type = "error",
  title,
  message,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  icon,
}: PublicAlertModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard navigation & body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    const originalDocOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = originalDocOverflow;
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!mounted) return null;

  const currentTheme = TYPE_CONFIG[type] || TYPE_CONFIG.error;
  const resolvedIcon = icon || currentTheme.defaultIcon;
  const primaryLabel = actionText || "Saya Mengerti";

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-alert-title"
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Backdrop with rich blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{
              type: "spring",
              damping: 28,
              stiffness: 350,
            }}
            className={cn(
              "relative w-full max-w-md rounded-2xl p-6 sm:p-7 overflow-hidden z-10",
              "bg-[#fcfaf6] dark:bg-[#181615]",
              "border shadow-2xl",
              currentTheme.containerBorder,
              currentTheme.glow
            )}
          >
            {/* Top Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup notifikasi"
              className="absolute top-4 right-4 p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800/60 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon + Title Header */}
            <div className="flex flex-col items-center text-center space-y-3.5 pt-1">
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl border flex items-center justify-center shadow-xs",
                  currentTheme.badgeBg
                )}
              >
                {resolvedIcon}
              </div>

              <div className="space-y-1.5 px-2">
                <h3
                  id="public-alert-title"
                  className="font-geist text-lg sm:text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100"
                >
                  {title}
                </h3>
                <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 font-light leading-relaxed">
                  {message}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              {secondaryActionText && (
                <button
                  type="button"
                  onClick={() => {
                    if (onSecondaryAction) {
                      onSecondaryAction();
                    } else {
                      onClose();
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-300 text-xs font-semibold transition-all cursor-pointer text-center"
                >
                  {secondaryActionText}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (onAction) {
                    onAction();
                  }
                  onClose();
                }}
                className={cn(
                  "w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer text-center",
                  currentTheme.buttonBg
                )}
              >
                {primaryLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/**
 * PublicAlertHost: Global receiver mounted inside public shell/layout.
 * Listens for `horizon:public-alert` and displays the modal automatically.
 */
export function PublicAlertHost() {
  const [currentAlert, setCurrentAlert] = useState<PublicAlertPayload | null>(
    null
  );

  useEffect(() => {
    const handleShowAlert = (e: Event) => {
      const detail = (e as CustomEvent<PublicAlertPayload>).detail;
      if (detail) {
        setCurrentAlert(detail);
      }
    };

    const handleCloseAlert = () => {
      setCurrentAlert(null);
    };

    window.addEventListener(PUBLIC_ALERT_EVENT, handleShowAlert);
    window.addEventListener(PUBLIC_ALERT_CLOSE_EVENT, handleCloseAlert);

    return () => {
      window.removeEventListener(PUBLIC_ALERT_EVENT, handleShowAlert);
      window.removeEventListener(PUBLIC_ALERT_CLOSE_EVENT, handleCloseAlert);
    };
  }, []);

  if (!currentAlert) return null;

  return (
    <PublicAlertModal
      isOpen={Boolean(currentAlert)}
      onClose={() => setCurrentAlert(null)}
      type={currentAlert.type}
      title={currentAlert.title}
      message={currentAlert.message}
      actionText={currentAlert.actionText}
      onAction={currentAlert.onAction}
      secondaryActionText={currentAlert.secondaryActionText}
      onSecondaryAction={currentAlert.onSecondaryAction}
      icon={currentAlert.icon}
    />
  );
}

