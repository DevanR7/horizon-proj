"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Mail, Pause, Play } from "lucide-react";
import { HeroGreeting } from "@/components/portfolio/HeroGreeting";
import { HeroHoloCard } from "@/components/portfolio/HeroHoloCard";
import { PublicCvActionButton } from "@/components/portfolio/PublicCvSelectorModal";
import { RotatingStaggeredText, StaggeredText } from "@/components/ui/StaggeredText";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { getHeadlineTitles } from "@/lib/profile-titles";
import { useLanguage } from "@/context/LanguageContext";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface HeroSectionProps {
  profile?: {
    name?: string | null;
    title?: string | null;
    avatarUrl?: string | null;
    heroDesc?: string | null;
  } | null;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();
  const isId = language === "id";
  const [isRolePaused, setIsRolePaused] = useState(false);

  const displayName = profile?.name || "Devan Ramiro Putra, Tjen";
  const titleWords = getHeadlineTitles(profile?.title);

  const handleCtaPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const heroEl = sectionRef.current;
    const leftColEl = leftColRef.current;
    const cardEl = cardWrapRef.current;
    if (!heroEl || !cardEl || !leftColEl) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isTabletOrMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const seqItems = gsap.utils.toArray<HTMLElement>("[data-hero-seq]", leftColEl);

        if (seqItems.length > 0) {
          gsap.fromTo(
            seqItems,
            {
              opacity: 0.08,
              y: isDesktop ? 14 : 10,
            },
            {
              opacity: 1,
              y: 0,
              duration: isDesktop ? 0.58 : 0.48,
              delay: 0.08,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        }

        if (!isDesktop) return;

        gsap.to(leftColEl, {
          y: -22,
          opacity: 0.84,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: 1.1,
          },
        });

        gsap.to(cardEl, {
          y: 14,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: 1.1,
          },
        });
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label={isId ? "Pengenalan Utama" : "Hero Introduction"}
      className="relative z-30 w-full pt-2 sm:pt-4 lg:pt-6 pb-8 sm:pb-10 lg:pb-12 overflow-x-clip"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: Primary Heading, Role, Pitch & Direct Actions */}
          <div
            ref={leftColRef}
            className="lg:col-span-7 relative z-20 flex flex-col items-center lg:items-start text-center lg:text-left py-2 sm:py-4 lg:py-10"
          >
            <HeroGreeting name={profile?.name || "Devan"} />

            <div
              data-hero-seq
              className="mt-3 sm:mt-4 min-h-[64px] sm:min-h-[52px] flex flex-wrap items-center justify-center lg:justify-start gap-2"
            >
              {titleWords.length > 1 ? (
                <>
                  <RotatingStaggeredText
                    words={titleWords}
                    duration={3500}
                    animationDuration={0.38}
                    segmentBy="chars"
                    direction="top"
                    blur={false}
                    delay={18}
                    paused={isRolePaused}
                    className="font-geist text-2xl sm:text-3xl lg:text-[2.25rem] text-sky-700 dark:text-sky-400 font-semibold tracking-tight leading-snug text-center lg:text-left"
                  />
                  <button
                    type="button"
                    onClick={() => setIsRolePaused((prev) => !prev)}
                    aria-pressed={isRolePaused}
                    aria-label={
                      isRolePaused
                        ? isId
                          ? "Lanjutkan rotasi peran"
                          : "Resume role rotation"
                        : isId
                        ? "Jeda rotasi peran"
                        : "Pause role rotation"
                    }
                    title={
                      isRolePaused
                        ? isId
                          ? "Lanjutkan rotasi peran"
                          : "Resume role rotation"
                        : isId
                        ? "Jeda rotasi peran"
                        : "Pause role rotation"
                    }
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
                  >
                    {isRolePaused ? (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </>
              ) : (
                <StaggeredText
                  text={titleWords[0]}
                  as="p"
                  segmentBy="chars"
                  direction="top"
                  blur={false}
                  delay={18}
                  duration={0.38}
                  className="font-geist text-2xl sm:text-3xl lg:text-[2.25rem] text-sky-700 dark:text-sky-400 font-semibold tracking-tight leading-snug text-center lg:text-left"
                />
              )}
            </div>

            <div data-hero-seq className="mt-3 sm:mt-4 max-w-xl w-full text-center lg:text-left">
              <RichTextContent
                content={profile?.heroDesc}
                fallback={t.hero.elevatorPitchDefault}
                defaultAlign="inherit"
                hyphenatePlain={true}
                lang={isId ? "id" : "en"}
                className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 font-normal"
              />
            </div>

            {/* Primary & Secondary Action CTAs */}
            <div
              data-hero-seq
              className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3.5"
            >
              <Link
                href="/projects"
                onPointerMove={handleCtaPointerMove}
                className="group relative isolate inline-flex items-center justify-between gap-3.5 min-h-[46px] pl-6 pr-2 py-1.5 rounded-full overflow-hidden bg-slate-950 text-white dark:bg-white dark:text-slate-950 border border-slate-800/80 dark:border-white/80 shadow-[0_10px_24px_-10px_rgba(15,23,42,0.4),inset_0_1px_0_rgba(255,255,255,0.16)] dark:shadow-[0_12px_28px_-10px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.92)] active:scale-[0.985] transition-[box-shadow,border-color,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-mono-canvas"
              >
                {/* Cursor-reactive hairline rim light */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    padding: "1.5px",
                    background:
                      "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.9), transparent 70%)",
                    mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    maskComposite: "exclude",
                    WebkitMaskComposite: "xor",
                  }}
                />
                {/* Soft surface catchlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "radial-gradient(140px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.22), transparent 72%)",
                  }}
                />
                {/* Single diagonal light-sweep glint on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/15 dark:via-sky-400/20 to-transparent group-hover:translate-x-[260%] transition-transform duration-700 ease-out motion-reduce:hidden"
                />

                <span className="relative z-10 font-geist text-sm font-semibold tracking-tight whitespace-nowrap">
                  {t.hero.viewWorks}
                </span>

                <span
                  aria-hidden="true"
                  className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center overflow-hidden bg-white/12 dark:bg-slate-950/10 border border-white/15 dark:border-slate-950/15 group-hover:bg-sky-500 group-hover:border-sky-400 group-hover:text-white dark:group-hover:bg-sky-500 dark:group-hover:border-sky-500 dark:group-hover:text-white transition-colors duration-300 shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-5 group-hover:-translate-y-5 group-hover:opacity-0 motion-reduce:transform-none" />
                  <ArrowUpRight className="w-4 h-4 absolute -translate-x-5 translate-y-5 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:hidden" />
                </span>
              </Link>

              <Link
                href="/contact"
                onPointerMove={handleCtaPointerMove}
                className="group relative isolate inline-flex items-center gap-2.5 min-h-[46px] px-5.5 py-2 rounded-full overflow-hidden bg-white/80 dark:bg-slate-900/55 backdrop-blur-md border border-slate-900/15 dark:border-white/18 text-slate-900 dark:text-slate-100 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] active:scale-[0.985] transition-[box-shadow,border-color,color,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-mono-canvas"
              >
                {/* Cursor-reactive hairline rim light */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    padding: "1.5px",
                    background:
                      "radial-gradient(110px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.85), transparent 70%)",
                    mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    maskComposite: "exclude",
                    WebkitMaskComposite: "xor",
                  }}
                />
                {/* Soft surface catchlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.14), transparent 72%)",
                  }}
                />

                <Mail
                  className="relative z-10 w-4 h-4 text-sky-600 dark:text-sky-400 transition-colors duration-200 group-hover:text-sky-500 dark:group-hover:text-sky-300 shrink-0"
                  aria-hidden="true"
                />

                <span className="relative z-10 font-geist text-sm font-medium tracking-tight group-hover:text-slate-950 dark:group-hover:text-white transition-colors duration-200">
                  {t.hero.getInTouch}
                </span>
              </Link>

              <PublicCvActionButton className="inline-flex items-center gap-2 min-h-[46px] px-4.5 py-2 rounded-xl border border-slate-900/15 dark:border-white/15 bg-transparent hover:bg-slate-900/5 dark:hover:bg-white/5 hover:border-slate-900/30 dark:hover:border-white/30 text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white active:scale-[0.985] transition-[background-color,border-color,color,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-mono-canvas">
                <FileText
                  className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-geist text-sm font-medium tracking-tight whitespace-nowrap">
                  {t.hero.downloadCv}
                </span>
              </PublicCvActionButton>
            </div>
          </div>

          {/* Right Column: Floating Holo Card with Horizon Logo Hologram */}
          <div
            ref={cardWrapRef}
            className="lg:col-span-5 flex items-center justify-center lg:justify-end pt-2 sm:pt-4 lg:pt-2 pb-1 lg:pb-0 will-change-transform"
          >
            <HeroHoloCard
              avatarUrl={profile?.avatarUrl}
              displayName={displayName}
              roleTitle={titleWords[0]}
              isId={isId}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
