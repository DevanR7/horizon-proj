"use client";

import React, { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface GsapRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number; // in seconds
  duration?: number;
  yOffset?: number;
  scale?: number;
  blur?: boolean;
  start?: string;
  once?: boolean;
}

/**
 * Editorial GSAP scroll reveal with responsive displacement, reduced-motion guard,
 * and automatic transform/filter cleanup so nested backdrop blurs remain sharp.
 */
export function GsapReveal({
  children,
  className = "",
  delay = 0,
  duration = 0.68,
  yOffset = 20,
  scale = 1,
  blur = false,
  start = "top 88%",
  once = true,
}: GsapRevealProps) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const resolvedY = isMobile ? Math.min(yOffset, 14) : yOffset;
        const resolvedDuration = isMobile ? Math.min(duration, 0.56) : duration;

        gsap.fromTo(
          el,
          {
            opacity: 0,
            y: resolvedY,
            scale,
            filter: blur ? "blur(6px)" : "none",
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: resolvedDuration,
            delay,
            ease: "power3.out",
            clearProps: "transform,filter",
            scrollTrigger: {
              trigger: el,
              start,
              toggleActions: once ? "play none none none" : "play none none reverse",
              once,
            },
          }
        );
      },
      el
    );

    return () => mm.revert();
  }, [delay, duration, yOffset, scale, blur, start, once]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}

export interface GsapMaskRevealProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  delay?: number;
  duration?: number;
  start?: string;
}

/**
 * Masked editorial reveal (`yPercent: 105 -> 0`) inside an overflow-hidden frame
 * with bottom descender padding so glyphs like g, j, p, q, y are never clipped.
 */
export function GsapMaskReveal({
  children,
  className = "",
  innerClassName = "",
  delay = 0,
  duration = 0.72,
  start = "top 89%",
}: GsapMaskRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        gsap.fromTo(
          inner,
          {
            yPercent: 105,
            opacity: 0.25,
          },
          {
            yPercent: 0,
            opacity: 1,
            duration: isMobile ? Math.min(duration, 0.58) : duration,
            delay,
            ease: "power4.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: container,
              start,
              toggleActions: "play none none none",
              once: true,
            },
          }
        );
      },
      container
    );

    return () => mm.revert();
  }, [delay, duration, start]);

  return (
    <div ref={containerRef} className={cn("overflow-hidden py-1 -my-1", className)}>
      <div ref={innerRef} className={innerClassName}>
        {children}
      </div>
    </div>
  );
}

export interface GsapStaggerContainerProps {
  children: ReactNode;
  className?: string;
  stagger?: number; // delay between each item in seconds
  duration?: number;
  yOffset?: number;
  scale?: number;
  start?: string;
  batchMax?: number;
}

/**
 * Adaptive ScrollTrigger.batch container that reveals `[data-gsap-item]` children
 * row-by-row as they enter the viewport, keeping mobile and desktop cadence natural.
 */
export function GsapStaggerContainer({
  children,
  className = "",
  stagger = 0.065,
  duration = 0.65,
  yOffset = 20,
  scale = 1,
  start = "top 89%",
  batchMax = 3,
}: GsapStaggerContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const items = gsap.utils.toArray<HTMLElement>("[data-gsap-item]", container);
        if (items.length === 0) return;

        const isMobile = Boolean(context.conditions?.isMobile);
        const resolvedY = isMobile ? Math.min(yOffset, 14) : yOffset;
        const resolvedDuration = isMobile ? Math.min(duration, 0.54) : duration;

        gsap.set(items, {
          opacity: 0,
          y: resolvedY,
          scale,
        });

        ScrollTrigger.batch(items, {
          start,
          interval: 0.08,
          batchMax,
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: resolvedDuration,
              stagger: {
                each: stagger,
                from: "start",
              },
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform",
            });
          },
        });
      },
      container
    );

    return () => mm.revert();
  }, [stagger, duration, yOffset, scale, start, batchMax]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export const GsapBatchGrid = GsapStaggerContainer;

export interface GsapStaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function GsapStaggerItem({
  children,
  className = "",
}: GsapStaggerItemProps) {
  return (
    <div data-gsap-item className={className}>
      {children}
    </div>
  );
}
