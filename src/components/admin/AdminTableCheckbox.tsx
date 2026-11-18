"use client";

import React, { forwardRef, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface AdminTableCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

/**
 * Reusable checkbox for Admin table headers, rows, and card bulk actions.
 * Automatically handles the DOM `indeterminate` state for "Select All".
 */
export const AdminTableCheckbox = forwardRef<HTMLInputElement, AdminTableCheckboxProps>(
  (
    {
      checked = false,
      indeterminate = false,
      onChange,
      size = "md",
      className,
      disabled = false,
      ariaLabel,
      ...props
    },
    forwardedRef
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const resolvedRef = (forwardedRef as React.RefObject<HTMLInputElement>) || internalRef;

    useEffect(() => {
      if (resolvedRef && "current" in resolvedRef && resolvedRef.current) {
        resolvedRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [resolvedRef, indeterminate]);

    const sizeClass = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

    return (
      <input
        ref={resolvedRef}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel || props["aria-label"]}
        onChange={(e) => onChange?.(e.target.checked)}
        className={cn(
          sizeClass,
          "rounded border-zinc-300 dark:border-zinc-700",
          "text-[#800020] accent-[#800020]",
          "focus:ring-2 focus:ring-[#800020]/30 dark:focus:ring-[#ffb2b6]/30 focus:outline-none",
          "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
          "transition-colors",
          className
        )}
        {...props}
      />
    );
  }
);

AdminTableCheckbox.displayName = "AdminTableCheckbox";
