"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "motion/react";

export interface TimelineTrackProps {
  accent?: "gold" | "rose" | "sky" | "amber";
  itemsCount: number;
  expandedTrigger?: unknown;
  children: (
    getDotRef: (index: number) => (el: HTMLDivElement | null) => void
  ) => React.ReactNode;
}

export function TimelineTrack({
  accent = "gold",
  itemsCount,
  expandedTrigger,
  children,
}: TimelineTrackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const [lineCoords, setLineCoords] = useState<{ left: number; top: number; height: number } | null>(null);

  const updateLine = useCallback(() => {
    const container = containerRef.current;
    if (!container || itemsCount <= 1) return;

    const firstDot = dotElementsRef.current.get(0);
    const lastDot = dotElementsRef.current.get(itemsCount - 1);

    if (!firstDot || !lastDot) return;

    const cRect = container.getBoundingClientRect();
    const fRect = firstDot.getBoundingClientRect();
    const lRect = lastDot.getBoundingClientRect();

    // Exact horizontal and vertical centers
    const left = fRect.left + fRect.width / 2 - cRect.left;
    const top = fRect.top + fRect.height / 2 - cRect.top;
    const bottom = lRect.top + lRect.height / 2 - cRect.top;
    const height = Math.max(0, bottom - top);

    setLineCoords({ left, top, height });
  }, [itemsCount]);

  useEffect(() => {
    updateLine();
    const handleResize = () => updateLine();
    window.addEventListener("resize", handleResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      ro = new ResizeObserver(() => updateLine());
      ro.observe(containerRef.current);
    }

    const t1 = setTimeout(updateLine, 50);
    const t2 = setTimeout(updateLine, 250);

    return () => {
      window.removeEventListener("resize", handleResize);
      ro?.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [updateLine]);

  // Recalculate line dimensions when accordion items expand or collapse
  useEffect(() => {
    updateLine();
    const t1 = setTimeout(updateLine, 50);
    const t2 = setTimeout(updateLine, 180);
    const t3 = setTimeout(updateLine, 350);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [expandedTrigger, updateLine]);

  const getDotRef = (index: number) => (el: HTMLDivElement | null) => {
    if (el) {
      dotElementsRef.current.set(index, el);
    } else {
      dotElementsRef.current.delete(index);
    }
  };

  const beamConfig = {
    gold: {
      gradient: "from-transparent via-sky-500 to-transparent dark:via-sky-400",
      shadow: "shadow-[0_0_12px_rgba(56,189,248,0.95)]",
      headGlow: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,1)]",
    },
    rose: {
      gradient: "from-transparent via-rose-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(244,63,94,0.95)]",
      headGlow: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,1)]",
    },
    sky: {
      gradient: "from-transparent via-sky-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(14,165,233,0.95)]",
      headGlow: "bg-sky-400 shadow-[0_0_8px_rgba(14,165,233,1)]",
    },
    amber: {
      gradient: "from-transparent via-amber-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(245,158,11,0.95)]",
      headGlow: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]",
    },
  }[accent];

  return (
    <div ref={containerRef} className="relative">
      {/* ─── Timeline Line (Starts at Center of Dot 0, Terminates at Center of Last Dot) ─── */}
      {lineCoords && lineCoords.height > 0 ? (
        <div
          style={{
            left: `${lineCoords.left}px`,
            top: `${lineCoords.top}px`,
            height: `${lineCoords.height}px`,
          }}
          className="absolute -translate-x-1/2 w-[2.5px] bg-stone-300 dark:bg-stone-700 pointer-events-none overflow-hidden z-0 shadow-xs"
        >
          {/* ─── Animated Running Light Beam (Efek Garis Berjalan) ─── */}
          <motion.div
            className={`absolute left-0 w-full h-32 bg-gradient-to-b ${beamConfig.gradient} ${beamConfig.shadow}`}
            initial={{ top: "-128px" }}
            animate={{ top: ["-128px", `${lineCoords.height}px`] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.4,
            }}
          >
            {/* Glowing tip of the traveling beam */}
            <div
              className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full ${beamConfig.headGlow}`}
            />
          </motion.div>
        </div>
      ) : (
        /* Static fallback line until measured */
        <div className="absolute left-0 top-6 bottom-6 w-[2px] -translate-x-1/2 bg-stone-300 dark:bg-stone-700 pointer-events-none z-0" />
      )}

      {/* Render children items */}
      <div className="space-y-6 sm:space-y-8">{children(getDotRef)}</div>
    </div>
  );
}

export default TimelineTrack;
