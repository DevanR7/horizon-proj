"use client";

import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastOptions {
  id?: string;
  title?: string;
  description?: React.ReactNode;
  duration?: number; // duration in ms, default 4000
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastItem extends ToastOptions {
  id: string;
  type: ToastType;
  message: React.ReactNode;
  createdAt: number;
}

const TOAST_EVENT = "horizon:toast-show";
const TOAST_DISMISS_EVENT = "horizon:toast-dismiss";

let toastCounter = 0;

function dispatchToast(
  type: ToastType,
  message: React.ReactNode,
  options?: ToastOptions
): string {
  const id = options?.id || `horizon-toast-${Date.now()}-${++toastCounter}`;
  const item: ToastItem = {
    id,
    type,
    message,
    title: options?.title,
    description: options?.description,
    duration: options?.duration ?? 4000,
    action: options?.action,
    createdAt: Date.now(),
  };

  if (typeof window !== "undefined") {
    const win = window as any;
    if (!win.__HORIZON_TOASTER_MOUNTED__) {
      win.__HORIZON_TOAST_QUEUE__ = win.__HORIZON_TOAST_QUEUE__ || [];
      win.__HORIZON_TOAST_QUEUE__.push(item);
    }
    win.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: item }));
  }

  return id;
}

export const toast = Object.assign(
  (message: React.ReactNode, options?: ToastOptions) =>
    dispatchToast("info", message, options),
  {
    success: (message: React.ReactNode, options?: ToastOptions) =>
      dispatchToast("success", message, options),
    error: (message: React.ReactNode, options?: ToastOptions) =>
      dispatchToast("error", message, options),
    warning: (message: React.ReactNode, options?: ToastOptions) =>
      dispatchToast("warning", message, options),
    info: (message: React.ReactNode, options?: ToastOptions) =>
      dispatchToast("info", message, options),
    dismiss: (id?: string) => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent(TOAST_DISMISS_EVENT, { detail: id })
        );
      }
    },
  }
);

// Toast Item Element
interface ToastElementProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

