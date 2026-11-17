"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  GitBranch,
  Globe,
  Layers,
  CheckCircle2,
  Star,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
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
      className="rounded-3xl overflow-hidden bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/40 hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 group motion-reduce:transition-none"
    >
      {/* Left: Image Showcase (5 Cols) */}
      <div className="lg:col-span-5 relative aspect-video lg:aspect-auto rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/60 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onOpenModal(project)}
          aria-label={`${project.title} - ${project.category} (${isId ? "Lihat detail proyek" : "View project details"})`}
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
              <span className="text-[11px] font-mono tracking-wider uppercase text-slate-500 dark:text-slate-400">
                {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
              </span>
            </div>
          )}
          {project.category && (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-[10px] font-geist font-semibold text-sky-300 border border-sky-400/25 shadow-xs">
              {project.category}
            </div>
          )}
        </button>
      </div>

      {/* Right: Rich Details (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-geist font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{project.metric}</span>
            </span>

            {project.isFeatured && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-geist font-bold">
                <Star className="w-3 h-3 fill-amber-500" />
                <span>Featured System</span>
              </span>
            )}
          </div>

          <h3 className="font-geist text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2.5">
            <button
              type="button"
              onClick={() => onOpenModal(project)}
              className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {project.title}
            </button>
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light mb-5">
            {project.description}
          </p>

          {/* Tech Stack Matrix */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.techStack.map((tech, tIdx) => {
              const isMatched =
                Boolean(selectedTech) &&
                selectedTech?.toLowerCase() === tech.toLowerCase();
              return (
                <span
                  key={tIdx}
                  className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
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
          <div className="flex items-center gap-3">
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold transition-all shadow-xs"
              >
                <Globe className="w-3.5 h-3.5" />
                <span><Trans>{t.casesPage.liveDemo}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenModal(project)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold hover:bg-sky-500/20 border border-sky-500/25 transition-all cursor-pointer"
              >
                <span><Trans>{t.casesPage.projectDetails}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span><Trans>{t.casesPage.sourceCode}</Trans></span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenModal(project)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-geist font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            <span><Trans>{t.casesPage.projectDetails}</Trans></span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
