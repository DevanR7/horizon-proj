"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import {
  Globe,
  GitBranch,
  ArrowUpRight,
  Share2,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Play,
  Image as ImageIcon,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type { ProjectCardData } from "./types";

function getEmbedUrl(url: string) {
  if (!url) return "";
  if (url.includes("youtube.com/watch?v=")) {
    const id = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube.com/embed/${id}?autoplay=0`;
  }
  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube.com/embed/${id}?autoplay=0`;
  }
  if (url.includes("loom.com/share/")) {
    const id = url.split("share/")[1]?.split("?")[0];
    return `https://www.loom.com/embed/${id}`;
  }
  if (url.includes("vimeo.com/")) {
    const id = url.split("vimeo.com/")[1]?.split("?")[0];
    return `https://player.vimeo.com/video/${id}`;
  }
  return "";
}

export interface ProjectDetailModalProps {
  project: ProjectCardData | null;
  isOpen: boolean;
  onClose: () => void;
  activeImageIdx: number;
  setActiveImageIdx: React.Dispatch<React.SetStateAction<number>>;
  copiedLink: boolean;
  onCopyLink: () => void;
}

export function ProjectDetailModal({
  project,
  isOpen,
  onClose,
  activeImageIdx,
  setActiveImageIdx,
  copiedLink,
  onCopyLink,
}: ProjectDetailModalProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  const [activeMediaTab, setActiveMediaTab] = React.useState<"video" | "gallery">("gallery");

  React.useEffect(() => {
    if (project?.videoUrl) {
      setActiveMediaTab("video");
    } else {
      setActiveMediaTab("gallery");
    }
  }, [project?.id, isOpen]);

  if (!project) return null;

  const embedUrl = project.videoUrl ? getEmbedUrl(project.videoUrl) : "";
  const currentImg =
    project.images && project.images.length > 0
      ? project.images[activeImageIdx] || project.image
      : project.image;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="4xl"
      variant="auto"
      asBottomSheetOnMobile={true}
      showCloseButton={true}
      closeButtonLabel={t.casesPage.close || "Tutup"}
      headerExtra={
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 font-geist text-xs uppercase font-semibold border border-sky-500/20 truncate">
            {project.category}
          </span>
          {project.metric && (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-xs border border-slate-200/80 dark:border-slate-700/60 shrink-0">
              {project.metric}
            </span>
          )}
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold shadow-xs transition-all"
              >
                <Globe className="w-3.5 h-3.5" />
                <span><Trans>{t.casesPage.visitWebsite}</Trans></span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span><Trans>{t.casesPage.inspectRepo}</Trans></span>
              </a>
            )}

            <button
              type="button"
              onClick={onCopyLink}
              aria-label={copiedLink ? (isId ? "Tautan proyek tersalin" : "Project link copied") : (isId ? "Salin tautan proyek" : "Share project link")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-geist text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-emerald-500 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  <span>{isId ? "Tersalin!" : "Copied!"}</span>
                </span>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isId ? "Bagikan" : "Share"}</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <Trans>{t.casesPage.close}</Trans>
          </button>
        </div>
      }
    >
      <div className="text-left">
        <h2 className="font-geist text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mb-4">
          {project.title}
        </h2>

        {/* Media Type Switcher Tabs if Video is available */}
        {project.videoUrl && (
          <div className="flex items-center gap-2 mb-3">
            <button
              type="button"
              onClick={() => setActiveMediaTab("video")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeMediaTab === "video"
                  ? "bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                  : "bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Video Demo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMediaTab("gallery")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeMediaTab === "gallery"
                  ? "bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                  : "bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>
                {isId ? "Galeri Gambar" : "Screenshot Gallery"}
                {project.images && project.images.length > 0 ? ` (${project.images.length})` : ""}
              </span>
            </button>
          </div>
        )}

        {/* Gallery / Video Preview Box */}
        <div className="mb-6 space-y-3">
          <div className="rounded-2xl overflow-hidden aspect-video bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm relative group/img">
            {activeMediaTab === "video" && project.videoUrl ? (
              <div className="w-full h-full bg-black flex items-center justify-center">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={project.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={project.videoUrl}
                    poster={currentImg || project.image}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            ) : currentImg ? (
              <Image
                src={currentImg}
                alt={project.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-8 text-center select-none">
                <div className="w-14 h-14 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 flex items-center justify-center mb-3 text-sky-600 dark:text-sky-400">
                  <Layers className="w-7 h-7 stroke-[1.5]" />
                </div>
                <span className="text-xs font-geist font-medium tracking-wider uppercase text-slate-500 dark:text-slate-400">
                  {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
                </span>
              </div>
            )}

            {/* Left/Right Nav Arrows if multiple images and viewing gallery */}
            {activeMediaTab === "gallery" && project.images && project.images.length > 1 && (
              <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((prev) =>
                      prev === 0 ? (project.images?.length || 1) - 1 : prev - 1
                    )
                  }
                  aria-label="Previous image"
                  className="pointer-events-auto min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((prev) =>
                      prev === (project.images?.length || 1) - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Next image"
                  className="pointer-events-auto min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Thumbnails row if multiple images and in gallery mode */}
          {activeMediaTab === "gallery" && project.images && project.images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {project.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`${project.title} thumbnail ${idx + 1}`}
                  className={`relative w-20 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImageIdx === idx
                      ? "border-sky-500 scale-105 shadow-md shadow-sky-500/20"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${project.title} thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Project Narrative & Architecture Breakdown */}
        <div className="space-y-6 mb-4">
          {/* Short Overview */}
          <div>
            <h4 className="text-xs font-geist font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-2">
              <Trans>{t.casesPage.overview}</Trans>
            </h4>
            <RichTextContent
              content={project.description}
              hyphenatePlain={true}
              lang={isId ? "id" : "en"}
              className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal"
            />
          </div>

          {/* Detailed Technical Scope */}
          {project.fullDesc && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <h4 className="text-xs font-geist font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-3">
                <Trans>{t.casesPage.techDetails}</Trans>
              </h4>
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                {/<[a-z][\s\S]*>/i.test(project.fullDesc) ? (
                  <div
                    className="rich-text-content space-y-2"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(project.fullDesc) }}
                  />
                ) : (
                  <div className="whitespace-pre-line">{project.fullDesc}</div>
                )}
              </div>
            </div>
          )}

          {/* Tech Stack Matrix */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <h4 className="text-xs font-geist font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              <Trans>{t.casesPage.techStackUsed}</Trans>
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl text-xs font-geist font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 shadow-2xs"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Modal Footer Actions: Permalink Case Study Page & Live Demos */}
          <div className="pt-5 mt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-geist font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors"
            >
              <span>{isId ? "Buka Halaman Studi Kasus Penuh" : "Open Full Case Study Page"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-2">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span><Trans>{t.casesPage.sourceCode}</Trans></span>
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold transition-all shadow-xs"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span><Trans>{t.casesPage.liveDemo}</Trans></span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
