"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  GitBranch,
  Layers,
  Play,
  ImageIcon,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import type { ProjectCardData } from "./types";

export interface ProjectGridCardProps {
  project: ProjectCardData;
  selectedTech: string | null;
  onOpenModal: (project: ProjectCardData) => void;
}

export function ProjectGridCard({
  project,
  selectedTech,
  onOpenModal,
}: ProjectGridCardProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  return (
    <article
      className={`rounded-3xl overflow-hidden bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border transition-all duration-300 flex flex-col justify-between h-full group motion-reduce:transition-none ${
        project.isFeatured
          ? "border-sky-500/40 shadow-md hover:border-sky-500/70 hover:shadow-xl hover:shadow-sky-500/10 motion-reduce:hover:transform-none"
          : "border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/40 hover:shadow-lg motion-reduce:hover:transform-none"
      }`}
    >
      <div>
        {/* Clickable Image Preview with Glassmorphic Badges */}
        <button
          type="button"
          onClick={() => onOpenModal(project)}
          aria-label={`${project.title} - ${project.category} (${isId ? "Lihat detail proyek" : "View project details"})`}
          className="group/img relative aspect-video w-full overflow-hidden block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-inset"
        >
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center group-hover/img:scale-105 transition-transform duration-500 motion-reduce:group-hover/img:scale-100 motion-reduce:transition-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-6 text-center select-none">
              <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 flex items-center justify-center mb-2.5 text-sky-600 dark:text-sky-400 group-hover/img:scale-110 transition-transform duration-300">
                <Layers className="w-6 h-6 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-mono tracking-wider uppercase text-slate-500 dark:text-slate-400">
                {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
              </span>
            </div>
          )}

          {/* Gradient Overlay on Hover */}
          {project.image && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover/img:opacity-80 transition-opacity" />
          )}

          {/* Category Tag (Top-Left) */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-[10px] font-geist font-semibold text-sky-300 border border-sky-400/25 shadow-xs">
            {project.category}
          </div>

          {/* Metric Highlight (Top-Right) */}
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-geist font-medium text-emerald-400 border border-emerald-500/25 flex items-center gap-1.5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{project.metric}</span>
          </div>

          {/* Video Demo Badge (Bottom-Left) */}
          {project.videoUrl && (
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-geist font-medium text-purple-300 border border-purple-500/30 flex items-center gap-1.5 shadow-xs">
              <Play className="w-2.5 h-2.5 fill-purple-300 text-purple-300" />
              <span>Video Demo</span>
            </div>
          )}

          {/* Multiple Screens Indicator (Bottom-Right) */}
          {project.images && project.images.length > 1 && (
            <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md text-[9px] font-mono text-slate-300 border border-white/10 flex items-center gap-1">
              <ImageIcon className="w-2.5 h-2.5 text-slate-400" />
              <span>{project.images.length} Screens</span>
            </div>
          )}
        </button>

        {/* Card Body */}
        <div className="p-6">
          <h3 className="font-geist text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            <button
              type="button"
              onClick={() => onOpenModal(project)}
              className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {project.title}
            </button>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-light mb-4 line-clamp-3">
            {project.description}
          </p>
        </div>
      </div>

      {/* Card Footer: Tech Stack & Actions */}
      <div className="p-6 pt-0">
        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
          {project.techStack.slice(0, 4).map((tech, tIdx) => {
            const isMatched =
              Boolean(selectedTech) &&
              selectedTech?.toLowerCase() === tech.toLowerCase();
            return (
              <span
                key={tIdx}
                className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wide transition-colors ${
                  isMatched
                    ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40 font-semibold"
                    : "bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800"
                }`}
              >
                {tech}
              </span>
            );
          })}
          {project.techStack.length > 4 && (
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono text-slate-400">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        {/* Actions Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold transition-all shadow-xs min-h-[44px] sm:min-h-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span><Trans>{t.casesPage.liveDemo}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenModal(project)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-semibold hover:bg-sky-500/20 border border-sky-500/25 transition-all cursor-pointer min-h-[44px] sm:min-h-0"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors min-h-[44px] sm:min-h-0"
              >
                <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="hidden sm:inline"><Trans>{t.casesPage.sourceCode}</Trans></span>
              </a>
            )}
          </div>

          {/* If demoUrl exists, offer quick secondary detail button; if not, avoid duplicate detail button */}
          {project.demoUrl && (
            <button
              type="button"
              onClick={() => onOpenModal(project)}
              className="text-xs font-geist font-medium text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors px-2 py-1 min-h-[44px] inline-flex items-center gap-1 cursor-pointer"
            >
              <span><Trans>{t.casesPage.projectDetails}</Trans></span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
