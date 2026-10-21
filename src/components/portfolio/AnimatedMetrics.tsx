"use client";

import { useEffect, useRef, useState, useMemo } from "react";

export interface MetricItem {
  id?: string | number;
  target?: number;
  value?: number;
  decimals?: number;
  prefix?: string | null;
  suffix?: string | null;
  label: string;
  description?: string | null;
  isFeatured?: boolean;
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
  metrics,
  className = "",
}: AnimatedMetricsProps) {
  const activeMetrics = useMemo(() => {
    return metrics && metrics.length > 0 ? metrics : DEFAULT_METRICS;
  }, [metrics]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  const targets = useMemo(() => {
    return activeMetrics.map((m) => Number(m.target ?? m.value ?? 0));
  }, [activeMetrics]);

  const [values, setValues] = useState<number[]>(() =>
    targets.map(() => 0)
  );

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
        threshold: 0.2,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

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

      setValues(targets.map((val) => val * ease));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        // Ensure exact target value on finish and terminate animation
        setValues(targets);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hasTriggered, targets]);

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap items-center justify-center gap-6 sm:gap-8 lg:gap-12 mt-12 pt-8 border-t border-zinc-200 dark:border-white/[0.08] ${className}`}
    >
      {activeMetrics.map((item, index) => {
        const val = values[index] ?? (hasTriggered ? Number(item.target ?? item.value ?? 0) : 0);
        const decimals = typeof item.decimals === "number" && item.decimals > 0 ? item.decimals : 0;
        const formattedNumber =
          decimals > 0
            ? val.toFixed(decimals)
            : Math.round(val).toLocaleString();

        return (
          <div
            key={item.id ?? index}
            className="flex-1 min-w-[130px] sm:min-w-[160px] max-w-[220px] flex flex-col items-center group transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="font-geist text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-baseline">
              {item.prefix && (
                <span className="text-zinc-500 dark:text-zinc-400 mr-0.5 text-2xl sm:text-3xl font-normal">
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
