import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "danger" | "outline" | "ghost";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all active:scale-[0.98] select-none disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 cursor-pointer whitespace-nowrap";

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        "bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 text-white shadow-lg shadow-[#800020]/25 border border-[#a51d35]/30",
      secondary:
        "bg-zinc-100 hover:bg-zinc-200 dark:bg-[#27272a] dark:hover:bg-[#3f3f46] text-zinc-800 dark:text-[#e4e1e5] border border-zinc-200 dark:border-transparent",
      danger:
        "bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40",
      outline:
        "border border-zinc-300 dark:border-[#27272a] bg-transparent hover:bg-zinc-100 dark:hover:bg-[#1b1b1e] text-zinc-800 dark:text-zinc-200",
      ghost:
        "bg-transparent hover:bg-zinc-100 dark:hover:bg-[#27272a] text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white",
    };

    const sizeStyles: Record<ButtonSize, string> = {
      xs: "text-[11px] px-2.5 py-1 rounded-lg gap-1.5",
      sm: "text-xs px-3 py-1.5 rounded-lg gap-2",
      md: "text-xs font-semibold px-4 py-2.5 rounded-xl gap-2",
      lg: "text-sm font-semibold px-5 py-3 rounded-xl gap-2.5",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-current shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0 inline-flex items-center justify-center">{leftIcon}</span>
        )}
        <span className="inline-flex items-center justify-center gap-2">{children}</span>
        {!isLoading && rightIcon && (
          <span className="shrink-0 inline-flex items-center justify-center">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
