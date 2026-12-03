"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink, Layers } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import {
  GsapReveal,
  GsapMaskReveal,
  GsapBatchGrid,
  GsapStaggerItem,
} from "@/components/ui/GsapReveal";
import { RichTextContent } from "@/components/ui/RichTextContent";

export interface HomeFeaturedProject {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc: string;
  demoUrl?: string | null;
  techStack: string;
  imageUrl?: string | null;
}

export interface FeaturedProjectsSectionProps {
  projects: HomeFeaturedProject[];
}

function parseTechList(techStack: string, limit: number): string[] {
  return techStack
    .split(",")
    .map((t) => t.trim().replace(/^(?:dan|and)\s+/i, ""))
    .filter(Boolean)
    .slice(0, limit);
}

export function FeaturedProjectsSection({ projects }: FeaturedProjectsSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const leadCardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const cardEl = leadCardRef.current;
    if (!cardEl) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const imageWrap = cardEl.querySelector<HTMLElement>("[data-lead-image-wrap]");
        const seqItems = gsap.utils.toArray<HTMLElement>("[data-lead-seq]", cardEl);

        if (imageWrap) {
          gsap.fromTo(
            imageWrap,
            { scale: isMobile ? 1.04 : 1.07 },
            {
              scale: 1,
              duration: isMobile ? 0.72 : 0.9,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: cardEl,
                start: "top 86%",
                once: true,
              },
            }
          );
        }

        if (seqItems.length > 0) {
          gsap.fromTo(
            seqItems,
            { opacity: 0, y: isMobile ? 10 : 14 },
            {
              opacity: 1,
              y: 0,
              duration: isMobile ? 0.5 : 0.6,
              stagger: 0.065,
              delay: 0.08,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: cardEl,
                start: "top 85%",
                once: true,
              },
            }
          );
        }
      },
      cardEl
    );

    return () => mm.revert();
  }, [projects]);

  if (!projects || projects.length === 0) {
    return null;
  }

  const [leadProject, ...secondaryProjects] = projects.slice(0, 3);
  const leadTechs = parseTechList(leadProject.techStack, 4);

  return (
    <section
      id="selected-works"
      aria-labelledby="selected-works-heading"
      className="relative z-20 w-full py-16 sm:py-22 bg-mono-canvas"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <GsapMaskReveal delay={0} duration={0.7}>
              <h2
                id="selected-works-heading"
                className="font-geist text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {isId ? "Karya Pilihan" : "Selected Works"}
              </h2>
            </GsapMaskReveal>
            <GsapReveal delay={0.07} yOffset={14} duration={0.6}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-xl">
                {isId
                  ? "Sistem ERP terpusat, portal klien B2B, dan aplikasi web produksi yang dirancang hingga tuntas."
                  : "Centralized ERP systems, B2B portals, and production web applications built end to end."}
              </p>
            </GsapReveal>
          </div>

          <GsapReveal delay={0.12} yOffset={12} duration={0.58}>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-mono-border-subtle bg-mono-surface hover:border-mono-border-hover text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors self-start sm:self-auto shrink-0"
            >
              <span>{isId ? "Semua Proyek" : "All Projects"}</span>
              <ArrowRight className="w-4 h-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
            </Link>
          </GsapReveal>
        </div>

        <div className="flex flex-col gap-6">
          {/* Lead Flagship Project: Asymmetric 12-col Spotlight */}
          <GsapReveal delay={0.04} yOffset={18} duration={0.65}>
            <article
              ref={leadCardRef}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors"
            >
              <div className="lg:col-span-7 flex items-center justify-center bg-slate-950 border-b lg:border-b-0 lg:border-r border-mono-border-subtle">
                <Link
                  href={`/projects/${leadProject.slug}`}
                  aria-label={`${leadProject.title} (${isId ? "Buka studi kasus" : "Open case study"})`}
                  className="block w-full aspect-[16/9] relative overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 dark:focus-visible:ring-sky-400"
                >
                  <div data-lead-image-wrap className="relative w-full h-full will-change-transform">
                    {leadProject.imageUrl ? (
                      <Image
                        src={leadProject.imageUrl}
                        alt={leadProject.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 motion-reduce:transition-none"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 p-6 text-center">
                        <Layers className="w-8 h-8 mb-2 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                        <span className="text-xs font-sans font-medium uppercase tracking-wider">
                          {isId ? "Pratinjau tidak tersedia" : "Preview unavailable"}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div
                    data-lead-seq
                    className="flex flex-wrap items-center justify-between gap-2 mb-3"
                  >
                    {leadProject.category && (
                      <span className="font-geist text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        {leadProject.category}
                      </span>
                    )}
                    {leadProject.metricHighlight && (
                      <span className="font-geist tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300 bg-mono-surface-muted px-2.5 py-1 rounded-md border border-mono-border-subtle">
                        {leadProject.metricHighlight}
                      </span>
                    )}
                  </div>

                  <h3
                    data-lead-seq
                    className="font-geist text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight leading-snug mb-3"
                  >
                    <Link
                      href={`/projects/${leadProject.slug}`}
                      className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                    >
                      {leadProject.title}
                    </Link>
                  </h3>

                  <div data-lead-seq>
                    <RichTextContent
                      content={leadProject.shortDesc}
                      hyphenatePlain={true}
                      lang={isId ? "id" : "en"}
                      className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4 pt-4 border-t border-mono-border-subtle">
                  {leadTechs.length > 0 && (
                    <div data-lead-seq className="flex flex-wrap gap-1.5">
                      {leadTechs.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md text-xs font-sans font-medium bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div data-lead-seq className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/projects/${leadProject.slug}`}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <span>{isId ? "Baca Studi Kasus" : "Read Case Study"}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>

                    {leadProject.demoUrl && (
                      <a
                        href={leadProject.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-mono-border-subtle hover:border-mono-border-hover text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </GsapReveal>

          {/* Secondary Featured Projects: Adaptive Batch Staggered 2-Column Row */}
          {secondaryProjects.length > 0 && (
            <GsapBatchGrid
              stagger={0.08}
              yOffset={20}
              duration={0.65}
              batchMax={2}
              className={`grid grid-cols-1 gap-6 ${
                secondaryProjects.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
              }`}
            >
              {secondaryProjects.map((project) => {
                const techs = parseTechList(project.techStack, 3);
                return (
                  <GsapStaggerItem key={project.id} className="h-full">
                    <article className="h-full rounded-2xl overflow-hidden bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex flex-col justify-between">
                      <div>
                        <Link
                          href={`/projects/${project.slug}`}
                          aria-label={`${project.title} (${isId ? "Buka studi kasus" : "Open case study"})`}
                          className="relative block aspect-[16/9] w-full bg-slate-950 border-b border-mono-border-subtle group overflow-hidden"
                        >
                          {project.imageUrl ? (
                            <Image
                              src={project.imageUrl}
                              alt={project.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 50vw"
                              className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 motion-reduce:transition-none"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 p-6 text-center">
                              <Layers className="w-7 h-7 mb-1.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                              <span className="text-xs font-sans font-medium uppercase tracking-wider">
                                {isId ? "Pratinjau tidak tersedia" : "Preview unavailable"}
                              </span>
                            </div>
                          )}
                        </Link>

                        <div className="p-6">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            {project.category && (
                              <span className="font-geist text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
                                {project.category}
                              </span>
                            )}
                            {project.metricHighlight && (
                              <span className="font-geist tabular-nums text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
                                {project.metricHighlight}
                              </span>
                            )}
                          </div>

                          <h3 className="font-geist text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-2 leading-snug">
                            <Link
                              href={`/projects/${project.slug}`}
                              className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                            >
                              {project.title}
                            </Link>
                          </h3>

                          <RichTextContent
                            content={project.shortDesc}
                            hyphenatePlain={true}
                            lang={isId ? "id" : "en"}
                            className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2"
                          />
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-3 border-t border-mono-border-subtle flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {techs.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded-md text-xs font-sans font-medium bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -mr-2 text-xs sm:text-sm font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4"
                        >
                          <span>{isId ? "Detail Proyek" : "Case Study"}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  </GsapStaggerItem>
                );
              })}
            </GsapBatchGrid>
          )}
        </div>
      </div>
    </section>
  );
}
