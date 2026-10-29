"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  MoreVertical,
  MoreHorizontal,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/Tooltip";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type AdminActionItemVariant =
  | "default"
  | "danger"
  | "warning"
  | "success"
  | "primary";

export interface AdminActionMenuItem {
  /** Unique key or identifier for React list rendering */
  key?: string;
  /** Label text or node displayed for this action */
  label: ReactNode;
  /** Optional leading icon */
  icon?: ReactNode;
  /** Optional trailing badge or subtitle hint */
  badge?: ReactNode;
  /** Optional secondary short description */
  description?: string;
  /** Visual variant styling */
  variant?: AdminActionItemVariant;
  /** Disabled state */
  disabled?: boolean;
  /** Hidden flag to conditionally omit this item */
  hidden?: boolean;
  /** Navigation URL if this action is a link */
  href?: string;
  /** Open in new tab if href is provided */
  external?: boolean;
  /** Click handler */
  onClick?: (e: React.MouseEvent) => void;
  /** Whether clicking this item closes the menu (defaults to true) */
  closeOnClick?: boolean;
  /** Discriminator */
  separator?: false;
}

export interface AdminActionMenuSeparator {
  separator: true;
  /** Optional section header title above the divider */
  label?: string;
  /** Hidden flag to conditionally omit this separator */
  hidden?: boolean;
}

export type AdminActionMenuEntry =
  | AdminActionMenuItem
  | AdminActionMenuSeparator;

export interface AdminActionMenuProps {
  /**
   * Action items and separators to display in the menu.
   */
  items: AdminActionMenuEntry[];

  /**
   * Trigger appearance mode:
   * - "button": Standard admin button with label & chevron (ideal for Show/Detail headers)
   * - "dots": Icon-only 3-dots button (ideal for Card, Grid, and Table action columns)
   * - "dots-horizontal": Icon-only horizontal 3-dots button
   * - "custom": Custom trigger rendered via `trigger` prop
   */
  mode?: "button" | "dots" | "dots-horizontal" | "custom";

  /** Custom trigger element if mode="custom" or custom trigger node */
  trigger?: ReactNode | ((isOpen: boolean) => ReactNode);

  /** Label text when mode="button" (default: "Aksi Lainnya") */
  label?: string;

  /** Leading icon when mode="button" */
  leftIcon?: ReactNode;

  /** Trailing icon when mode="button" (defaults to rotating ChevronDown) */
  rightIcon?: ReactNode;

  /** Button visual style variant */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";

  /** Trigger button size */
  size?: "xs" | "sm" | "md";

  /** Alignment relative to trigger button */
  align?: "start" | "end" | "center";

  /** Preferred open direction */
  direction?: "down" | "up";

  /** Whether to render in a document.body portal (avoids table/card overflow clipping) */
  portal?: boolean;

  /** Minimum menu width class or px (default: "w-48") */
  menuWidthClass?: string;

  /** Extra class name for the trigger button */
  className?: string;

  /** Extra class name for the dropdown container */
  menuClassName?: string;

  /** Accessible aria-label for icon buttons */
  ariaLabel?: string;

  /** Tooltip content for icon-only trigger buttons (mode="dots" | "dots-horizontal") */
  tooltip?: ReactNode;

  /** Disable the entire menu trigger */
  disabled?: boolean;
}

// ============================================================================
// COMPONENT IMPLEMENTATION
// ============================================================================

