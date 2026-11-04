"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import {
  type ExperienceItemDTO,
  getSectionYearSpan,
} from "../types";
import { ExperienceTimelineCard } from "./ExperienceTimelineCard";

export interface ExperienceTimelineSectionProps {
  title: string;
  items: ExperienceItemDTO[];
  expandedCards?: Set<number>;
  toggleCard?: (id: number) => void;
  categoryKey?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function ExperienceTimelineSection({
  title,
  items,
  expandedCards,
  toggleCard,
  categoryKey,
}: ExperienceTimelineSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const containerRef = useRef<HTMLDivElement>(null);
  const dotElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const [lineCoords, setLineCoords] = useState<{
    left: number;
    top: number;
    height: number;
  } | null>(null);

  const updateLine = useCallback(() => {
    const container = containerRef.current;
    if (!container || items.length <= 1) {
      setLineCoords(null);
      return;
    }

    const firstDot = dotElementsRef.current.get(0);
    const lastDot = dotElementsRef.current.get(items.length - 1);

    if (!firstDot || !lastDot) return;

    // Helper: compute exact offset relative to target parent container (immune to scroll and CSS transforms)
    const getOffset = (el: HTMLElement, parent: HTMLElement) => {
      let top = 0;
      let left = 0;
      let curr: HTMLElement | null = el;
      while (curr && curr !== parent) {
        top += curr.offsetTop;
        left += curr.offsetLeft;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return { top, left };
    };

    const fPos = getOffset(firstDot, container);
    const lPos = getOffset(lastDot, container);

    // Exact horizontal center
    const left = fPos.left + firstDot.offsetWidth / 2;
    // Exact vertical center of first dot (never extends above it)
    const top = fPos.top + firstDot.offsetHeight / 2;
    // Exact vertical center of last dot (never extends below it)
    const bottom = lPos.top + lastDot.offsetHeight / 2;
    const height = Math.max(0, bottom - top);

    setLineCoords({ left, top, height });
  }, [items.length]);

  useIsomorphicLayoutEffect(() => {
    updateLine();
  }, [updateLine]);

  useEffect(() => {
    updateLine();
    const handleResize = () => updateLine();
    window.addEventListener("resize", handleResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      ro = new ResizeObserver(() => {
        updateLine();
      });
      ro.observe(containerRef.current);
      // Observe all registered dot elements and their card containers
      dotElementsRef.current.forEach((dot) => {
        if (dot.parentElement?.parentElement) {
          ro?.observe(dot.parentElement.parentElement);
        }
      });
    }

    const t1 = setTimeout(updateLine, 50);
    const t2 = setTimeout(updateLine, 200);
    const t3 = setTimeout(updateLine, 400);

    return () => {
      window.removeEventListener("resize", handleResize);
      ro?.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [updateLine, expandedCards, items]);

  const registerDot = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      if (el) {
        dotElementsRef.current.set(index, el);
      } else {
        dotElementsRef.current.delete(index);
      }
    },
    []
  );

  if (items.length === 0) return null;

  const yearSpan = getSectionYearSpan(items, isId);

  return (
    <div
      className="category-block flex flex-col gap-5 sm:gap-6"
      data-category={categoryKey}
    >
      {/* ─── Section Header (Monochrome Editorial) ─── */}
      <div className="flex items-center justify-between border-b border-mono-border-subtle pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-3.5 bg-mono-accent rounded-full" />
          <h2 className="font-sans text-base sm:text-lg text-mono-text-primary tracking-tight font-semibold">
            {title}
          </h2>
        </div>

        {yearSpan && (
          <span className="font-sans text-[11px] sm:text-xs text-mono-text-muted font-medium">
            {yearSpan}
          </span>
        )}
      </div>

      {/* ─── Vertical Connected Timeline Flow (Measured Exact Line Coordinates) ─── */}
      <div
        ref={containerRef}
        className="relative pl-8 sm:pl-10 flex flex-col gap-6 sm:gap-8 pt-1"
      >
        {/* Visual Vertical Timeline Spine: Exact Center to Center */}
        {lineCoords && lineCoords.height > 0 && (
          <div
            style={{
              left: `${lineCoords.left}px`,
              top: `${lineCoords.top}px`,
              height: `${lineCoords.height}px`,
            }}
            aria-hidden="true"
            className="absolute -translate-x-1/2 w-[2px] bg-mono-border-subtle pointer-events-none rounded-full overflow-hidden z-0"
          >
            {/* Running Photon Light Beam Traveling Between Dots */}
            <motion.div
              className="absolute left-0 w-full h-36 bg-gradient-to-b from-transparent via-mono-accent to-sky-300 dark:via-sky-400 dark:to-white opacity-85"
              initial={{ top: "-144px" }}
              animate={{ top: ["-144px", `${lineCoords.height}px`] }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: "easeInOut",
                repeatDelay: 0.4,
              }}
            >
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-mono-accent dark:bg-white shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
            </motion.div>
          </div>
        )}

        {/* Timeline Entries */}
        {items.map((item, idx) => (
          <ExperienceTimelineCard
            key={item.id}
            item={item}
            idx={idx}
            totalItems={items.length}
            isExpanded={expandedCards?.has(item.id)}
            toggleCard={toggleCard}
            dotRef={(el) => registerDot(idx, el)}
          />
        ))}
      </div>
    </div>
  );
}

export default ExperienceTimelineSection;
