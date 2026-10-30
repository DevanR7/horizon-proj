"use client";

import React from "react";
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
    <div
      onClick={() => onOpenModal(project)}
      className="rounded-3xl overflow-hidden bg-white/85 dark:bg-[#1C1917]/75 backdrop-blur-xl border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 cursor-pointer group"
    >
      {/* Left: Image Showcase (5 Cols) */}
      <div className="lg:col-span-5 relative aspect-video lg:aspect-auto rounded-2xl overflow-hidden bg-stone-950 border border-stone-200/60 dark:border-[#2E2A27]">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center bg-gradient-to-br from-stone-900 via-[#1C1917] to-stone-950 text-stone-500 p-6 text-center select-none">
            <div className="w-12 h-12 rounded-2xl bg-stone-800/60 border border-stone-700/40 flex items-center justify-center mb-2.5 text-[#C29B72]/70 group-hover:scale-110 group-hover:text-[#C29B72] transition-all duration-300">
              <Layers className="w-6 h-6 stroke-[1.5]" />
            </div>
            <span className="text-[11px] font-mono tracking-wider uppercase text-stone-400/80">
              {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
            </span>
          </div>
        )}
        {project.category && (
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-stone-900/85 backdrop-blur-md text-[10px] font-geist font-semibold text-[#e9bf93] border border-[#C29B72]/20 shadow-xs">
            {project.category}
          </div>
        )}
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

          <h3 className="font-geist text-xl sm:text-2xl font-bold text-[#1e1b19] dark:text-[#F5F2EB] mb-2.5 group-hover:text-[#8f663c] dark:group-hover:text-[#e9bf93] transition-colors">
            {project.title}
          </h3>

          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed font-light mb-5">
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
                      ? "bg-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/50 font-semibold"
                      : "bg-stone-100 dark:bg-[#141211] border border-stone-200 dark:border-[#2E2A27] text-stone-700 dark:text-stone-300"
                  }`}
                >
                  {tech}
                </span>
              );
            })}
          </div>
        </div>

        {/* Actions Row */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200/60 dark:border-[#2E2A27]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C29B72] text-[#141211] text-xs font-semibold hover:bg-[#d4ad84] transition-all shadow-md shadow-[#C29B72]/20"
              >
                <Globe className="w-3.5 h-3.5" />
                <span><Trans>{t.casesPage.liveDemo}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-[#2E2A27] text-stone-700 dark:text-stone-300 text-xs font-medium hover:bg-stone-100 dark:hover:bg-[#141211] transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 text-[#8f663c] dark:text-[#e9bf93]" />
                <span><Trans>{t.casesPage.sourceCode}</Trans></span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenModal(project)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-geist font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline cursor-pointer"
          >
            <span><Trans>{t.casesPage.projectDetails}</Trans></span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
