"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Layers } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProjectCardData } from "./types";

export interface ProjectCardPreviewCanvasProps {
  project: ProjectCardData;
  activeTab?: "ui" | "arch" | "vitals";
  onTabChange?: (tab: "ui" | "arch" | "vitals") => void;
  aspectRatioClass?: string;
}

/**
 * Clean 16:9 thumbnail link with unobtrusive multi-screenshot swap on hover
 * when a project contains multiple showcase captures.
 */
export function ProjectCardPreviewCanvas({
  project,
  aspectRatioClass = "aspect-[16/9]",
}: ProjectCardPreviewCanvasProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const [isHovered, setIsHovered] = useState(false);

  const primarySrc = project.image || project.images?.[0] || "";
  const secondarySrc =
    project.images && project.images.length > 1 ? project.images[1] : null;
  const totalImages = project.images?.length || (primarySrc ? 1 : 0);

  return (
    <Link
      href={`/projects/${project.slug}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      aria-label={`${project.title} (${isId ? "Buka studi kasus" : "Open case study"})`}
      className={`relative block ${aspectRatioClass} w-full overflow-hidden bg-slate-950 border-b border-mono-border-subtle group/canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 dark:focus-visible:ring-sky-400 focus-visible:ring-inset`}
    >
      {primarySrc ? (
        <>
          <Image
            src={primarySrc}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover/canvas:scale-[1.02] transition-transform duration-500 motion-reduce:transform-none motion-reduce:transition-none"
          />

          {secondarySrc && (
            <Image
              src={secondarySrc}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className={`object-cover object-center transition-all duration-500 motion-reduce:transition-none ${
                isHovered
                  ? "opacity-100 scale-[1.02] motion-reduce:scale-100"
                  : "opacity-0 scale-100"
              }`}
            />
          )}

          {totalImages > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/15 opacity-0 group-hover/canvas:opacity-100 group-focus-visible/canvas:opacity-100 transition-opacity duration-200 z-10"
            >
              {Array.from({ length: Math.min(totalImages, 4) }).map((_, dotIdx) => {
                const isActiveDot = isHovered ? dotIdx === 1 : dotIdx === 0;
                return (
                  <span
                    key={dotIdx}
                    className={`h-1 rounded-full transition-all duration-200 ${
                      isActiveDot ? "w-3 bg-sky-400" : "w-1 bg-white/55"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 p-6 text-center select-none">
          <div className="w-11 h-11 rounded-xl bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center mb-2 text-sky-700 dark:text-sky-400">
            <Layers className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
          </div>
          <span className="text-xs font-sans font-medium uppercase tracking-wider">
            {isId ? "Pratinjau belum tersedia" : "Preview unavailable"}
          </span>
        </div>
      )}
    </Link>
  );
}

export default ProjectCardPreviewCanvas;