function ToastElement({ toast: item, onDismiss }: ToastElementProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const isDismissingRef = useRef(false);
  const remainingTimeRef = useRef<number>(item.duration || 4000);
  const animFrameRef = useRef<number | null>(null);

  const handleDismiss = () => {
    if (isDismissingRef.current) return;
    isDismissingRef.current = true;
    setIsExiting(true);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    setTimeout(() => {
      onDismiss(item.id);
    }, 220);
  };

  useEffect(() => {
    if (!item.duration || item.duration <= 0) return;

    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      if (!isPaused) {
        const delta = now - lastTimestamp;
        remainingTimeRef.current -= delta;

        const nextProgress = Math.max(
          0,
          (remainingTimeRef.current / (item.duration || 4000)) * 100
        );
        setProgress(nextProgress);

        if (remainingTimeRef.current <= 0) {
          handleDismiss();
          return;
        }
      }
      lastTimestamp = now;
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPaused, item.duration]);

  const typeConfig: Record<
    ToastType,
    {
      icon: React.ReactNode;
      iconBg: string;
      barColor: string;
      cardBorder: string;
      glow: string;
    }
  > = {
    success: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
      iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-500",
      barColor: "bg-emerald-500",
      cardBorder: "border-emerald-500/30 dark:border-emerald-500/30",
      glow: "shadow-emerald-500/10",
    },
    error: {
      icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
      iconBg: "bg-rose-500/10 border-rose-500/20 text-rose-500",
      barColor: "bg-rose-500",
      cardBorder: "border-rose-500/30 dark:border-rose-500/30",
      glow: "shadow-rose-500/10",
    },
    warning: {
      icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
      iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-500",
      barColor: "bg-amber-500",
      cardBorder: "border-amber-500/30 dark:border-amber-500/30",
      glow: "shadow-amber-500/10",
    },
    info: {
      icon: <Info className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />,
      iconBg:
        "bg-[#800020]/10 dark:bg-[#6b081e]/30 border-[#800020]/25 dark:border-[#ffb2b6]/25 text-[#800020] dark:text-[#ffb2b6]",
      barColor: "bg-[#800020] dark:bg-[#ffb2b6]",
      cardBorder: "border-[#800020]/25 dark:border-[#ffb2b6]/25",
      glow: "shadow-[#800020]/10",
    },
  };

  const current = typeConfig[item.type] || typeConfig.info;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="alert"
      className={cn(
        "pointer-events-auto relative w-full sm:max-w-sm rounded-xl p-3.5 shadow-xl transition-all duration-300",
        "backdrop-blur-xl border flex items-start gap-3 overflow-hidden select-none group",
        "bg-white/95 dark:bg-[#18181b]/95 text-zinc-900 dark:text-[#e4e1e5]",
        current.cardBorder,
        current.glow,
        isExiting ? "animate-toast-out" : "animate-toast-in"
      )}
    >
      {/* Icon badge */}
      <div
        className={cn(
          "w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 shadow-sm",
          current.iconBg
        )}
      >
        {current.icon}
      </div>

      {/* Message and details */}
      <div className="flex-1 min-w-0 pr-1">
        {item.title && (
          <h4 className="font-semibold text-xs text-zinc-900 dark:text-white mb-0.5 tracking-tight">
            {item.title}
          </h4>
        )}
        <div className="text-xs text-zinc-700 dark:text-[#d4d1d6] leading-relaxed break-words font-medium">
          {item.message}
        </div>
        {item.description && (
          <div className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] mt-1 leading-normal break-words">
            {item.description}
          </div>
        )}
        {item.action && (
          <div className="mt-2.5">
            <button
              type="button"
              onClick={() => {
                item.action?.onClick();
                handleDismiss();
              }}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-[#27272a] dark:hover:bg-[#323238] text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              {item.action.label}
            </button>
          </div>
        )}
      </div>

      {/* Close button */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Tutup notifikasi"
        className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors cursor-pointer shrink-0 -mr-1 -mt-1"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Progress countdown line */}
      {item.duration && item.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-black/5 dark:bg-white/5 overflow-hidden">
          <div
            className={cn("h-full transition-all duration-75 ease-linear", current.barColor)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

// Global Toaster Container Component
export function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const win = window as any;
    win.__HORIZON_TOASTER_MOUNTED__ = true;

    // Check if there are queued toasts before mount
    if (win.__HORIZON_TOAST_QUEUE__ && win.__HORIZON_TOAST_QUEUE__.length > 0) {
      setToasts((prev) => [
        ...win.__HORIZON_TOAST_QUEUE__,
        ...prev,
      ].slice(0, 5));
      win.__HORIZON_TOAST_QUEUE__ = [];
    }

    const handleToastShow = (e: Event) => {
      const item = (e as CustomEvent<ToastItem>).detail;
      setToasts((prev) => [item, ...prev.filter((t) => t.id !== item.id)].slice(0, 5));
    };

    const handleToastDismiss = (e: Event) => {
      const id = (e as CustomEvent<string | undefined>).detail;
      if (id) {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      } else {
        setToasts([]);
      }
    };

    window.addEventListener(TOAST_EVENT, handleToastShow);
    window.addEventListener(TOAST_DISMISS_EVENT, handleToastDismiss);

    return () => {
      win.__HORIZON_TOASTER_MOUNTED__ = false;
      window.removeEventListener(TOAST_EVENT, handleToastShow);
      window.removeEventListener(TOAST_DISMISS_EVENT, handleToastDismiss);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi Sistem"
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => (
        <ToastElement
          key={t.id}
          toast={t}
          onDismiss={(id) => {
            setToasts((prev) => prev.filter((item) => item.id !== id));
          }}
        />
      ))}
    </div>
  );
}
