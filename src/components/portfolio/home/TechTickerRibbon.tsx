"use client";

import { useEffect, useRef, useState } from "react";
import { TechIcon } from "@/components/ui/TechIcons";
import { useLanguage } from "@/context/LanguageContext";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface TechStackItem {
  label: string;
  iconName?: string | null;
  imageUrl?: string | null;
}

export interface TechTickerRibbonProps {
  items: TechStackItem[];
}

export function TechTickerRibbon({ items }: TechTickerRibbonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const { language } = useLanguage();
  const isId = language === "id";

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    if (mediaQuery.matches) return;

    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container) return;

    let handleMouseEnter: (() => void) | null = null;
    let handleMouseLeave: (() => void) | null = null;

    const ctx = gsap.context(() => {
      const marqueeTween = gsap.to(track, {
        xPercent: -50,
        ease: "none",
        duration: 40,
        repeat: -1,
      });

      ScrollTrigger.create({
        trigger: container,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const vel = Math.abs(self.getVelocity());
          if (vel > 50) {
            const boost = Math.min(vel / 380, 2.2);
            gsap.to(marqueeTween, {
              timeScale: 1 + boost,
              duration: 0.25,
              ease: "power1.out",
              overwrite: "auto",
              onComplete: () => {
                gsap.to(marqueeTween, {
                  timeScale: 1,
                  duration: 1.2,
                  ease: "power2.out",
                  overwrite: "auto",
                });
              },
            });
          }
        },
      });

      handleMouseEnter = () => {
        gsap.to(marqueeTween, {
          timeScale: 0.15,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      handleMouseLeave = () => {
        gsap.to(marqueeTween, {
          timeScale: 1,
          duration: 0.7,
          ease: "power2.out",
          overwrite: "auto",
        });
      };

      container.addEventListener("mouseenter", handleMouseEnter);
      container.addEventListener("mouseleave", handleMouseLeave);
    }, container);

    return () => {
      if (handleMouseEnter) container.removeEventListener("mouseenter", handleMouseEnter);
      if (handleMouseLeave) container.removeEventListener("mouseleave", handleMouseLeave);
      ctx.revert();
    };
  }, []);

  if (prefersReducedMotion) {
    return (
      <div
        ref={containerRef}
        className="relative z-20 w-full bg-transparent py-4 sm:py-5"
        aria-label={isId ? "Teknologi Utama" : "Core Technologies"}
      >
        <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
          {items.map((item, idx) => (
            <div
              key={`tech-static-${idx}`}
              className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200"
            >
              <TechIcon name={item.iconName} imageUrl={item.imageUrl} className="w-4 h-4 shrink-0" />
              <span className="font-geist font-semibold uppercase text-xs tracking-wider whitespace-nowrap">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="animate-ribbon-enter relative z-20 w-full"
      style={{ animationDelay: "0.24s" }}
      aria-label={isId ? "Teknologi Utama" : "Core Technologies"}
    >
      <div className="relative w-full overflow-hidden bg-transparent py-3.5 sm:py-4">
        <div className="w-full flex items-center">
          <div
            className="relative flex-1 overflow-hidden"
            style={{
              maskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
            }}
          >
            <div ref={trackRef} className="flex items-center w-max will-change-transform">
              {/* Loop Set 1 */}
              <div className="flex items-center shrink-0">
                {items.map((item, idx) => (
                  <div
                    key={`tech-1-${idx}`}
                    className="inline-flex items-center gap-2.5 px-5 py-1 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-default group"
                  >
                    <TechIcon
                      name={item.iconName}
                      imageUrl={item.imageUrl}
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    />
                    <span className="font-semibold uppercase text-xs tracking-wider whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600 ml-5 font-sans" aria-hidden="true">
                      •
                    </span>
                  </div>
                ))}
              </div>

              {/* Loop Set 2 (seamless infinite ticker) */}
              <div className="flex items-center shrink-0" aria-hidden="true">
                {items.map((item, idx) => (
                  <div
                    key={`tech-2-${idx}`}
                    className="inline-flex items-center gap-2.5 px-5 py-1 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-default group"
                  >
                    <TechIcon
                      name={item.iconName}
                      imageUrl={item.imageUrl}
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    />
                    <span className="font-semibold uppercase text-xs tracking-wider whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="text-slate-400 dark:text-slate-600 ml-5 font-sans">•</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
