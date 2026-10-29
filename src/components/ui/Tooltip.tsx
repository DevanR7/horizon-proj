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
  const tooltipElRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    transform: string;
    computedSide: "top" | "bottom" | "left" | "right";
    computedAlign: "start" | "center" | "end";
    arrowStyle: React.CSSProperties;
  }>({
    top: 0,
    left: 0,
    transform: "",
    computedSide: side,
    computedAlign: align,
    arrowStyle: {},
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateCoords = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const padding = 12;

    // 1. Auto-flip side jika melebihi batas atas/bawah/kiri/kanan viewport
    let computedSide = side;
    if (side === "top" && rect.top < 45) {
      computedSide = "bottom";
    } else if (side === "bottom" && viewportHeight - rect.bottom < 45) {
      computedSide = "top";
    } else if (side === "left" && rect.left < 80) {
      computedSide = "right";
    } else if (side === "right" && viewportWidth - rect.right < 80) {
      computedSide = "left";
    }

    // 2. Ukuran tooltip (bisa diukur langsung dari DOM ref atau estimasi aman)
    const measuredWidth = tooltipElRef.current?.getBoundingClientRect().width || 0;
    const estimatedWidth = measuredWidth > 0 ? measuredWidth : 180;
    const halfWidth = estimatedWidth / 2;

    const triggerCenterX = rect.left + rect.width / 2;
    const triggerCenterY = rect.top + rect.height / 2;

    // 3. Fleksibilitas Posisi Kanan - Tengah - Kiri Mengikuti Canvas
    let computedAlign = align;

    if (computedSide === "top" || computedSide === "bottom") {
      if (align === "center") {
        // Jika mode default "center" tapi terpotong di tepi kanan canvas -> alihkan titik ke kanan (align: end)
        if (triggerCenterX + halfWidth > viewportWidth - padding) {
          computedAlign = "end";
        }
        // Jika terpotong di tepi kiri canvas -> alihkan titik ke kiri (align: start)
        else if (triggerCenterX - halfWidth < padding) {
          computedAlign = "start";
        } else {
          computedAlign = "center";
        }
      } else if (align === "end") {
        // Jika diminta end tapi sisi kirinya melebihi canvas -> balik ke start jika ada ruang
        if (rect.right - estimatedWidth < padding && triggerCenterX + halfWidth <= viewportWidth - padding) {
          computedAlign = "start";
        }
      } else if (align === "start") {
        // Jika diminta start tapi sisi kanannya melebihi canvas -> balik ke end jika ada ruang
        if (rect.left + estimatedWidth > viewportWidth - padding && triggerCenterX - halfWidth >= padding) {
          computedAlign = "end";
        }
      }
    } else {
      if (align === "center") {
        if (triggerCenterY + 30 > viewportHeight - padding) {
          computedAlign = "end";
        } else if (triggerCenterY - 30 < padding) {
          computedAlign = "start";
        }
      }
    }

    let top = 0;
    let left = 0;
    let transform = "";
    let arrowStyle: React.CSSProperties = {};

    if (computedSide === "top" || computedSide === "bottom") {
      top = computedSide === "top" ? rect.top - 8 : rect.bottom + 8;

      if (computedAlign === "end") {
        // Tooltip box berada di sebelah kiri pemicu, sisi kanannya sejajar dengan pemicu
        left = Math.min(viewportWidth - padding, rect.right);
        transform = computedSide === "top" ? "translate(-100%, -100%)" : "translate(-100%, 0)";
        // Titik panah (caret) berada di sebelah kanan mengarah tepat ke tengah tombol
        const arrowOffset = Math.max(12, Math.min(estimatedWidth - 12, left - triggerCenterX));
        arrowStyle = {
          right: `${arrowOffset}px`,
          transform: "translateX(50%)",
        };
      } else if (computedAlign === "start") {
        // Tooltip box berada di sebelah kanan pemicu, sisi kirinya sejajar dengan pemicu
        left = Math.max(padding, rect.left);
        transform = computedSide === "top" ? "translate(0, -100%)" : "translate(0, 0)";
        // Titik panah (caret) berada di sebelah kiri mengarah tepat ke tengah tombol
        const arrowOffset = Math.max(12, Math.min(estimatedWidth - 12, triggerCenterX - left));
        arrowStyle = {
          left: `${arrowOffset}px`,
          transform: "translateX(-50%)",
        };
      } else {
        // Tooltip box berada di tengah pemicu
        left = Math.max(
          padding + halfWidth,
          Math.min(viewportWidth - padding - halfWidth, triggerCenterX)
        );
        transform = computedSide === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)";
        const offsetFromCenter = triggerCenterX - left;
        arrowStyle = {
          left: `calc(50% + ${offsetFromCenter}px)`,
          transform: "translateX(-50%)",
        };
      }
    } else if (computedSide === "left" || computedSide === "right") {
      left = computedSide === "left" ? rect.left - 8 : rect.right + 8;

      if (computedAlign === "end") {
        top = Math.min(viewportHeight - padding, rect.bottom);
        transform = computedSide === "left" ? "translate(-100%, -100%)" : "translate(0, -100%)";
        const arrowOffset = Math.max(10, top - triggerCenterY);
        arrowStyle = {
          bottom: `${arrowOffset}px`,
          transform: "translateY(50%)",
        };
      } else if (computedAlign === "start") {
        top = Math.max(padding, rect.top);
        transform = computedSide === "left" ? "translate(-100%, 0)" : "translate(0, 0)";
        const arrowOffset = Math.max(10, triggerCenterY - top);
        arrowStyle = {
          top: `${arrowOffset}px`,
          transform: "translateY(-50%)",
        };
      } else {
        top = Math.max(padding + 20, Math.min(viewportHeight - padding - 20, triggerCenterY));
        transform = computedSide === "left" ? "translate(-100%, -50%)" : "translate(0, -50%)";
        arrowStyle = {
          top: "50%",
          transform: "translateY(-50%)",
        };
      }
    }

    setCoords({
      top,
      left,
      transform,
      computedSide,
      computedAlign,
      arrowStyle,
    });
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
  const arrowBaseClass = {
    top: "top-full border-t-zinc-800 dark:border-t-zinc-700 border-x-transparent border-b-transparent border-t-[5px] border-x-[5px] border-b-0",
    bottom:
      "bottom-full border-b-zinc-800 dark:border-b-zinc-700 border-x-transparent border-t-transparent border-b-[5px] border-x-[5px] border-t-0",
    left: "left-full border-l-zinc-800 dark:border-l-zinc-700 border-y-transparent border-r-transparent border-l-[5px] border-y-[5px] border-r-0",
    right:
      "right-full border-r-zinc-800 dark:border-r-zinc-700 border-y-transparent border-l-transparent border-r-[5px] border-y-[5px] border-r-0",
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
          ref={tooltipElRef}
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
          <div className="relative px-2.5 py-1 rounded-md bg-zinc-900/95 dark:bg-[#15161a]/95 backdrop-blur-md border border-zinc-700/70 dark:border-zinc-800 text-zinc-100 shadow-xl shadow-black/40 text-[11px] leading-snug whitespace-nowrap font-medium">
            {content}
            {/* Arrow caret indicator */}
            <span
              style={coords.arrowStyle}
              className={cn("absolute w-0 h-0 border-solid pointer-events-none", arrowBaseClass)}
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
      <div className="relative px-3 py-1.5 rounded-md bg-zinc-950/95 dark:bg-[#121316]/95 backdrop-blur-md border border-zinc-700/80 dark:border-zinc-800 text-white shadow-2xl shadow-black/60 text-[11px] leading-snug whitespace-nowrap">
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
