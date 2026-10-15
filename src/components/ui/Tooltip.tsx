"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "center" | "start" | "end";
  delayMs?: number;
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
}

export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delayMs = 120,
  className,
  contentClassName,
  disabled = false,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    transform: string;
    computedSide: "top" | "bottom" | "left" | "right";
  }>({
    top: 0,
    left: 0,
    transform: "",
    computedSide: side,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateCoords = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    // Auto flip if overflowing viewport boundaries
    let computedSide = side;
    if (side === "top" && rect.top < 45) {
      computedSide = "bottom";
    } else if (side === "bottom" && window.innerHeight - rect.bottom < 45) {
      computedSide = "top";
    } else if (side === "left" && rect.left < 80) {
      computedSide = "right";
    } else if (side === "right" && window.innerWidth - rect.right < 80) {
      computedSide = "left";
    }

    let top = 0;
    let left = 0;
    let transform = "";

    if (computedSide === "top") {
      top = rect.top - 8;
      if (align === "start") {
        left = rect.left;
        transform = "translate(0, -100%)";
      } else if (align === "end") {
        left = rect.right;
        transform = "translate(-100%, -100%)";
      } else {
        left = rect.left + rect.width / 2;
        transform = "translate(-50%, -100%)";
      }
    } else if (computedSide === "bottom") {
      top = rect.bottom + 8;
      if (align === "start") {
        left = rect.left;
        transform = "translate(0, 0)";
      } else if (align === "end") {
        left = rect.right;
        transform = "translate(-100%, 0)";
      } else {
        left = rect.left + rect.width / 2;
        transform = "translate(-50%, 0)";
      }
    } else if (computedSide === "left") {
      left = rect.left - 8;
      if (align === "start") {
        top = rect.top;
        transform = "translate(-100%, 0)";
      } else if (align === "end") {
        top = rect.bottom;
        transform = "translate(-100%, -100%)";
      } else {
        top = rect.top + rect.height / 2;
        transform = "translate(-100%, -50%)";
      }
    } else if (computedSide === "right") {
      left = rect.right + 8;
      if (align === "start") {
        top = rect.top;
        transform = "translate(0, 0)";
      } else if (align === "end") {
        top = rect.bottom;
        transform = "translate(0, -100%)";
      } else {
        top = rect.top + rect.height / 2;
        transform = "translate(0, -50%)";
      }
    }

    // Viewport horizontal/vertical clamping so it never cuts off at screen borders
    left = Math.max(12, Math.min(window.innerWidth - 12, left));
    top = Math.max(8, Math.min(window.innerHeight - 8, top));

    setCoords({ top, left, transform, computedSide });
  }, [side, align]);

  const handleMouseEnter = () => {
    if (disabled || !content) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    updateCoords();
    if (delayMs > 0) {
      timeoutRef.current = setTimeout(() => {
        updateCoords();
        setIsOpen(true);
      }, delayMs);
    } else {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Sync position while tooltip is visible (on scroll or resize anywhere in window/dialog/table)
  useEffect(() => {
    if (!isOpen) return;
    updateCoords();

    const handleScrollOrResize = () => {
      updateCoords();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen, updateCoords]);

  // Arrow orientation classes based on dynamically computed side
  const arrowClasses = {
    top: "top-full left-1/2 -translate-x-1/2 border-t-zinc-800 dark:border-t-zinc-700 border-x-transparent border-b-transparent border-t-[5px] border-x-[5px] border-b-0",
    bottom:
      "bottom-full left-1/2 -translate-x-1/2 border-b-zinc-800 dark:border-b-zinc-700 border-x-transparent border-t-transparent border-b-[5px] border-x-[5px] border-t-0",
    left: "left-full top-1/2 -translate-y-1/2 border-l-zinc-800 dark:border-l-zinc-700 border-y-transparent border-r-transparent border-l-[5px] border-y-[5px] border-r-0",
    right:
      "right-full top-1/2 -translate-y-1/2 border-r-zinc-800 dark:border-r-zinc-700 border-y-transparent border-l-transparent border-r-[5px] border-y-[5px] border-r-0",
  }[coords.computedSide];

  return (
    <>
      <div
        ref={triggerRef}
        className={cn("relative inline-flex items-center justify-center", className)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
      >
        {children}
      </div>

      {mounted && isOpen && content && createPortal(
        <div
          role="tooltip"
          style={{
            position: "fixed",
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform: coords.transform,
          }}
          className={cn(
            "z-[99999] pointer-events-none select-none transition-all duration-150 animate-in fade-in zoom-in-95",
            contentClassName
          )}
        >
          <div className="relative px-2.5 py-1 rounded-xl bg-zinc-900/95 dark:bg-[#15161a]/95 backdrop-blur-md border border-zinc-700/70 dark:border-zinc-800 text-zinc-100 shadow-xl shadow-black/40 text-[11px] leading-snug whitespace-nowrap font-medium">
            {content}
            {/* Arrow caret indicator */}
            <span
              className={cn("absolute w-0 h-0 border-solid", arrowClasses)}
              aria-hidden="true"
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/**
 * Floating Tooltip yang mengikuti koordinat presisi (misal untuk grid heatmap kalender 365 hari / chart)
 * Menggunakan createPortal ke document.body agar tidak terdistorsi oleh CSS transform atau backdrop-blur parent!
 */
export interface FloatingTooltipProps {
  isOpen: boolean;
  x: number;
  y: number;
  content: React.ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

export function FloatingTooltip({
  isOpen,
  x,
  y,
  content,
  side = "top",
  className,
}: FloatingTooltipProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isOpen || !content) return null;

  // Auto flip jika terlalu dekat dengan batas atas layar
  const computedSide = y < 65 ? "bottom" : side;

  return createPortal(
    <div
      style={{
        position: "fixed",
        left: `${x}px`,
        top: `${y}px`,
        transform:
          computedSide === "top"
            ? "translate(-50%, -100%) translateY(-6px)"
            : "translate(-50%, 0%) translateY(16px)",
      }}
      className={cn(
        "z-[99999] pointer-events-none select-none transition-all duration-75 animate-in fade-in zoom-in-95",
        className
      )}
    >
      <div className="relative px-3 py-1.5 rounded-xl bg-zinc-950/95 dark:bg-[#121316]/95 backdrop-blur-md border border-zinc-700/80 dark:border-zinc-800 text-white shadow-2xl shadow-black/60 text-[11px] leading-snug whitespace-nowrap">
        {content}
        {/* Caret Arrow Indicator */}
        <span
          className={cn(
            "absolute left-1/2 -translate-x-1/2 w-0 h-0 border-solid border-x-[5px] border-x-transparent",
            computedSide === "top"
              ? "top-full border-t-zinc-800 border-t-[5px] border-b-0"
              : "bottom-full border-b-zinc-800 border-b-[5px] border-t-0"
          )}
          aria-hidden="true"
        />
      </div>
    </div>,
    document.body
  );
}
