"use client";

import { useEffect, useRef, useState } from "react";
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
  const activeMetrics = metrics.length > 0 ? metrics.slice(0, 4) : DEFAULT_METRICS;
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [animatedValues, setAnimatedValues] = useState<number[]>(() =>
    activeMetrics.map(() => 0)
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setHasTriggered(true);
      setAnimatedValues(activeMetrics.map((m) => m.value ?? m.target ?? 0));
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasTriggered(true);
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.2,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [activeMetrics]);

  useEffect(() => {
    if (!hasTriggered) return;

    const duration = 1600; // ms
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth Ease-Out Expo curve
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setAnimatedValues(
        activeMetrics.map((m) => ease * (m.value ?? m.target ?? 0))
      );

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setAnimatedValues(
          activeMetrics.map((m) => m.value ?? m.target ?? 0)
        );
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hasTriggered, activeMetrics]);

  return (
    <ScrollReveal direction="up" distance={24} delay={150}>
      <div
        ref={containerRef}
        className="p-8 rounded-2xl bg-white/70 dark:bg-[#1C1917]/70 border border-stone-200 dark:border-[#2E2A27] my-12"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {activeMetrics.map((m, idx) => {
            const currentVal = animatedValues[idx] ?? 0;
            const formattedVal =
              m.decimals && m.decimals > 0
                ? currentVal.toFixed(m.decimals)
                : Math.round(currentVal).toString();

            return (
              <div key={m.id || idx} className="group transition-transform duration-300 hover:-translate-y-0.5">
                <div className="font-geist text-3xl sm:text-4xl font-bold text-[#1e1b19] dark:text-[#F5F2EB] flex items-baseline justify-center tracking-tight">
                  {m.prefix && (
                    <span className="text-[#57534E] dark:text-[#A8A29E] mr-0.5">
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
                <span className="text-xs font-geist font-medium text-stone-500 uppercase mt-1 block">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </ScrollReveal>
  );
}

export default AboutMetricsStrip;
