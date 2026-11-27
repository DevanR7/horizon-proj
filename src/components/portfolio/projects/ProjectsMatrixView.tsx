"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  GitBranch,
  Layers,
  Eye,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProjectCardData } from "./types";
import { parseProjectCaseStudy } from "@/lib/project-case-study";

export interface ProjectsMatrixViewProps {
  projects: ProjectCardData[];
  selectedTech: string | null;
  onOpenModal: (project: ProjectCardData) => void;
  onSelectTech?: (tech: string | null) => void;
}

export function ProjectsMatrixView({
  projects,
  selectedTech,
  onOpenModal,
  onSelectTech,
}: ProjectsMatrixViewProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-mono-border-subtle bg-mono-surface">
      {/* Clean Editorial Index Header */}
      <div className="px-5 sm:px-6 py-3.5 border-b border-mono-border-subtle bg-mono-surface-muted/40 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5">
          <Layers className="w-4 h-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
          <span className="font-geist font-semibold text-slate-900 dark:text-white tracking-tight">
            {isId ? "Indeks Karya & Arsitektur" : "Engineering Index"}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-mono-surface border border-mono-border-subtle font-geist tabular-nums text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {projects.length} {isId ? "Proyek" : "Works"}
          </span>
        </div>

        <span className="hidden sm:inline text-xs font-sans text-slate-500 dark:text-slate-400">
          {isId ? "Ringkasan teknis terkurasi" : "Curated technical directory"}
        </span>
      </div>

      {/* Scrollable Index Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left border-collapse font-sans">
          <thead>
            <tr className="border-b border-mono-border-subtle text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-mono-surface-muted/20">
              <th className="py-3 px-5 sm:px-6">{isId ? "Proyek & Deskripsi" : "Project & Overview"}</th>
              <th className="py-3 px-5 sm:px-6">{isId ? "Platform & Stack" : "Platform & Stack"}</th>
              <th className="py-3 px-5 sm:px-6">{isId ? "Metrik Dampak" : "Outcome"}</th>
              <th className="py-3 px-5 sm:px-6 text-right">{isId ? "Aksi" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mono-border-subtle text-xs">
            {projects.map((project) => {
              const parsed = parseProjectCaseStudy(project.fullDesc, {
                category: project.category,
                techStack: project.techStack,
                metric: project.metric,
              });

              return (
                <tr
                  key={project.id}
                  className="group hover:bg-mono-surface-muted/40 transition-colors"
                >
                  {/* Column 1: Thumbnail + Category + Title + RichText Summary */}
                  <td className="py-4 px-5 sm:px-6 align-top">
                    <div className="flex items-start gap-3.5 min-w-[260px]">
                      <Link
                        href={`/projects/${project.slug}`}
                        aria-label={project.title}
                        className="relative w-16 aspect-[16/10] rounded-lg overflow-hidden bg-slate-950 border border-mono-border-subtle shrink-0 mt-0.5 hidden sm:block"
                      >
                        {project.image ? (
                          <Image
                            src={project.image}
                            alt={project.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-400">
                            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-geist text-[11px] font-semibold text-sky-700 dark:text-sky-400 uppercase tracking-wider">
                            {project.category}
                          </span>
                          {project.isFeatured && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[10px] font-geist font-medium">
                              Core
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/projects/${project.slug}`}
                          className="font-geist font-semibold text-sm sm:text-base text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                        >
                          {project.title}
                        </Link>

                        <RichTextContent
                          content={project.description}
                          hyphenatePlain={true}
                          lang={isId ? "id" : "en"}
                          className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 max-w-sm leading-relaxed"
                        />
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Target Platform & Stack */}
                  <td className="py-4 px-5 sm:px-6 align-top">
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      <span className="text-xs font-geist font-medium text-slate-700 dark:text-slate-200">
                        {parsed.vitals.targetPlatform || "Web & API System"}
                      </span>

                      <div className="flex flex-wrap gap-1">
                        {project.techStack.slice(0, 4).map((tech, idx) => {
                          const isMatched =
                            Boolean(selectedTech) &&
                            selectedTech?.toLowerCase() === tech.toLowerCase();
                          return (
                            <button
                              key={idx}
                              type="button"
                              aria-pressed={isMatched}
                              aria-label={`${isId ? "Filter proyek dengan teknologi" : "Filter projects by technology"} ${tech}`}
                              onClick={() => onSelectTech?.(isMatched ? null : tech)}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-sans font-medium transition-colors cursor-pointer ${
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
                          <span className="px-1.5 py-0.5 text-[11px] font-geist tabular-nums text-slate-500 dark:text-slate-400">
                            +{project.techStack.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Column 3: Metric */}
                  <td className="py-4 px-5 sm:px-6 align-top">
                    <div className="flex flex-col gap-0.5 min-w-[140px]">
                      <span className="font-geist tabular-nums text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {project.metric}
                      </span>
                      <span className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
                        {isId ? "Metrik utama" : "Key metric"}
                      </span>
                    </div>
                  </td>

                  {/* Column 4: Clean Actions */}
                  <td className="py-4 px-5 sm:px-6 align-top text-right">
                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-geist font-semibold transition-colors shadow-xs"
                      >
                        <span className="hidden md:inline">{isId ? "Detail" : "Case Study"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onOpenModal(project)}
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer"
                        title={isId ? "Intip Ringkasan Cepat" : "Quick Peek"}
                        aria-label={`Quick peek ${project.title}`}
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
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
                          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                          title="Repository"
                          aria-label={`${project.title} source code`}
                        >
                          <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ProjectsMatrixView;
