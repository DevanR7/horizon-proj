"use client";

import { useEffect, useRef, useState } from "react";

export interface MetricItem {
  id: string | number;
  target?: number;
  value?: number;
  decimals?: number;
  prefix?: string | null;
  suffix?: string | null;
  label: string;
}

const DEFAULT_METRICS: MetricItem[] = [
  {
    id: "years",
    target: 12,
    suffix: "+",
    label: "Years Production",
  },
  {
    id: "volume",
    target: 420,
    prefix: "$",
    suffix: "M+",
    label: "Daily Volume",
  },
  {
    id: "sla",
    target: 99.999,
    decimals: 3,
    suffix: "%",
    label: "SLA Standard",
  },
  {
    id: "rpcs",
    target: 400,
    suffix: "M+",
    label: "Daily RPCs",
  },
];

interface AnimatedMetricsProps {
  metrics?: MetricItem[];
  className?: string;
}

export function AnimatedMetrics({
  metrics = DEFAULT_METRICS,
  className = "",
}: AnimatedMetricsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [values, setValues] = useState<number[]>(() => metrics.map(() => 0));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setHasTriggered(true);
      setValues(metrics.map((m) => m.target ?? m.value ?? 0));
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
        threshold: 0.25,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [metrics]);

  useEffect(() => {
    if (!hasTriggered) return;

    const duration = 1800; // ms
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth Ease-Out Expo curve
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setValues(metrics.map((m) => ease * (m.target ?? m.value ?? 0)));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        // Ensure exact target value on finish
        setValues(metrics.map((m) => m.target ?? m.value ?? 0));
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hasTriggered, metrics]);

  return (
    <div
      ref={containerRef}
      className={`grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4 mt-12 pt-8 border-t border-zinc-200 dark:border-white/[0.08] ${className}`}
    >
      {metrics.map((item, index) => {
        const val = values[index];
        const formattedNumber =
          item.decimals && item.decimals > 0
            ? val.toFixed(item.decimals)
            : Math.round(val).toString();

        return (
          <div
            key={item.id}
            className="flex flex-col items-center group transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="font-geist text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-baseline">
              {item.prefix && (
                <span className="text-zinc-700 dark:text-zinc-300 mr-0.5">
                  {item.prefix}
                </span>
              )}
              <span className="tabular-nums font-geist">{formattedNumber}</span>
              {item.suffix && (
                <span className="text-[#8f663c] dark:text-[#e9bf93] ml-0.5 transition-colors group-hover:text-[#C29B72]">
                  {item.suffix}
                </span>
              )}
            </div>
            <span className="text-[11px] font-sans font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mt-1.5 text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default AnimatedMetrics;
