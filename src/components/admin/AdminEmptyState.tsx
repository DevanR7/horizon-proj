import React from "react";
import { cn } from "@/lib/utils";

export interface AdminEmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function AdminEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <div
      className={cn(
        "py-16 px-4 text-center flex flex-col items-center justify-center space-y-3",
        className
      )}
    >
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center text-zinc-400 dark:text-[#71717a] shadow-inner">
          {icon}
        </div>
      )}
      {title && (
        <h4 className="text-sm font-semibold font-geist text-zinc-800 dark:text-zinc-200">
          {title}
        </h4>
      )}
      <p className="text-xs font-sans text-zinc-500 dark:text-[#71717a] max-w-sm">
        {description}
      </p>
      {action && (
        <div className="pt-2 flex items-center justify-center">{action}</div>
      )}
    </div>
  );
}
