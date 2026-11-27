"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { GsapBatchGrid } from "@/components/ui/GsapReveal";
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
  sectionId?: string;
  onSelectTech?: (tech: string) => void;
  selectedTech?: string | null;
}

interface SpineBounds {
  top: number;
  height: number;
  centerX: number;
}

function getCenterRelativeToContainer(
  node: HTMLElement,
  container: HTMLElement
): { x: number; y: number } {
  let x = node.offsetLeft + node.offsetWidth / 2;
  let y = node.offsetTop + node.offsetHeight / 2;
  let parent = node.offsetParent as HTMLElement | null;

  while (parent && parent !== container) {
    x += parent.offsetLeft;
    y += parent.offsetTop;
    parent = parent.offsetParent as HTMLElement | null;
  }

  return { x, y };
}

export function ExperienceTimelineSection({
  title,
  items,
  expandedCards,
  toggleCard,
  categoryKey,
  sectionId,
  onSelectTech,
  selectedTech,
}: ExperienceTimelineSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const prefersReduced = useReducedMotion();

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const firstNodeRef = useRef<HTMLDivElement | null>(null);
  const lastNodeRef = useRef<HTMLDivElement | null>(null);
  const refreshRafRef = useRef<number | null>(null);

  const [spineBounds, setSpineBounds] = useState<SpineBounds | null>(null);
  const [activePeriod, setActivePeriod] = useState<string | null>(null);

  const measureSpine = useCallback(() => {
    const track = trackRef.current;
    const first = firstNodeRef.current;
    const last = lastNodeRef.current;

    if (!track || !first || !last || items.length < 2) {
      setSpineBounds(null);
      return;
    }

    const start = getCenterRelativeToContainer(first, track);
    const end = getCenterRelativeToContainer(last, track);
    const height = Math.max(0, end.y - start.y);

    setSpineBounds((prev) => {
      if (
        prev &&
        Math.abs(prev.top - start.y) < 0.5 &&
        Math.abs(prev.height - height) < 0.5 &&
        Math.abs(prev.centerX - start.x) < 0.5
      ) {
        return prev;
      }
      return {
        top: start.y,
        height,
        centerX: start.x,
      };
    });
  }, [items]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measureSpine();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureSpine);
      return () => window.removeEventListener("resize", measureSpine);
    }

    const ro = new ResizeObserver(measureSpine);
    ro.observe(track);
    window.addEventListener("resize", measureSpine);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureSpine);
    };
  }, [measureSpine]);

  const hasSpineBounds = Boolean(spineBounds && spineBounds.height > 0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const track = trackRef.current;
    const progress = progressRef.current;
    if (!track) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (progress && hasSpineBounds) {
        gsap.fromTo(
          progress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: track,
              start: "top 78%",
              end: "bottom 65%",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const cards = track.querySelectorAll<HTMLElement>("article.timeline-entry");
      cards.forEach((card) => {
        const node = card.querySelector<HTMLElement>("[data-scroll-node]");
        const period = card.getAttribute("data-period");

        ScrollTrigger.create({
          trigger: card,
          start: "top 68%",
          end: "bottom 28%",
          onEnter: () => {
            card.setAttribute("data-card-active", "true");
            if (node) node.setAttribute("data-active", "true");
            if (period) setActivePeriod(period);
          },
          onEnterBack: () => {
            card.setAttribute("data-card-active", "true");
            if (node) node.setAttribute("data-active", "true");
            if (period) setActivePeriod(period);
          },
          onLeave: () => {
            card.setAttribute("data-card-active", "false");
            if (node) node.setAttribute("data-active", "false");
          },
          onLeaveBack: () => {
            card.setAttribute("data-card-active", "false");
            if (node) node.setAttribute("data-active", "false");
          },
        });
      });

      // Reset dynamic period indicator back to section year span when outside section
      ScrollTrigger.create({
        trigger: track,
        start: "top 72%",
        end: "bottom 25%",
        onLeave: () => setActivePeriod(null),
        onLeaveBack: () => setActivePeriod(null),
      });
    });

    return () => {
      setActivePeriod(null);
      track.querySelectorAll<HTMLElement>("article.timeline-entry").forEach((card) => {
        card.removeAttribute("data-card-active");
        const node = card.querySelector<HTMLElement>("[data-scroll-node]");
        if (node) node.removeAttribute("data-active");
      });
      mm.revert();
    };
  }, [items, hasSpineBounds]);

  useEffect(() => {
    return () => {
      if (refreshRafRef.current !== null) {
        cancelAnimationFrame(refreshRafRef.current);
      }
    };
  }, []);

  const handleHeightSettled = useCallback(() => {
    measureSpine();
    if (refreshRafRef.current !== null) {
      cancelAnimationFrame(refreshRafRef.current);
    }
    refreshRafRef.current = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, [measureSpine]);

  if (items.length === 0) return null;

  const yearSpan = getSectionYearSpan(items, isId);
  const shimmerDuration = Math.min(5.5, Math.max(3.2, (spineBounds?.height || 420) / 160));
  const displayedPeriod = activePeriod || yearSpan;

  return (
    <section
      id={sectionId}
      className="category-block scroll-mt-24 flex flex-col gap-5 sm:gap-6"
      data-category={categoryKey}
    >
      {/* Editorial Section Header with Live Active Period Marker */}
      <div className="flex items-center justify-between gap-3 border-b border-mono-border-subtle pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-1.5 h-3.5 bg-sky-600 dark:bg-sky-400 rounded-full shrink-0"
            aria-hidden="true"
          />
          <h2 className="font-geist text-base sm:text-lg text-slate-900 dark:text-white tracking-tight font-semibold truncate">
            {title}
          </h2>
        </div>

        {displayedPeriod && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={displayedPeriod}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReduced ? 0 : 0.18, ease: "easeOut" }}
              className={`inline-flex items-center gap-1.5 font-geist tabular-nums text-xs font-medium shrink-0 ${
                activePeriod
                  ? "text-sky-700 dark:text-sky-300"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {activePeriod && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400"
                />
              )}
              <span>{displayedPeriod}</span>
            </motion.span>
          </AnimatePresence>
        )}
      </div>

      {/* Connected Timeline Spine + Batch Staggered Cards */}
      <div ref={trackRef} className="relative pl-9 sm:pl-12 pt-1">
        {/* Crisp 2px hairline progress beam + whisper-thin inline shimmer when idle, strictly clamped to node centers */}
        {items.length >= 2 && spineBounds && spineBounds.height > 0 && (
          <div
            aria-hidden="true"
            style={{
              top: `${spineBounds.top}px`,
              height: `${spineBounds.height}px`,
              left: `${spineBounds.centerX}px`,
            }}
            className="absolute -translate-x-1/2 w-[2px] overflow-hidden pointer-events-none z-0"
          >
            {/* Scroll-scrubbed hairline draw */}
            <div
              ref={progressRef}
              className="w-[2px] h-full origin-top bg-gradient-to-b from-sky-600 via-sky-500 to-sky-400/75 dark:from-sky-400 dark:via-sky-300 dark:to-sky-400/60"
            />

            {/* Subtle same-width 2px ambient glint flowing down the wire on idle */}
            {!prefersReduced && (
              <motion.div
                initial={{ y: -110 }}
                animate={{ y: [-110, spineBounds.height + 20] }}
                transition={{
                  duration: shimmerDuration,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: [0.45, 0, 0.55, 1],
                }}
                className="absolute top-0 left-0 w-[2px] h-24 bg-gradient-to-b from-transparent via-sky-300/75 dark:via-white/80 to-transparent"
              />
            )}
          </div>
        )}

        <GsapBatchGrid
          stagger={0.07}
          yOffset={12}
          duration={0.58}
          batchMax={2}
          className="flex flex-col gap-5 sm:gap-7"
        >
          {items.map((item, idx) => (
            <ExperienceTimelineCard
              key={item.id}
              item={item}
              idx={idx}
              totalItems={items.length}
              isExpanded={expandedCards?.has(item.id)}
              toggleCard={toggleCard}
              dotRef={
                idx === 0
                  ? (el) => {
                      firstNodeRef.current = el;
                    }
                  : idx === items.length - 1
                  ? (el) => {
                      lastNodeRef.current = el;
                    }
                  : undefined
              }
              onSelectTech={onSelectTech}
              selectedTech={selectedTech}
              onHeightSettled={handleHeightSettled}
            />
          ))}
        </GsapBatchGrid>
      </div>
    </section>
  );
}

export default ExperienceTimelineSection;
