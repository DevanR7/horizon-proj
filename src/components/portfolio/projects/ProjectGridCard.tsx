"use client";

import React from "react";
import {
  ArrowUpRight,
  GitBranch,
  Layers,
  Play,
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
    <div
      onClick={() => onOpenModal(project)}
      className={`rounded-3xl overflow-hidden bg-white/85 dark:bg-[#1C1917]/75 backdrop-blur-xl border transition-all duration-300 flex flex-col justify-between h-full group cursor-pointer ${
        project.isFeatured
          ? "border-[#C29B72]/40 shadow-md hover:border-[#C29B72]/70 hover:shadow-xl hover:shadow-[#C29B72]/10"
          : "border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 hover:shadow-lg"
      }`}
    >
      <div>
        {/* Image Preview with Glassmorphic Badges */}
        <div className="relative aspect-video w-full overflow-hidden bg-stone-950">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-900 via-[#1C1917] to-stone-950 text-stone-500 p-6 text-center select-none">
              <div className="w-12 h-12 rounded-2xl bg-stone-800/60 border border-stone-700/40 flex items-center justify-center mb-2.5 text-[#C29B72]/70 group-hover:scale-110 group-hover:text-[#C29B72] transition-all duration-300">
                <Layers className="w-6 h-6 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-mono tracking-wider uppercase text-stone-400/80">
                {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
              </span>
            </div>
          )}

          {/* Gradient Overlay on Hover */}
          {project.image && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
          )}

          {/* Category Tag (Top-Left) */}
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-stone-900/85 backdrop-blur-md text-[10px] font-geist font-semibold text-[#e9bf93] border border-[#C29B72]/20 shadow-xs">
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
            <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-stone-900/80 backdrop-blur-md text-[9px] font-mono text-stone-300 border border-white/10">
              📸 {project.images.length} Screens
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-6">
          <h3 className="font-geist text-lg sm:text-xl font-bold text-[#1e1b19] dark:text-[#F5F2EB] mb-2 group-hover:text-[#8f663c] dark:group-hover:text-[#e9bf93] transition-colors">
            {project.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed font-light mb-4 line-clamp-3">
            {project.description}
          </p>
        </div>
      </div>

      {/* Card Footer: Tech Stack & Actions */}
      <div className="p-6 pt-0">
        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-5 pt-3 border-t border-stone-200/60 dark:border-[#2E2A27]">
          {project.techStack.slice(0, 4).map((tech, tIdx) => {
            const isMatched =
              Boolean(selectedTech) &&
              selectedTech?.toLowerCase() === tech.toLowerCase();
            return (
              <span
                key={tIdx}
                className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wide transition-colors ${
                  isMatched
                    ? "bg-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/50 font-semibold"
                    : "bg-stone-100 dark:bg-[#141211] text-stone-700 dark:text-stone-300 border border-stone-200/60 dark:border-[#2E2A27]"
                }`}
              >
                {tech}
              </span>
            );
          })}
          {project.techStack.length > 4 && (
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono text-stone-400">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        {/* Actions Row */}
        <div
          className="flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2">
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C29B72] text-[#141211] text-xs font-semibold hover:bg-[#d4ad84] transition-all shadow-sm shadow-[#C29B72]/20"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span><Trans>{t.casesPage.liveDemo}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenModal(project)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C29B72]/10 text-[#8f663c] dark:text-[#e9bf93] text-xs font-semibold hover:bg-[#C29B72]/20 border border-[#C29B72]/25 transition-all cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-[#2E2A27] text-stone-700 dark:text-stone-300 text-xs font-medium hover:bg-stone-100 dark:hover:bg-[#141211] transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 text-[#8f663c] dark:text-[#e9bf93]" />
                <span className="hidden sm:inline"><Trans>{t.casesPage.sourceCode}</Trans></span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenModal(project)}
            className="text-xs font-geist font-medium text-stone-400 hover:text-[#8f663c] dark:hover:text-[#e9bf93] transition-colors p-1"
          >
            Inspect →
          </button>
        </div>
      </div>
    </div>
  );
}
