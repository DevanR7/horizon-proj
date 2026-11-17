"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  GitBranch,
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

export interface ProjectDetailDTO {
  id: number;
  slug: string;
  title: string;
  category: string;
  metric: string;
  shortDesc: string;
  fullDesc?: string | null;
  techStack: string[];
  image: string;
  images: string[];
  demoUrl?: string | null;
  repoUrl?: string | null;
  videoUrl?: string | null;
  isFeatured?: boolean;
}

export function ProjectCaseStudyClient({ project }: { project: ProjectDetailDTO }) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeMediaTab, setActiveMediaTab] = useState<"video" | "gallery">(
    project.videoUrl ? "video" : "gallery"
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const embedUrl = project.videoUrl ? getEmbedUrl(project.videoUrl) : "";
  const currentImg =
    project.images && project.images.length > 0
      ? project.images[activeImageIdx] || project.image
      : project.image;

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <div className="w-full max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      {/* Back to Projects Navigation */}
      <div className="mb-6 sm:mb-8 flex items-center justify-between">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs font-geist font-semibold text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isId ? "Kembali ke Semua Proyek" : "Back to Projects"}</span>
        </Link>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label={copiedLink ? (isId ? "Tautan proyek tersalin" : "Project link copied") : (isId ? "Salin tautan proyek" : "Share project link")}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-geist text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 transition-colors cursor-pointer shadow-2xs"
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

      {/* Hero Header Area */}
      <header className="mb-8 sm:mb-10">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-geist font-semibold uppercase tracking-wider border border-sky-500/20">
            {project.category}
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-geist font-medium border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{project.metric}</span>
          </span>
        </div>

        <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-[1.15] mb-4">
          {project.title}
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed max-w-3xl mb-6">
          {project.shortDesc}
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs sm:text-sm font-semibold shadow-xs transition-all"
            >
              <Globe className="w-4 h-4" />
              <span><Trans>{t.casesPage.visitWebsite}</Trans></span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-medium transition-colors"
            >
              <GitBranch className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span><Trans>{t.casesPage.inspectRepo}</Trans></span>
            </a>
          )}
        </div>
      </header>

      {/* Media Type Switcher Tabs (Video vs Gallery) */}
      {project.videoUrl && (
        <div className="flex items-center gap-2 mb-3">
          <button
            type="button"
            onClick={() => setActiveMediaTab("video")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              activeMediaTab === "video"
                ? "bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
            }`}
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Video Demo</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMediaTab("gallery")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              activeMediaTab === "gallery"
                ? "bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800"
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

      {/* Main Preview Container */}
      <section className="mb-10 space-y-3">
        <div className="rounded-3xl overflow-hidden aspect-video bg-slate-950 border border-slate-200/80 dark:border-slate-800 shadow-md relative group/img">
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
              sizes="(max-width: 1200px) 100vw, 1152px"
              priority
              className="object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-slate-400 dark:text-slate-500 p-8 text-center select-none">
              <div className="w-14 h-14 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/50 flex items-center justify-center mb-3 text-sky-600 dark:text-sky-400">
                <Layers className="w-7 h-7 stroke-[1.5]" />
              </div>
              <span className="text-xs font-mono tracking-wider uppercase text-slate-500 dark:text-slate-400">
                {isId ? "Pratinjau Belum Tersedia" : "Preview Unavailable"}
              </span>
            </div>
          )}

          {/* Nav Arrows if multiple images */}
          {activeMediaTab === "gallery" && project.images && project.images.length > 1 && (
            <div className="absolute inset-y-0 inset-x-3 flex items-center justify-between pointer-events-none">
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
                <ChevronLeft className="w-5 h-5" />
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
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Thumbnails row */}
        {activeMediaTab === "gallery" && project.images && project.images.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {project.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`${project.title} thumbnail ${idx + 1}`}
                className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                  activeImageIdx === idx
                    ? "border-sky-500 scale-105 shadow-md shadow-sky-500/20"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${project.title} thumbnail ${idx + 1}`}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Architecture Narrative & Technical Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Main Narrative Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
            <h2 className="font-geist text-base sm:text-lg font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-4">
              <Trans>{t.casesPage.techDetails}</Trans>
            </h2>

            {project.fullDesc ? (
              <div className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                {/<[a-z][\s\S]*>/i.test(project.fullDesc) ? (
                  <div
                    className="rich-text-content space-y-3"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(project.fullDesc) }}
                  />
                ) : (
                  <div className="whitespace-pre-line space-y-3">{project.fullDesc}</div>
                )}
              </div>
            ) : (
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                {project.shortDesc}
              </p>
            )}
          </div>
        </div>

        {/* Sidebar Info Column */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Tech Stack Matrix */}
          <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
            <h3 className="text-xs font-geist font-bold uppercase tracking-wider text-slate-500 mb-3">
              <Trans>{t.casesPage.techStackUsed}</Trans>
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl text-xs font-mono bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-slate-800 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Contact Link */}
          <div className="p-6 rounded-3xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/20 text-center">
            <h4 className="font-geist text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
              {isId ? "Tertarik dengan Proyek Serupa?" : "Interested in Similar Engineering?"}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 font-light">
              {isId
                ? "Diskusikan arsitektur sistem, integrasi backend, atau peluang kerja sama teknis."
                : "Discuss systems architecture, backend scaling, or full-stack engineering opportunities."}
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 text-xs font-semibold shadow-xs transition-all"
            >
              {isId ? "Mulai Diskusi Teknis" : "Initiate Technical Discussion"}
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default ProjectCaseStudyClient;
