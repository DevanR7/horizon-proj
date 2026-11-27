"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui";
import { detectHtmlTextAlign, getAlignFlexClasses } from "@/lib/sanitize";
import { cn, stripHtml } from "@/lib/utils";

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

interface AnimatedMetricsProps {
  metrics?: MetricItem[];
  className?: string;
  staggerItems?: boolean;
}

export function AnimatedMetrics({
  metrics,
  className = "",
  staggerItems = false,
}: AnimatedMetricsProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const activeMetrics = useMemo(() => {
    return metrics && metrics.length > 0 ? metrics : [];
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
    if (activeMetrics.length === 0) return;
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
  }, [activeMetrics.length]);

  useEffect(() => {
    if (!hasTriggered || targets.length === 0) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setValues(targets);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress >= 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setValues(targets.map((val) => val * ease));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setValues(targets);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hasTriggered, targets]);

  if (activeMetrics.length === 0) return null;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={isId ? "Metrik Kinerja Utama" : "Key Performance Metrics"}
      aria-live="polite"
      className={`flex flex-wrap items-start gap-6 sm:gap-8 lg:gap-12 mt-10 pt-8 border-t border-mono-border-subtle ${className}`}
    >
      {activeMetrics.map((item, index) => {
        const val = values[index] ?? (hasTriggered ? Number(item.target ?? item.value ?? 0) : 0);
        const decimals = typeof item.decimals === "number" && item.decimals > 0 ? item.decimals : 0;
        const formattedNumber =
          decimals > 0
            ? val.toFixed(decimals)
            : Math.round(val).toLocaleString();

        const align = detectHtmlTextAlign(item.description) || "left";
        const alignClasses = getAlignFlexClasses(align);
        const hasDesc = stripHtml(item.description).trim().length > 0;

        return (
          <div
            key={item.id ?? index}
            data-gsap-item={staggerItems ? "" : undefined}
            className={cn(
              "flex-1 min-w-[130px] sm:min-w-[150px] max-w-[220px] flex flex-col group",
              alignClasses.container
            )}
          >
            <div
              className={cn(
                "font-geist text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight flex items-baseline",
                alignClasses.valueRow
              )}
            >
              {item.prefix && (
                <span className="text-slate-600 dark:text-slate-400 mr-0.5 text-2xl sm:text-3xl font-normal">
                  {item.prefix}
                </span>
              )}
              <span className="tabular-nums font-geist">{formattedNumber}</span>
              {item.suffix && (
                <span className="text-sky-700 dark:text-sky-400 ml-0.5">
                  {item.suffix}
                </span>
              )}
            </div>
            <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider mt-1.5">
              {item.label}
            </span>
            {hasDesc && (
              <RichTextContent
                content={item.description}
                defaultAlign={align}
                hyphenatePlain={false}
                className="text-[11px] font-sans font-light text-slate-600 dark:text-slate-400 mt-1.5 leading-snug w-full"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default AnimatedMetrics;
