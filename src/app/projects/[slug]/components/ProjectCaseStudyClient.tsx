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
  Cpu,
  ShieldCheck,
  TrendingUp,
  BookOpen,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { sanitizeHtml } from "@/lib/sanitize";
import { stripHtml } from "@/lib/utils";
import { parseProjectCaseStudy } from "@/lib/project-case-study";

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

export interface AdjacentProjectDTO {
  slug: string;
  title: string;
  category: string;
  image?: string;
}

export interface ProjectCaseStudyClientProps {
  project: ProjectDetailDTO;
  prevProject?: AdjacentProjectDTO | null;
  nextProject?: AdjacentProjectDTO | null;
}

export function ProjectCaseStudyClient({
  project,
  prevProject,
  nextProject,
}: ProjectCaseStudyClientProps) {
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

  // Parse structured case study or fallback to legacy content
  const caseStudy = parseProjectCaseStudy(project.fullDesc, {
    category: project.category,
    techStack: project.techStack,
    metric: project.metric,
  });

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <div className="w-full max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      {/* 1. Breadcrumbs & Share Controls */}
      <div className="mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400"
        >
          <Link
            href="/"
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            {isId ? "Beranda" : "Home"}
          </Link>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <Link
            href="/projects"
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            {isId ? "Karya & Proyek" : "Projects"}
          </Link>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span className="text-slate-900 dark:text-slate-100 font-semibold truncate max-w-[180px] sm:max-w-xs">
            {project.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label={
            copiedLink
              ? isId
                ? "Tautan proyek tersalin"
                : "Project link copied"
              : isId
              ? "Salin tautan proyek"
              : "Share project link"
          }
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

      {/* 2. Hero Header Area */}
      <header className="mb-8 sm:mb-10">
        <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-[1.15] mb-4">
          {project.title}
        </h1>

        <RichTextContent
          content={project.shortDesc}
          hyphenatePlain={true}
          lang={isId ? "id" : "en"}
          className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 font-light leading-relaxed max-w-3xl mb-6"
        />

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

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isId ? "Semua Proyek" : "All Projects"}</span>
          </Link>
        </div>
      </header>

      {/* 3. Project Vitals Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 sm:p-6 mb-10 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md shadow-2xs">
        <div>
          <span className="block text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            {isId ? "Peran Rekayasa" : "Engineering Role"}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 font-sans">
            {caseStudy.vitals.role}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            {isId ? "Linimasa Waktu" : "Timeline"}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 font-sans">
            {caseStudy.vitals.timeline}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            {isId ? "Konteks / Domain" : "Context / Domain"}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 font-sans">
            {caseStudy.vitals.clientOrContext}
          </span>
        </div>
        <div>
          <span className="block text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            {isId ? "Arsitektur Target" : "Target Architecture"}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 font-sans">
            {caseStudy.vitals.targetPlatform}
          </span>
        </div>
      </section>

      {/* 4. Interactive Media Center (Video vs Gallery) */}
      <section className="mb-12 space-y-3">
        {project.videoUrl && (
          <div className="flex items-center gap-2 mb-2">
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

      {/* 5. The Engineering Case Study Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Main Narrative Column (8 Cols) */}
        <div className="lg:col-span-8 space-y-8">
          {caseStudy.isStructured ? (
            /* Structured 4-Pillar Narrative */
            <div className="space-y-8">
              {/* Pillar 01: Problem Statement */}
              {stripHtml(caseStudy.problemStatement).trim() && (
                <article className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 mb-3">
                    <BookOpen className="w-4 h-4" />
                    <span className="font-geist text-xs uppercase tracking-wider font-semibold">
                      {isId ? "01. Konteks & Masalah Bisnis" : "01. Context & Problem Statement"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-geist text-slate-900 dark:text-slate-100 mb-4">
                    {isId ? "Latar Belakang & Tantangan Klien" : "Background & Core Challenge"}
                  </h2>
                  <RichTextContent
                    content={caseStudy.problemStatement}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-3"
                  />
                </article>
              )}

              {/* Pillar 02: Architecture & System Design */}
              {stripHtml(caseStudy.architecture).trim() && (
                <article className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 mb-3">
                    <Cpu className="w-4 h-4" />
                    <span className="font-geist text-xs uppercase tracking-wider font-semibold">
                      {isId ? "02. Arsitektur & Keputusan Sistem" : "02. Architecture & System Design"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-geist text-slate-900 dark:text-slate-100 mb-4">
                    {isId ? "Struktur Data & Aliran Logika" : "Data Structures & Technical Trade-offs"}
                  </h2>
                  <RichTextContent
                    content={caseStudy.architecture}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-3"
                  />
                </article>
              )}

              {/* Pillar 03: Engineering Challenges */}
              {stripHtml(caseStudy.challenges).trim() && (
                <article className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 mb-3">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="font-geist text-xs uppercase tracking-wider font-semibold">
                      {isId ? "03. Tantangan Rekayasa & Solusi" : "03. Engineering Challenges & Solutions"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-geist text-slate-900 dark:text-slate-100 mb-4">
                    {isId ? "Penyelesaian Hambatan Teknis" : "Overcoming Technical Roadblocks"}
                  </h2>
                  <RichTextContent
                    content={caseStudy.challenges}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-3"
                  />
                </article>
              )}

              {/* Pillar 04: Measurable Impact & Metrics */}
              {stripHtml(caseStudy.impact).trim() && (
                <article className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-3">
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-geist text-xs uppercase tracking-wider font-semibold">
                      {isId ? "04. Dampak Kuantitatif & Hasil" : "04. Measurable Impact & Results"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-geist text-slate-900 dark:text-slate-100 mb-4">
                    {isId ? "Kinerja Nyata & Efisiensi" : "Tangible Performance & Value Delivered"}
                  </h2>
                  <RichTextContent
                    content={caseStudy.impact}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-3"
                  />
                </article>
              )}

              {/* Key Learnings if available */}
              {stripHtml(caseStudy.keyLearnings).trim() && (
                <article className="p-6 sm:p-8 rounded-3xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/20">
                  <h3 className="text-base sm:text-lg font-bold font-geist text-slate-900 dark:text-slate-100 mb-3">
                    {isId ? "Refleksi & Pembelajaran Teknis" : "Engineering Learnings & Takeaways"}
                  </h3>
                  <RichTextContent
                    content={caseStudy.keyLearnings}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans space-y-3"
                  />
                </article>
              )}
            </div>
          ) : (
            /* Legacy Narrative Rendering (100% Backward Compatible) */
            <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
              <h2 className="font-geist text-base sm:text-lg font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-4">
                <Trans>{t.casesPage.techDetails}</Trans>
              </h2>

              {caseStudy.rawContent ? (
                <div className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  {/<[a-z][\s\S]*>/i.test(caseStudy.rawContent) ? (
                    <div
                      className="rich-text-content space-y-3"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(caseStudy.rawContent) }}
                    />
                  ) : (
                    <div className="whitespace-pre-line space-y-3">{caseStudy.rawContent}</div>
                  )}
                </div>
              ) : (
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-light">
                  {project.shortDesc}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Info Column (4 Cols) */}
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

          {/* Quick Deliverables */}
          {caseStudy.vitals.deliverables && caseStudy.vitals.deliverables.length > 0 && (
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
              <h3 className="text-xs font-geist font-bold uppercase tracking-wider text-slate-500 mb-3">
                {isId ? "Komponen Utama" : "Core Deliverables"}
              </h3>
              <ul className="space-y-2 text-xs font-geist text-slate-700 dark:text-slate-300">
                {caseStudy.vitals.deliverables.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500/80 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Technical Inquiries */}
          <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
            <h4 className="font-geist text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              {isId ? "Kolaborasi Teknis" : "Engineering Inquiry"}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 font-light leading-relaxed">
              {isId
                ? "Tertarik mendiskusikan arsitektur sistem, optimasi performa backend, atau rekayasa perangkat lunak?"
                : "Interested in discussing systems architecture, backend performance, or engineering collaboration?"}
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-geist font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 transition-colors"
            >
              <span>{isId ? "Hubungi untuk Diskusi Teknis" : "Initiate Engineering Discussion"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>
      </section>

      {/* 6. Circular Navigation (Prev / Next Project) */}
      {(prevProject || nextProject) && (
        <section className="mt-14 pt-8 border-t border-slate-200/80 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevProject && (
              <Link
                href={`/projects/${prevProject.slug}`}
                className="group p-5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <span className="text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 group-hover:text-sky-500 transition-colors flex items-center gap-1">
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{isId ? "Proyek Sebelumnya" : "Previous Project"}</span>
                </span>
                <h4 className="text-sm sm:text-base font-bold font-geist text-slate-800 dark:text-slate-200 mt-2 group-hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {prevProject.title}
                </h4>
              </Link>
            )}

            {nextProject && (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group p-5 rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 hover:shadow-md transition-all flex flex-col justify-between sm:text-right"
              >
                <span className="text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-400 group-hover:text-sky-500 transition-colors flex items-center sm:justify-end gap-1">
                  <span>{isId ? "Proyek Selanjutnya" : "Next Project"}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
                <h4 className="text-sm sm:text-base font-bold font-geist text-slate-800 dark:text-slate-200 mt-2 group-hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  {nextProject.title}
                </h4>
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProjectCaseStudyClient;
