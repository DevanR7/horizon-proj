"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  GitBranch,
  Eye,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProjectCardData } from "./types";
import { ProjectSpotlightCard } from "./ProjectSpotlightCard";
import { ProjectCardPreviewCanvas } from "./ProjectCardPreviewCanvas";
import { parseProjectCaseStudy } from "@/lib/project-case-study";

export interface ProjectBentoHeroCardProps {
  project: ProjectCardData;
  selectedTech: string | null;
  onOpenModal: (project: ProjectCardData) => void;
  onSelectTech?: (tech: string | null) => void;
}

export function ProjectBentoHeroCard({
  project,
  selectedTech,
  onOpenModal,
  onSelectTech,
}: ProjectBentoHeroCardProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const parsed = parseProjectCaseStudy(project.fullDesc, {
    category: project.category,
    techStack: project.techStack,
    metric: project.metric,
  });

  return (
    <ProjectSpotlightCard className="col-span-1 md:col-span-2 lg:col-span-3">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        {/* Left Editorial Column (5 cols) */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-mono-border-subtle">
          <div>
            {/* Eyebrow Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-geist text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
                  {project.category}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[11px] font-geist font-medium shrink-0">
                  {isId ? "Karya Utama" : "Flagship"}
                </span>
              </div>

              {project.metric && (
                <span className="font-geist tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300 bg-mono-surface-muted px-2.5 py-1 rounded-md border border-mono-border-subtle shrink-0">
                  {project.metric}
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="font-geist text-xl sm:text-2xl lg:text-[1.65rem] font-semibold text-slate-900 dark:text-white tracking-tight leading-snug mb-3">
              <Link
                href={`/projects/${project.slug}`}
                className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors focus-visible:outline-none focus-visible:underline"
              >
                {project.title}
              </Link>
            </h2>

            {/* Narrative Summary via RichTextContent */}
            <RichTextContent
              content={project.description}
              hyphenatePlain={true}
              lang={isId ? "id" : "en"}
              className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-5"
            />

            {/* Non-redundant Engineering Context */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-mono-surface-muted/60 border border-mono-border-subtle text-xs">
              <div className="min-w-0">
                <span className="block text-[11px] font-geist font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                  {isId ? "Peran Rekayasa" : "Engineering Role"}
                </span>
                <span className="font-geist font-semibold text-slate-900 dark:text-slate-100 truncate block">
                  {parsed.vitals.role || "Lead Software Architect"}
                </span>
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] font-geist font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                  {isId ? "Platform Target" : "Target Platform"}
                </span>
                <span className="font-geist font-semibold text-slate-900 dark:text-slate-100 truncate block">
                  {parsed.vitals.targetPlatform || "Web Platform"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-4 border-t border-mono-border-subtle">
            {/* Click-to-filter Tech Stack Tags */}
            <div className="flex flex-wrap gap-1.5">
              {project.techStack.slice(0, 6).map((tech, tIdx) => {
                const isMatched =
                  Boolean(selectedTech) &&
                  selectedTech?.toLowerCase() === tech.toLowerCase();
                return (
                  <button
                    key={tIdx}
                    type="button"
                    aria-pressed={isMatched}
                    aria-label={`${isId ? "Filter proyek dengan teknologi" : "Filter projects by technology"} ${tech}`}
                    onClick={() => onSelectTech?.(isMatched ? null : tech)}
                    className={`px-2.5 py-1 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer ${
                      isMatched
                        ? "bg-sky-500 text-white font-semibold border border-sky-500"
                        : "bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle hover:border-mono-border-hover hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>

            {/* Clean Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-2 min-h-[42px] px-4.5 py-2 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs sm:text-sm font-geist font-semibold transition-colors shadow-xs"
              >
                <span>{isId ? "Buka Studi Kasus" : "Read Case Study"}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenModal(project)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-xs font-geist font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  aria-label={isId ? `Pratinjau cepat ${project.title}` : `Quick peek ${project.title}`}
                  title={isId ? "Pratinjau Cepat" : "Quick Peek"}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isId ? "Intip" : "Peek"}</span>
                </button>

                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                    title="Live Demo"
                    aria-label={`${project.title} live demo`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                    title="Source Repository"
                    aria-label={`${project.title} source repository`}
                  >
                    <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Clean 16:9 Media Column (7 cols) */}
        <div className="lg:col-span-7 flex items-center justify-center bg-slate-950">
          <ProjectCardPreviewCanvas
            project={project}
            aspectRatioClass="aspect-[16/9] border-b-0"
          />
        </div>
      </div>
    </ProjectSpotlightCard>
  );
}

export default ProjectBentoHeroCard;
