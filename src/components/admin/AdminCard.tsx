import React from "react";
import { cn } from "@/lib/utils";

export interface AdminCardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
}

export function AdminCard({
  className,
  header,
  footer,
  noPadding = false,
  children,
  ...props
}: AdminCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl sm:rounded-2xl bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272a] shadow-sm dark:shadow-xl overflow-hidden transition-all",
        className
      )}
      {...props}
    >
      {header && (
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-[#27272a]">
          {header}
        </div>
      )}

      <div className={cn(!noPadding && "p-5 sm:p-6")}>{children}</div>

      {footer && (
        <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#151518]/50">
          {footer}
        </div>
      )}
    </div>
  );
}
