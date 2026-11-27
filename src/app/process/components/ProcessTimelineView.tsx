"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import type { ProcessFlowStep } from "../types";
import { ProcessFlipCard } from "./ProcessFlipCard";

interface ProcessTimelineViewProps {
  steps: ProcessFlowStep[];
  isId: boolean;
  onSelectStudioPhase?: (stepNumber: string) => void;
}

export function ProcessTimelineView({
  steps,
  isId,
  onSelectStudioPhase,
}: ProcessTimelineViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const desktopNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileNodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [desktopPath, setDesktopPath] = useState<string>("");
  const [mobilePath, setMobilePath] = useState<string>("");

  const calculatePaths = useCallback(() => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    // ─── 1. Desktop Serpentine S-Curve Path ───
    const dPoints: { x: number; y: number }[] = [];
    desktopNodeRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      dPoints.push({
        x: rect.left + rect.width / 2 - containerRect.left,
        y: rect.top + rect.height / 2 - containerRect.top,
      });
    });

    if (dPoints.length >= 2) {
      // Start slightly below the center of Node 01 so it emerges cleanly from underneath
      const startY = dPoints[0].y + 8;
      let d = `M ${dPoints[0].x} ${startY}`;

      for (let i = 0; i < dPoints.length - 1; i++) {
        const p1 = dPoints[i];
        const p2 = dPoints[i + 1];
        const isLastSegment = i === dPoints.length - 2;

        const currentStartY = i === 0 ? startY : p1.y;
        // For the very last node (Stage 04), stop 18px before its center (just inside top border)
        // This ensures the line NEVER crosses the stage number text or pokes out the bottom!
        const targetY = isLastSegment ? p2.y - 18 : p2.y;
        const dy = targetY - currentStartY;

        // Alternate serpentine swing amplitude:
        // Even i: Card is on Left, open space is on Right -> swing +55px
        // Odd i: Card is on Right, open space is on Left -> swing -55px
        const swing = (i % 2 === 0 ? 1 : -1) * 55;
        const cp1x = p1.x + swing;
        const cp1y = currentStartY + dy * 0.35;
        const cp2x = p2.x - swing;
        const cp2y = currentStartY + dy * 0.65;
        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${targetY}`;
      }
      setDesktopPath(d);
    }

    // ─── 2. Mobile Straight Path ───
    const mPoints: { x: number; y: number }[] = [];
    mobileNodeRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      mPoints.push({
        x: rect.left + rect.width / 2 - containerRect.left,
        y: rect.top + rect.height / 2 - containerRect.top,
      });
    });

    if (mPoints.length >= 2) {
      const lastIdx = mPoints.length - 1;
      let m = `M ${mPoints[0].x} ${mPoints[0].y + 6}`;
      for (let i = 1; i < lastIdx; i++) {
        m += ` L ${mPoints[i].x} ${mPoints[i].y}`;
      }
      // Stop before the center of the last mobile node
      m += ` L ${mPoints[lastIdx].x} ${mPoints[lastIdx].y - 14}`;
      setMobilePath(m);
    }
  }, []);

  useEffect(() => {
    let resizeRaf: number | null = null;
    const scheduleCalculate = () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        calculatePaths();
        resizeRaf = null;
      });
    };

    // Initial render layout pass
    scheduleCalculate();

    // Recalculate once web fonts finish loading to prevent layout shifts affecting coordinate offsets
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        scheduleCalculate();
      });
    }

    // Safety timeout for late layout settling
    const fallbackTimer = setTimeout(scheduleCalculate, 120);

    window.addEventListener("resize", scheduleCalculate, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      observer = new ResizeObserver(() => {
        scheduleCalculate();
      });
      observer.observe(containerRef.current);
    }

    return () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      clearTimeout(fallbackTimer);
      window.removeEventListener("resize", scheduleCalculate);
      if (observer) observer.disconnect();
    };
  }, [calculatePaths, steps]);

  return (
    <div ref={containerRef} className="relative w-full max-w-7xl 2xl:max-w-[1440px] mx-auto py-2 sm:py-4">
      {/* ═══════════════════════════════════════════════════════════
          DESKTOP DYNAMIC SERPENTINE SNAKE CONDUIT (Hidden on mobile)
          Solid continuous gradient line connecting node 01 to 04 exactly
      ═══════════════════════════════════════════════════════════ */}
      <svg
        className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-10"
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="snakeConduitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <filter id="conduitGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {desktopPath && (
          <>
            {/* Background Solid Rail Track */}
            <path
              d={desktopPath}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-slate-200/70 dark:text-slate-800/80"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Foreground Solid Gradient Serpentine Wave (NO DASHES, EXACT FIT) */}
            <path
              d={desktopPath}
              fill="none"
              stroke="url(#snakeConduitGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#conduitGlow)"
            />
          </>
        )}
      </svg>

      {/* ═══════════════════════════════════════════════════════════
          MOBILE / TABLET DYNAMIC CONDUIT (Hidden on desktop)
          Solid vertical line connecting mobile node 01 to 04 exactly
      ═══════════════════════════════════════════════════════════ */}
      <svg
        className="block lg:hidden absolute inset-0 w-full h-full pointer-events-none z-0"
        style={{ overflow: "visible" }}
        aria-hidden="true"
      >
        {mobilePath && (
          <>
            <path
              d={mobilePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              className="text-slate-200/70 dark:text-slate-800/80"
              strokeLinecap="round"
            />
            <path
              d={mobilePath}
              fill="none"
              stroke="url(#snakeConduitGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>

      {/* ─── Timeline Steps List with Compact Vertical Gap ─── */}
      <div className="space-y-6 sm:space-y-8 lg:space-y-10 relative z-10">
        {steps.map((step, idx) => {
          const isEven = idx % 2 === 0; // 0, 2 -> Left; 1, 3 -> Right

          return (
            <div
              key={step.stepNumber || idx}
              id={`timeline-stage-${step.stepNumber}`}
              className={`relative flex flex-col lg:flex-row items-center w-full scroll-mt-28 ${
                isEven ? "lg:justify-start" : "lg:justify-end"
              }`}
            >
              {/* ─── Desktop Center Symmetrical Node ─── */}
              <div
                className="hidden lg:flex absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 items-center justify-center z-20"
                aria-hidden="true"
              >
                {/* Horizontal branch arm connecting to card */}
                {isEven ? (
                  // Arm reaching left to Card
                  <div className="absolute right-full top-1/2 -translate-y-1/2 w-4 xl:w-6 h-[2px] bg-sky-500/80 dark:bg-sky-400/90" />
                ) : (
                  // Arm reaching right to Card
                  <div className="absolute left-full top-1/2 -translate-y-1/2 w-4 xl:w-6 h-[2px] bg-sky-500/80 dark:bg-sky-400/90" />
                )}

                {/* Symmetrical Center Node Badge (Ref attached for pixel-perfect coordinates) */}
                <div
                  ref={(el) => {
                    desktopNodeRefs.current[idx] = el;
                  }}
                  className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-500 dark:border-sky-400 shadow-lg shadow-sky-500/15 flex items-center justify-center font-mono font-bold text-sky-600 dark:text-sky-400 text-base ring-4 ring-sky-500/10 group-hover:scale-110 transition-transform z-20"
                >
                  {step.stepNumber}
                </div>
              </div>

              {/* ─── Mobile Node Indicator (Ref attached for pixel-perfect coordinates) ─── */}
              <div className="flex lg:hidden items-center gap-3 w-full mb-2 pl-1">
                <div
                  ref={(el) => {
                    mobileNodeRefs.current[idx] = el;
                  }}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border-2 border-sky-500 dark:border-sky-400 shadow-md flex items-center justify-center font-mono font-bold text-sky-600 dark:text-sky-400 text-xs z-10 shrink-0"
                >
                  {step.stepNumber}
                </div>
                <div className="h-0.5 flex-1 bg-gradient-to-r from-sky-500/50 to-transparent" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  STAGE {step.stepNumber}
                </span>
              </div>

              {/* ─── Main 3D Flip Card Container with Horizontal Entrance Animation (Widened to Canvas Boundaries) ─── */}
              <div
                className={`w-full lg:w-[calc(50%-36px)] xl:w-[calc(50%-44px)] ${
                  isEven ? "lg:pr-3 xl:pr-4" : "lg:pl-3 xl:pl-4"
                }`}
              >
                <motion.div
                  initial={{ opacity: 0, x: isEven ? -16 : 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                >
                  <ProcessFlipCard
                    step={step}
                    idx={idx}
                    isId={isId}
                    onSelectStudioPhase={onSelectStudioPhase}
                    align={isEven ? "left" : "right"}
                  />
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProcessTimelineView;
