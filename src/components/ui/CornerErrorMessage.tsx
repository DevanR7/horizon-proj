"use client";

import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Info,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { HttpErrorSeverity } from "@/lib/http-errors";

export interface CornerErrorMessageProps {
  /** Status code or short reference shown in the corner dock header */
  statusCode: string;
  /** Severity dictates subtle border/icon semantics */
  severity?: HttpErrorSeverity;
  /** Raw error message or summary */
  message?: string | null;
  /** Next.js error digest hash for server log correlation */
  digest?: string | null;
  /** Attempted URL path or route */
  attemptedPath?: string | null;
  /** Bilingual support ('id' | 'en') */
  language?: "id" | "en";
  /** Visual surface variant */
  variant?: "portfolio" | "admin";
  /** Optional left offset utility classes (e.g. to clear fixed admin sidebar on desktop) */
  positionClassName?: string;
  /** Start expanded by default when an error message exists */
  defaultExpanded?: boolean;
}

export function CornerErrorMessage({
  statusCode,
  severity = "error",
  message,
  digest,
  attemptedPath,
  language = "id",
  variant = "portfolio",
  positionClassName,
  defaultExpanded = true,
}: CornerErrorMessageProps) {
  const isId = language === "id";
  const hasPayload = Boolean(message || digest || (attemptedPath && attemptedPath !== "/"));

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [isDismissed, setIsDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [timestamp, setTimestamp] = useState<string>("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTimestamp(
        new Date().toLocaleTimeString(isId ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isExpanded && !isDismissed) {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded, isDismissed]);

  if (!hasPayload) return null;

  const isAdmin = variant === "admin";

  const severityStyles = {
    error: {
      icon: <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badge: isAdmin
        ? "bg-rose-50 text-[#be123c] border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60"
        : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
      border: isAdmin
        ? "border-rose-200/90 dark:border-rose-900/50"
        : "border-rose-200/90 dark:border-rose-900/50",
    },
    warning: {
      icon: <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badge:
        "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
      border: "border-amber-200/90 dark:border-amber-900/50",
    },
    info: {
      icon: <Info className="w-4 h-4 shrink-0" aria-hidden="true" />,
      badge: isAdmin
        ? "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700"
        : "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60",
      border: isAdmin
        ? "border-zinc-200 dark:border-zinc-800"
        : "border-slate-200 dark:border-slate-800",
    },
  }[severity];

  const diagnosticSummary = [
    `Status: ${statusCode}`,
    attemptedPath ? `Path: ${attemptedPath}` : null,
    digest ? `Digest: ${digest}` : null,
    message ? `Message: ${message}` : null,
    timestamp ? `Time: ${timestamp}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(diagnosticSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  const titleLabel = isId ? "Pesan Error" : "Error Message";

  if (isDismissed) {
    return (
      <div
        className={cn(
          "fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 pointer-events-auto",
          positionClassName
        )}
      >
        <button
          type="button"
          onClick={() => {
            setIsDismissed(false);
            setIsExpanded(true);
          }}
          className={cn(
            "min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium shadow-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2",
            isAdmin
              ? "bg-white dark:bg-[#161619] text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-white/15 hover:bg-zinc-50 dark:hover:bg-zinc-900 focus-visible:ring-[#800020]"
              : "bg-white dark:bg-[#101726] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#162032] focus-visible:ring-sky-500"
          )}
          aria-label={isId ? "Tampilkan pesan error di pojok kiri" : "Show error message"}
        >
          <span className={cn("inline-flex p-1 rounded-md border", severityStyles.badge)}>
            {severityStyles.icon}
          </span>
          <span className="font-mono font-semibold">{statusCode}</span>
          <span className="text-xs">{titleLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={titleLabel}
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 z-40 sm:w-[360px] max-w-[calc(100vw-2rem)] pointer-events-auto",
        positionClassName
      )}
    >
      <div
        className={cn(
          "rounded-2xl border shadow-xl transition-all duration-200 overflow-hidden",
          isAdmin
            ? "bg-white/95 dark:bg-[#161619]/95 text-zinc-900 dark:text-zinc-100 backdrop-blur-md"
            : "bg-white/95 dark:bg-[#101726]/95 text-slate-900 dark:text-slate-100 backdrop-blur-md",
          severityStyles.border
        )}
      >
        {/* Corner Dock Header Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer rounded-lg py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <span
              className={cn(
                "w-7 h-7 rounded-lg border flex items-center justify-center shrink-0",
                severityStyles.badge
              )}
            >
              {severityStyles.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold tracking-tight truncate">
                  {titleLabel}
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded border",
                    severityStyles.badge
                  )}
                >
                  {statusCode}
                </span>
              </div>
              {!isExpanded && (
                <p
                  className={cn(
                    "text-[11px] truncate font-mono mt-0.5",
                    isAdmin
                      ? "text-zinc-600 dark:text-zinc-400"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  {message || attemptedPath || digest}
                </p>
              )}
            </div>
            <span
              className={cn(
                "p-1 rounded-md shrink-0",
                isAdmin
                  ? "text-zinc-600 dark:text-zinc-400"
                  : "text-slate-600 dark:text-slate-400"
              )}
              aria-hidden="true"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </span>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={isId ? "Salin pesan error" : "Copy error details"}
              title={isId ? "Salin pesan error" : "Copy error details"}
              className={cn(
                "min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2",
                isAdmin
                  ? "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/10 focus-visible:ring-[#800020]"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/10 focus-visible:ring-sky-500"
              )}
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              aria-label={isId ? "Minimalkan panel pesan error" : "Minimize error panel"}
              title={isId ? "Minimalkan" : "Minimize"}
              className={cn(
                "min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2",
                isAdmin
                  ? "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/10 focus-visible:ring-[#800020]"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/10 focus-visible:ring-sky-500"
              )}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expandable Diagnostic Payload */}
        {isExpanded && (
          <div
            className={cn(
              "px-3.5 pb-3.5 pt-2.5 border-t space-y-2 text-xs",
              isAdmin
                ? "border-zinc-200/80 dark:border-white/10 bg-zinc-50/80 dark:bg-[#0e0e11]/90"
                : "border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0b0f17]/90"
            )}
          >
            {message && (
              <div>
                <span
                  className={cn(
                    "block text-[11px] font-medium mb-1",
                    isAdmin
                      ? "text-zinc-600 dark:text-zinc-400"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  {isId ? "Detail Pesan:" : "Detail:"}
                </span>
                <p
                  className={cn(
                    "font-mono text-[11px] leading-relaxed break-words max-h-24 overflow-y-auto pr-1",
                    isAdmin
                      ? "text-[#be123c] dark:text-rose-300"
                      : "text-rose-700 dark:text-rose-300"
                  )}
                >
                  {message}
                </p>
              </div>
            )}

            {attemptedPath && attemptedPath !== "/" && (
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span
                  className={cn(
                    "shrink-0",
                    isAdmin
                      ? "text-zinc-600 dark:text-zinc-400"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  URL:
                </span>
                <span
                  className={cn(
                    "truncate text-right font-medium",
                    isAdmin
                      ? "text-zinc-800 dark:text-zinc-200"
                      : "text-slate-800 dark:text-slate-200"
                  )}
                  title={attemptedPath}
                >
                  {attemptedPath}
                </span>
              </div>
            )}

            {(digest || timestamp) && (
              <div
                className={cn(
                  "flex items-center justify-between gap-2 pt-1.5 border-t text-[11px] font-mono",
                  isAdmin
                    ? "border-zinc-200/70 dark:border-white/10 text-zinc-600 dark:text-zinc-400"
                    : "border-slate-200/70 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                )}
              >
                <span className="truncate">
                  {digest ? `ID: ${digest}` : isId ? "Tercatat di log" : "Logged locally"}
                </span>
                {timestamp && <span className="shrink-0">{timestamp}</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

export default CornerErrorMessage;
