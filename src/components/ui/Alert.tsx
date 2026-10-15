import React from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertType = "success" | "error" | "warning" | "info";

export interface AlertProps {
  type?: AlertType;
  title?: string;
  message?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export function Alert({
  type = "info",
  title,
  message,
  children,
  className,
  onClose,
}: AlertProps) {
  const config: Record<
    AlertType,
    { container: string; text: string; icon: React.ReactNode }
  > = {
    success: {
      container:
        "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50",
      text: "text-emerald-800 dark:text-emerald-200",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
    },
    error: {
      container:
        "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60",
      text: "text-rose-800 dark:text-rose-200",
      icon: <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />,
    },
    warning: {
      container:
        "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50",
      text: "text-amber-800 dark:text-amber-200",
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />,
    },
    info: {
      container:
        "bg-zinc-100 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#27272a]",
      text: "text-zinc-800 dark:text-zinc-200",
      icon: <Info className="w-4 h-4 text-zinc-500 dark:text-[#a1a1aa] shrink-0" />,
    },
  };

  const current = config[type];

  return (
    <div
      className={cn(
        "p-3.5 rounded-xl border text-xs flex items-start gap-3 transition-all",
        current.container,
        current.text,
        className
      )}
    >
      <div className="mt-0.5">{current.icon}</div>
      <div className="flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{message || children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