export function AdminActionMenu({
  items,
  mode = "button",
  trigger,
  label = "Aksi Lainnya",
  leftIcon,
  rightIcon,
  variant = "secondary",
  size = "sm",
  align = "end",
  direction = "down",
  portal = true,
  menuWidthClass = "w-52",
  className,
  menuClassName,
  ariaLabel = "Menu Aksi Admin",
  tooltip,
  disabled = false,
}: AdminActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Filter out hidden entries
  const visibleItems = items.filter((item) => !item.hidden);

  // Coordinate state for portal rendering
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width?: number;
  }>({ left: 0 });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update fixed coordinates based on trigger position in viewport
  const updatePosition = useCallback(() => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    // Approximate menu width & height for collision check
    const estimatedWidth = 210;
    const estimatedHeight = Math.min(visibleItems.length * 42 + 20, 360);

    let left = rect.left;
    if (align === "end") {
      left = rect.right - estimatedWidth;
    } else if (align === "center") {
      left = rect.left + rect.width / 2 - estimatedWidth / 2;
    }

    // Keep within viewport boundaries
    if (left + estimatedWidth > window.innerWidth - 12) {
      left = window.innerWidth - estimatedWidth - 12;
    }
    if (left < 12) {
      left = 12;
    }

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number | undefined;
    let bottom: number | undefined;

    if (
      direction === "up" ||
      (spaceBelow < estimatedHeight && spaceAbove > estimatedHeight)
    ) {
      bottom = window.innerHeight - rect.top + 6;
    } else {
      top = rect.bottom + 6;
    }

    setCoords({ top, bottom, left });
  }, [align, direction, visibleItems.length]);

  // Open/Close toggle
  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || visibleItems.length === 0) return;
    if (!isOpen) {
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close on Click Outside
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  // Close on Escape Key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Recalculate on scroll / resize when open
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollResize = () => {
      updatePosition();
    };

    window.addEventListener("scroll", handleScrollResize, true);
    window.addEventListener("resize", handleScrollResize);
    return () => {
      window.removeEventListener("scroll", handleScrollResize, true);
      window.removeEventListener("resize", handleScrollResize);
    };
  }, [isOpen, updatePosition]);

  // Item Click Handler
  const handleItemClick = (
    e: React.MouseEvent,
    item: AdminActionMenuItem
  ) => {
    if (item.disabled) {
      e.preventDefault();
      return;
    }
    if (item.onClick) {
      item.onClick(e);
    }
    if (item.closeOnClick !== false) {
      setIsOpen(false);
    }
  };

  // Trigger button styling helpers
  const triggerVariantClasses = {
    primary:
      "bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 text-white shadow-md shadow-[#800020]/20 border border-[#a51d35]/30",
    secondary:
      "bg-zinc-100 hover:bg-zinc-200/90 dark:bg-[#202024] dark:hover:bg-[#27272b] text-zinc-700 dark:text-[#e4e1e5] border border-zinc-200/80 dark:border-white/10",
    outline:
      "border border-zinc-200 dark:border-[#27272a] bg-transparent hover:bg-zinc-100 dark:hover:bg-[#1f1f23] text-zinc-700 dark:text-zinc-200",
    ghost:
      "bg-transparent hover:bg-zinc-100 dark:hover:bg-[#252529] text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white",
    danger:
      "bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40",
  };

  const triggerSizeClasses = {
    xs: mode === "button" ? "h-7 px-2.5 text-[11px] rounded-lg gap-1.5" : "p-1 rounded-lg",
    sm: mode === "button" ? "h-8 px-3 text-xs rounded-xl gap-2" : "p-1.5 rounded-lg",
    md: mode === "button" ? "h-10 px-4 text-xs font-semibold rounded-xl gap-2" : "p-2 rounded-xl",
  };

  // Render Trigger Element
  const renderTrigger = () => {
    if (mode === "custom" && trigger) {
      if (typeof trigger === "function") {
        return trigger(isOpen);
      }
      return trigger;
    }

    if (mode === "dots" || mode === "dots-horizontal") {
      const IconComp = mode === "dots" ? MoreVertical : MoreHorizontal;
      const buttonNode = (
        <button
          ref={triggerRef}
          type="button"
          onClick={toggleMenu}
          disabled={disabled || visibleItems.length === 0}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label={ariaLabel}
          className={cn(
            "inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none",
            triggerVariantClasses[variant],
            triggerSizeClasses[size],
            isOpen && "ring-2 ring-[#800020]/40 dark:ring-[#ffb2b6]/30 bg-zinc-200 dark:bg-[#2c2c31]",
            className
          )}
        >
          <IconComp className={size === "xs" ? "w-3.5 h-3.5" : size === "sm" ? "w-4 h-4" : "w-4.5 h-4.5"} />
        </button>
      );

      const tooltipContent = tooltip ?? ariaLabel ?? "Menu Aksi";
      return (
        <Tooltip content={tooltipContent} side="top" disabled={isOpen || disabled}>
          {buttonNode}
        </Tooltip>
      );
    }

    // Default: button mode
    return (
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        disabled={disabled || visibleItems.length === 0}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none whitespace-nowrap",
          triggerVariantClasses[variant],
          triggerSizeClasses[size],
          isOpen && "ring-2 ring-[#800020]/40 dark:ring-[#ffb2b6]/30 bg-zinc-200 dark:bg-[#2c2c31]",
          className
        )}
      >
        {leftIcon && <span className="shrink-0">{leftIcon}</span>}
        <span>{label}</span>
        {rightIcon ? (
          <span className="shrink-0">{rightIcon}</span>
        ) : (
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-200",
              isOpen && "rotate-180 opacity-100"
            )}
          />
        )}
      </button>
    );
  };

  // Render Item Styling Helper
  const getItemVariantClasses = (itemVariant: AdminActionItemVariant = "default") => {
    switch (itemVariant) {
      case "danger":
        return "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-700 dark:hover:text-rose-300";
      case "warning":
        return "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 hover:text-amber-700 dark:hover:text-amber-300";
      case "success":
        return "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-300";
      case "primary":
        return "text-[#800020] dark:text-[#ffb2b6] hover:bg-[#800020]/10 dark:hover:bg-[#800020]/20 font-semibold";
      default:
        return "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#25252a] hover:text-zinc-900 dark:hover:text-white";
    }
  };

  // Dropdown Menu Content
  const menuContent = isOpen && (
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      style={
        portal
          ? {
              position: "fixed",
              top: coords.top !== undefined ? `${coords.top}px` : "auto",
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : "auto",
              left: `${coords.left}px`,
              zIndex: 9999,
            }
          : undefined
      }
      className={cn(
        "rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xl shadow-black/15 dark:shadow-black/50 p-1.5 focus:outline-hidden animate-dropdown-in backdrop-blur-md",
        menuWidthClass,
        !portal && "absolute mt-1.5 z-50",
        !portal && align === "end" && "right-0",
        !portal && align === "start" && "left-0",
        menuClassName
      )}
    >
      <div className="flex flex-col gap-0.5">
        {visibleItems.map((entry, idx) => {
          if (entry.separator) {
            return (
              <div key={`sep-${idx}`} className="my-1 border-t border-zinc-100 dark:border-[#27272a]">
                {entry.label && (
                  <span className="block px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                    {entry.label}
                  </span>
                )}
              </div>
            );
          }

          const item = entry as AdminActionMenuItem;
          const variantClasses = getItemVariantClasses(item.variant);

          const itemInner = (
            <>
              {item.icon && (
                <span
                  className={cn(
                    "w-4 h-4 shrink-0 transition-transform duration-150 flex items-center justify-center",
                    item.variant === "danger"
                      ? "text-rose-500"
                      : item.variant === "warning"
                      ? "text-amber-500"
                      : item.variant === "success"
                      ? "text-emerald-500"
                      : item.variant === "primary"
                      ? "text-[#800020] dark:text-[#ffb2b6]"
                      : "text-zinc-400 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
                  )}
                >
                  {item.icon}
                </span>
              )}

              <div className="flex flex-col flex-1 min-w-0 text-left">
                <span className="truncate text-xs font-medium leading-none">
                  {item.label}
                </span>
                {item.description && (
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-tight truncate mt-0.5">
                    {item.description}
                  </span>
                )}
              </div>

              {item.badge && <span className="shrink-0">{item.badge}</span>}

              {item.external && (
                <ExternalLink className="w-3 h-3 shrink-0 opacity-40 ml-1" />
              )}
            </>
          );

          // If item is a link
          if (item.href && !item.disabled) {
            return (
              <Link
                key={item.key || `item-${idx}`}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer noopener" : undefined}
                onClick={(e) => handleItemClick(e, item)}
                role="menuitem"
                className={cn(
                  "group flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer select-none",
                  variantClasses
                )}
              >
                {itemInner}
              </Link>
            );
          }

          // Otherwise button action
          return (
            <button
              key={item.key || `item-${idx}`}
              type="button"
              disabled={item.disabled}
              onClick={(e) => handleItemClick(e, item)}
              role="menuitem"
              className={cn(
                "group flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors text-left w-full select-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
                variantClasses
              )}
            >
              {itemInner}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="relative inline-flex items-center">
      {renderTrigger()}
      {isOpen &&
        (portal && mounted && typeof document !== "undefined"
          ? createPortal(menuContent, document.body)
          : menuContent)}
    </div>
  );
}
