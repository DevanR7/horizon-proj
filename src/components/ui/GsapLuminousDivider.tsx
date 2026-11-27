"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function GsapLuminousDivider({ className = "" }: { className?: string }) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const line = lineRef.current;
    if (!line) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        {
          scaleX: 0,
          opacity: 0.15,
        },
        {
          scaleX: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: line,
            start: "top 92%",
            end: "top 62%",
            scrub: 0.8,
          },
        }
      );
    }, line);

    return () => ctx.revert();
  }, []);

  return (
    <div className={`relative w-full h-[1px] overflow-hidden pointer-events-none select-none z-20 ${className}`}>
      <div
        ref={lineRef}
        className="w-full h-full bg-gradient-to-r from-transparent via-sky-500/50 dark:via-sky-400/40 to-transparent origin-center will-change-transform"
      />
    </div>
  );
}
