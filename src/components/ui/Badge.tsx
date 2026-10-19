import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "burgundy" | "zinc" | "amber" | "emerald" | "rose" | "purple";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  pulseDot?: boolean;
}

export function Badge({
  className,
  variant = "zinc",
  size = "md",
  icon,
  pulseDot = false,
  children,
  ...props
}: BadgeProps) {
  const variantStyles: Record<BadgeVariant, { container: string; dot: string }> = {
    burgundy: {
      container:
        "bg-rose-50 dark:bg-[#6b081e]/30 border-rose-200 dark:border-[#800020]/40 text-[#800020] dark:text-[#ffb2b6]",
      dot: "bg-[#800020] dark:bg-[#ffb2b6]",
    },
    zinc: {
      container:
        "bg-zinc-100 dark:bg-[#0e0e11] border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-[#a1a1aa]",
      dot: "bg-zinc-400",
    },
    amber: {
      container:
        "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40 text-amber-600 dark:text-amber-400",
      dot: "bg-amber-500",
    },
    emerald: {
      container:
        "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
    rose: {
      container:
        "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300",
      dot: "bg-rose-500",
    },
    purple: {
      container:
        "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/40 text-purple-600 dark:text-purple-400",
      dot: "bg-purple-500",
    },
  };

  const sizeStyles: Record<BadgeSize, string> = {
    sm: "px-2 py-0.5 text-[10px] gap-1",
    md: "px-2.5 py-1 text-xs gap-1.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border font-geist font-medium tracking-wide transition-colors select-none whitespace-nowrap shrink-0",
        variantStyles[variant].container,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {pulseDot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
              variantStyles[variant].dot
            )}
          />
          <span
            className={cn(
              "relative inline-flex rounded-full h-1.5 w-1.5",
              variantStyles[variant].dot
            )}
          />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="whitespace-nowrap">{children}</span>
    </span>
  );
}
