"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  GitBranch,
  Globe,
  Eye,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProjectCardData } from "./types";
import { ProjectSpotlightCard } from "./ProjectSpotlightCard";
import { ProjectCardPreviewCanvas } from "./ProjectCardPreviewCanvas";

export interface ProjectGridCardProps {
  project: ProjectCardData;
  selectedTech: string | null;
  onOpenModal: (project: ProjectCardData) => void;
  onSelectTech?: (tech: string | null) => void;
}

export function ProjectGridCard({
  project,
  selectedTech,
  onOpenModal,
  onSelectTech,
}: ProjectGridCardProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <ProjectSpotlightCard className="flex flex-col justify-between h-full">
      <div>
        {/* Clean 16:9 Media Frame */}
        <ProjectCardPreviewCanvas
          project={project}
          aspectRatioClass="aspect-[16/9]"
        />

        {/* Card Body */}
        <div className="p-6">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-geist text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
                {project.category}
              </span>
              {project.isFeatured && (
                <span className="px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[11px] font-geist font-medium shrink-0">
                  Core
                </span>
              )}
            </div>

            {project.metric && (
              <span className="font-geist tabular-nums text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0 truncate max-w-[140px]">
                {project.metric}
              </span>
            )}
          </div>

          <h3 className="font-geist text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-2 leading-snug">
            <Link
              href={`/projects/${project.slug}`}
              className="text-left hover:text-sky-700 dark:hover:text-sky-400 transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {project.title}
            </Link>
          </h3>

          <RichTextContent
            content={project.description}
            hyphenatePlain={true}
            lang={isId ? "id" : "en"}
            className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3"
          />
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-6 pb-6 pt-3 border-t border-mono-border-subtle flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 4).map((tech, tIdx) => {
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
                className={`px-2 py-0.5 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer ${
                  isMatched
                    ? "bg-sky-500 text-white font-semibold border border-sky-500"
                    : "bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle hover:border-mono-border-hover hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tech}
              </button>
            );
          })}
          {project.techStack.length > 4 && (
            <span className="px-1.5 py-0.5 rounded-md text-xs font-geist tabular-nums text-slate-500 dark:text-slate-400">
              +{project.techStack.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-geist font-semibold transition-colors shadow-xs"
          >
            <span>{isId ? "Studi Kasus" : "Case Study"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-1">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                title="Live Demo"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] p-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code`}
                title={isId ? "Kode Sumber" : "Source Code"}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] p-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onOpenModal(project)}
              aria-label={`${isId ? "Intip ringkasan" : "Quick peek"} ${project.title}`}
              title={isId ? "Intip Ringkasan Cepat" : "Quick Peek"}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 sm:px-2.5 py-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 text-xs font-geist font-medium transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isId ? "Intip" : "Peek"}</span>
            </button>
          </div>
        </div>
      </div>
    </ProjectSpotlightCard>
  );
}

export default ProjectGridCard;
