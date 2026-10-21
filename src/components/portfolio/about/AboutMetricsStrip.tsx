"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { MetricItem } from "@/components/portfolio/AnimatedMetrics";

export interface AboutMetricsStripProps {
  metrics?: MetricItem[];
}

const DEFAULT_METRICS: MetricItem[] = [
  {
    id: "years",
    value: 12,
    suffix: "+",
    label: "Years Production",
  },
  {
    id: "sla",
    value: 99.999,
    decimals: 3,
    suffix: "%",
    label: "Observed Uptime SLA",
  },
  {
    id: "throughput",
    value: 420,
    prefix: "$",
    suffix: "M+",
    label: "Daily Throughput",
  },
  {
    id: "latency",
    value: 5,
    prefix: "< ",
    suffix: "ms",
    label: "P99 Global Latency",
  },
];

export function AboutMetricsStrip({ metrics = [] }: AboutMetricsStripProps) {
  // Preserve ALL metrics without arbitrary slicing (supports <4, 4, 5, 6+)
  const activeMetrics = useMemo(() => {
    return metrics && metrics.length > 0 ? metrics : DEFAULT_METRICS;
  }, [metrics]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  // Stable target values array
  const targets = useMemo(() => {
    return activeMetrics.map((m) => Number(m.value ?? m.target ?? 0));
  }, [activeMetrics]);

  const [animatedValues, setAnimatedValues] = useState<number[]>(() =>
    targets.map(() => 0)
  );

  // Intersection observer to trigger once when in view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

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
  }, []);

  // Smooth single-shot count-up animation that stops cleanly at target
  useEffect(() => {
    if (!hasTriggered) return;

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

  return (
    <ScrollReveal direction="up" distance={20} delay={100}>
      <div
        ref={containerRef}
        className="w-full py-6 sm:py-10 my-8 sm:my-12"
      >
        {/* Seamless centered metrics without boxy card frame */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 lg:gap-16 text-center">
          {activeMetrics.map((m, idx) => {
            const currentVal = animatedValues[idx] ?? (hasTriggered ? Number(m.value ?? m.target ?? 0) : 0);
            const decimals = typeof m.decimals === "number" && m.decimals > 0 ? m.decimals : 0;
            const formattedVal =
              decimals > 0
                ? currentVal.toFixed(decimals)
                : Math.round(currentVal).toLocaleString();

            return (
              <div
                key={m.id || idx}
                className="flex-1 min-w-[130px] sm:min-w-[160px] max-w-[220px] py-2 px-2 text-center group transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="font-geist text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1e1b19] dark:text-[#F5F2EB] flex items-baseline justify-center tracking-tight">
                  {m.prefix && (
                    <span className="text-stone-400 dark:text-stone-500 mr-0.5 font-normal text-2xl sm:text-3xl">
                      {m.prefix}
                    </span>
                  )}
                  <span className="tabular-nums font-geist">{formattedVal}</span>
                  {m.suffix && (
                    <span className="text-[#8f663c] dark:text-[#e9bf93] ml-0.5 transition-colors group-hover:text-[#C29B72]">
                      {m.suffix}
                    </span>
                  )}
                </div>
                <span className="text-[11px] sm:text-xs font-geist font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider mt-1.5 block">
                  {m.label}
                </span>
                {m.description && (
                  <span className="text-[10px] text-stone-400 dark:text-stone-500 mt-0.5 block line-clamp-1 font-light">
                    {m.description}
                  </span>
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
