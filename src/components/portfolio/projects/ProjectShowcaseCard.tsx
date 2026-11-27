"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  GitBranch,
  Globe,
  Layers,
  Play,
  Eye,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProjectCardData } from "./types";

export interface ProjectShowcaseCardProps {
  project: ProjectCardData;
  selectedTech: string | null;
  onOpenModal: (project: ProjectCardData) => void;
}

export function ProjectShowcaseCard({
  project,
  selectedTech,
  onOpenModal,
}: ProjectShowcaseCardProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  return (
    <article
      className={`rounded-3xl overflow-hidden bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 group motion-reduce:transition-none ${
        project.isFeatured
          ? "border-sky-500/40 shadow-md hover:border-sky-500/70 hover:shadow-xl hover:shadow-sky-500/10"
          : "border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/40 hover:shadow-xl"
      }`}
    >
      {/* Left: Image Showcase (5 Cols) Linking to Full Case Study */}
      <div className="lg:col-span-5 relative aspect-video lg:aspect-auto rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/60 dark:border-slate-800">
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`${project.title} - ${project.category} (${isId ? "Buka studi kasus" : "Open case study"})`}
          className="group/img w-full h-full min-h-[220px] relative block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-inset"
        >
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover group-hover/img:scale-105 transition-transform duration-500 motion-reduce:group-hover/img:scale-100 motion-reduce:transition-none"
            />
          ) : (
            <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-6 text-center select-none">
              <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 flex items-center justify-center mb-2.5 text-sky-600 dark:text-sky-400 group-hover/img:scale-110 transition-transform duration-300">
                <Layers className="w-6 h-6 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-geist font-medium tracking-wider uppercase text-slate-500 dark:text-slate-400">
                {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
              </span>
            </div>
          )}

          {/* Video indicator if available */}
          {project.videoUrl && (
            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-geist font-medium text-slate-200 border border-white/10 flex items-center gap-1.5 shadow-2xs">
              <Play className="w-2.5 h-2.5 fill-current text-sky-400" />
              <span>Video</span>
            </div>
          )}
        </Link>
      </div>

      {/* Right: Rich Details (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col justify-between">
        <div>
          {/* Quiet Metadata Header */}
          <div className="flex items-center justify-between gap-3 mb-2.5 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-geist text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400 truncate">
                {project.category}
              </span>
              {project.isFeatured && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-geist font-medium shrink-0">
                  Featured
                </span>
              )}
            </div>

            {project.metric && (
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                {project.metric}
              </span>
            )}
          </div>

          <h3 className="font-geist text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2.5">
            <Link
              href={`/projects/${project.slug}`}
              className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {project.title}
            </Link>
          </h3>

          <RichTextContent
            content={project.description}
            hyphenatePlain={true}
            lang={isId ? "id" : "en"}
            className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light mb-5"
          />

          {/* Tech Stack Matrix */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.techStack.map((tech, tIdx) => {
              const isMatched =
                Boolean(selectedTech) &&
                selectedTech?.toLowerCase() === tech.toLowerCase();
              return (
                <span
                  key={tIdx}
                  className={`px-3 py-1 rounded-full text-xs font-geist font-medium transition-colors ${
                    isMatched
                      ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40 font-semibold"
                      : "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {tech}
                </span>
              );
            })}
          </div>
        </div>

        {/* Actions Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            {/* Primary Action: Read Case Study */}
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold transition-all shadow-xs"
            >
              <span>{isId ? "Baca Studi Kasus" : "Read Case Study"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            {/* External Live Demo */}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} live demo`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="hidden sm:inline"><Trans>{t.casesPage.liveDemo}</Trans></span>
              </a>
            )}

            {/* Source Code */}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} source code`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="hidden sm:inline"><Trans>{t.casesPage.sourceCode}</Trans></span>
              </a>
            )}
          </div>

          {/* Quick Peek (Modal) Action */}
          <button
            type="button"
            onClick={() => onOpenModal(project)}
            aria-label={`${isId ? "Intip ringkasan" : "Quick peek"} ${project.title}`}
            title={isId ? "Intip Ringkasan Cepat" : "Quick Peek"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 text-xs font-geist font-medium transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isId ? "Intip" : "Peek"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
