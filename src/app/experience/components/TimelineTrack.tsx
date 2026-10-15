"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "motion/react";

export interface TimelineTrackProps {
  accent: "rose" | "sky" | "amber";
  itemsCount: number;
  expandedTrigger?: unknown;
  children: (
    getDotRef: (index: number) => (el: HTMLDivElement | null) => void
  ) => React.ReactNode;
}

export function TimelineTrack({
  accent,
  itemsCount,
  expandedTrigger,
  children,
}: TimelineTrackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const [lineCoords, setLineCoords] = useState<{ top: number; height: number } | null>(null);

  const updateLine = useCallback(() => {
    const container = containerRef.current;
    if (!container || itemsCount <= 1) return;

    const firstDot = dotElementsRef.current.get(0);
    const lastDot = dotElementsRef.current.get(itemsCount - 1);

    if (!firstDot || !lastDot) return;

    const cRect = container.getBoundingClientRect();
    const fRect = firstDot.getBoundingClientRect();
    const lRect = lastDot.getBoundingClientRect();

    // Exact vertical centers: starting at center of first dot, ending at center of last dot
    const top = fRect.top + fRect.height / 2 - cRect.top;
    const bottom = lRect.top + lRect.height / 2 - cRect.top;
    const height = Math.max(0, bottom - top);

    setLineCoords({ top, height });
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

    const t1 = setTimeout(updateLine, 60);
    const t2 = setTimeout(updateLine, 300);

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
    const t1 = setTimeout(updateLine, 60);
    const t2 = setTimeout(updateLine, 180);
    const t3 = setTimeout(updateLine, 320);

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
    rose: {
      gradient: "from-transparent via-rose-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(244,63,94,0.9)]",
      headGlow: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,1)]",
    },
    sky: {
      gradient: "from-transparent via-sky-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(14,165,233,0.9)]",
      headGlow: "bg-sky-400 shadow-[0_0_8px_rgba(14,165,233,1)]",
    },
    amber: {
      gradient: "from-transparent via-amber-500 to-transparent",
      shadow: "shadow-[0_0_12px_rgba(245,158,11,0.9)]",
      headGlow: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]",
    },
  }[accent];

  return (
    <div ref={containerRef} className="relative">
      {/* ─── Solid Basic Line with Flush Tips (Starts at Dot 0, Ends at Dot N-1) ─── */}
      {lineCoords && lineCoords.height > 0 && (
        <div
          style={{
            top: `${lineCoords.top}px`,
            height: `${lineCoords.height}px`,
          }}
          className="absolute left-5 -translate-x-1/2 w-[2px] bg-zinc-200 dark:bg-zinc-800 pointer-events-none overflow-hidden z-0"
        >
          {/* ─── Animated Traveling Light (Cahaya Berjalan) ─── */}
          <motion.div
            className={`absolute left-0 w-full h-24 bg-gradient-to-b ${beamConfig.gradient} ${beamConfig.shadow}`}
            initial={{ top: "-96px" }}
            animate={{ top: ["-96px", `${lineCoords.height}px`] }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.6,
            }}
          >
            {/* Spark particle at leading tip */}
            <div
              className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${beamConfig.headGlow}`}
            />
          </motion.div>
        </div>
      )}

      {/* Render children items */}
      <div className="space-y-8">{children(getDotRef)}</div>
    </div>
  );
}
