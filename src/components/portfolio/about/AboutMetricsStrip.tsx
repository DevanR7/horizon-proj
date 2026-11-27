"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { RichTextContent } from "@/components/ui";
import { detectHtmlTextAlign, getAlignFlexClasses } from "@/lib/sanitize";
import { cn, stripHtml } from "@/lib/utils";
import type { MetricItem } from "@/components/portfolio/AnimatedMetrics";

export interface AboutMetricsStripProps {
  metrics?: MetricItem[];
}

export function AboutMetricsStrip({ metrics = [] }: AboutMetricsStripProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  // Stable target values array
  const targets = useMemo(() => {
    return (metrics || []).map((m) => Number(m.value ?? m.target ?? 0));
  }, [metrics]);

  const [animatedValues, setAnimatedValues] = useState<number[]>(() =>
    targets.map(() => 0)
  );

  // Intersection observer to trigger once when in view
  useEffect(() => {
    if (!metrics || metrics.length === 0) return;
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setHasTriggered(true);
      setAnimatedValues(targets);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setHasTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasTriggered(true);
          observer.unobserve(el);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [metrics, targets]);

  // Smooth single-shot count-up animation that stops cleanly at target
  useEffect(() => {
    if (!hasTriggered || targets.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setAnimatedValues(targets);
      return;
    }

    const duration = 1400; // ms
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth Ease-Out Expo curve
      const ease = progress >= 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setAnimatedValues(targets.map((val) => val * ease));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        // Guarantee exact target value on finish and terminate animation loop
        setAnimatedValues(targets);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hasTriggered, targets]);

  // Return null if no real metrics exist in the database (R-17 / R-36: no fabricated numbers)
  if (!metrics || metrics.length === 0) return null;

  const activeMetrics = metrics;

  return (
    <ScrollReveal direction="up" distance={20} delay={100}>
      <div
        ref={containerRef}
        className="w-full py-6 sm:py-10 my-8 sm:my-12"
      >
        {/* Seamless aligned metrics without boxy card frame */}
        <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-10 lg:gap-16">
          {activeMetrics.map((m, idx) => {
            const currentVal = animatedValues[idx] ?? (hasTriggered ? Number(m.value ?? m.target ?? 0) : 0);
            const decimals = typeof m.decimals === "number" && m.decimals > 0 ? m.decimals : 0;
            const formattedVal =
              decimals > 0
                ? currentVal.toFixed(decimals)
                : Math.round(currentVal).toLocaleString();

            const fullAriaLabel = `${m.prefix || ""}${m.value ?? m.target ?? ""}${m.suffix || ""} ${m.label}`;
            const align = detectHtmlTextAlign(m.description) || "center";
            const alignClasses = getAlignFlexClasses(align);
            const hasDesc = stripHtml(m.description).trim().length > 0;

            return (
              <div
                key={m.id || idx}
                aria-label={fullAriaLabel}
                className={cn(
                  "flex-1 min-w-[130px] sm:min-w-[160px] max-w-[220px] py-2 px-2 flex flex-col group transition-transform duration-300 hover:-translate-y-0.5",
                  alignClasses.container
                )}
              >
                <div
                  aria-live="polite"
                  aria-atomic="true"
                  className={cn(
                    "font-geist text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-slate-100 flex items-baseline tracking-tight",
                    alignClasses.valueRow
                  )}
                >
                  {m.prefix && (
                    <span className="text-stone-500 dark:text-stone-400 mr-0.5 font-normal text-2xl sm:text-3xl">
                      {m.prefix}
                    </span>
                  )}
                  <span className="tabular-nums font-geist">{formattedVal}</span>
                  {m.suffix && (
                    <span className="text-sky-600 dark:text-sky-400 ml-0.5 transition-colors group-hover:text-sky-500">
                      {m.suffix}
                    </span>
                  )}
                </div>
                <span className="text-[11px] sm:text-xs font-geist font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider mt-1.5 block">
                  {m.label}
                </span>
                {hasDesc && (
                  <RichTextContent
                    content={m.description}
                    defaultAlign={align}
                    hyphenatePlain={false}
                    className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 leading-snug font-light w-full"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollReveal>
  );
}

export default AboutMetricsStrip;
